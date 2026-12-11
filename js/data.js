// Catálogo de alimentos do plano alimentar (1 porção = 1 pessoa).
// m (medida): count = unidades | each = peso, mas contado em peças | pack = embalagem/maço | weight = por peso (açougue)
// u: unidade base (g, un, ml) · pack: quanto vem numa compra · pl: nome da embalagem
// each: peso de 1 peça · por: porção padrão · life: dias de validade por local (gel, frz, desp)
// loc: onde guardar ao comprar · store: hf = hortifruti, mer = mercado, pad = padaria, acg = açougue
// open: dias que dura depois de aberto

export const CATS = {
  fruta:   { n: 'Frutas',        ic: 'cat_fruta' },
  folha:   { n: 'Folhas',        ic: 'cat_folha' },
  legume:  { n: 'Legumes',       ic: 'cat_legume' },
  prot:    { n: 'Proteínas',     ic: 'cat_prot' },
  carbo:   { n: 'Carboidratos',  ic: 'cat_carbo' },
  grao:    { n: 'Feijões',       ic: 'cat_grao' },
  cafe:    { n: 'Café da manhã', ic: 'cat_cafe' },
  lanche:  { n: 'Lanches',       ic: 'cat_lanche' },
  basico:  { n: 'Temperos',      ic: 'cat_basico' },
  laticinio: { n: 'Laticínios',  ic: 'queijo' },
  bebida:  { n: 'Bebidas',       ic: 'garrafa' },
  mercearia: { n: 'Mercearia',   ic: 'pacote' },
  outros:  { n: 'Outros',        ic: 'frasco' },
};
export const CUSTOM_CATS = ['laticinio', 'bebida', 'mercearia', 'outros', 'cafe', 'lanche', 'basico'];

const L = (gel, frz = 0, desp = 0) => ({ gel, frz, desp });

