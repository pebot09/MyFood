// Motor do app: estrutura da semana, geração do cardápio, simulação de estoque e lista de compras.
import { OPTS } from './custom.js';
import { F, FOODS, FRUITS, LEAVES, LEAF_BASE, LEAF_FLAVOR, DRESSING, VEGS, PROTS, CARBS, GRAINS, BASICS, SNACKS, LIGHT } from './data.js';

// ---------- datas (sempre em horário local, formato AAAA-MM-DD)
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const todayISO = () => iso(new Date());
export const weekStart = (s, shopDay) => addDays(s, -((parse(s).getDay() - shopDay + 7) % 7));

// ---------- aleatório reproduzível
export function rngFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- validade
const NO_FREEZE = ['fruta', 'folha'];
export const lifeAt = (food, loc) => food.life[loc] || Math.max(food.life.gel, food.life.desp, food.life.frz);
const lifeDefault = food => lifeAt(food, food.loc);
const canFreeze = food => !NO_FREEZE.includes(food.cat) && food.life.frz > 0;
export function bestLoc(food, days) {
  if (lifeAt(food, food.loc) >= days) return food.loc;
  if (canFreeze(food) && food.life.frz >= days) return 'frz';
  return food.loc;
}

// ---------- estrutura da semana (dia 0 = dia da compra grande)
export function structure(st) {
  const hf = st.hfDay < 0 ? -1 : (st.hfDay - st.shopDay + 7) % 7;
  const useHf = hf > 0 && hf < 6;
  const windows = useHf ? [{ s: 0, e: hf, t: 0 }, { s: hf + 1, e: 6, t: hf }] : [{ s: 0, e: 6, t: 0 }];
  const segs = [];
  for (const w of windows) {
    const n = w.e - w.s + 1, h = Math.ceil(n / 2);
    segs.push({ s: w.s, e: w.s + h - 1, t: w.t });
    if (n > 1) segs.push({ s: w.s + h, e: w.e, t: w.t });
  }
  const L = Math.max(1, Math.min(4, st.batchDays | 0));
  const batches = [];
  for (let s = 0; s < 7; s += L) batches.push({ s, e: Math.min(6, s + L - 1) });
  // jantares leves: preferir o 2º dia de cada marmita, depois dias sem cozinhar
  const cand = batches.filter(b => b.e > b.s).map(b => b.e);
  for (let d = 0; d < 7; d++) if (!cand.includes(d) && !batches.some(b => b.s === d)) cand.push(d);
  for (let d = 0; d < 7; d++) if (!cand.includes(d)) cand.push(d);
  const nLight = st.light.length ? Math.max(0, Math.min(7, st.lightDinners | 0)) : 0;
  const lightDays = new Set(cand.slice(0, nLight));
  return { hf: useHf ? hf : -1, segs, batches, lightDays };
}

export function tripsFor(S, t0) {
  const trips = [{ t: Math.max(0, t0), now: t0 > 0 }];
  if (S.hf > 0 && S.hf > t0) trips.push({ t: S.hf, hf: true });
  return trips;
}

// ---------- refeições de um dia
const segIdx = (plan, d) => plan.segs.findIndex(s => d >= s.s && d <= s.e);
const batchIdx = (plan, d) => plan.batches.findIndex(b => d >= b.s && d <= b.e);
const durable = (a, b) => (lifeDefault(F[a]) >= lifeDefault(F[b]) ? a : b);

