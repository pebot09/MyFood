// Leitura de print (OCR) e de código de barras, tudo no próprio aparelho.
// As bibliotecas só são baixadas na primeira vez que você usar.
import { parseLabel } from './custom.js';

const loaded = {};
function loadScript(src) {
  return (loaded[src] ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res;
    s.onerror = () => { delete loaded[src]; rej(new Error('Sem internet para baixar o leitor')); };
    document.head.appendChild(s);
  }));
}
const abs = p => new URL(p, location.href).href;

export async function readPrint(file, onProgress) {
  await loadScript('vendor/tesseract/tesseract.min.js');
  const worker = await window.Tesseract.createWorker('por', 1, {
    workerPath: abs('vendor/tesseract/worker.min.js'),
    corePath: abs('vendor/tesseract/'),
    langPath: abs('vendor/tesseract/'),
    gzip: true,
    logger: m => onProgress && m.status === 'recognizing text' && onProgress(m.progress),
  });
  try {
    const { data } = await worker.recognize(file);
    return { ...parseLabel(data.text), raw: data.text };
  } finally {
    worker.terminate();
  }
}

export async function readBarcode(file) {
  await loadScript('vendor/zxing/reader.js');
  const Z = window.ZXingWASM;
  Z.prepareZXingModule({ overrides: { locateFile: (p, pre) => (p.endsWith('.wasm') ? abs('vendor/zxing/zxing_reader.wasm') : pre + p) }, fireImmediately: true });
  const res = await Z.readBarcodes(file, { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, maxNumberOfSymbols: 1 });
  return res.find(r => r.isValid)?.text || null;
}

// Open Food Facts: base aberta e gratuita de produtos (muitos do Brasil)
export async function lookupProduct(code) {
  const fields = 'product_name,product_name_pt,brands,quantity,product_quantity,product_quantity_unit,nutriments,nova_group,ingredients_text_pt,ingredients_text,categories_tags';
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`);
  if (!r.ok && r.status !== 404) throw new Error('Não consegui consultar agora');
  const j = await r.json();
  if (j.status !== 1 || !j.product) return null;
  return mapProduct(j.product, code);
}

export function mapProduct(p, code) {
  const n = p.nutriments || {};
  const g = k => (n[k] != null && n[k] !== '' ? Math.round(+n[k] * 10) / 10 : undefined);
  const tags = (p.categories_tags || []).join(' ');
  const cat = /cheese|dairy|yogurt|butter|milk|queij|leite/.test(tags) ? 'laticinio'
    : /beverage|drink|tea|bebida|juice/.test(tags) ? 'bebida' : 'mercearia';
  const ic = /cheese|queij/.test(tags) ? 'queijo' : /butter|manteig/.test(tags) ? 'manteiga' : /beverage|drink|tea/.test(tags) ? 'garrafa'
    : /biscuit|cracker|cookie|biscoit/.test(tags) ? 'biscoito' : /pasta|macarr/.test(tags) ? 'macarrao' : /yogurt|cream-cheese|spread/.test(tags) ? 'pote' : 'pacote';
  const unit = (p.product_quantity_unit || (/ml|l\b/i.test(p.quantity || '') ? 'ml' : 'g')).toLowerCase() === 'ml' ? 'ml' : 'g';
  return {
    code, n: p.product_name_pt || p.product_name || '', brand: (p.brands || '').split(',')[0].trim(),
    cat, ic, u: unit, pack: Math.round(+p.product_quantity) || undefined, pl: p.quantity || '',
    nova: p.nova_group || null,
    ingr: p.ingredients_text_pt || p.ingredients_text || '',
    nu: {
      kcal: g('energy-kcal_100g'), prot: g('proteins_100g'), carb: g('carbohydrates_100g'), acu: g('sugars_100g'),
      acuAdd: g('added-sugars_100g'), gord: g('fat_100g'), sat: g('saturated-fat_100g'), trans: g('trans-fat_100g'),
      fib: g('fiber_100g'), sod: n.sodium_100g != null ? Math.round(+n.sodium_100g * 1000) : undefined,
    },
  };
}