export const FOODS = [
  // FRUTAS
  { id: 'mamao',    n: 'Mamão',      cat: 'fruta', m: 'each', u: 'g', pack: 500,  pl: 'unidade', each: 500, por: 150, life: L(5), loc: 'gel', store: 'hf' },
  { id: 'melao',    n: 'Melão',      cat: 'fruta', m: 'pack', u: 'g', pack: 750,  pl: '½ melão', por: 150, life: L(5), loc: 'gel', store: 'hf' },
  { id: 'morango',  n: 'Morango',    cat: 'fruta', m: 'pack', u: 'g', pack: 250,  pl: 'caixinha', por: 125, life: L(3, 90), loc: 'gel', store: 'hf' },
  { id: 'maca',     n: 'Maçã',       cat: 'fruta', m: 'count', u: 'un', pack: 1,  pl: 'unidade', por: 1, life: L(20), loc: 'gel', store: 'hf' },
  { id: 'melancia', n: 'Melancia',   cat: 'fruta', m: 'pack', u: 'g', pack: 1000, pl: 'pedaço ~1 kg', por: 200, life: L(4), loc: 'gel', store: 'hf' },
  { id: 'banana',   n: 'Banana prata', cat: 'lanche', m: 'count', u: 'un', pack: 1, pl: 'unidade', por: 1, life: L(0, 60, 5), loc: 'desp', store: 'hf' },

  // FOLHAS (porção = 1 prato de salada, ~40 g)
  { id: 'alface',   n: 'Alface',     cat: 'folha', m: 'pack', u: 'g', pack: 250, pl: '1 pé',   por: 40, life: L(5), loc: 'gel', store: 'hf' },
  { id: 'rucula',   n: 'Rúcula',     cat: 'folha', m: 'pack', u: 'g', pack: 120, pl: '1 maço', por: 40, life: L(3), loc: 'gel', store: 'hf' },
  { id: 'agriao',   n: 'Agrião',     cat: 'folha', m: 'pack', u: 'g', pack: 150, pl: '1 maço', por: 40, life: L(2), loc: 'gel', store: 'hf' },
  { id: 'couve',    n: 'Couve',      cat: 'folha', m: 'pack', u: 'g', pack: 200, pl: '1 maço', por: 40, life: L(5, 60), loc: 'gel', store: 'hf' },
  { id: 'espinafre',n: 'Espinafre',  cat: 'folha', m: 'pack', u: 'g', pack: 200, pl: '1 maço', por: 40, life: L(3, 60), loc: 'gel', store: 'hf' },
  { id: 'repolho',  n: 'Repolho',    cat: 'folha', m: 'pack', u: 'g', pack: 800, pl: '½ repolho', por: 40, life: L(14), loc: 'gel', store: 'hf' },
  { id: 'chicoria', n: 'Chicória',   cat: 'folha', m: 'pack', u: 'g', pack: 250, pl: '1 pé',   por: 40, life: L(5), loc: 'gel', store: 'hf' },
  { id: 'bertalha', n: 'Bertalha',   cat: 'folha', m: 'pack', u: 'g', pack: 200, pl: '1 maço', por: 40, life: L(2), loc: 'gel', store: 'hf' },

  // LEGUMES (porção = 50 g de cada um dos 2 legumes do prato)
  { id: 'abobrinha', n: 'Abobrinha',  cat: 'legume', m: 'each', u: 'g', pack: 250, pl: 'unidade', each: 250, por: 50, life: L(7, 60), loc: 'gel', store: 'hf' },
  { id: 'abobora',   n: 'Abóbora',    cat: 'legume', m: 'pack', u: 'g', pack: 500, pl: 'pedaço ~500 g', por: 50, life: L(7, 90), loc: 'gel', store: 'hf' },
  { id: 'berinjela', n: 'Berinjela',  cat: 'legume', m: 'each', u: 'g', pack: 300, pl: 'unidade', each: 300, por: 50, life: L(7), loc: 'gel', store: 'hf' },
  { id: 'beterraba', n: 'Beterraba',  cat: 'legume', m: 'each', u: 'g', pack: 150, pl: 'unidade', each: 150, por: 50, life: L(14), loc: 'gel', store: 'hf' },
  { id: 'brocolis',  n: 'Brócolis',   cat: 'legume', m: 'pack', u: 'g', pack: 300, pl: '1 maço', por: 50, life: L(4, 90), loc: 'gel', store: 'hf' },
  { id: 'cenoura',   n: 'Cenoura',    cat: 'legume', m: 'each', u: 'g', pack: 120, pl: 'unidade', each: 120, por: 50, life: L(21), loc: 'gel', store: 'hf' },
  { id: 'chuchu',    n: 'Chuchu',     cat: 'legume', m: 'each', u: 'g', pack: 250, pl: 'unidade', each: 250, por: 50, life: L(10), loc: 'gel', store: 'hf' },
  { id: 'couveflor', n: 'Couve-flor', cat: 'legume', m: 'pack', u: 'g', pack: 600, pl: '1 unidade', por: 50, life: L(6, 90), loc: 'gel', store: 'hf' },
  { id: 'jilo',      n: 'Jiló',       cat: 'legume', m: 'pack', u: 'g', pack: 200, pl: 'bandeja', por: 50, life: L(5), loc: 'gel', store: 'hf' },
  { id: 'palmito',   n: 'Palmito',    cat: 'legume', m: 'pack', u: 'g', pack: 300, pl: 'vidro', por: 50, life: L(0, 0, 365), loc: 'desp', store: 'mer', open: 5 },
  { id: 'pepino',    n: 'Pepino',     cat: 'legume', m: 'each', u: 'g', pack: 200, pl: 'unidade', each: 200, por: 50, life: L(7), loc: 'gel', store: 'hf', raw: true },
  { id: 'quiabo',    n: 'Quiabo',     cat: 'legume', m: 'pack', u: 'g', pack: 200, pl: 'bandeja', por: 50, life: L(4), loc: 'gel', store: 'hf' },
  { id: 'rabanete',  n: 'Rabanete',   cat: 'legume', m: 'pack', u: 'g', pack: 200, pl: '1 maço', por: 50, life: L(7), loc: 'gel', store: 'hf', raw: true },
  { id: 'tomate',    n: 'Tomate',     cat: 'legume', m: 'each', u: 'g', pack: 120, pl: 'unidade', each: 120, por: 50, life: L(6), loc: 'gel', store: 'hf', raw: true },

  // PROTEÍNAS (100 g por refeição) — compra por peso, congelar porcionado
  { id: 'frango', n: 'Frango',        cat: 'prot', m: 'weight', u: 'g', pack: 100, pl: '100 g', por: 100, life: L(2, 90), loc: 'frz', store: 'acg',
    tip: 'Filé de peito temperado com cúrcuma, alho e gengibre, assado no forno.' },
  { id: 'boi',    n: 'Carne bovina',  cat: 'prot', m: 'weight', u: 'g', pack: 100, pl: '100 g', por: 100, life: L(2, 120), loc: 'frz', store: 'acg',
    tip: 'Patinho em cubos ou moído, refogado na panela com alho e tomate.' },
  { id: 'porco',  n: 'Carne suína',   cat: 'prot', m: 'weight', u: 'g', pack: 100, pl: '100 g', por: 100, life: L(2, 120), loc: 'frz', store: 'acg',
    tip: 'Lombo em bifes, grelhado na frigideira ou assado com ervas.' },
  { id: 'peixe',  n: 'Peixe',         cat: 'prot', m: 'weight', u: 'g', pack: 100, pl: '100 g', por: 100, life: L(1, 90), loc: 'frz', store: 'mer',
    tip: 'Filé (tilápia, merluza) assado no forno com limão e alho.' },

  // CARBOIDRATOS (4 col. sopa / 100 g cozido)
  { id: 'arroz',  n: 'Arroz integral', cat: 'carbo', m: 'pack', u: 'g', pack: 1000, pl: 'pacote 1 kg', por: 40, life: L(0, 0, 180), loc: 'desp', store: 'mer', sv: '4 col. sopa' },
  { id: 'quinoa', n: 'Quinoa',         cat: 'carbo', m: 'pack', u: 'g', pack: 250,  pl: 'pacote 250 g', por: 35, life: L(0, 0, 180), loc: 'desp', store: 'mer', sv: '4 col. sopa' },
  { id: 'batata', n: 'Batata',         cat: 'carbo', m: 'each', u: 'g', pack: 150,  pl: 'unidade', each: 150, por: 100, life: L(0, 0, 20), loc: 'desp', store: 'hf', sv: '100 g' },
  { id: 'aipim',  n: 'Aipim',          cat: 'carbo', m: 'pack', u: 'g', pack: 500,  pl: '~500 g', por: 100, life: L(3, 90), loc: 'frz', store: 'hf', sv: '100 g',
    tip: 'Descasque, corte e congele cru. Vai direto do freezer pra panela.' },

  // FEIJÕES (1 concha pequena / 80 g cozido)
  { id: 'feijao',   n: 'Feijão',       cat: 'grao', m: 'pack', u: 'g', pack: 1000, pl: 'pacote 1 kg', por: 30, life: L(0, 0, 180), loc: 'desp', store: 'mer', sv: '1 concha' },
  { id: 'grao',     n: 'Grão-de-bico', cat: 'grao', m: 'pack', u: 'g', pack: 500,  pl: 'pacote 500 g', por: 30, life: L(0, 0, 180), loc: 'desp', store: 'mer', sv: '1 concha' },
  { id: 'lentilha', n: 'Lentilha',     cat: 'grao', m: 'pack', u: 'g', pack: 500,  pl: 'pacote 500 g', por: 30, life: L(0, 0, 180), loc: 'desp', store: 'mer', sv: '1 concha' },

  // CAFÉ DA MANHÃ
  { id: 'pao',  n: 'Pão francês', cat: 'cafe', m: 'count', u: 'un', pack: 1,  pl: 'unidade', por: 1, life: L(0, 30, 1), loc: 'frz', store: 'pad',
    tip: 'Congele no saquinho. Do freezer direto pro forno, 8 min a 200 °C.' },
  { id: 'ovo',  n: 'Ovos',        cat: 'cafe', m: 'count', u: 'un', pack: 12, pl: 'dúzia', por: 2, life: L(25), loc: 'gel', store: 'mer' },
  { id: 'cafe', n: 'Café em pó',  cat: 'cafe', m: 'pack', u: 'g',  pack: 500, pl: 'pacote 500 g', por: 10, life: L(0, 0, 90), loc: 'desp', store: 'mer' },

  // LANCHES E CEIA
  { id: 'farelo',   n: 'Farelo de aveia',   cat: 'lanche', m: 'pack', u: 'g', pack: 200, pl: 'pacote 200 g', por: 10, life: L(0, 0, 120), loc: 'desp', store: 'mer' },
  { id: 'tapioca',  n: 'Goma de tapioca',   cat: 'lanche', m: 'pack', u: 'g', pack: 500, pl: 'pacote 500 g', por: 15, life: L(0, 0, 180), loc: 'desp', store: 'mer' },
  { id: 'ricota',   n: 'Creme de ricota',   cat: 'lanche', m: 'pack', u: 'g', pack: 200, pl: 'pote 200 g', por: 30, life: L(20), loc: 'gel', store: 'mer', open: 6 },
  { id: 'iogp',     n: 'Iogurte proteico',  cat: 'lanche', m: 'count', u: 'un', pack: 1, pl: 'pote', por: 1, life: L(25), loc: 'gel', store: 'mer',
    tip: 'Corpus, Verde Campo ou Yorgus.' },
  { id: 'iogn',     n: 'Iogurte natural desnatado', cat: 'lanche', m: 'count', u: 'un', pack: 1, pl: 'pote 170 g', por: 1, life: L(25), loc: 'gel', store: 'mer' },
  { id: 'granola',  n: 'Granola zero açúcar', cat: 'lanche', m: 'pack', u: 'g', pack: 250, pl: 'pacote 250 g', por: 15, life: L(0, 0, 90), loc: 'desp', store: 'mer',
    tip: 'Jasmine ou Mãe Terra.' },
  { id: 'whey',     n: 'Whey isolado',      cat: 'lanche', m: 'pack', u: 'g', pack: 900, pl: 'pote 900 g', por: 30, life: L(0, 0, 365), loc: 'desp', store: 'mer',
    tip: 'DUX, Vitafor ou Nutrata.' },
  { id: 'linhaca',  n: 'Linhaça',           cat: 'lanche', m: 'pack', u: 'g', pack: 200, pl: 'pacote 200 g', por: 10, life: L(0, 0, 120), loc: 'desp', store: 'mer' },
  { id: 'sabobora', n: 'Semente de abóbora', cat: 'lanche', m: 'pack', u: 'g', pack: 100, pl: 'pacote 100 g', por: 10, life: L(0, 0, 120), loc: 'desp', store: 'mer' },

  // TEMPEROS E BÁSICOS (entram na lista quando acabam)
  { id: 'alho',     n: 'Alho',      cat: 'basico', m: 'count', u: 'un', pack: 1, pl: 'cabeça', por: 0, life: L(0, 0, 30), loc: 'desp', store: 'hf', basic: true },
  { id: 'gengibre', n: 'Gengibre',  cat: 'basico', m: 'pack', u: 'g', pack: 100, pl: 'pedaço', por: 0, life: L(21, 180), loc: 'gel', store: 'hf', basic: true },
  { id: 'curcuma',  n: 'Cúrcuma',   cat: 'basico', m: 'pack', u: 'g', pack: 30, pl: 'potinho', por: 0, life: L(0, 0, 365), loc: 'desp', store: 'mer', basic: true },
  { id: 'canela',   n: 'Canela',    cat: 'basico', m: 'pack', u: 'g', pack: 30, pl: 'potinho', por: 0, life: L(0, 0, 365), loc: 'desp', store: 'mer', basic: true },
  { id: 'cravo',    n: 'Cravo',     cat: 'basico', m: 'pack', u: 'g', pack: 10, pl: 'potinho', por: 0, life: L(0, 0, 365), loc: 'desp', store: 'mer', basic: true },
  { id: 'azeite',   n: 'Azeite',    cat: 'basico', m: 'pack', u: 'ml', pack: 500, pl: 'garrafa 500 ml', por: 5, life: L(0, 0, 180), loc: 'desp', store: 'mer' },
  { id: 'limao',    n: 'Limão',     cat: 'basico', m: 'count', u: 'un', pack: 1, pl: 'unidade', por: 0.25, life: L(14), loc: 'gel', store: 'hf' },
  { id: 'sal',      n: 'Sal',       cat: 'basico', m: 'pack', u: 'g', pack: 1000, pl: 'pacote 1 kg', por: 0, life: L(0, 0, 999), loc: 'desp', store: 'mer', basic: true },
];

