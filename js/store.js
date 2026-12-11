// Estado do app, salvo no navegador (localStorage) + backup no GitHub.
import { DEFAULT_SETTINGS, F } from './data.js';
import { syncCustom } from './custom.js';
import { todayISO, addDays, weekStart, generate, PLAN_V, relLots, planCounts, simulate, projectNext, diff, lifeAt } from './engine.js';

const KEY = 'myfood:v1';
const GH_KEY = 'myfood:github'; // token fica só neste aparelho, nunca vai no backup

const blank = () => ({
  settings: { ...DEFAULT_SETTINGS },
  stock: [],        // { id, f, q, loc, exp, add }
  plans: {},        // semana (AAAA-MM-DD) -> cardápio
  hist: [],         // { ws, c: { alimento: vezes } }
  water: {},        // data -> copos
  cart: {},         // compra -> { alimento: pacotes marcados }
  extras: {},       // compra -> { alimento: pacotes }
  foods: [],        // alimentos cadastrados por você
  options: [],      // opções da casa (trocas de refeição)
  onboarded: false,
  updated: 0,
});

export let state = load();
syncCustom(state);
let listeners = [];
export const onChange = fn => listeners.push(fn);

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.settings) return { ...blank(), ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings } };
  } catch (e) { /* ignora */ }
  return blank();
}

export function save(silent = false) {
  state.updated = Date.now();
  localStorage.setItem(KEY, JSON.stringify(state));
  if (!silent) listeners.forEach(fn => fn());
  scheduleBackup();
}

export function replaceState(s) {
  state = { ...blank(), ...s, settings: { ...DEFAULT_SETTINGS, ...(s.settings || {}) } };
  syncCustom(state);
  save();
}

export const uid = () => Math.random().toString(36).slice(2, 9);

// ---------- semanas
export const curWeek = () => weekStart(todayISO(), state.settings.shopDay);
export const nextWeek = () => addDays(curWeek(), 7);
export const todayIdx = ws => diff(ws, todayISO());

export function ensurePlan(ws, force = false) {
  const st = state.settings;
  const cw = curWeek();
  // cardápio de versão antiga do app: refaz mantendo o que já foi comido
  if (state.plans[ws] && state.plans[ws].v !== PLAN_V) force = true;
  if (!force && state.plans[ws]) return state.plans[ws];
  // guarda histórico das semanas anteriores
  for (const [w, p] of Object.entries(state.plans)) {
    if (w < cw && !state.hist.some(h => h.ws === w)) state.hist.push({ ws: w, c: planCounts(p) });
  }
  state.hist = state.hist.filter(h => diff(h.ws, cw) <= 35);
  for (const w of Object.keys(state.plans)) if (w < cw) delete state.plans[w];

  let lots, t0;
  if (ws === cw) {
    lots = relLots(state.stock, ws); t0 = todayIdx(ws);
  } else {
    const cur = ensurePlan(cw);
    lots = projectNext(simulate(cur, st, relLots(state.stock, cw), todayIdx(cw)));
    t0 = 0;
  }
  const hist = [...state.hist];
  if (ws !== cw && state.plans[cw]) hist.push({ ws: cw, c: planCounts(state.plans[cw]) });
  const old = state.plans[ws];
  const plan = generate({ ws, st, lots, hist, seed: (Math.random() * 1e9) | 0, t0 });
  if (old && force) {
    // mantém as refeições já marcadas como feitas nos dias que passaram
    for (const [k, v] of Object.entries(old.done)) if (+k.split('-')[0] <= t0) plan.done[k] = v;
  }
  state.plans[ws] = plan;
  save(true);
  return plan;
}

export function shoppingSim(ws) {
  const cw = curWeek();
  const plan = ensurePlan(ws);
  if (ws === cw) return simulate(plan, state.settings, relLots(state.stock, ws), todayIdx(ws));
  const cur = ensurePlan(cw);
  const lots = projectNext(simulate(cur, state.settings, relLots(state.stock, cw), todayIdx(cw)));
  return simulate(plan, state.settings, lots, 0);
}

// ---------- estoque real
export function addStock(f, q, loc, expISO) {
  const food = F[f];
  loc = loc || food.loc;
  const exp = expISO || addDays(todayISO(), lifeAt(food, loc));
  state.stock.push({ id: uid(), f, q, loc, exp, add: todayISO() });
}