export function dayMeals(plan, d, people = 1) {
  const P = people;
  const si = segIdx(plan, d), bi = batchIdx(plan, d);
  const fr = plan.fr[si], b = plan.bt[bi], bs = plan.batches[bi].s;
  const it = (f, q, fd = d, slot = null, grp = null) => ({ f, q: q * P, fd, slot, grp });
  const [la, lb] = plan.fo[si];
  const salad = () => [
    it(la, lb ? 20 : 40, d, { k: 'fo', i: si, j: 0 }, 'salada'),
    ...(lb ? [it(lb, 20, d, { k: 'fo', i: si, j: 1 }, 'salada')] : []),
    it('limao', 0.25, d, null, 'salada'),
    it('azeite', 5, d, null, 'salada'),
  ];
  const out = [];
  // opção da casa (troca de refeição)
  const alt = key => {
    const o = OPTS[plan.x?.[`${d}-${key}`]];
    if (!o) return null;
    const items = [];
    for (const [f, q] of o.items) {
      if (f === '@salada') items.push(...salad());
      else if (f === '@fruta') items.push(it(fr, F[fr].por * q, d, { k: 'fr', i: si }));
      else if (f === '@legumes') items.push(it(b.l1, 50 * q, bs, { k: 'bt', i: bi, f: 'l1' }), it(b.l2, 50 * q, bs, { k: 'bt', i: bi, f: 'l2' }));
      else if (f === '@proteina') items.push(it(b.p, 100 * q, bs, { k: 'bt', i: bi, f: 'p' }));
      else if (f === '@carbo') items.push(it(b.c, F[b.c].por * q, bs, { k: 'bt', i: bi, f: 'c' }));
      else if (f === '@feijao') items.push(it(plan.gr, F[plan.gr].por * q, 0, { k: 'gr' }));
      else if (F[f]) items.push(it(f, q));
    }
    return { key, name: o.n, ic: o.ic || null, items, how: o.how || '', fora: !o.ok, opt: o.id, slot: { k: 'meal', d, m: key } };
  };
  const add = (m) => out.push(alt(m.key) || m);

  add({ key: 'cafe', items: [it(fr, F[fr].por, d, { k: 'fr', i: si }), it('pao', 1), it('ovo', 2), it('cafe', 10)],
    how: 'Fruta + pão francês + 2 ovos mexidos + café sem açúcar.', slot: { k: 'meal', d, m: 'cafe' } });

  const lunch = () => [
    ...salad(),
    it(b.l1, 50, bs, { k: 'bt', i: bi, f: 'l1' }),
    it(b.l2, 50, bs, { k: 'bt', i: bi, f: 'l2' }),
    it(b.p, 100, bs, { k: 'bt', i: bi, f: 'p' }),
    it(b.c, F[b.c].por, bs, { k: 'bt', i: bi, f: 'c' }),
    it(plan.gr, F[plan.gr].por, 0, { k: 'gr' }),
  ];
  out.push({ key: 'almoco', items: lunch(), marmita: bi, how: `Salada de 2 folhas à vontade + marmita: legumes, proteína, carboidrato e feijão. ${DRESSING}` });

  const sn = SNACKS[plan.sn[d]] || SNACKS.iogurte;
  const sItems = sn.items.map(([f, q]) => it(f, q));
  if (sn.fruta) sItems.push(it(fr, F[fr].por, d, { k: 'fr', i: si }));
  add({ key: 'lanche', name: sn.n, ic: sn.ic, items: sItems, how: sn.how, slot: { k: 'meal', d, m: 'lanche' } });

  const dn = plan.dn[d];
  if (dn === 'm' || !LIGHT[dn]) {
    add({ key: 'jantar', items: lunch(), marmita: bi, how: `Igual ao almoço: salada + mais uma marmita. ${DRESSING}`, slot: { k: 'meal', d, m: 'jantar' } });
  } else {
    const lv = durable(b.l1, b.l2);
    const items = dn === 'shak'
      ? [it('ovo', 2), it('tomate', 100), it(lv, 50), ...salad(), it('linhaca', 10), it('sabobora', 10)]
      : [...salad(), it(b.l1, 50), it(b.l2, 50), it('ovo', 2), it('linhaca', 10), it('sabobora', 10)];
    add({ key: 'jantar', name: LIGHT[dn].n, ic: LIGHT[dn].ic, items, how: `${LIGHT[dn].how} ${DRESSING}`, slot: { k: 'meal', d, m: 'jantar' } });
  }

  add({ key: 'ceia', items: [it('iogn', 1), it('granola', 15)], how: '1 iogurte natural desnatado com 1 colher de granola.', slot: { k: 'meal', d, m: 'ceia' } });
  return out;
}

// quanto da marmita o jantar de um dia usa
function dinnerCounts(plan, x) {
  const dn = plan.dn[x];
  const o = dn === 'x' ? OPTS[plan.x?.[`${x}-jantar`]] : null;
  if (dn === 'm' || (dn === 'x' && !o)) return { p: 1, c: 1, l: 1, g: 1 };
  const r = { p: 0, c: 0, l: 0, g: 0 };
  if (o) for (const [f, q] of o.items) {
    if (f === '@proteina') r.p += q; else if (f === '@carbo') r.c += q; else if (f === '@legumes') r.l += q; else if (f === '@feijao') r.g += q;
  }
  return r;
}