export const F = Object.fromEntries(FOODS.map(f => [f.id, f]));
export const byCat = cat => FOODS.filter(f => f.cat === cat);

export const FRUITS = ['mamao', 'melao', 'morango', 'maca', 'melancia'];
export const LEAVES = byCat('folha').map(f => f.id);
// salada = 1 folha de base (suave, crocante) + 1 folha de sabor
export const LEAF_BASE = ['alface', 'repolho', 'chicoria'];
export const LEAF_FLAVOR = LEAVES.filter(f => !LEAF_BASE.includes(f));
export const DRESSING = 'Molho: 1 colher de chá de azeite + suco de ¼ de limão + 1 pitada de sal. Se quiser, orégano ou cúrcuma.';
export const VEGS = byCat('legume').map(f => f.id);
export const PROTS = byCat('prot').map(f => f.id);
export const CARBS = byCat('carbo').map(f => f.id);
export const GRAINS = byCat('grao').map(f => f.id);
export const BASICS = FOODS.filter(f => f.basic).map(f => f.id);

export const MEALS = [
  { key: 'cafe',   n: 'Café da manhã', ic: 'meal_cafe' },
  { key: 'almoco', n: 'Almoço',        ic: 'meal_almoco' },
  { key: 'lanche', n: 'Lanche',        ic: 'meal_lanche' },
  { key: 'jantar', n: 'Jantar',        ic: 'meal_jantar' },
  { key: 'ceia',   n: 'Ceia',          ic: 'meal_ceia' },
];

