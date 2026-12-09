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
};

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