// O que cozinhar num dia (marmita e feijão da semana)
export function cookPlan(plan, d, people = 1) {
  const res = [];
  const bi = plan.batches.findIndex(b => b.s === d);
  if (bi >= 0) {
    const bt = plan.batches[bi], b = plan.bt[bi];
    const n = { p: 0, c: 0, l: 0 };
    for (let x = bt.s; x <= bt.e; x++) {
      const dc = dinnerCounts(plan, x);
      n.p += 1 + dc.p; n.c += 1 + dc.c; n.l += 1 + dc.l;
    }
    const portions = n.c * people;
    res.push({ kind: 'marmita', portions, days: bt.e - bt.s + 1, items: [
      { f: b.p, q: 100 * n.p * people }, { f: b.c, q: F[b.c].por * n.c * people },
      { f: b.l1, q: 50 * n.l * people }, { f: b.l2, q: 50 * n.l * people }] });
  }
  if (d === 0) {
    let n = 0;
    for (let x = 0; x < 7; x++) n += 1 + dinnerCounts(plan, x).g;
    res.push({ kind: 'grao', portions: n * people, items: [{ f: plan.gr, q: F[plan.gr].por * n * people }] });
  }
  return res;
}

// ---------- simulador de estoque
// lote: { f, q, exp (dia relativo), av (disponível a partir do dia), loc, id?, bought? }
export class Sim {
  constructor(lots, trips, t0) {
    this.lots = lots.map(l => ({ ...l }));
    this.trips = trips; this.t0 = Math.max(0, t0);
    this.buy = {};
  }
  _lots(f, fd) { return this.lots.filter(l => l.f === f && l.q > 1e-6 && l.av <= fd && l.exp >= fd).sort((a, b) => a.exp - b.exp); }
  avail(f, fd) { return this._lots(f, Math.max(fd, this.t0)).reduce((s, l) => s + l.q, 0); }
  minExp(f, fd) { const l = this._lots(f, Math.max(fd, this.t0)); return l.length ? l[0].exp : Infinity; }
  tripFor(f, fd) {
    const food = F[f];
    fd = Math.max(fd, this.t0);
    const valid = this.trips.filter(tr => tr.t <= fd && (tr.t < fd || tr === this.trips[0]) && (!tr.hf || food.store === 'hf'));
    if (!valid.length) return this.trips[0].t;
    // hortifruti que estraga rápido: compra o mais perto possível do uso
    if (food.store === 'hf' && lifeDefault(food) <= 7 && !canFreeze(food)) return valid[valid.length - 1].t;
    for (const tr of valid) if (lifeDefault(food) >= fd - tr.t) return tr.t;
    return valid[valid.length - 1].t;
  }
  consume(f, q, fd) {
    fd = Math.max(fd, this.t0);
    const food = F[f];
    let need = q;
    for (const l of this._lots(f, fd)) {
      const take = Math.min(l.q, need);
      l.q -= take; need -= take;
      if (food.open) l.exp = Math.min(l.exp, fd + food.open);
      if (need <= 1e-6) return;
    }
    const t = this.tripFor(f, fd);
    const n = Math.ceil((need - 1e-6) / food.pack);
    (this.buy[t] ||= {})[f] = (this.buy[t][f] || 0) + n;
    const loc = bestLoc(food, fd - t);
    const lot = { f, q: n * food.pack - need, av: t, exp: t + lifeAt(food, loc), loc, bought: true };
    if (food.open) lot.exp = Math.min(lot.exp, fd + food.open);
    this.lots.push(lot);
  }
}

// estoque real -> lotes relativos à semana
export function relLots(stock, ws) {
  return stock.filter(s => s.q > 0).map(s => ({ f: s.f, q: s.q, loc: s.loc, exp: diff(ws, s.exp), av: -999, id: s.id }));
}

// ---------- histórico (para variar ao longo das semanas)
export function planCounts(plan) {
  const c = {};
  const add = f => { if (f) c[f] = (c[f] || 0) + 1; };
  plan.fr.forEach(add); plan.fo.flat().forEach(add); add(plan.gr);
  plan.bt.forEach(b => [b.p, b.c, b.l1, b.l2].forEach(add));
  plan.sn.forEach(add);
  return c;
}
function recentCounts(hist, ws) {
  const c = {};
  for (const h of hist) {
    const age = diff(h.ws, ws) / 7;
    if (age < 1 || age > 4) continue;
    const w = age <= 1 ? 1 : age <= 2 ? .7 : .4;
    for (const [f, n] of Object.entries(h.c)) c[f] = (c[f] || 0) + n * w;
  }
  return c;
}

