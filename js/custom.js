// Alimentos cadastrados pelo usuário e "opções da casa" (trocas de refeição).
import { F, FOODS, TEMPLATES } from './data.js';
import { setAlias } from './icons.js';

export const OPTS = {}; // id -> opção da casa

// alimento salvo -> formato usado pelo motor
export function toFood(c) {
  const days = Math.max(1, c.days || 30);
  const life = { gel: 0, frz: 0, desp: 0 };
  life[c.loc || 'gel'] = days;
  return {
    ...c,
    m: c.u === 'un' ? 'count' : 'pack',
    pack: Math.max(c.u === 'un' ? 1 : 1, +c.pack || 1),
    pl: c.pl || (c.u === 'un' ? 'unidade' : `${c.pack} ${c.u}`),
    por: +c.por || (c.u === 'un' ? 1 : 30),
    life, loc: c.loc || 'gel', store: c.store || 'mer',
    open: c.open || 0, custom: true,
  };
}

export function syncCustom(state) {
  for (let i = FOODS.length - 1; i >= 0; i--) if (FOODS[i].custom) { delete F[FOODS[i].id]; FOODS.splice(i, 1); }
  for (const c of state.foods || []) {
    const f = toFood(c);
    FOODS.push(f); F[f.id] = f;
    setAlias(f.id, f.ic || 'pacote');
  }
  for (const k of Object.keys(OPTS)) delete OPTS[k];
  for (const o of state.options || []) {
    o.items = (o.items || []).filter(([f]) => f.startsWith('@') || F[f]);
    OPTS[o.id] = o;
  }
  state.stock = (state.stock || []).filter(s => F[s.f]);
}

// novo alimento a partir de um modelo
export function fromTemplate(key, id) {
  const t = TEMPLATES[key];
  return { id, tpl: key, n: t.n, cat: t.cat, ic: t.ic, u: t.u, pack: t.pack, pl: t.pl, loc: t.loc, days: t.days, open: t.open,
    always: !!t.always, nu: t.nu ? { ...t.nu } : {}, ingr: '', brand: '' };
}

// ---------- nutrição
const KEYS = ['kcal', 'prot', 'carb', 'acu', 'acuAdd', 'gord', 'sat', 'trans', 'fib', 'sod'];
export const NU_LABELS = {
  kcal: ['Calorias', 'kcal'], prot: ['Proteínas', 'g'], carb: ['Carboidratos', 'g'], acu: ['Açúcares totais', 'g'],
  acuAdd: ['Açúcares adicionados', 'g'], gord: ['Gorduras totais', 'g'], sat: ['Gorduras saturadas', 'g'],
  trans: ['Gorduras trans', 'g'], fib: ['Fibras', 'g'], sod: ['Sódio', 'mg'],
};
export function nutr(fid, q) {
  const f = F[fid];
  const out = {};
  if (!f || !f.nu) return { missing: true };
  const grams = f.m === 'count' ? q * (f.w || 0) : q;
  for (const k of KEYS) if (f.nu[k] != null && f.nu[k] !== '') out[k] = (+f.nu[k]) * grams / 100;
  if (f.m === 'count' && !f.w && f.nu.kcal) return { missing: true };
  return out;
}
export function sumNutr(items) {
  const t = { kcal: 0, prot: 0, carb: 0, gord: 0, missing: false };
  for (const it of items) {
    const n = nutr(it.f, it.q);
    if (n.missing || n.kcal == null) { if (F[it.f]?.nu?.kcal !== 0) t.missing = t.missing || !n.kcal; }
    for (const k of ['kcal', 'prot', 'carb', 'gord']) t[k] += n[k] || 0;
  }
  return t;
}

// ---------- leitura do print (Desrotulando ou tabela nutricional)
const num = s => {
  s = s.replace(/[Oo]/g, '0').replace(',', '.');
  const m = s.match(/\d+(?:\.\d+)?/);
  return m ? +m[0] : null;
};
const FIELDS = [
  ['kcal', /(calorias|valor energ[eé]tico|energia)/i],
  ['acuAdd', /a[cç][uú]cares?\s+adicionad/i],
  ['acu', /a[cç][uú]cares?(\s+totais)?/i],
  ['carb', /carboidrato/i],
  ['prot', /prote[ií]na/i],
  ['sat', /saturad/i],
  ['trans', /trans/i],
  ['gord', /gorduras?\s*(totais)?/i],
  ['fib', /fibra/i],
  ['sod', /s[oó]dio/i],
];
// valor de uma linha: "Proteínas 19" (OCR leu "1g" como "19"), "Açúcares Og" (= 0 g), "48 9" (= 48 g)
function lineValue(rest, key) {
  rest = rest.trim();
  const m = rest.match(/([0-9Oo]+(?:[.,][0-9]+)?)\s*(kcal|kj|mg|g|9)?\b/i);
  if (!m) return null;
  let raw = m[1], unit = (m[2] || '').toLowerCase();
  if (!unit && key !== 'kcal' && key !== 'sod' && /^\d{2,}$/.test(raw) && raw.endsWith('9')) raw = raw.slice(0, -1);
  let v = num(raw);
  if (v == null) return null;
  if (key === 'sod' && unit === 'g') v *= 1000;
  return v;
}
export function parseLabel(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const out = { nu: {}, name: '', ingr: '', portion: 100 };
  // nome: linha antes das abas do Desrotulando ("Avaliação ...")
  const tab = lines.findIndex(l => /avalia[cç][aã]o/i.test(l));
  if (tab > 0) {
    const words = lines[tab - 1].split(/\s+/);
    while (words.length && (words[0].length <= 2 || /[^A-Za-zÀ-ÿ0-9]/.test(words[0]))) words.shift();
    while (words.length && (words[words.length - 1].length <= 2 || /[^A-Za-zÀ-ÿ0-9]/.test(words[words.length - 1]))) words.pop();
    out.name = words.join(' ');
  }
  const ing = lines.findIndex(l => /ingredientes/i.test(l));
  const inf = lines.findIndex(l => /informa[cç][aã]o nutricional|tabela nutricional/i.test(l));
  if (ing >= 0) out.ingr = lines.slice(ing + 1, inf > ing ? inf : ing + 6).join(' ').replace(/^ingredientes:?/i, '').trim();
  for (const l of lines) {
    const p = l.match(/por[cç][aã]o(?:\s+de)?[:\s]*([0-9Oo]+(?:[.,]\d+)?)\s*(g|ml)/i);
    if (p) out.portion = num(p[1]) || 100;
    for (const [k, re] of FIELDS) {
      const m = l.match(re);
      if (!m || out.nu[k] != null) continue;
      if (k === 'gord' && /saturad|trans/i.test(l)) continue;
      if (k === 'acu' && /adicionad/i.test(l)) continue;
      const v = lineValue(l.slice(m.index + m[0].length), k);
      if (v != null) { out.nu[k] = v; break; }
    }
  }
  // normaliza para 100 g
  if (out.portion && out.portion !== 100) for (const k of Object.keys(out.nu)) out.nu[k] = Math.round(out.nu[k] * 100 / out.portion * 10) / 10;
  return out;
}

// sinais de ultraprocessado na lista de ingredientes
export function looksUltra(ingr = '') {
  return /(aromatizante|corante|xarope|maltodextrina|gordura vegetal|emulsificante|realçador|glutamato|estabilizante|espessante|edulcorante|conservador)/i.test(ingr);
}