// Lanches do plano. "fruta: true" usa a fruta do dia.
export const SNACKS = {
  panqueca: { n: 'Panqueca de banana', ic: 'snack_panqueca',
    items: [['banana', 1], ['farelo', 10], ['ovo', 1]],
    how: 'Amasse a banana, misture o ovo, o farelo de aveia e canela. Doure na frigideira.' },
  crepioca: { n: 'Crepioca', ic: 'snack_crepioca',
    items: [['tapioca', 15], ['ovo', 1], ['ricota', 30]],
    how: 'Bata o ovo com a goma, doure dos dois lados e recheie com o creme de ricota.' },
  iogurte:  { n: 'Iogurte com granola e fruta', ic: 'snack_iogurte', fruta: true,
    items: [['iogp', 1], ['granola', 15]],
    how: 'Iogurte + 1 colher de granola + a fruta picada por cima.' },
  whey:     { n: 'Whey com água', ic: 'snack_whey',
    items: [['whey', 30]],
    how: '2 scoops em 200 ml de água. Pode juntar uma fruta.' },
};

// Jantares leves (no lugar da omelete): mesma base do plano (ovos + legumes + folhas cruas + sementes).
export const LIGHT = {
  shak: { n: 'Ovos no molho de tomate', ic: 'dinner_shak',
    how: 'Refogue alho e tomate com cúrcuma, junte o legume picado, abra espaço e cozinhe 2 ovos tampado (pochê). Salada e sementes ao lado.' },
  salada: { n: 'Saladão com ovos cozidos', ic: 'dinner_salada',
    how: 'Folhas cruas + legumes assados no forno + 2 ovos cozidos fatiados + sementes por cima.' },
};