// ---------- geração do cardápio
export const PLAN_V = 4;
export function generate({ ws, st, lots, hist = [], seed, t0 = 0 }) {
  const S = structure(st);
  const rnd = rngFrom(seed);
  const P = st.people;
  const plan = { v: PLAN_V, ws, seed, segs: S.segs, batches: S.batches, fr: [], fo: [], bt: [], gr: null, sn: Array(7).fill(null), dn: Array(7).fill('m'), x: {}, done: {} };
  let li = 0;
  for (let d = 0; d < 7; d++) if (S.lightDays.has(d)) plan.dn[d] = st.light[li++ % st.light.length];

  // opções da casa: espalha ao longo da semana, até o limite de cada uma
  for (const o of Object.values(OPTS)) {
    if (!o.on || !(o.max > 0) || !['cafe', 'lanche', 'jantar', 'ceia'].includes(o.meal)) continue;
    const m = Math.min(7, o.max), step = 7 / m, off = rnd() * step;
    for (let k = 0; k < m; k++) {
      let d = Math.floor(off + k * step) % 7, tries = 0;
      while (plan.x[`${d}-${o.meal}`] && tries < 7) { d = (d + 1) % 7; tries++; }
      if (tries < 7) plan.x[`${d}-${o.meal}`] = o.id;
    }
  }
  for (let d = 0; d < 7; d++) if (plan.x[`${d}-jantar`]) plan.dn[d] = 'x';

  const sim = new Sim(lots, tripsFor(S, t0), t0);
  const used = {};
  const recent = recentCounts(hist, ws);
  const use = f => { used[f] = (used[f] || 0) + 1; };

  const score = (f, need, fd, lastDay) => {
    const food = F[f];
    let s = rnd() * 14;
    const av = sim.avail(f, fd);
    if (av >= need) s += 60; else if (av > 0) s += 30 * av / need;
    if (av > 0 && sim.minExp(f, fd) <= lastDay + 2) s += 20; // use primeiro o que vence
    if (av < need) {
      const t = sim.tripFor(f, fd);
      const keeps = lifeDefault(food) >= lastDay - t || (canFreeze(food) && food.life.frz >= lastDay - t);
      if (!keeps) return -1e9;
      // embalagem grande demais para o que vai usar e estraga rápido = desperdício
      const n = Math.ceil((need - av) / food.pack), waste = n * food.pack - (need - av);
      if (lifeDefault(food) <= 7 && !canFreeze(food)) s -= 30 * waste / food.pack;
    }
    s -= (recent[f] || 0) * 18;
    s -= (used[f] || 0) * 30;
    return s;
  };
  // Poucos itens diferentes por semana (cada item novo = uma embalagem inteira).
  // A variedade vem do rodízio entre as semanas.
  // semana começando no meio (primeiro uso): menos itens ainda
  const part = (7 - Math.max(0, t0)) / 7;
  const CAP = Object.fromEntries(Object.entries({ legume: 3, folha: 3, fruta: 2, prot: 2, carbo: 2 }).map(([k, v]) => [k, Math.max(1, Math.round(v * part))]));
  const inStock0 = new Set(lots.filter(l => l.q > 0).map(l => l.f));
  const bought = {};
  const reg = (f, active) => { use(f); if (active && !inStock0.has(f)) (bought[F[f].cat] ||= new Set()).add(f); };
  let lastScore = 0;
  const pickC = (cands, need, fd, lastDay, avoid, active) => {
    const cat = F[cands[0]].cat, set = bought[cat] || new Set();
    if (active && CAP[cat] && set.size >= CAP[cat]) {
      const r = cands.filter(f => set.has(f) || inStock0.has(f));
      if (r.length) { const best = pick(r, need, fd, lastDay, avoid); if (lastScore > -1e8) return best; }
    }
    return pick(cands, need, fd, lastDay, avoid);
  };
  const pick = (cands, need, fd, lastDay, avoid = []) => {
    let best = null, bs = -Infinity;
    for (const f of cands) {
      let s = score(f, need, fd, lastDay);
      if (avoid.includes(f)) s -= 45;
      if (s > bs) { bs = s; best = f; }
    }
    lastScore = bs;
    return best;
  };

  // feijão da semana
  plan.gr = pick(GRAINS, F.feijao.por * P * 10, 0, 0, GRAINS.filter(g => (recent[g] || 0) >= 0.9));
  use(plan.gr);

  for (let d = 0; d < 7; d++) {
    S.segs.forEach((sg, i) => {
      if (sg.s !== d) return;
      const days = sg.e - sg.s + 1;
      const prevFr = plan.fr[i - 1], prevFo = plan.fo[i - 1] || [], act = sg.e >= t0;
      plan.fr[i] = pickC(FRUITS, 150 * P * days * 1.4, sg.s, sg.e, [prevFr], act); reg(plan.fr[i], act);
      const need = 20 * P * days * 1.6;
      let la = pickC(LEAF_BASE, need, sg.s, sg.e, [prevFo[0]], act);
      if (lastScore < -1e8) la = pickC(LEAVES, need, sg.s, sg.e, [prevFo[0]], act);
      reg(la, act);
      let lb = pickC(LEAF_FLAVOR.filter(x => x !== la), need, sg.s, sg.e, [prevFo[1]], act);
      if (lastScore < -1e8) lb = pickC(LEAVES.filter(x => x !== la), need, sg.s, sg.e, [prevFo[1]], act);
      if (lastScore < -1e8) lb = null; else reg(lb, act);
      plan.fo[i] = [la, lb];
    });
    S.batches.forEach((bt, i) => {
      if (bt.s !== d) return;
      let portions = 0;
      for (let x = bt.s; x <= bt.e; x++) portions += 1 + dinnerCounts(plan, x).p;
      const prev = plan.bt[i - 1] || {};
      const act = bt.e >= t0;
      const p = pickC(PROTS, 100 * P * portions, d, d, [prev.p], act); reg(p, act);
      const c = pickC(CARBS, 100 * P * portions, d, d, [prev.c], act); reg(c, act);
      const l1 = pickC(VEGS, 50 * P * portions, d, bt.e, [prev.l1, prev.l2], act); reg(l1, act);
      const l2 = pickC(VEGS.filter(v => v !== l1), 50 * P * portions, d, bt.e, [prev.l1, prev.l2], act); reg(l2, act);
      plan.bt[i] = { p, c, l1, l2 };
    });
    // lanche: soma o que já tem em casa, evita repetir no dia seguinte
    let best = null, bs = -Infinity;
    for (const key of (plan.x[`${d}-lanche`] ? [] : st.snacks.length ? st.snacks : ['iogurte'])) {
      let s = rnd() * 12 - (used[key] || 0) * 15 - (recent[key] || 0) * 2;
      if (plan.sn[d - 1] === key) s -= 60;
      for (const [f, q] of SNACKS[key].items) { const av = sim.avail(f, d); if (av >= q * P) s += 18; else if (av > 0) s += 8; }
      if (s > bs) { bs = s; best = key; }
    }
    plan.sn[d] = best || plan.sn[d - 1] || 'iogurte'; if (best) use(best);

    if (d >= t0) for (const m of dayMeals(plan, d, P)) for (const it of m.items) sim.consume(it.f, it.q, it.fd);
  }
  return plan;
}

