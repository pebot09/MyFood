// Ilustrações vetoriais no estilo "era atômica" (traço grosso, cores chapadas, brilho).
const K = '#2B2118';      // tinta
const C = {
  red: '#D8452B', orange: '#EE7B30', mustard: '#F2B53A', yellow: '#F7D154', cream: '#FFF6E2',
  teal: '#2C9C94', tealD: '#1E6F6A', mint: '#9ED8C9', green: '#6DAA45', greenL: '#A8D16A',
  greenD: '#3F7D3A', pink: '#F4A6A0', purple: '#6F3C7E', brown: '#9A6332', brownL: '#C98F55',
  beige: '#EBD3A6', white: '#FFFDF6', sky: '#8FCFE0', magenta: '#A3245A', gray: '#C9C1B2',
};
const S = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const circ = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const ell = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const shine = (x, y, s = 1) => `<path d="M${x} ${y} q${3 * s} ${-5 * s} ${8 * s} ${-6 * s}" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/>`;
const leaf = (x, y, r, fill = C.green) => `<path d="M${x} ${y} c${-2} ${-7} ${3} ${-11} ${9} ${-11} c0 7 -4 11 -9 11z" fill="${fill}" transform="rotate(${r} ${x} ${y})"/>`;
const dots = (pts, fill = K, r = 1.3) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`).join('');
const bowl = (fill, inner) => `${inner}${S('M8 32h48c0 14-10 22-24 22S8 46 8 32z', C.teal)}${S('M14 38h36', 'none', `stroke="${C.cream}" stroke-width="2.5"`)}`;
const jar = (body, label, lid = C.red) => `${S('M18 18h28v34a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z', body)}<rect x="16" y="9" width="32" height="10" rx="3" fill="${lid}"/>${label}`;
const bag = (fill, label) => `${S('M16 14l4-6h24l4 6v40a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z', fill)}${S('M16 14h32', 'none')}${label}`;

const ICONS = {
  // ---------- FRUTAS
  mamao: ell(32, 33, 19, 25, C.greenL) + ell(32, 34, 14, 20, C.orange) + ell(32, 37, 7, 12, C.mustard) + dots([[30, 31], [34, 34], [30, 38], [34, 41], [32, 44], [31, 27]], K, 1.8) + shine(21, 24),
  melao: S('M6 26a26 26 0 0 0 52 0z', C.greenL) + S('M11 26a21 21 0 0 0 42 0z', '#F3E7A3') + S('M18 26a14 14 0 0 0 28 0z', '#E9D36E', 'stroke="none"') + dots([[26, 31], [32, 34], [38, 31]], C.cream, 1.6) + S('M6 26h52', 'none'),
  morango: S('M32 58C16 46 12 34 14 26c2-7 10-9 18-6 8-3 16-1 18 6 2 8-2 20-18 32z', C.red) + S('M22 20l4-8 6 6 6-6 4 8-10 4z', C.green) + dots([[24, 32], [32, 30], [40, 32], [28, 40], [36, 40], [32, 48]], C.yellow, 1.5) + shine(19, 33),
  maca: S('M32 20c-6-5-20-4-21 12-1 13 9 24 15 24 3 0 4-2 6-2s3 2 6 2c6 0 16-11 15-24-1-16-15-17-21-12z', C.red) + S('M32 20c0-6 2-10 5-13', 'none') + leaf(34, 14, -20) + shine(17, 33),
  melancia: S('M6 16h52L32 58z', C.red) + S('M6 16h52l-3 6H9z', C.green) + dots([[24, 26], [32, 30], [40, 26], [28, 38], [36, 38], [32, 46]], K, 1.7),
  limao: ell(32, 34, 22, 18, '#9CCB3B') + S('M10 34c-4 0-6-2-6-4M54 34c4 0 6-2 6-4', 'none') + circ(44, 24, 12, '#E8F3B0') + [0, 60, 120, 180, 240, 300].map(a => `<path d="M44 24l0-10" transform="rotate(${a} 44 24)" stroke-width="1.5"/>`).join('') + shine(18, 36),
  banana: S('M10 40c10 12 34 12 44-8l4-2-3-3c-4 10-16 18-30 14-6-2-10-4-15-1z', C.yellow) + S('M12 41c8 6 26 8 36-3', 'none', 'stroke-width="2"') + S('M55 27l3-3', 'none'),

  // ---------- FOLHAS
  alface: circ(32, 36, 22, C.greenL) + S('M14 30c6-4 10 2 18-2s12 4 18 0', 'none') + S('M12 40c8-4 12 4 20 0s14 4 20 0', 'none') + circ(32, 36, 9, '#D3EC9C') + shine(20, 25),
  rucula: [[-30, 20], [0, 30], [30, 44]].map(([r, x]) => `<g transform="rotate(${r} 32 56)">${S('M32 56V12c-4 2-6 6-4 9-5 0-6 5-3 7-5 1-5 6-1 8-4 2-3 7 1 8-3 3 0 7 7 6M32 12c4 2 6 6 4 9 5 0 6 5 3 7 5 1 5 6 1 8 4 2 3 7-1 8 3 3 0 7-7 6', C.greenD)}</g>`).join(''),
  agriao: S('M32 58V30M32 44l-12-10M32 38l12-12M32 50l10-6', 'none', `stroke="${C.greenD}" stroke-width="3"`) + [[20, 32], [24, 24], [16, 26], [44, 24], [48, 30], [40, 20], [32, 24], [32, 16], [42, 44], [46, 40]].map(([x, y]) => circ(x, y, 5, C.green)).join(''),
  couve: S('M32 58V40', 'none', 'stroke-width="3"') + S('M32 42C10 42 6 20 18 10c6 4 10 2 14-2 4 4 8 6 14 2 12 10 8 32-14 32z', C.greenD) + S('M32 42V12M32 22l-8-6M32 22l8-6M32 32l-11-6M32 32l11-6', 'none', `stroke="${C.greenL}" stroke-width="2"`),
  espinafre: [-28, 0, 28].map(r => `<g transform="rotate(${r} 32 58)">${S('M32 58V40', 'none')}${S('M32 42c-10 0-14-10-12-20 2-8 8-12 12-12s10 4 12 12c2 10-2 20-12 20z', C.greenD)}${S('M32 40V16', 'none', `stroke="${C.green}" stroke-width="2"`)}</g>`).join(''),
  repolho: circ(32, 34, 24, '#BFE08A') + S('M32 10c-8 8-8 40 0 48M32 10c8 8 8 40 0 48M10 30c10 4 34 4 44 0', 'none', `stroke="${C.greenD}" stroke-width="2"`) + shine(17, 26),
  chicoria: [-35, -12, 12, 35].map(r => `<g transform="rotate(${r} 32 58)">${S('M32 58V14l-4 4-2-4-3 6-3-2 2 8-4 1 4 6-3 3 5 4-2 4 6 2-2 5 6 1z', '#8CC152')}${S('M32 58V14l4 4 2-4 3 6 3-2-2 8 4 1-4 6 3 3-5 4 2 4-6 2 2 5-6 1z', '#8CC152')}</g>`).join(''),
  bertalha: S('M32 58C30 40 28 28 30 14', 'none', `stroke="${C.magenta}" stroke-width="3"`) + [[18, 30, -30], [44, 24, 30], [24, 46, -20], [42, 42, 20]].map(([x, y, r]) => `<path d="M${x} ${y + 9}c-10-6-10-16-4-18 2-1 4 0 4 3 0-3 2-4 4-3 6 2 6 12-4 18z" fill="${C.greenD}" transform="rotate(${r} ${x} ${y})"/>`).join(''),

  // ---------- LEGUMES
  abobrinha: `<g transform="rotate(-35 32 32)">${S('M8 26h44a6 6 0 0 1 0 12H8a6 6 0 0 1 0-12z', C.green)}${S('M12 30h36', 'none', `stroke="${C.greenL}" stroke-width="2"`)}${S('M58 32h4', 'none', 'stroke-width="4"')}</g>`,
  abobora: ell(18, 36, 10, 18, C.orange) + ell(46, 36, 10, 18, C.orange) + ell(32, 36, 12, 20, '#F49A4E') + S('M32 16c0-4 2-8 6-9', 'none', `stroke="${C.greenD}" stroke-width="4"`) + shine(26, 28),
  berinjela: S('M38 16c10 2 16 12 14 24-2 14-16 22-28 16S8 38 16 30c6-6 10-14 22-14z', C.purple) + S('M38 16c-4-2-6-6-4-10M30 18l10-6 6 8-8 2z', C.green) + shine(20, 40),
  beterraba: S('M32 24c12 0 20 8 20 18S42 58 32 62C22 58 12 52 12 42s8-18 20-18z', C.magenta) + S('M32 24C28 14 20 10 16 4M32 24c2-10 8-16 14-20', 'none', `stroke="${C.greenD}" stroke-width="3"`) + leaf(16, 6, 220, C.green) + leaf(46, 4, 120, C.green) + shine(20, 42),
  brocolis: S('M26 58l2-20h8l2 20z', C.greenL) + circ(22, 28, 10, C.greenD) + circ(42, 28, 10, C.greenD) + circ(32, 20, 11, C.green) + circ(32, 34, 8, C.green),
  cenoura: S('M24 22l16 0c2 0 3 2 2 4L34 58c-1 2-3 2-4 0L22 26c-1-2 0-4 2-4z', C.orange) + S('M26 32h6M28 42h5M30 50h3', 'none') + S('M32 22c-6-8-10-12-12-18M32 22c0-8 0-14 2-18M32 22c4-8 8-12 14-14', 'none', `stroke="${C.green}" stroke-width="3.5"`),
  chuchu: S('M32 8c-4 0-6 4-6 6-10 4-16 16-14 28 2 10 10 16 20 16s18-6 20-16c2-12-4-24-14-28 0-2-2-6-6-6z', '#C7E59A') + S('M32 16v38M22 22c-4 10-4 22 2 30M42 22c4 10 4 22-2 30', 'none', 'stroke-width="2"') + shine(18, 38),
  couveflor: S('M10 40c4 12 14 18 22 18s18-6 22-18z', C.green) + circ(20, 32, 9, C.cream) + circ(44, 32, 9, C.cream) + circ(32, 26, 11, C.cream) + circ(32, 38, 9, C.cream) + dots([[20, 30], [30, 22], [36, 26], [44, 30], [32, 38]], C.beige, 2),
  jilo: [[20, 36, -20], [40, 30, 15], [34, 48, 70]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${ell(x, y, 9, 13, C.green)}${S(`M${x - 3} ${y - 13}l3-4 3 4`, C.greenD)}${shine(x - 5, y + 2, .6)}</g>`).join(''),
  palmito: S('M16 16h32v38a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z', '#DDEFF2', 'opacity=".95"') + `<rect x="14" y="8" width="36" height="9" rx="3" fill="${C.mustard}"/>` + [22, 32, 42].map(x => `<rect x="${x - 4}" y="22" width="8" height="32" rx="4" fill="${C.cream}"/>`).join('') + S('M18 40h28', 'none', `stroke="${C.teal}" stroke-width="5"`),
  pepino: `<g transform="rotate(-30 32 32)">${ell(32, 32, 26, 10, C.greenD)}${dots([[16, 30], [24, 34], [32, 28], [40, 34], [48, 30]], C.greenL, 1.6)}${S('M14 28c8-3 24-4 34 0', 'none', `stroke="${C.greenL}" stroke-width="2"`)}</g>`,
  quiabo: [[-25, 24], [0, 32], [25, 40]].map(([r, x]) => `<g transform="rotate(${r} 32 32)">${S(`M${x - 5} 14h10l-3 40c0 3-4 3-4 0z`, C.green)}${S(`M${x} 15v36`, 'none', 'stroke-width="1.5"')}${S(`M${x - 4} 14v-6h8v6`, C.greenD)}</g>`).join(''),
  rabanete: S('M32 58v-6', 'none') + circ(32, 38, 15, C.red) + S('M22 46c4 6 16 6 20 0', C.white) + S('M32 24C28 14 22 10 18 6M32 24c4-10 10-14 16-16', 'none', `stroke="${C.greenD}" stroke-width="3"`) + leaf(18, 6, 210) + leaf(46, 8, 120) + shine(22, 34),
  tomate: circ(32, 36, 20, C.red) + S('M32 16l3 6 7-2-4 6 6 4-8 0-4 6-4-6-8 0 6-4-4-6 7 2z', C.green) + shine(18, 36),

  // ---------- PROTEÍNAS
  frango: S('M36 10c10 0 18 8 18 18 0 12-12 16-20 16l-12 8c2 2 2 6-2 6-2 0-3-1-4-3-2 0-4-1-4-4 0-4 4-4 6-2l8-12c0-8 2-27 10-27z', C.brownL) + S('M40 18c4 0 8 4 8 8', 'none', `stroke="${C.cream}" stroke-width="3"`),
  boi: S('M14 18c10-8 30-8 40 4 6 8 2 22-6 28-10 8-30 8-38-4-6-8-4-20 4-28z', C.red) + S('M20 26c8-4 18-2 24 4M18 38c8 2 18 2 26-4', 'none', `stroke="${C.pink}" stroke-width="3"`) + circ(46, 22, 4, C.cream),
  porco: S('M10 30c0-12 14-18 28-16s18 10 16 20c-2 12-16 16-28 14S10 42 10 30z', C.pink) + S('M18 32c0-6 8-10 16-9', 'none', `stroke="${C.cream}" stroke-width="3"`) + S('M50 40l8 8c2 2 0 5-2 4l-8-8', C.cream),
  peixe: S('M8 32c10-14 30-16 42 0-12 16-32 14-42 0z', C.sky) + S('M48 32l12-10v20z', C.teal) + circ(18, 29, 2.5, K) + S('M26 26c3 4 3 8 0 12M34 26c3 4 3 8 0 12', 'none', 'stroke-width="2"') + S('M24 20c4-6 12-8 18-2', C.teal),

  // ---------- CARBOIDRATOS / FEIJÕES
  arroz: bowl(C.teal, ell(32, 30, 22, 12, C.white) + dots([[24, 26], [30, 23], [36, 26], [42, 28], [28, 30], [20, 30], [38, 31]], C.beige, 1.6)),
  quinoa: bowl(C.teal, ell(32, 30, 22, 12, '#F1DFA8') + dots([[22, 28], [26, 24], [30, 28], [34, 24], [38, 28], [42, 26], [28, 31], [36, 31], [32, 26]], C.brownL, 1.7)),
  batata: S('M14 26c4-12 26-16 36-8 10 8 6 26-6 30-14 6-34 0-30-22z', '#D8A867') + dots([[24, 28], [38, 24], [42, 38], [28, 42]], C.brown, 1.8) + shine(20, 34),
  aipim: `<g transform="rotate(-30 32 32)">${S('M6 28c10-6 40-8 52 0l-2 6c-14 6-36 6-48 0z', C.brown)}${ell(7, 31, 3, 4, C.cream)}${S('M18 28c4 3 4 5 0 7M32 27c4 3 4 5 0 8M44 28c4 3 4 5 0 7', 'none', 'stroke-width="1.5"')}</g>`,
  feijao: bowl(C.teal, ell(32, 30, 22, 12, '#5B3A28') + dots([[24, 27], [30, 24], [36, 27], [42, 29], [26, 31], [34, 31]], C.brownL, 1.7)),
  grao: bowl(C.teal, ell(32, 30, 22, 12, C.beige) + [[22, 28], [29, 25], [36, 26], [42, 30], [26, 32], [34, 32]].map(([x, y]) => circ(x, y, 3.2, '#E7C17E', 'stroke-width="1.5"')).join('')),
  lentilha: bowl(C.teal, ell(32, 30, 22, 12, '#B5652F') + dots([[22, 28], [27, 25], [32, 28], [37, 25], [42, 29], [28, 31], [36, 31]], C.mustard, 1.8)),

  // ---------- CAFÉ
  pao: `<g transform="rotate(-12 32 32)">${ell(32, 34, 26, 15, '#E3A255')}${S('M18 30c4-4 8-6 12-6M30 28c4-4 8-6 12-6', 'none', `stroke="${C.cream}" stroke-width="3"`)}${S('M14 38c10 6 26 6 36 0', 'none', `stroke="${C.brown}" stroke-width="2"`)}</g>`,
  ovo: S('M32 6c10 0 20 16 20 30 0 12-8 22-20 22S12 48 12 36C12 22 22 6 32 6z', C.white) + shine(20, 36),
  cafe: S('M12 24h34v16c0 10-8 16-17 16S12 50 12 40z', C.red) + S('M46 28c8 0 8 12 0 12', 'none', 'stroke-width="3.5"') + ell(29, 24, 17, 4, '#5B3A28') + S('M22 16c-2-3 2-5 0-8M30 16c-2-3 2-5 0-8M38 16c-2-3 2-5 0-8', 'none', `stroke="${C.gray}" stroke-width="2.5"`) + S('M8 56h42', 'none', 'stroke-width="3"'),

  // ---------- LANCHES
  farelo: bag(C.mustard, ell(32, 36, 10, 8, C.cream) + S('M27 36l10 0M32 31v10', 'none', `stroke="${C.brownL}" stroke-width="2"`)),
  tapioca: bag(C.white, ell(32, 36, 10, 8, C.teal) + dots([[29, 34], [34, 37], [32, 33]], C.white, 1.6)),
  ricota: S('M12 26h40l-4 28H16z', C.white) + `<rect x="10" y="18" width="44" height="9" rx="3" fill="${C.teal}"/>` + S('M22 38h20', 'none', `stroke="${C.mustard}" stroke-width="5"`),
  iogp: S('M14 18h36l-4 38H18z', C.white) + `<rect x="12" y="12" width="40" height="8" rx="3" fill="${C.pink}"/>` + `<rect x="18" y="28" width="28" height="14" rx="4" fill="${C.red}"/>` + S('M26 35h12', 'none', `stroke="${C.cream}" stroke-width="3"`),
  iogn: S('M14 18h36l-4 38H18z', C.white) + `<rect x="12" y="12" width="40" height="8" rx="3" fill="${C.sky}"/>` + `<rect x="18" y="28" width="28" height="14" rx="4" fill="${C.teal}"/>` + S('M26 35h12', 'none', `stroke="${C.cream}" stroke-width="3"`),
  granola: jar('#F1DFA8', dots([[24, 30], [32, 28], [40, 32], [26, 40], [36, 42], [30, 48], [40, 50], [24, 50]], C.brown, 2.4), C.green),
  whey: S('M14 20h36v32a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z', C.tealD) + `<rect x="16" y="10" width="32" height="11" rx="3" fill="${C.mustard}"/>` + `<rect x="20" y="28" width="24" height="18" rx="3" fill="${C.cream}"/>` + S('M26 37h12M32 31v12', 'none', `stroke="${C.red}" stroke-width="3"`),
  linhaca: bowl(C.teal, ell(32, 30, 22, 12, '#7A4A2A') + dots([[22, 28], [27, 25], [32, 28], [37, 25], [42, 29], [28, 31], [36, 31]], C.brownL, 1.4)),
  sabobora: bowl(C.teal, ell(32, 30, 22, 12, C.beige) + [[22, 28, 20], [30, 25, -10], [38, 27, 30], [28, 32, 70], [38, 32, -40]].map(([x, y, r]) => ell(x, y, 3.8, 2, C.greenD, `stroke-width="1" transform="rotate(${r} ${x} ${y})"`)).join('')),

  // ---------- BÁSICOS
  alho: S('M32 10c2 6 6 8 12 12 8 6 10 18 4 26-4 6-10 8-16 8s-12-2-16-8c-6-8-4-20 4-26 6-4 10-6 12-12z', C.white) + S('M32 14v40M24 24c-6 8-6 22 2 30M40 24c6 8 6 22-2 30', 'none', 'stroke-width="2"'),
  gengibre: S('M8 38c0-6 6-8 10-6 2-6 8-8 12-4 4-6 12-6 14 0 6-2 12 2 12 8s-6 10-12 8c-2 6-10 8-14 4-4 4-12 2-12-4-6 2-10-2-10-6z', '#E1B872') + S('M20 40c4-2 8-2 12 0M36 36c4-2 8 0 10 2', 'none', 'stroke-width="2"'),
  curcuma: jar(C.orange, `<rect x="21" y="28" width="22" height="14" rx="3" fill="${C.cream}"/>` + circ(32, 35, 4, C.mustard), C.tealD),
  canela: [[-20, 26], [0, 32], [20, 38]].map(([r, x]) => `<g transform="rotate(${r} 32 32)"><rect x="${x - 4}" y="10" width="8" height="44" rx="4" fill="${C.brown}"/>${S(`M${x - 2} 12v40`, 'none', `stroke="${C.brownL}" stroke-width="2"`)}</g>`).join(''),
  cravo: [[20, 22, -30], [44, 24, 20], [32, 42, 0]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${S(`M${x} ${y}v16`, 'none', 'stroke-width="3.5"')}${circ(x, y - 2, 5, '#5B3A28')}</g>`).join(''),
  azeite: S('M24 22h16v6c6 4 8 8 8 14v12a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V42c0-6 2-10 8-14z', '#B8C94A') + `<rect x="25" y="8" width="14" height="14" rx="2" fill="${C.greenD}"/>` + S('M20 44h24', 'none', `stroke="${C.cream}" stroke-width="5"`),
  sal: S('M20 22h24l4 34H16z', C.white) + S('M20 22c0-10 24-10 24 0', C.gray) + dots([[28, 14], [32, 12], [36, 14]], K, 1.4) + S('M20 36h24', 'none', `stroke="${C.sky}" stroke-width="5"`),

  // ---------- REFEIÇÕES
  meal_cafe: circ(32, 30, 22, C.mustard) + S('M14 40h36v4c0 8-8 14-18 14S14 52 14 44z', C.red) + S('M50 44c6 0 6 8 0 8', 'none', 'stroke-width="3"') + S('M10 30h44', 'none', `stroke="${C.orange}" stroke-width="3"`),
  meal_almoco: circ(32, 34, 24, C.white) + circ(32, 34, 17, C.cream) + S('M22 30c4-6 10-6 12 0', C.green) + ell(38, 38, 7, 5, C.brownL) + circ(26, 40, 4, C.orange),
  meal_lanche: S('M32 20c-6-5-20-4-21 12-1 13 9 24 15 24 3 0 4-2 6-2s3 2 6 2c6 0 16-11 15-24-1-16-15-17-21-12z', C.greenL) + S('M32 20c0-6 2-10 5-13', 'none') + leaf(34, 14, -20) + shine(17, 33),
  meal_jantar: circ(32, 34, 24, C.white) + circ(32, 34, 17, C.cream) + S('M42 14a10 10 0 1 0 8 14 8 8 0 1 1-8-14z', C.mustard) + circ(28, 38, 6, C.red) + S('M20 34c2-4 6-4 8-2', C.green),
  meal_ceia: S('M40 6a20 20 0 1 0 16 30A16 16 0 1 1 40 6z', C.mustard) + S('M14 34h24l-3 24H17z', C.white) + `<rect x="12" y="30" width="28" height="6" rx="2" fill="${C.sky}"/>` + star(52, 52, 5, C.cream),
  snack_panqueca: ell(32, 44, 24, 9, C.white) + ell(32, 38, 18, 6, '#E3A255') + ell(32, 32, 18, 6, '#E3A255') + ell(32, 26, 18, 6, '#EDB66A') + S('M24 22c3 2 6 2 8 0', 'none', `stroke="${C.brown}" stroke-width="2"`) + ell(40, 18, 6, 3, C.yellow),
  snack_crepioca: ell(32, 44, 24, 9, C.white) + S('M10 38c0-12 44-12 44 0-6 6-38 6-44 0z', '#F3E0B0') + S('M14 36c8-4 28-4 36 0', 'none', `stroke="${C.white}" stroke-width="4"`) + dots([[22, 32], [34, 30], [42, 34]], C.mustard, 2),
  snack_iogurte: S('M10 28h44c0 16-10 28-22 28S10 44 10 28z', C.teal) + ell(32, 28, 22, 6, C.white) + dots([[22, 27], [30, 25], [38, 27]], C.brown, 2.4) + circ(42, 24, 4, C.red) + circ(24, 23, 3.5, C.red),
  snack_whey: S('M20 14h24l-3 44H23z', C.mint) + S('M20 14h24', 'none') + S('M23 28h18', 'none', `stroke="${C.white}" stroke-width="2"`) + S('M36 14l6-10', 'none', `stroke="${C.red}" stroke-width="3"`),
  dinner_shak: S('M6 34h44c0 12-10 18-22 18S6 46 6 34z', '#2B2118') + S('M50 38h10', 'none', 'stroke-width="5"') + ell(28, 34, 21, 6, C.red) + circ(20, 33, 5, C.white) + circ(20, 33, 2.4, C.mustard) + circ(36, 34, 5, C.white) + circ(36, 34, 2.4, C.mustard) + leaf(28, 30, 10),
  dinner_salada: circ(32, 36, 24, C.teal) + circ(32, 34, 19, C.greenL) + ell(25, 30, 6, 4, C.white) + ell(25, 30, 2.4, 2.4, C.mustard) + ell(39, 30, 6, 4, C.white) + ell(39, 30, 2.4, 2.4, C.mustard) + circ(32, 42, 4, C.red) + dots([[22, 40], [42, 40], [30, 24], [36, 26]], C.brown, 1.4),
  marmita: `<rect x="8" y="22" width="48" height="32" rx="6" fill="${C.white}"/>` + S('M32 22v32', 'none') + ell(20, 38, 8, 7, C.cream) + ell(44, 34, 7, 5, C.brownL) + circ(42, 44, 4, C.green) + `<rect x="6" y="14" width="52" height="10" rx="4" fill="${C.teal}"/>`,
  panela: S('M10 28h44v18c0 6-4 10-10 10H20c-6 0-10-4-10-10z', C.red) + S('M4 32h6M54 32h6', 'none', 'stroke-width="4"') + ell(32, 28, 22, 4, C.orange) + `<rect x="26" y="18" width="12" height="6" rx="2" fill="${K}"/>` + S('M20 12c-2-3 2-5 0-8M32 12c-2-3 2-5 0-8M44 12c-2-3 2-5 0-8', 'none', `stroke="${C.gray}" stroke-width="2.5"`),
  sementes: ell(32, 40, 22, 12, C.teal) + ell(32, 36, 18, 7, C.beige) + dots([[22, 35], [28, 33], [34, 36], [40, 34]], '#7A4A2A', 1.6) + ell(30, 37, 3, 1.6, C.greenD, 'stroke-width="1"'),

  gear: circ(32, 32, 20, C.mustard) + [0,45,90,135,180,225,270,315].map(a => `<rect x="28" y="4" width="8" height="10" rx="2" fill="${C.mustard}" transform="rotate(${a} 32 32)"/>`).join('') + circ(32, 32, 8, C.cream),
  calendar: `<rect x="8" y="12" width="48" height="44" rx="6" fill="${C.white}"/>` + S('M8 24h48', 'none') + `<rect x="8" y="12" width="48" height="12" rx="6" fill="${C.red}"/>` + S('M20 6v10M44 6v10', 'none', 'stroke-width="4"') + `<rect x="16" y="30" width="8" height="8" fill="${C.teal}"/><rect x="28" y="30" width="8" height="8" fill="${C.mustard}"/><rect x="40" y="30" width="8" height="8" fill="${C.teal}"/><rect x="16" y="42" width="8" height="8" fill="${C.mustard}"/><rect x="28" y="42" width="8" height="8" fill="${C.orange}"/>`,
  sun: circ(32, 32, 13, C.mustard) + [0,45,90,135,180,225,270,315].map(a => `<path d="M32 4v8" transform="rotate(${a} 32 32)" stroke-width="4"/>`).join(''),
  dice: `<rect x="10" y="10" width="44" height="44" rx="10" fill="${C.white}"/>` + dots([[22, 22], [42, 22], [32, 32], [22, 42], [42, 42]], K, 4),
  plus: circ(32, 32, 24, C.orange) + S('M32 20v24M20 32h24', 'none', `stroke="${C.cream}" stroke-width="6"`),
  check: circ(32, 32, 24, C.teal) + S('M20 33l8 8 16-18', 'none', `stroke="${C.cream}" stroke-width="6"`),
  trash: S('M16 18h32l-3 38H19z', C.gray) + S('M12 18h40M26 10h12v8H26z', 'none', 'stroke-width="3"') + S('M26 26v22M38 26v22', 'none', 'stroke-width="2.5"'),
  cloud: S('M18 48a10 10 0 0 1 0-20 14 14 0 0 1 27-4 11 11 0 0 1 3 24z', C.white) + S('M32 44V30M26 36l6-6 6 6', 'none', `stroke="${C.teal}" stroke-width="4"`),
  people: circ(24, 22, 8, C.pink) + S('M10 52c0-10 6-18 14-18s14 8 14 18z', C.teal) + circ(42, 24, 7, C.mustard) + S('M32 52c0-8 4-15 10-15s12 7 12 15z', C.orange),

  // ---------- genéricos (alimentos da casa)
  pote: S('M14 24h36l-3 30a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4z', C.white) + `<rect x="12" y="16" width="40" height="9" rx="3" fill="${C.teal}"/>` + `<rect x="19" y="32" width="26" height="14" rx="4" fill="${C.sky}"/>` + S('M25 39h14', 'none', `stroke="${C.white}" stroke-width="3"`),
  queijo: S('M6 40L40 14l18 14v20H6z', C.yellow) + S('M6 40h52', 'none') + S('M40 14v14h18', 'none') + circ(18, 48, 3, '#E2B53C') + circ(34, 34, 4, '#E2B53C') + circ(46, 44, 3, '#E2B53C'),
  parmesao: S('M10 22h44v32a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z', C.cream) + `<rect x="8" y="14" width="48" height="9" rx="3" fill="${C.red}"/>` + dots([[20, 32], [28, 36], [36, 31], [44, 36], [24, 44], [34, 46], [42, 46], [30, 52]], C.mustard, 2.4),
  manteiga: S('M8 30l10-12h38L46 30z', C.yellow) + S('M8 30h38v18H8zM46 30l10-12v18L46 48z', '#F5DD7A') + S('M12 36h30', 'none', `stroke="${C.white}" stroke-width="3"`) + `<rect x="6" y="44" width="52" height="10" rx="3" fill="${C.teal}"/>`,
  garrafa: S('M26 6h12v10c6 4 8 8 8 14v24a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V30c0-6 2-10 8-14z', '#D9A441') + `<rect x="25" y="4" width="14" height="6" rx="2" fill="${C.red}"/>` + `<rect x="18" y="30" width="28" height="14" fill="${C.cream}"/>` + S('M24 37h16', 'none', `stroke="${C.greenD}" stroke-width="3"`),
  caixinha: S('M16 18l6-10h20l6 10v38a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z', C.white) + S('M16 18h32', 'none') + `<rect x="16" y="28" width="32" height="16" fill="${C.sky}"/>` + circ(32, 36, 5, C.white),
  biscoito: `<rect x="10" y="10" width="34" height="34" rx="4" fill="#E3A255" transform="rotate(-10 27 27)"/>` + `<rect x="20" y="20" width="34" height="34" rx="4" fill="#EDB66A"/>` + dots([[27, 27], [37, 27], [47, 27], [27, 37], [37, 37], [47, 37], [27, 47], [37, 47], [47, 47]], C.brown, 1.5),
  pacote: S('M14 12h36l-2 6 2 6v28l-2 6H16l-2-6V24l2-6z', C.orange) + `<rect x="20" y="26" width="24" height="18" rx="4" fill="${C.cream}"/>` + circ(32, 35, 5, C.mustard),
  macarrao: S('M8 32h48c0 14-10 22-24 22S8 46 8 32z', C.teal) + S('M12 32c4-10 8 4 12-6s8 4 12-6 8 4 12-6 6 6 6 6', 'none', `stroke="${C.yellow}" stroke-width="4"`) + S('M14 30c6-6 10 2 16-4s10 2 16-4', 'none', `stroke="#E9C24A" stroke-width="3"`),
  lata: `<rect x="16" y="12" width="32" height="44" rx="4" fill="${C.gray}"/>` + ell(32, 12, 16, 4, C.white) + `<rect x="16" y="24" width="32" height="20" fill="${C.red}"/>` + S('M22 34h20', 'none', `stroke="${C.cream}" stroke-width="3"`),
  frasco: S('M18 20h28v32a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z', '#E9C46A') + `<rect x="16" y="10" width="32" height="11" rx="3" fill="${C.greenD}"/>` + `<rect x="22" y="30" width="20" height="14" rx="3" fill="${C.cream}"/>`,
  copo: S('M16 10h32l-4 46H20z', C.white) + S('M18 26h28l-3 28H21z', C.orange, 'stroke="none"') + S('M16 10h32l-4 46H20z', 'none'),

  // ---------- CATEGORIAS / LOCAIS / UI
  cat_fruta: '', cat_folha: '', cat_legume: '', cat_prot: '', cat_carbo: '', cat_grao: '', cat_cafe: '', cat_lanche: '', cat_basico: '',
  loc_gel: `<rect x="14" y="6" width="36" height="52" rx="6" fill="${C.mint}"/>` + S('M14 26h36', 'none') + S('M20 14v6M20 32v10', 'none', 'stroke-width="3.5"') + `<rect x="18" y="56" width="6" height="4" fill="${K}"/><rect x="40" y="56" width="6" height="4" fill="${K}"/>`,
  loc_frz: `<rect x="12" y="10" width="40" height="46" rx="6" fill="${C.sky}"/>` + S('M32 18v30M19 25l26 16M45 25L19 41', 'none', `stroke="${C.white}" stroke-width="3"`),
  loc_desp: `<rect x="10" y="8" width="44" height="50" rx="4" fill="${C.brownL}"/>` + S('M10 26h44M10 42h44', 'none') + `<rect x="16" y="14" width="8" height="12" fill="${C.red}"/><rect x="28" y="16" width="10" height="10" fill="${C.mustard}"/><rect x="18" y="30" width="12" height="12" fill="${C.cream}"/><rect x="36" y="32" width="10" height="10" fill="${C.teal}"/>`,
  water: S('M18 10h28l-4 46H22z', C.sky) + S('M20 24h24', 'none') + S('M21 26h22l-3 28H24z', '#4FB3D1', 'stroke="none"'),
  water_empty: S('M18 10h28l-4 46H22z', C.white),
  cart: S('M4 12h10l8 30h28l6-22H18', 'none', 'stroke-width="4"') + S('M18 20h38l-6 22H22z', C.mustard) + circ(26, 52, 5, C.red) + circ(46, 52, 5, C.red),
  basket: S('M8 26h48l-6 30H14z', C.mustard) + S('M18 26l8-16M46 26l-8-16', 'none', 'stroke-width="4"') + S('M20 34v14M32 34v14M44 34v14', 'none', 'stroke-width="2"') + circ(24, 22, 6, C.red) + leaf(34, 22, -30),
};
for (const k of Object.keys(ICONS)) if (ICONS[k] === '') delete ICONS[k];
Object.assign(ICONS, {
  cat_fruta: ICONS.maca, cat_folha: ICONS.alface, cat_legume: ICONS.cenoura, cat_prot: ICONS.frango,
  cat_carbo: ICONS.arroz, cat_grao: ICONS.feijao, cat_cafe: ICONS.ovo, cat_lanche: ICONS.iogp, cat_basico: ICONS.alho,
});

function star(cx, cy, r, fill) {
  const p = [];
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 4 * i, rr = i % 2 ? r * .35 : r;
    p.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `<path d="M${p.join('L')}z" fill="${fill}"/>`;
}

// alimentos cadastrados pelo usuário usam um ícone da galeria
const ALIAS = {};
export const setAlias = (id, ic) => { ALIAS[id] = ic; };
export const GALLERY = ['pote', 'queijo', 'parmesao', 'manteiga', 'garrafa', 'caixinha', 'copo', 'biscoito', 'pacote', 'macarrao', 'lata', 'frasco',
  'pao', 'ovo', 'maca', 'banana', 'tomate', 'cenoura', 'frango', 'peixe', 'arroz', 'feijao', 'iogp', 'granola'];
export function icon(id, cls = '') {
  const body = ICONS[ALIAS[id]] || ICONS[id] || ICONS.basket;
  return `<svg class="ic ${cls}" viewBox="0 0 64 64" aria-hidden="true"><g stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}