export const DEFAULT_SETTINGS = {
  people: 1,
  shopDay: 0,        // domingo
  hfDay: 3,          // quarta (-1 = sem hortifruti)
  batchDays: 2,      // marmita dura 2 dias
  lightDinners: 3,   // jantares leves por semana
  light: ['shak', 'salada'],
  snacks: ['panqueca', 'crepioca', 'iogurte', 'whey'],
  water: 10,         // copos de 250 ml
  airfryer: false,
};

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
export const LOCS = {
  gel:  { n: 'Geladeira', ic: 'loc_gel' },
  frz:  { n: 'Freezer',   ic: 'loc_frz' },
  desp: { n: 'Despensa',  ic: 'loc_desp' },
};

// ---------- NUTRIÇÃO (aproximada, por 100 g ou 100 ml, base TACO / rótulos comuns)
// [kcal, proteína, carboidrato, gordura, fibra]. Grãos e cereais: crus (como ficam no estoque).
const NU = {
  mamao: [40, .5, 10.4, .1, 1], melao: [29, .7, 7.5, 0, .3], morango: [30, .9, 6.8, .3, 1.7], maca: [56, .3, 15.2, 0, 1.3],
  melancia: [33, .9, 8.1, 0, .1], banana: [98, 1.3, 26, .1, 2],
  alface: [11, 1.3, 1.7, .2, 1.8], rucula: [13, 1.8, 2.2, .1, 1.7], agriao: [17, 2.7, 2.3, .2, 2.1], couve: [27, 2.9, 4.3, .5, 3.1],
  espinafre: [16, 2, 2.6, .2, 2.1], repolho: [17, .9, 3.9, .1, 1.9], chicoria: [14, 1.1, 2.9, .1, 2.2], bertalha: [24, 2, 4.3, .2, 2.5],
  abobrinha: [19, 1.1, 4.3, .1, 1.4], abobora: [39, 1.7, 8.4, .5, 2.2], berinjela: [20, 1.2, 4.4, .1, 2.9], beterraba: [49, 1.9, 11.1, .1, 3.4],
  brocolis: [25, 3.6, 4, .3, 2.9], cenoura: [34, 1.3, 7.7, .2, 3.2], chuchu: [17, .7, 4.1, .1, 1.3], couveflor: [23, 1.9, 4.5, .2, 2.4],
  jilo: [27, 1.4, 6.2, .2, 4.8], palmito: [23, 1.8, 4.3, .4, 2.5], pepino: [10, .9, 2, 0, 1.1], quiabo: [30, 1.9, 6.4, .3, 4.6],
  rabanete: [14, 1.4, 2.7, .1, 2.2], tomate: [15, 1.1, 3.1, .2, 1.2],
  frango: [119, 21.5, 0, 3, 0], boi: [133, 21.7, 0, 4.5, 0], porco: [176, 22.6, 0, 8.8, 0], peixe: [96, 20, 0, 1.7, 0],
  arroz: [360, 7.3, 77.5, 1.9, 4.8], quinoa: [368, 14, 64, 6, 7], batata: [64, 1.8, 14.7, 0, 1.2], aipim: [151, 1.1, 36.2, .3, 1.9],
  feijao: [329, 20, 61, 1.3, 18.4], grao: [355, 21.2, 57.9, 5.4, 12.4], lentilha: [339, 23.2, 62, .8, 16.9],
  pao: [300, 8, 58.6, 3.1, 2.3], ovo: [143, 13, 1.6, 8.9, 0], cafe: [0, 0, 0, 0, 0],
  farelo: [246, 17.3, 66, 7, 15.4], tapioca: [240, 0, 60, 0, 0], ricota: [160, 8, 4, 12, 0], iogp: [62, 8.5, 6, .5, 0],
  iogn: [42, 4.3, 5.9, .3, 0], granola: [390, 10, 62, 11, 9], whey: [370, 88, 3, 1, 0], linhaca: [495, 14.1, 43.3, 32.3, 33.5],
  sabobora: [560, 30, 10, 49, 6], azeite: [813, 0, 0, 92, 0], limao: [22, .4, 7, 0, .3],
  alho: [0, 0, 0, 0, 0], gengibre: [0, 0, 0, 0, 0], curcuma: [0, 0, 0, 0, 0], canela: [0, 0, 0, 0, 0], cravo: [0, 0, 0, 0, 0], sal: [0, 0, 0, 0, 0],
};
// peso de 1 unidade (g) para alimentos contados
const W = { maca: 130, banana: 70, pao: 50, ovo: 50, iogp: 150, iogn: 170, alho: 0, limao: 30 };
for (const f of FOODS) {
  const n = NU[f.id];
  if (n) f.nu = { kcal: n[0], prot: n[1], carb: n[2], gord: n[3], fib: n[4], approx: true };
  if (W[f.id] != null) f.w = W[f.id];
}