// tira do estoque (o que vence primeiro sai primeiro); devolve o que foi tirado
export function takeStock(f, q) {
  const taken = [];
  const lots = state.stock.filter(s => s.f === f && s.q > 0).sort((a, b) => a.exp.localeCompare(b.exp));
  for (const l of lots) {
    if (q <= 1e-6) break;
    const t = Math.min(l.q, q);
    l.q -= t; q -= t;
    taken.push({ id: l.id, f, q: t, loc: l.loc, exp: l.exp });
    if (F[f].open) {
      const oe = addDays(todayISO(), F[f].open);
      if (oe < l.exp) l.exp = oe;
    }
  }
  state.stock = state.stock.filter(s => s.q > 1e-6);
  return taken;
}

export function giveBack(taken) {
  for (const t of taken) {
    const l = state.stock.find(s => s.id === t.id);
    if (l) l.q += t.q; else state.stock.push({ id: t.id, f: t.f, q: t.q, loc: t.loc, exp: t.exp, add: todayISO() });
  }
}

// define o total de um alimento num local (editor do estoque)
export function setStockTotal(f, loc, total, newLoc) {
  const lots = state.stock.filter(s => s.f === f && s.loc === loc).sort((a, b) => a.exp.localeCompare(b.exp));
  let cur = lots.reduce((s, l) => s + l.q, 0);
  if (total < cur) {
    let rm = cur - total;
    for (const l of lots) { const t = Math.min(l.q, rm); l.q -= t; rm -= t; }
  } else if (total > cur) {
    if (lots.length) lots[lots.length - 1].q += total - cur;
    else addStock(f, total, loc);
  }
  if (newLoc && newLoc !== loc) {
    const food = F[f];
    for (const l of state.stock) if (l.f === f && l.loc === loc) {
      l.loc = newLoc;
      l.exp = addDays(todayISO(), lifeAt(food, newLoc));
    }
  }
  state.stock = state.stock.filter(s => s.q > 1e-6);
}

// ---------- backup no GitHub (arquivo JSON num branch separado)
export function ghConf() {
  try { return { owner: 'pebot09', repo: 'myfood', branch: 'backup', path: 'backup/myfood.json', token: '', auto: true, last: 0, ...JSON.parse(localStorage.getItem(GH_KEY) || '{}') }; }
  catch { return { owner: 'pebot09', repo: 'myfood', branch: 'backup', path: 'backup/myfood.json', token: '', auto: true, last: 0 }; }
}
export const setGh = c => localStorage.setItem(GH_KEY, JSON.stringify({ ...ghConf(), ...c }));

async function gh(method, url, body) {
  const c = ghConf();
  const r = await fetch(`https://api.github.com/repos/${c.owner}/${c.repo}${url}`, {
    method,
    headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status}`);
  return r.status === 204 ? {} : r.json();
}
const b64enc = s => { const b = new TextEncoder().encode(s); let t = ''; b.forEach(x => (t += String.fromCharCode(x))); return btoa(t); };
const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, '')), c => c.charCodeAt(0)));

async function ensureBranch(c) {
  if (await gh('GET', `/git/ref/heads/${c.branch}`)) return;
  const repo = await gh('GET', '');
  if (!repo) throw new Error('Repositório não encontrado (confira o token)');
  const base = await gh('GET', `/git/ref/heads/${repo.default_branch}`);
  if (!base) throw new Error('Repositório sem commits');
  await gh('POST', '/git/refs', { ref: `refs/heads/${c.branch}`, sha: base.object.sha });
}

export async function backupNow() {
  const c = ghConf();
  if (!c.token) throw new Error('Falta o token do GitHub');
  await ensureBranch(c);
  const cur = await gh('GET', `/contents/${c.path}?ref=${c.branch}`);
  const data = JSON.stringify(state, null, 1);
  await gh('PUT', `/contents/${c.path}`, {
    message: `backup ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    content: b64enc(data), branch: c.branch, ...(cur ? { sha: cur.sha } : {}),
  });
  setGh({ last: Date.now() });
  dirty = false;
}

export async function restoreNow() {
  const c = ghConf();
  if (!c.token) throw new Error('Falta o token do GitHub');
  const cur = await gh('GET', `/contents/${c.path}?ref=${c.branch}`);
  if (!cur) throw new Error('Ainda não existe backup');
  const s = JSON.parse(b64dec(cur.content));
  replaceState(s);
}

let timer = null, dirty = false;
function scheduleBackup() {
  const c = ghConf();
  if (!c.token || !c.auto) return;
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(() => { if (navigator.onLine) backupNow().catch(() => {}); }, 20000);
}
export function flushBackup() {
  const c = ghConf();
  if (dirty && c.token && c.auto && navigator.onLine) { clearTimeout(timer); backupNow().catch(() => {}); }
}