// Mascote: robô-chef retrô "Rô".
export function robot(mood = 'happy', cls = '') {
  const eyes = mood === 'wink'
    ? `<circle cx="40" cy="44" r="5" fill="${C.cream}"/><circle cx="40" cy="44" r="2.5" fill="${K}"/><path d="M54 44h10" stroke="${K}" stroke-width="3"/>`
    : `<circle cx="40" cy="44" r="5" fill="${C.cream}"/><circle cx="40" cy="44" r="2.5" fill="${K}"/><circle cx="60" cy="44" r="5" fill="${C.cream}"/><circle cx="60" cy="44" r="2.5" fill="${K}"/>`;
  const mouth = mood === 'oh' ? `<circle cx="50" cy="56" r="3.5" fill="${K}"/>` : `<path d="M42 54q8 7 16 0" fill="none" stroke="${K}" stroke-width="3"/>`;
  return `<svg class="robot ${cls}" viewBox="0 0 100 120" aria-hidden="true"><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M30 18c0-12 40-12 40 0 8-2 12 6 6 12H24c-6-6-2-14 6-12z" fill="${C.white}"/>
    <rect x="26" y="28" width="48" height="6" rx="2" fill="${C.white}"/>
    <rect x="22" y="34" width="56" height="34" rx="14" fill="${C.teal}"/>
    <rect x="30" y="38" width="40" height="24" rx="10" fill="${C.tealD}"/>
    ${eyes}${mouth}
    <circle cx="20" cy="50" r="4" fill="${C.orange}"/><circle cx="80" cy="50" r="4" fill="${C.orange}"/>
    <rect x="44" y="68" width="12" height="6" fill="${C.gray}"/>
    <path d="M28 74h44l-4 32H32z" fill="${C.orange}"/>
    <circle cx="50" cy="88" r="7" fill="${C.mustard}"/><path d="M47 88h6M50 85v6" stroke="${K}" stroke-width="2"/>
    <path d="M28 80c-10 2-14 10-12 18" fill="none" stroke-width="5"/><circle cx="16" cy="100" r="5" fill="${C.gray}"/>
    <path d="M72 80c10 2 14 10 12 18" fill="none" stroke-width="5"/><circle cx="84" cy="100" r="5" fill="${C.gray}"/>
    <path d="M38 106l-4 10h10l2-10M54 106l2 10h10l-4-10" fill="${C.gray}"/>
  </g></svg>`;
}

export function starburst(fill = C.mustard, cls = 'burst') {
  const p = [];
  for (let i = 0; i < 24; i++) {
    const a = Math.PI / 12 * i, r = i % 2 ? 22 : 48;
    p.push(`${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M${p.join('L')}z" fill="${fill}"/></svg>`;
}

export const COLORS = C;