// ---------- MODELOS para cadastrar alimentos da casa (dá pra corrigir com o print do rótulo)
const T = (kcal, prot, carb, gord, sat, fib, sod) => ({ kcal, prot, carb, gord, sat, fib, sod, approx: true });
export const TEMPLATES = {
  requeijao: { n: 'Requeijão', cat: 'laticinio', ic: 'pote', u: 'g', pack: 200, pl: 'copo 200 g', loc: 'gel', days: 45, open: 10, nu: T(257, 9.6, 2.4, 23.4, 14, 0, 558) },
  mussarela: { n: 'Mussarela', cat: 'laticinio', ic: 'queijo', u: 'g', pack: 150, pl: 'fatiada 150 g', loc: 'gel', days: 30, open: 7, nu: T(330, 22.6, 3, 25.2, 15, 0, 581) },
  prato:     { n: 'Queijo prato', cat: 'laticinio', ic: 'queijo', u: 'g', pack: 150, pl: 'fatiado 150 g', loc: 'gel', days: 30, open: 7, nu: T(360, 22.7, 1.9, 29.1, 17, 0, 580) },
  parmesao:  { n: 'Parmesão', cat: 'laticinio', ic: 'parmesao', u: 'g', pack: 100, pl: 'ralado 100 g', loc: 'gel', days: 60, open: 30, nu: T(453, 35.6, 1.7, 33.5, 20, 0, 1844) },
  manteiga:  { n: 'Manteiga', cat: 'laticinio', ic: 'manteiga', u: 'g', pack: 200, pl: 'pote 200 g', loc: 'gel', days: 90, open: 30, always: true, nu: T(726, .4, .1, 82.4, 48, 0, 579) },
  mate:      { n: 'Mate (bebida)', cat: 'bebida', ic: 'garrafa', u: 'ml', pack: 1500, pl: 'garrafa 1,5 L', loc: 'gel', days: 60, open: 5, always: true, nu: null },
  biscoito:  { n: 'Biscoito integral', cat: 'mercearia', ic: 'biscoito', u: 'g', pack: 200, pl: 'pacote 200 g', loc: 'desp', days: 120, open: 15, nu: T(420, 9.9, 66, 13, 4, 6, 800) },
  macarrao:  { n: 'Macarrão integral', cat: 'mercearia', ic: 'macarrao', u: 'g', pack: 500, pl: 'pacote 500 g', loc: 'desp', days: 365, open: 180, nu: T(350, 13, 72, 2, .5, 8, 5) },
};