// ---------- simulação para lista de compras
export function simulate(plan, st, lots, t0) {
  const S = structure(st);
  const sim = new Sim(lots, tripsFor(S, t0), t0);
  for (let d = Math.max(0, t0); d < 7; d++) {
    for (const m of dayMeals(plan, d, st.people)) {
      if (plan.done[`${d}-${m.key}`]) continue;
      for (const it of m.items) sim.consume(it.f, it.q, it.fd);
    }
  }
  // temperos e básicos: entram quando estão acabando
  const t = sim.trips[0].t;
  for (const f of [...BASICS, ...FOODS.filter(x => x.always).map(x => x.id)]) {
    if (sim.avail(f, t) < F[f].pack * 0.15) {
      (sim.buy[t] ||= {})[f] = (sim.buy[t][f] || 0) + 1;
      sim.lots.push({ f, q: F[f].pack, av: t, exp: t + lifeAt(F[f], F[f].loc), loc: F[f].loc, bought: true });
    }
  }
  return sim;
}

// o que vai sobrar comprado e pode estragar
export function leftovers(sim) {
  return sim.lots.filter(l => l.bought && l.q > Math.max(F[l.f].por, F[l.f].pack * 0.2) && l.exp < 10 && F[l.f].m !== 'count')
    .map(l => ({ f: l.f, q: l.q, exp: l.exp, loc: l.loc }));
}

// projeção do estoque no início da próxima semana
export function projectNext(sim) {
  return sim.lots.filter(l => l.q > 1e-3).map(l => ({ ...l, exp: l.exp - 7, av: Math.min(l.av - 7, -1) }));
}

export const SLOT_OPTIONS = { fr: FRUITS, fo: LEAVES, gr: GRAINS, p: PROTS, c: CARBS, l1: VEGS, l2: VEGS };