// "do cardápio": ingredientes que seguem o que o app escolheu para o dia
export const PLACEHOLDERS = {
  '@salada':   { n: 'Salada do dia', ic: 'alface', step: 1 },
  '@fruta':    { n: 'Fruta do dia', ic: 'cat_fruta', step: .5 },
  '@legumes':  { n: 'Legumes da marmita', ic: 'cenoura', step: .5 },
  '@proteina': { n: 'Proteína da marmita', ic: 'frango', step: .5 },
  '@carbo':    { n: 'Carboidrato da marmita', ic: 'arroz', step: .5 },
  '@feijao':   { n: 'Feijão da semana', ic: 'feijao', step: .5 },
};

// sugestões prontas de "opções da casa"
export const OPTION_TEMPLATES = [
  { tpl: 'biscoito_requeijao', n: 'Biscoito com requeijão', meal: 'ceia', ic: 'biscoito', max: 2,
    items: [['tpl:biscoito', 30], ['tpl:requeijao', 30]], how: '4 a 5 biscoitos com 1 colher de sopa de requeijão.' },
  { tpl: 'pao_queijo', n: 'Pão com queijo', meal: 'cafe', ic: 'queijo', max: 2,
    items: [['@fruta', 1], ['pao', 1], ['tpl:mussarela', 30], ['cafe', 10]], how: 'Fruta + pão francês com 2 fatias de queijo (pode ir ao forno) + café sem açúcar.' },
  { tpl: 'macarrao', n: 'Macarrão com legumes', meal: 'jantar', ic: 'macarrao', max: 1,
    items: [['@salada', 1], ['tpl:macarrao', 70], ['tomate', 100], ['@legumes', 1], ['@proteina', 1], ['tpl:parmesao', 10]],
    how: 'Cozinhe o macarrão. Refogue alho e tomate, junte os legumes e a proteína da marmita. Parmesão por cima e salada ao lado.' },
];
