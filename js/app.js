import { F, FOODS, CATS, MEALS, SNACKS, LIGHT, WEEKDAYS, WD, LOCS, byCat, TEMPLATES, CUSTOM_CATS, PLACEHOLDERS, OPTION_TEMPLATES } from './data.js';
import { OPTS, syncCustom, fromTemplate, sumNutr, NU_LABELS, looksUltra } from './custom.js';
import { readPrint, readBarcode, lookupProduct } from './scan.js';
import { icon, robot, starburst, GALLERY } from './icons.js';
import { todayISO, addDays, parse, diff, cookPlan, dayMeals, leftovers, SLOT_OPTIONS, lifeAt } from './engine.js';
import {
  state, save, onChange, ensurePlan, curWeek, nextWeek, todayIdx, shoppingSim, addStock, takeStock, giveBack,
  setStockTotal, ghConf, setGh, backupNow, restoreNow, replaceState, flushBackup,
} from './store.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ui = { tab: (location.hash || '#hoje').slice(1), week: 'cur', day: null, loc: 'all', trip: null };

// ---------- textos de quantidade
const FR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
function frac(x) {
  const r = Math.round(x * 4) / 4, w = Math.floor(r), f = r - w;
  if (r === 0) return x > 0 ? 'um resto' : '0';
  return (w ? String(w) : '') + (f ? (w ? ' ' : '') + FR[f] : '');
}
function stockText(f, q) {
  const food = F[f];
  if (food.m === 'count') return `${Math.round(q * 10) / 10} un`;
  if (food.m === 'each') return `≈ ${frac(q / food.each)} un`;
  if (food.m === 'weight') return `${Math.round(q)} g`;
  return `${frac(q / food.pack)} ${food.pl.split(' ')[0]}`;
}
function buyText(f, n) {
  const food = F[f];
  if (food.m === 'weight') return `${n * food.pack} g`;
  if (food.id === 'ovo') return n === 1 ? '1 dúzia' : `${n} dúzias`;
  if (food.pl === 'unidade') return `${n} un`;
  if (n === 1) return food.pl;
  return `${n} × ${food.pl.replace(/^1 /, '')}`;
}
function mealText(f, q) {
  const food = F[f];
  const S = { farelo: '1 colher', tapioca: '1 colher', ricota: '1 colher', granola: '1 colher', linhaca: '1 colher', sabobora: '1 colher',
    whey: '2 scoops', iogp: '1 pote', iogn: '1 pote', banana: '1', pao: '1', cafe: '1 xícara', limao: '¼', azeite: '1 col. chá' };
  if (S[f]) return S[f];
  if (f === 'ovo') return `${q}`;
  if (food.cat === 'fruta') return '1 prato';
  if (food.cat === 'folha') return 'à vontade';
  if (food.sv) return food.sv;
  if (food.m === 'count') return `${Math.round(q * 10) / 10}`;
  return `${Math.round(q)} ${food.u === 'ml' ? 'ml' : 'g'}`;
}
const dayName = (ws, d) => WEEKDAYS[parse(addDays(ws, d)).getDay()];
const dayShort = (ws, d) => WD[parse(addDays(ws, d)).getDay()];
const dateNum = (ws, d) => parse(addDays(ws, d)).getDate();

// ---------- toast e folha (bottom sheet)
let toastT;
function toast(msg, ic = 'check') {
  const t = $('#toast');
  t.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2200);
}
let sheetCtx = null;
function openSheet(html, ctx = {}) {
  sheetCtx = ctx;
  $('#sheet-body').innerHTML = html;
  $('#sheet').classList.add('open');
}
function closeSheet() { $('#sheet').classList.remove('open'); sheetCtx = null; }

// ---------- dados úteis
function stockGroups() {
  const g = {};
  for (const s of state.stock) {
    const k = `${s.f}|${s.loc}`;
    (g[k] ||= { f: s.f, loc: s.loc, q: 0, exp: s.exp });
    g[k].q += s.q;
    if (s.exp < g[k].exp) g[k].exp = s.exp;
  }
  return Object.values(g);
}
const daysLeft = exp => diff(todayISO(), exp);
function expBadge(exp) {
  const d = daysLeft(exp);
  if (d > 60) return '';
  const cls = d < 0 ? 'bad' : d <= 2 ? 'warn' : 'ok';
  const txt = d < 0 ? 'venceu' : d === 0 ? 'hoje' : `${d}d`;
  return `<span class="exp ${cls}">${txt}</span>`;
}
function useFirst() {
  return stockGroups().filter(g => daysLeft(g.exp) <= 2).sort((a, b) => a.exp.localeCompare(b.exp));
}

// ---------- componentes
function foodBtn(it, people, { swap = false, dim = false } = {}) {
  const slot = swap && it.slot ? `data-act="swap" data-slot='${JSON.stringify(it.slot)}'` : '';
  return `<button class="food ${dim ? 'dim' : ''} ${slot ? 'swappable' : ''}" ${slot}>
    ${icon(it.f)}<span class="chip">${esc(mealText(it.f, it.q / people))}</span><small>${esc(F[it.f].n)}</small></button>`;
}

// agrupa a salada (2 folhas + molho) num bloco só
function foodsRow(items, P, swap) {
  let html = '', grp = null;
  for (const it of items) {
    if (it.grp !== grp) {
      if (grp) html += '</div></div>';
      if (it.grp) html += `<div class="grp"><span class="grp-t">${it.grp === 'salada' ? 'Salada + molho' : ''}</span><div class="grp-in">`;
      grp = it.grp;
    }
    html += foodBtn(it, P, { swap });
  }
  if (grp) html += '</div></div>';
  return html;
}

function mealCard(m, d, ws, { swap = false, canDone = false } = {}) {
  const meta = MEALS.find(x => x.key === m.key);
  const plan = state.plans[ws];
  const key = `${d}-${m.key}`;
  const done = !!plan.done[key];
  const P = state.settings.people;
  const sub = m.name || (m.marmita != null ? 'Marmita' : '');
  const titleBtn = swap && m.slot ? `data-act="swap" data-slot='${JSON.stringify(m.slot)}'` : '';
  return `<article class="meal ${m.key} ${done ? 'done' : ''}">
    <header>
      <div class="meal-ic">${icon(m.ic || meta.ic)}</div>
      <div class="meal-t" ${titleBtn}><b>${meta.n}</b>${sub || titleBtn ? `<span class="${titleBtn ? 'swapline' : ''}">${esc(sub || 'Do plano')}${titleBtn ? ' ⟳' : ''}</span>` : ''}${m.fora ? '<em class="selo">fora do plano</em>' : ''}</div>
      ${canDone ? `<button class="done-btn" data-act="done" data-ws="${ws}" data-d="${d}" data-m="${m.key}" aria-label="comi">${done ? icon('check') : '<i></i>'}<small>${done ? 'feito' : 'comi'}</small></button>` : ''}
    </header>
    <div class="foods">${foodsRow(m.items, P, swap)}</div>
    <details><summary>como fazer</summary><p>${esc(m.how)}</p><p class="nutri">${nutriLine(sumNutr(m.items), P)}</p></details>
    ${done ? '<div class="stamp">OK!</div>' : ''}
  </article>`;
}

function cookCard(plan, d) {
  const P = state.settings.people;
  const cp = cookPlan(plan, d, P);
  if (!cp.length) return '';
  const air = state.settings.airfryer;
  return cp.map(c => {
    if (c.kind === 'grao') {
      return `<article class="card cook">
        <header>${icon('panela')}<div><b>Feijão da semana</b><span>${c.portions} conchas · cozinhe tudo hoje</span></div></header>
        <div class="foods">${c.items.map(i => `<div class="food">${icon(i.f)}<span class="chip">${Math.round(i.q)} g cru</span><small>${F[i.f].n}</small></div>`).join('')}</div>
        <p class="tip">${icon('loc_frz', 'mini')} Separe em potinhos de 1 concha e congele. Tire 1 do freezer na véspera.</p>
      </article>`;
    }
    const prot = c.items[0];
    return `<article class="card cook">
      <header>${icon('marmita')}<div><b>Cozinhar marmita</b><span>${c.portions} porções · ${c.days === 1 ? '1 dia' : c.days + ' dias'}</span></div></header>
      <div class="foods">${c.items.map(i => `<div class="food">${icon(i.f)}<span class="chip">${Math.round(i.q)} g${F[i.f].cat === 'carbo' && F[i.f].m === 'pack' ? ' cru' : ''}</span><small>${F[i.f].n}</small></div>`).join('')}</div>
      <details><summary>como fazer</summary>
        <p>${esc(F[prot.f].tip || '')}</p>
        <p>Legumes: ${air ? 'na air fryer, 15 min a 200 °C' : 'assados no forno a 200 °C por 25–30 min, ou cozidos no vapor'}. Tempere com cúrcuma, alho e gengibre.</p>
        <p>Monte ${c.portions} potes iguais e guarde na geladeira (duram até 3 dias).</p>
      </details>
    </article>`;
  }).join('');
}

function bubble(text, mood = 'happy') {
  return `<div class="hello">${robot(mood)}<div class="bubble">${text}</div></div>`;
}

// ---------- TELA: HOJE
function viewHoje() {
  const ws = curWeek();
  const plan = ensurePlan(ws);
  const d = todayIdx(ws);
  const P = state.settings.people;
  const meals = dayMeals(plan, d, P);
  const sim = shoppingSim(ws);
  const tripToday = sim.trips.find(t => t.t === d);
  const nToday = tripToday ? Object.keys(sim.buy[tripToday.t] || {}).length : 0;
  const cooks = cookPlan(plan, d, P);
  const uf = useFirst();
  let msg;
  if (nToday) msg = `Dia de compras! <b>${nToday} itens</b> na lista.`;
  else if (cooks.some(c => c.kind === 'marmita')) msg = 'Hoje é dia de <b>cozinhar a marmita</b>.';
  else if (uf.length) msg = `Use primeiro: <b>${uf.slice(0, 3).map(g => F[g.f].n.toLowerCase()).join(', ')}</b>.`;
  else msg = 'Tudo em ordem. Bom apetite!';

  const water = state.water[todayISO()] || 0;
  const goal = state.settings.water;
  const now = new Date();
  return `
    <section class="hero">
      <div class="date"><b>${WEEKDAYS[now.getDay()]}</b><span>${now.getDate()}/${now.getMonth() + 1}</span></div>
      ${bubble(msg, uf.length ? 'oh' : 'happy')}
    </section>
    ${nToday ? `<button class="card cta" data-act="tab" data-tab="lista">${icon('cart')}<b>Ver lista de compras</b><span class="arrow">→</span></button>` : ''}
    ${uf.length ? `<section class="card strip"><h3>${starburst('#F2B53A', 'mini-burst')}Use primeiro</h3>
      <div class="row-scroll">${uf.map(g => `<button class="tile small" data-act="edit" data-f="${g.f}" data-loc="${g.loc}">${icon(g.f)}${expBadge(g.exp)}<small>${F[g.f].n}</small></button>`).join('')}</div></section>` : ''}
    ${cookCard(plan, d)}
    <div class="meals">${meals.map(m => mealCard(m, d, ws, { canDone: true })).join('')}</div>
    <section class="card water">
      <h3>Água <span>${water}/${goal} copos · ${(water * 0.25).toFixed(1).replace('.', ',')} L</span></h3>
      <div class="glasses">${Array.from({ length: goal }, (_, i) => `<button data-act="water" data-n="${i + 1}" aria-label="copo ${i + 1}">${icon(i < water ? 'water' : 'water_empty')}</button>`).join('')}</div>
    </section>`;
}

// ---------- TELA: CARDÁPIO
function weekToggle() {
  return `<div class="seg">
    <button class="${ui.week === 'cur' ? 'on' : ''}" data-act="week" data-w="cur">Esta semana</button>
    <button class="${ui.week === 'next' ? 'on' : ''}" data-act="week" data-w="next">Próxima</button></div>`;
}
const selWs = () => (ui.week === 'cur' ? curWeek() : nextWeek());

function viewCardapio() {
  const ws = selWs();
  const plan = ensurePlan(ws);
  const t0 = ui.week === 'cur' ? todayIdx(ws) : -1;
  if (ui.day == null || ui.day < 0 || ui.day > 6) ui.day = Math.max(0, t0);
  const d = ui.day;
  const st = state.settings;
  const hfIdx = st.hfDay < 0 ? -1 : (st.hfDay - st.shopDay + 7) % 7;
  const days = Array.from({ length: 7 }, (_, i) => {
    const cook = plan.batches.some(b => b.s === i);
    const shop = i === 0 || i === hfIdx;
    return `<button class="day ${i === d ? 'on' : ''} ${i < t0 ? 'past' : ''} ${i === t0 ? 'today' : ''}" data-act="day" data-d="${i}">
      <small>${dayShort(ws, i)}</small><b>${dateNum(ws, i)}</b>
      <span class="marks">${cook ? icon('panela', 'mini') : ''}${shop ? icon(i === 0 ? 'cart' : 'basket', 'mini') : ''}</span></button>`;
  }).join('');
  const meals = dayMeals(plan, d, st.people);
  return `
    ${weekToggle()}
    <div class="days">${days}</div>
    <h2 class="dayname">${dayName(ws, d)}${d === t0 ? ' · hoje' : ''}</h2>
    ${cookCard(plan, d)}
    <div class="meals">${meals.map(m => mealCard(m, d, ws, { swap: true, canDone: d <= t0 })).join('')}</div>
    <p class="hint">${icon('dice', 'mini')} Toque num alimento ou no nome do prato para trocar.</p>
    <button class="btn ghost wide" data-act="regen">${icon('dice')} Sortear outro cardápio</button>`;
}

// ---------- TELA: ESTOQUE
function gauge(f, q) {
  const food = F[f];
  if (food.m === 'pack') {
    const packs = q / food.pack, full = Math.floor(packs + 1e-6), part = packs - full;
    const n = Math.min(full, 4);
    return `<div class="gauge">${'<i class="full"></i>'.repeat(n)}${part > 0.05 || !full ? `<i style="--p:${Math.round(part * 100)}%"></i>` : ''}${full > 4 ? `<em>+${full - 4}</em>` : ''}</div>`;
  }
  return `<div class="count">${esc(stockText(f, q))}</div>`;
}

function viewEstoque() {
  const groups = stockGroups().filter(g => ui.loc === 'all' || g.loc === ui.loc)
    .sort((a, b) => a.exp.localeCompare(b.exp));
  const locs = [['all', 'Tudo', 'basket'], ...Object.entries(LOCS).map(([k, v]) => [k, v.n, v.ic])];
  return `
    <div class="seg icons">${locs.map(([k, n, ic]) => `<button class="${ui.loc === k ? 'on' : ''}" data-act="loc" data-loc="${k}">${icon(ic, 'mini')}<span>${n}</span></button>`).join('')}</div>
    ${groups.length ? `<div class="grid">${groups.map(g => `
      <button class="tile" data-act="edit" data-f="${g.f}" data-loc="${g.loc}">
        ${expBadge(g.exp)}${icon(g.f)}<small>${esc(F[g.f].n)}</small>${gauge(g.f, g.q)}
      </button>`).join('')}</div>`
      : bubble(state.stock.length ? 'Nada guardado aqui.' : 'Toque no <b>+</b> e me conte o que você já tem em casa.', 'wink')}
    <button class="fab" data-act="add" aria-label="adicionar">${icon('plus')}</button>`;
}

function catalogSheet(mode) {
  const cats = Object.entries(CATS);
  const cur = sheetCtx?.cat || 'fruta';
  const tpls = mode === 'extra' || mode === 'opt' ? [] : Object.entries(TEMPLATES)
    .filter(([k, t]) => t.cat === cur && !state.foods.some(f => f.tpl === k));
  const ph = mode === 'opt' ? `<h3 class="sub">Do cardápio do dia</h3><div class="grid pick">${Object.entries(PLACEHOLDERS).map(([k, v]) =>
    `<button class="tile" data-act="opt-add" data-f="${k}">${icon(v.ic)}<small>${v.n}</small></button>`).join('')}</div><h3 class="sub">Alimentos</h3>` : '';
  return `<h2>${mode === 'extra' ? 'Adicionar à lista' : mode === 'opt' ? 'Ingrediente' : 'O que tem em casa?'}</h2>
    ${mode === 'stock' ? importRow() : ''}${ph}
    <div class="cats">${cats.map(([k, c]) => `<button class="${k === cur ? 'on' : ''}" data-act="cat" data-cat="${k}" data-mode="${mode}">${icon(c.ic, 'mini')}<small>${c.n}</small></button>`).join('')}</div>
    <div class="grid pick">${byCat(cur).map(f => `
      <button class="tile" data-act="${mode === 'extra' ? 'extra-pick' : mode === 'opt' ? 'opt-add' : 'new'}" data-f="${f.id}">${icon(f.id)}<small>${esc(f.n)}</small></button>`).join('')}
      ${tpls.map(([k, t]) => `<button class="tile tpl" data-act="tpl-food" data-k="${k}">${icon(t.ic)}<small>+ ${esc(t.n)}</small></button>`).join('')}
      ${CUSTOM_CATS.includes(cur) && mode !== 'extra' ? `<button class="tile tpl" data-act="food-new" data-cat="${cur}">${icon('plus')}<small>Outro</small></button>` : ''}</div>`;
}

function editorSheet(f, loc, isNew) {
  const food = F[f];
  const g = stockGroups().find(x => x.f === f && x.loc === loc);
  const q = sheetCtx.q;
  let ctl;
  if (food.m === 'pack') {
    const closed = Math.floor(q / food.pack + 1e-6), open = Math.round((q / food.pack - closed) * 4) / 4;
    ctl = `<div class="ctl"><span>${esc(food.pl)} cheio</span>${stepper('closed', closed)}</div>
      <div class="ctl"><span>aberto</span><div class="levels">${[0, .25, .5, .75].map(v => `<button class="${v === open ? 'on' : ''}" data-act="lvl" data-v="${v}"><div class="jar" style="--p:${v * 100}%"></div><small>${v ? FR[v] : 'nada'}</small></button>`).join('')}</div></div>`;
  } else if (food.m === 'each') {
    ctl = `<div class="ctl"><span>unidades</span>${stepper('each', frac(q / food.each))}</div>`;
  } else if (food.m === 'weight') {
    ctl = `<div class="ctl"><span>gramas</span>${stepper('g100', `${Math.round(q)} g`)}</div>`;
  } else {
    ctl = `<div class="ctl"><span>unidades</span>${stepper('count', Math.round(q * 10) / 10)}</div>`;
  }
  const exp = g ? g.exp : addDays(todayISO(), lifeAt(food, sheetCtx.loc));
  return `<div class="editor">
    <div class="big">${icon(f)}<h2>${esc(food.n)}</h2></div>
    ${ctl}
    <div class="ctl"><span>onde</span><div class="locs">${Object.entries(LOCS).map(([k, v]) => `<button class="${sheetCtx.loc === k ? 'on' : ''}" data-act="setloc" data-loc="${k}">${icon(v.ic)}<small>${v.n}</small></button>`).join('')}</div></div>
    ${g && !isNew ? `<p class="tip">${icon('calendar', 'mini')} ${daysLeft(exp) < 0 ? 'Passou da validade estimada' : `Bom até ${parse(exp).getDate()}/${parse(exp).getMonth() + 1}`} ${expBadge(exp)}</p>` : ''}
    ${food.tip ? `<p class="tip">${icon('sun', 'mini')} ${esc(food.tip)}</p>` : ''}
    <div class="actions">
      ${food.custom ? `<button class="btn ghost" data-act="food-edit" data-f="${f}">Cadastro</button>` : ''}
      ${!isNew ? `<button class="btn danger" data-act="gone">${icon('trash', 'mini')} Acabou</button>` : ''}
      <button class="btn" data-act="save-stock">${icon('check', 'mini')} Salvar</button>
    </div></div>`;
}
const stepper = (k, v) => `<div class="stepper"><button data-act="step" data-k="${k}" data-dir="-1">−</button><b>${esc(v)}</b><button data-act="step" data-k="${k}" data-dir="1">+</button></div>`;

// ---------- TELA: LISTA
const STORES = { hf: ['Hortifruti', 'basket'], acg: ['Açougue', 'boi'], pad: ['Padaria', 'pao'], mer: ['Mercado', 'cart'] };

function viewLista() {
  const ws = selWs();
  const sim = shoppingSim(ws);
  const trips = sim.trips;
  if (!trips.some(t => t.t === ui.trip)) ui.trip = trips[0].t;
  const tr = trips.find(t => t.t === ui.trip);
  const key = `${ws}:${tr.t}`;
  const buy = { ...(sim.buy[tr.t] || {}) };
  const extras = state.extras[key] || {};
  for (const [f, n] of Object.entries(extras)) buy[f] = (buy[f] || 0) + n;
  const cart = state.cart[key] || {};
  const groups = {};
  for (const [f, n] of Object.entries(buy)) (groups[F[f].store] ||= []).push([f, n]);
  const nChecked = Object.keys(cart).filter(f => buy[f]).length;
  const tripName = t => t.now ? 'Agora' : `${dayName(ws, t.t)}`;
  const lo = ui.week === 'cur' ? leftovers(sim) : [];
  const total = Object.keys(buy).length;

  return `
    ${weekToggle()}
    <div class="seg trips">${trips.map(t => `<button class="${t.t === tr.t ? 'on' : ''}" data-act="trip" data-t="${t.t}">${icon(t.hf ? 'basket' : 'cart', 'mini')}<span>${tripName(t)}<small>${t.hf ? 'hortifruti' : 'compra grande'}</small></span></button>`).join('')}</div>
    ${total ? Object.entries(STORES).filter(([s]) => groups[s]).map(([s, [n, ic]]) => `
      <section class="card shop">
        <h3>${icon(ic, 'mini')} ${n}</h3>
        ${groups[s].sort((a, b) => F[a[0]].n.localeCompare(F[b[0]].n)).map(([f, k]) => `
          <button class="item ${cart[f] ? 'on' : ''}" data-act="tick" data-key="${key}" data-f="${f}" data-n="${k}">
            <span class="box">${cart[f] ? '✓' : ''}</span>${icon(f)}<span class="nm">${esc(F[f].n)}${extras[f] ? ' <em>extra</em>' : ''}</span><b>${esc(buyText(f, k))}</b>
          </button>`).join('')}
      </section>`).join('')
      : bubble(ui.week === 'cur' && tr.t === trips[0].t && todayIdx(ws) > 0 ? 'Nada urgente pra comprar agora. 😉' : 'Nada pra comprar nessa ida. Seu estoque dá conta!', 'wink')}
    ${total ? `<div class="${nChecked ? 'sticky' : 'checkout-wrap'}"><button class="btn big" data-act="checkout" data-key="${key}" ${nChecked ? '' : 'disabled'}>${icon('loc_gel', 'mini')} Guardar ${nChecked || ''} no estoque</button></div>` : ''}
    <button class="btn ghost wide" data-act="extra">${icon('plus', 'mini')} Outro item</button>
    ${lo.length ? `<section class="card strip"><h3>Vai sobrar um pouco</h3>
      <div class="row-scroll">${lo.map(l => `<div class="tile small">${icon(l.f)}<small>${F[l.f].n}</small></div>`).join('')}</div>
      <p class="tip">O cardápio da próxima semana começa por essas sobras.</p></section>` : ''}
    <p class="hint">Marque o que colocou no carrinho. No fim, toque em guardar.</p>`;
}

// ---------- TELA: AJUSTES
function viewAjustes() {
  const st = state.settings;
  const c = ghConf();
  const wdBtns = (k, cur, withNone) => `<div class="wd">${withNone ? `<button class="${cur < 0 ? 'on' : ''}" data-act="set" data-k="${k}" data-v="-1">não</button>` : ''}${WD.map((n, i) => `<button class="${cur === i ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${i}">${n}</button>`).join('')}</div>`;
  const step = (k, v, txt) => `<div class="stepper"><button data-act="set" data-k="${k}" data-v="${v - 1}">−</button><b>${txt}</b><button data-act="set" data-k="${k}" data-v="${v + 1}">+</button></div>`;
  const tog = (k, id, ic, n) => `<button class="opt ${st[k].includes(id) ? 'on' : ''}" data-act="toggle" data-k="${k}" data-v="${id}">${icon(ic)}<small>${n}</small></button>`;
  return `
    <section class="card set"><div class="set-h">${icon('people')}<b>Pessoas</b></div>${step('people', st.people, st.people)}</section>
    <section class="card set col"><div class="set-h">${icon('cart')}<b>Compra grande</b></div>${wdBtns('shopDay', st.shopDay)}</section>
    <section class="card set col"><div class="set-h">${icon('basket')}<b>Hortifruti no meio da semana</b></div>${wdBtns('hfDay', st.hfDay, true)}</section>
    <section class="card set"><div class="set-h">${icon('marmita')}<b>Marmita dura</b></div>${step('batchDays', st.batchDays, st.batchDays === 1 ? '1 dia' : st.batchDays + ' dias')}</section>
    <section class="card set col"><div class="set-h">${icon('meal_jantar')}<b>Jantares leves</b>${step('lightDinners', st.lightDinners, `${st.lightDinners}/sem`)}</div>
      <div class="opts">${Object.entries(LIGHT).map(([k, v]) => tog('light', k, v.ic, v.n)).join('')}</div></section>
    <section class="card set col"><div class="set-h">${icon('meal_lanche')}<b>Lanches</b></div>
      <div class="opts">${Object.entries(SNACKS).map(([k, v]) => tog('snacks', k, v.ic, v.n)).join('')}</div></section>
    <section class="card set"><div class="set-h">${icon('water')}<b>Meta de água</b></div>${step('water', st.water, `${(st.water * 0.25).toFixed(1).replace('.', ',')} L`)}</section>
    <section class="card set"><div class="set-h">${icon('panela')}<b>Tenho air fryer</b></div>
      <button class="switch ${st.airfryer ? 'on' : ''}" data-act="set" data-k="airfryer" data-v="${st.airfryer ? 0 : 1}"><i></i></button></section>

    ${ajustesExtras()}
    <section class="card set col">
      <div class="set-h">${icon('cloud')}<b>Backup no GitHub</b></div>
      <p class="tip">Salva tudo no repositório <b>${esc(c.owner)}/${esc(c.repo)}</b>, branch <b>${esc(c.branch)}</b>. ${c.last ? `Último: ${new Date(c.last).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : 'Ainda sem backup.'}</p>
      <label class="field"><span>Token</span><input type="password" id="gh-token" placeholder="github_pat_…" value="${esc(c.token)}" autocomplete="off"></label>
      <label class="field"><span>Repositório</span><input id="gh-repo" value="${esc(c.owner)}/${esc(c.repo)}" autocomplete="off" autocapitalize="off"></label>
      <div class="row"><span>Automático</span><button class="switch ${c.auto ? 'on' : ''}" data-act="gh-auto"><i></i></button></div>
      <div class="actions"><button class="btn ghost" data-act="gh-restore">Restaurar</button><button class="btn" data-act="gh-save">Salvar agora</button></div>
      <details><summary>como criar o token</summary><p>GitHub → Settings → Developer settings → Fine-grained tokens → Generate. Em <i>Repository access</i> escolha só este repositório; em <i>Permissions → Contents</i> marque <i>Read and write</i>. Copie e cole aqui. O token fica só neste aparelho.</p></details>
    </section>
    <section class="card set col">
      <div class="set-h">${icon('loc_desp')}<b>Arquivo</b></div>
      <div class="actions"><button class="btn ghost" data-act="import">Importar</button><button class="btn ghost" data-act="export">Exportar</button></div>
      <input type="file" id="file" accept="application/json" hidden>
    </section>
    <div class="actions"><button class="btn ghost" data-act="tour">Ver tutorial</button><button class="btn danger" data-act="reset">Apagar tudo</button></div>
    <p class="credit">Plano alimentar: Nutri Gabrielle Sobral · 08/11/26<br>Beba de 2 a 3 L de água por dia.</p>`;
}

// ---------- tutorial
const TOUR = [
  ['robot', 'Oi! Eu sou o Rô.', 'Eu monto seu cardápio e sua lista de compras com o plano da sua nutri.'],
  ['loc_gel', '1. Estoque', 'Conte o que você tem em casa. Pode ser aproximado: “meio pacote”, “3 unidades”.'],
  ['calendar', '2. Cardápio', 'Eu uso primeiro o que estraga rápido e vario os pratos a cada semana.'],
  ['cart', '3. Lista', 'Compre só o que falta. Marque no carrinho e toque em guardar: vai direto pro estoque.'],
  ['check', '4. Comi!', 'Toque em “comi” depois de cada refeição. Eu desconto do estoque sozinho.'],
];
function showTour(i = 0) {
  const [ic, t, p] = TOUR[i];
  $('#tour').innerHTML = `<div class="tour-card">
      <div class="tour-art">${starburst('#F2B53A')}${ic === 'robot' ? robot('happy') : icon(ic)}</div>
      <h2>${t}</h2><p>${p}</p>
      <div class="dots">${TOUR.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <button class="btn big" data-act="tour-next" data-i="${i + 1}">${i < TOUR.length - 1 ? 'Próximo' : 'Começar!'}</button>
    </div>`;
  $('#tour').classList.add('open');
}

// ---------- renderização
const TABS = [
  ['hoje', 'Hoje', 'sun'], ['cardapio', 'Cardápio', 'calendar'], ['estoque', 'Estoque', 'loc_gel'], ['lista', 'Lista', 'cart'], ['ajustes', 'Ajustes', 'gear'],
];
const TITLES = { hoje: 'Hoje', cardapio: 'Cardápio', estoque: 'Estoque', lista: 'Compras', ajustes: 'Ajustes' };
const HELP = {
  hoje: 'Aqui ficam as refeições de hoje. Toque em <b>comi</b> depois de comer: eu tiro do estoque.',
  cardapio: 'Seu cardápio da semana. Toque num alimento pra trocar. Panela = dia de cozinhar. Carrinho/cesta = dia de compra.',
  estoque: 'Tudo que tem em casa. Toque num item pra mudar a quantidade, ou em <b>Acabou</b>. O número colorido mostra quantos dias ainda dura.',
  lista: 'Só o que falta pro cardápio, já descontando o estoque. Marque o que pegou e toque em <b>Guardar</b>.',
  ajustes: 'Mude dias de compra, marmita, pessoas e lanches. O cardápio se ajusta sozinho.',
};

function render() {
  if (!TITLES[ui.tab]) ui.tab = 'hoje';
  $('#title').textContent = TITLES[ui.tab];
  const v = { hoje: viewHoje, cardapio: viewCardapio, estoque: viewEstoque, lista: viewLista, ajustes: viewAjustes }[ui.tab];
  $('#view').innerHTML = v();
  $('#tabs').innerHTML = TABS.map(([k, n, ic]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-tab="${k}">${icon(ic)}<span>${n}</span></button>`).join('');
}
function go(tab) {
  ui.tab = tab;
  history.replaceState(null, '', '#' + tab);
  render();
  $('#view').scrollTop = 0;
  window.scrollTo(0, 0);
}

// ---------- ações
function slotValue(plan, s) {
  if (s.k === 'fo') return plan.fo[s.i][s.j];
  if (s.k === 'fr') return plan.fr[s.i];
  if (s.k === 'gr') return plan.gr;
  if (s.k === 'bt') return plan.bt[s.i][s.f];
  if (s.k === 'sn') return plan.sn[s.d];
  if (s.k === 'dn') return plan.dn[s.d];
}
function swapSheet(s) {
  if (s.k === 'meal') return mealSwapSheet(s.d, s.m);
  const plan = state.plans[selWs()];
  const cur = slotValue(plan, s);
  let opts, html;
  if (s.k === 'sn') {
    html = Object.entries(SNACKS).map(([k, v]) => `<button class="tile ${k === cur ? 'on' : ''}" data-act="pick" data-v="${k}">${icon(v.ic)}<small>${v.n}</small></button>`).join('');
  } else if (s.k === 'dn') {
    html = [['m', 'Marmita (igual almoço)', 'marmita'], ...Object.entries(LIGHT).map(([k, v]) => [k, v.n, v.ic])]
      .map(([k, n, ic]) => `<button class="tile ${k === cur ? 'on' : ''}" data-act="pick" data-v="${k}">${icon(ic)}<small>${n}</small></button>`).join('');
  } else {
    opts = SLOT_OPTIONS[s.k === 'bt' ? s.f : s.k];
    html = opts.map(f => {
      const have = state.stock.some(x => x.f === f);
      return `<button class="tile ${f === cur ? 'on' : ''}" data-act="pick" data-v="${f}">${have ? '<span class="exp ok">tem</span>' : ''}${icon(f)}<small>${F[f].n}</small></button>`;
    }).join('');
  }
  const where = s.k === 'bt' ? 'em toda essa marmita' : s.k === 'fr' || s.k === 'fo' ? 'nesses dias' : s.k === 'gr' ? 'na semana toda' : 'nesse dia';
  const tipFo = s.k === 'fo' ? ' A salada leva 2 folhas: uma suave (alface, repolho, chicória) e uma de sabor.' : '';
  openSheet(`<h2>Trocar</h2><p class="tip">Vale ${where}.${tipFo}</p><div class="grid pick">${html}</div>`, { swap: s });
}
function applySwap(s, v) {
  const plan = state.plans[selWs()];
  if (s.k === 'meal') {
    const key = `${s.d}-${s.m}`;
    plan.x ||= {};
    const [kind, val] = v.split(':');
    if (kind === 'x') { plan.x[key] = val; if (s.m === 'jantar') plan.dn[s.d] = 'x'; }
    else {
      delete plan.x[key];
      if (kind === 'sn') plan.sn[s.d] = val;
      if (kind === 'dn') plan.dn[s.d] = val;
      if (s.m === 'jantar' && plan.dn[s.d] === 'x') plan.dn[s.d] = 'm';
    }
    return save();
  }
  if (s.k === 'fr') plan.fr[s.i] = v;
  else if (s.k === 'fo') {
    const pair = plan.fo[s.i], o = 1 - s.j;
    if (pair[o] === v) pair[o] = pair[s.j];
    pair[s.j] = v;
  }
  else if (s.k === 'gr') plan.gr = v;
  else if (s.k === 'bt') {
    const b = plan.bt[s.i];
    const other = s.f === 'l1' ? 'l2' : s.f === 'l2' ? 'l1' : null;
    if (other && b[other] === v) b[other] = b[s.f];
    b[s.f] = v;
  } else if (s.k === 'sn') plan.sn[s.d] = v;
  else if (s.k === 'dn') plan.dn[s.d] = v;
  save();
}

function toggleDone(ws, d, m) {
  const plan = state.plans[ws];
  const key = `${d}-${m}`;
  if (plan.done[key]) {
    giveBack(plan.done[key]);
    delete plan.done[key];
    toast('Desmarcado', 'dice');
  } else {
    const meal = dayMeals(plan, d, state.settings.people).find(x => x.key === m);
    const taken = [];
    for (const it of meal.items) taken.push(...takeStock(it.f, it.q));
    plan.done[key] = taken.length ? taken : [];
    toast('Anotado! Tirei do estoque.');
  }
  save();
}

function checkout(key) {
  const cart = state.cart[key] || {};
  let n = 0;
  for (const [f, k] of Object.entries(cart)) { addStock(f, k * F[f].pack, F[f].loc); n++; }
  delete state.cart[key];
  delete state.extras[key];
  save();
  toast(`${n} itens guardados no estoque!`, 'loc_gel');
}

const PLAN_KEYS = ['people', 'shopDay', 'hfDay', 'batchDays', 'lightDinners', 'light', 'snacks'];
function setSetting(k, v) {
  const st = state.settings;
  const lim = { people: [1, 8], batchDays: [1, 4], lightDinners: [0, 7], water: [4, 16] };
  if (k === 'airfryer') v = !!+v;
  else if (k === 'shopDay' || k === 'hfDay') {
    v = +v;
    if (k === 'hfDay' && v === st.shopDay) return toast('Esse já é o dia da compra grande', 'cart');
    if (k === 'shopDay' && v === st.hfDay) st.hfDay = -1;
  } else { v = +v; if (lim[k]) v = Math.max(lim[k][0], Math.min(lim[k][1], v)); }
  if (st[k] === v) return;
  st[k] = v;
  if (PLAN_KEYS.includes(k)) replan();
  save();
}
function replan() {
  const cw = curWeek();
  state.plans = state.plans[cw] ? { [cw]: state.plans[cw] } : {};
  ensurePlan(cw, true);
}

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el) {
    if (e.target.id === 'sheet') closeSheet();
    return;
  }
  const a = el.dataset.act, ds = el.dataset;
  switch (a) {
    case 'tab': closeSheet(); go(ds.tab); break;
    case 'help': openSheet(`${bubble(HELP[ui.tab])}<button class="btn wide" data-act="close">Entendi</button>`); break;
    case 'close': closeSheet(); break;
    case 'week': ui.week = ds.w; ui.day = null; ui.trip = null; render(); break;
    case 'day': ui.day = +ds.d; render(); break;
    case 'loc': ui.loc = ds.loc; render(); break;
    case 'trip': ui.trip = +ds.t; render(); break;
    case 'water': {
      const t = todayISO(), cur = state.water[t] || 0, n = +ds.n;
      state.water = { [t]: cur === n ? n - 1 : n };
      save();
      if (n === state.settings.water && cur < n) toast('Meta de água batida!', 'water');
      break;
    }
    case 'done': toggleDone(ds.ws, +ds.d, ds.m); break;
    case 'regen':
      if (confirm('Montar outro cardápio pra essa semana?')) { ensurePlan(selWs(), true); save(); toast('Cardápio novo!', 'dice'); }
      break;
    case 'swap': swapSheet(JSON.parse(ds.slot)); break;
    case 'pick': applySwap(sheetCtx.swap, ds.v); closeSheet(); toast('Trocado!', 'dice'); break;
    case 'add': openCatalog('stock'); break;
    case 'extra': openCatalog('extra'); break;
    case 'cat': sheetCtx.cat = ds.cat; $('#sheet-body').innerHTML = catalogSheet(ds.mode); break;
    case 'extra-pick': {
      const ws = selWs(), sim = shoppingSim(ws), t = ui.trip ?? sim.trips[0].t, key = `${ws}:${t}`;
      (state.extras[key] ||= {})[ds.f] = (state.extras[key][ds.f] || 0) + 1;
      closeSheet(); save(); toast(`${F[ds.f].n} na lista`, ds.f);
      break;
    }
    case 'new': {
      const f = ds.f, food = F[f];
      sheetCtx = { f, loc: food.loc, origLoc: food.loc, q: food.m === 'count' ? (food.id === 'ovo' ? 6 : 1) : food.m === 'each' ? food.each : food.pack, isNew: true };
      openSheet(editorSheet(f, food.loc, true), sheetCtx);
      break;
    }
    case 'edit': {
      const g = stockGroups().find(x => x.f === ds.f && x.loc === ds.loc);
      if (!g) break;
      openSheet('', { f: ds.f, loc: ds.loc, origLoc: ds.loc, q: g.q, isNew: false });
      $('#sheet-body').innerHTML = editorSheet(ds.f, ds.loc, false);
      break;
    }
    case 'step': {
      const food = F[sheetCtx.f], dir = +ds.dir;
      const stepQ = { closed: food.pack, each: food.each / 2, g100: 100, count: 1 }[ds.k];
      sheetCtx.q = Math.max(0, Math.round((sheetCtx.q + dir * stepQ) * 100) / 100);
      $('#sheet-body').innerHTML = editorSheet(sheetCtx.f, sheetCtx.origLoc, sheetCtx.isNew);
      break;
    }
    case 'lvl': {
      const food = F[sheetCtx.f];
      const closed = Math.floor(sheetCtx.q / food.pack + 1e-6);
      sheetCtx.q = (closed + +ds.v) * food.pack;
      $('#sheet-body').innerHTML = editorSheet(sheetCtx.f, sheetCtx.origLoc, sheetCtx.isNew);
      break;
    }
    case 'setloc': sheetCtx.loc = ds.loc; $('#sheet-body').innerHTML = editorSheet(sheetCtx.f, sheetCtx.origLoc, sheetCtx.isNew); break;
    case 'save-stock': {
      const { f, q, loc, origLoc, isNew } = sheetCtx;
      if (isNew) { if (q > 0) addStock(f, q, loc); }
      else setStockTotal(f, origLoc, q, loc);
      closeSheet(); save(); toast(q > 0 ? 'Estoque atualizado' : 'Removido', f);
      break;
    }
    case 'gone': {
      const { f, origLoc } = sheetCtx;
      setStockTotal(f, origLoc, 0);
      closeSheet(); save(); toast(`${F[f].n}: acabou`, 'trash');
      break;
    }
    case 'tick': {
      const c = (state.cart[ds.key] ||= {});
      if (c[ds.f]) delete c[ds.f]; else c[ds.f] = +ds.n;
      save();
      break;
    }
    case 'checkout': checkout(ds.key); break;
    case 'set': setSetting(ds.k, ds.v); break;
    case 'toggle': {
      const arr = state.settings[ds.k];
      const i = arr.indexOf(ds.v);
      if (i >= 0) { if (ds.k === 'snacks' && arr.length === 1) return toast('Deixe pelo menos 1 lanche', 'meal_lanche'); arr.splice(i, 1); } else arr.push(ds.v);
      replan(); save();
      break;
    }
    case 'gh-auto': setGh({ auto: !ghConf().auto }); render(); break;
    case 'gh-save': case 'gh-restore': {
      readGhFields();
      try {
        if (a === 'gh-save') { await backupNow(); toast('Backup salvo no GitHub', 'cloud'); render(); }
        else if (confirm('Trocar os dados deste aparelho pelo backup do GitHub?')) { await restoreNow(); toast('Backup restaurado', 'cloud'); }
      } catch (err) { toast(err.message, 'cloud'); }
      break;
    }
    case 'export': {
      const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), { href: url, download: `myfood-${todayISO()}.json` });
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      break;
    }
    case 'import': $('#file').click(); break;
    case 'tour': showTour(0); break;
    case 'tour-next': {
      const i = +ds.i;
      if (i >= TOUR.length) {
        $('#tour').classList.remove('open');
        if (!state.onboarded) { state.onboarded = true; save(); go('estoque'); }
      } else showTour(i);
      break;
    }
    case 'reset':
      if (confirm('Apagar estoque, cardápios e ajustes deste aparelho?') && confirm('Tem certeza? Não dá pra desfazer.')) {
        replaceState({}); state.onboarded = true; save(); go('hoje');
      }
      break;
  }
});

function readGhFields() {
  const tok = $('#gh-token')?.value.trim();
  const repo = ($('#gh-repo')?.value || '').trim().split('/');
  const c = {};
  if (tok != null) c.token = tok;
  if (repo.length === 2 && repo[0] && repo[1]) { c.owner = repo[0]; c.repo = repo[1]; }
  setGh(c);
}
document.addEventListener('change', e => {
  if (e.target.id === 'gh-token' || e.target.id === 'gh-repo') readGhFields();
  if (e.target.id === 'file' && e.target.files[0]) {
    e.target.files[0].text().then(t => {
      try {
        const s = JSON.parse(t);
        if (!s.settings) throw new Error();
        if (confirm('Trocar os dados deste aparelho por esse arquivo?')) { replaceState(s); toast('Dados importados', 'loc_desp'); }
      } catch { toast('Arquivo inválido', 'trash'); }
    });
  }
});

// fecha a folha arrastando pra baixo
let y0 = null;
$('#sheet').addEventListener('touchstart', e => { if (e.target.closest('.grab')) y0 = e.touches[0].clientY; }, { passive: true });
$('#sheet').addEventListener('touchend', e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 60) closeSheet(); y0 = null; });

onChange(render);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushBackup();
  else render(); // virou o dia / a semana enquanto o app estava fechado
});


// =====================================================================
// ALIMENTOS DA CASA, LEITURA DE PRINT/CÓDIGO E OPÇÕES DA CASA
// =====================================================================
function openCatalog(mode, extra = {}) {
  sheetCtx = { cat: mode === 'opt' ? 'laticinio' : 'fruta', mode, ...extra };
  openSheet(catalogSheet(mode), sheetCtx);
}

const r1 = v => Math.round(v);
function nutriLine(n, P = 1) {
  if (!n || !n.kcal) return '';
  return `≈ ${r1(n.kcal / P)} kcal · ${r1(n.prot / P)} g proteína · ${r1(n.carb / P)} g carbo · ${r1(n.gord / P)} g gordura${n.missing ? ' · <i>sem dados de algum item</i>' : ''}`;
}

function importRow() {
  return `<div class="import-row">
    <button data-act="imp-print">${icon('caixinha')}<b>Ler print</b><small>Desrotulando ou foto do rótulo</small></button>
    <button data-act="imp-code">${icon('pacote')}<b>Código de barras</b><small>foto do código</small></button>
  </div>
  <input type="file" id="pic-print" accept="image/*" hidden>
  <input type="file" id="pic-code" accept="image/*" capture="environment" hidden>`;
}

// ---------- formulário de alimento
const NEW_FOOD = cat => ({ n: '', brand: '', cat: cat || 'laticinio', ic: 'pacote', u: 'g', pack: 200, pl: '', loc: 'gel', days: 30, open: 7, always: false, nu: {}, ingr: '' });

function foodForm() {
  const c = sheetCtx.food;
  const chip = (k, v, label) => `<button class="${c[k] === v ? 'on' : ''}" data-act="ff" data-k="${k}" data-v="${v}">${label}</button>`;
  const step = (k, v, txt) => `<div class="stepper"><button data-act="ff-step" data-k="${k}" data-dir="-1">−</button><b>${txt}</b><button data-act="ff-step" data-k="${k}" data-dir="1">+</button></div>`;
  const ultra = c.nova === 4 || looksUltra(c.ingr);
  const base = c.u === 'ml' ? '100 ml' : '100 g';
  const src = c.nu?.src === 'print' ? 'do print do rótulo' : c.nu?.src === 'off' ? 'do Open Food Facts' : c.nu?.approx ? 'aproximados (tabela TACO): leia o print pra ficar exato' : '';
  return `<div class="form">
    <h2>${sheetCtx.isNew ? 'Novo alimento' : 'Cadastro'}</h2>
    ${importRow()}
    <div id="scan-status" class="status"></div>
    <div class="ff-head">
      <div class="big-ic">${icon(c.ic)}</div>
      <div class="ff-names">
        <input data-field="n" placeholder="Nome (ex.: Requeijão)" value="${esc(c.n)}">
        <input data-field="brand" placeholder="Marca (opcional)" value="${esc(c.brand || '')}">
      </div>
    </div>
    ${ultra ? `<p class="tip warn-tip">⚠️ Parece <b>ultraprocessado</b> (pelos ingredientes). O plano pede pra evitar.</p>` : ''}
    <div class="gallery">${GALLERY.map(g => `<button class="${c.ic === g ? 'on' : ''}" data-act="ff" data-k="ic" data-v="${g}">${icon(g)}</button>`).join('')}</div>
    <div class="ctl col"><span>Tipo</span><div class="chips">${CUSTOM_CATS.map(k => chip('cat', k, CATS[k].n)).join('')}</div></div>
    <div class="ctl"><span>Embalagem</span><div class="pack-in"><input data-field="pack" inputmode="decimal" value="${esc(c.pack)}"><div class="chips">${chip('u', 'g', 'g')}${chip('u', 'ml', 'ml')}${chip('u', 'un', 'un')}</div></div></div>
    ${c.u === 'un' ? `<div class="ctl"><span>Peso de 1 unidade (g)</span><input class="small-in" data-field="w" inputmode="decimal" value="${esc(c.w || '')}"></div>` : ''}
    <div class="ctl"><span>Onde fica</span><div class="chips">${Object.entries(LOCS).map(([k, v]) => chip('loc', k, v.n)).join('')}</div></div>
    <div class="ctl"><span>Dura fechado</span>${step('days', c.days, `${c.days} dias`)}</div>
    <div class="ctl"><span>Depois de aberto</span>${step('open', c.open, c.open ? `${c.open} dias` : '—')}</div>
    <div class="ctl"><span>Compro sempre<small>entra na lista quando acaba</small></span><button class="switch ${c.always ? 'on' : ''}" data-act="ff" data-k="always" data-v="${c.always ? 0 : 1}"><i></i></button></div>
    <h3 class="sub">Informação nutricional <small>por ${base}</small></h3>
    ${src ? `<p class="tip">Valores ${src}.</p>` : ''}
    <div class="nu-grid">${Object.entries(NU_LABELS).map(([k, [n, u]]) => `<label><span>${n}</span><span class="nu-in"><input data-nu="${k}" inputmode="decimal" value="${c.nu?.[k] ?? ''}"><i>${u}</i></span></label>`).join('')}</div>
    <details ${c.ingr ? '' : ''}><summary>ingredientes</summary><textarea data-field="ingr" rows="3" placeholder="Lista de ingredientes (opcional)">${esc(c.ingr || '')}</textarea></details>
    <div class="actions">
      ${!sheetCtx.isNew ? `<button class="btn danger" data-act="ff-del">${icon('trash', 'mini')} Excluir</button>` : ''}
      <button class="btn" data-act="ff-save">${icon('check', 'mini')} Salvar</button>
    </div>
    <input type="hidden" id="ff-code-in">
  </div>`;
}
function openFoodForm(food, isNew, then = null) {
  sheetCtx = { form: 'food', food: JSON.parse(JSON.stringify(food)), isNew, then };
  openSheet(foodForm(), sheetCtx);
}
const rerenderForm = () => { const y = $('.sheet-card').scrollTop; $('#sheet-body').innerHTML = sheetCtx.form === 'food' ? foodForm() : optForm(); $('.sheet-card').scrollTop = y; };

// adivinha ícone e tipo pelo nome
function guessKind(name = '') {
  const n = name.toLowerCase();
  const R = [[/manteiga/, 'manteiga', 'laticinio'], [/requeij|cream cheese|ricota|creme/, 'pote', 'laticinio'], [/parmes/, 'parmesao', 'laticinio'],
    [/queijo|mussarela|muçarela|prato|minas/, 'queijo', 'laticinio'], [/leite/, 'caixinha', 'laticinio'], [/iogurte/, 'iogp', 'laticinio'],
    [/mate|chá|cha |suco|refri|água|agua|bebida/, 'garrafa', 'bebida'], [/biscoit|bolacha|cracker|torrada/, 'biscoito', 'mercearia'],
    [/macarr|massa|espaguete|penne/, 'macarrao', 'mercearia'], [/geleia|mel|pasta|azeitona|conserva/, 'frasco', 'mercearia']];
  for (const [re, ic, cat] of R) if (re.test(n)) return { ic, cat };
  return {};
}
function mergeFood(target, data) {
  if (data.n && !target.n) target.n = data.n;
  if (data.brand && !target.brand) target.brand = data.brand;
  for (const k of ['cat', 'ic', 'u']) if (data[k] && target._fresh) target[k] = data[k];
  if (data.pack) target.pack = data.pack;
  if (data.pl) target.pl = data.pl;
  if (data.ingr) target.ingr = data.ingr;
  if (data.nova) target.nova = data.nova;
  if (data.code) target.code = data.code;
  const nu = Object.fromEntries(Object.entries(data.nu || {}).filter(([, v]) => v != null && !Number.isNaN(v)));
  if (Object.keys(nu).length) target.nu = { ...nu, src: data.src };
}

function saveFood() {
  const c = sheetCtx.food;
  if (!c.n.trim()) return toast('Dê um nome ao alimento', 'pacote');
  c.pack = Math.max(1, +String(c.pack).replace(',', '.') || 1);
  if (c.u === 'un') c.w = +String(c.w || '').replace(',', '.') || 0;
  if (!c.pl || sheetCtx.plAuto) c.pl = c.u === 'un' ? 'unidade' : `${c.pack} ${c.u}`;
  delete c._fresh;
  let id = c.id;
  if (sheetCtx.isNew) { id = c.id || 'c_' + Math.random().toString(36).slice(2, 8); c.id = id; state.foods.push(c); }
  else state.foods = state.foods.map(f => (f.id === id ? c : f));
  syncCustom(state);
  replan();
  save();
  const then = sheetCtx.then;
  toast('Alimento salvo', id);
  if (then?.opt) { then.opt.items.push([id, F[id].m === 'count' ? 1 : 30]); openOptForm(then.opt, then.isNew); return; }
  if (sheetCtx.isNew) {
    const food = F[id];
    sheetCtx = { f: id, loc: food.loc, origLoc: food.loc, q: food.pack, isNew: true };
    openSheet(editorSheet(id, food.loc, true), sheetCtx);
  } else closeSheet();
}

function deleteFood() {
  const id = sheetCtx.food.id;
  if (!confirm(`Excluir ${sheetCtx.food.n}? Sai do estoque e das opções da casa.`)) return;
  state.foods = state.foods.filter(f => f.id !== id);
  state.stock = state.stock.filter(s => s.f !== id);
  for (const o of state.options) o.items = o.items.filter(([f]) => f !== id);
  for (const k of Object.keys(state.cart)) delete state.cart[k][id];
  for (const k of Object.keys(state.extras)) delete state.extras[k][id];
  syncCustom(state); replan(); save(); closeSheet();
  toast('Excluído', 'trash');
}

// ---------- leitura de print e código de barras
const status = html => { const el = $('#scan-status'); if (el) el.innerHTML = html; };
async function handlePrint(file) {
  if (sheetCtx?.form !== 'food') openFoodForm({ ...NEW_FOOD(), _fresh: true }, true);
  status(`${robot('oh', 'tiny')}<span>Lendo o print… <b id="ocr-p">0%</b></span>`);
  try {
    const r = await readPrint(file, p => { const el = $('#ocr-p'); if (el) el.textContent = Math.round(p * 100) + '%'; });
    const found = Object.keys(r.nu).length;
    if (!found && !r.name) { status(''); return toast('Não consegui ler esse print', 'caixinha'); }
    mergeFood(sheetCtx.food, { ...r, n: r.name, ...guessKind(r.name), src: 'print' });
    rerenderForm();
    status(`<span>✓ Li ${found} valores${r.name ? ` e o nome “${esc(r.name)}”` : ''}. Confira antes de salvar.</span>`);
  } catch (err) { status(''); toast(err.message, 'caixinha'); }
}
async function handleCode(file) {
  if (sheetCtx?.form !== 'food') openFoodForm({ ...NEW_FOOD(), _fresh: true }, true);
  status(`${robot('oh', 'tiny')}<span>Procurando o código…</span>`);
  try {
    const code = await readBarcode(file);
    if (!code) { status(''); return toast('Não achei o código na foto. Tente mais perto.', 'pacote'); }
    await fetchCode(code);
  } catch (err) { status(''); toast(err.message, 'pacote'); }
}
async function fetchCode(code) {
  status(`${robot('oh', 'tiny')}<span>Código ${esc(code)}. Buscando o produto…</span>`);
  const p = await lookupProduct(code);
  if (!p) { sheetCtx.food.code = code; status(`<span>Código ${esc(code)} não está na base. Use <b>Ler print</b> pros valores.</span>`); return; }
  mergeFood(sheetCtx.food, { ...p, ...guessKind(p.n), src: 'off' });
  if (p.n) sheetCtx.food.n = sheetCtx.food.n || p.n;
  rerenderForm();
  status(`<span>✓ Achei: <b>${esc(p.n || code)}</b>${p.brand ? ` (${esc(p.brand)})` : ''}. Confira os valores.</span>`);
}

// ---------- opções da casa
const MEAL_N = { cafe: 'Café da manhã', lanche: 'Lanche', jantar: 'Jantar', ceia: 'Ceia' };
const NEW_OPT = meal => ({ n: '', meal: meal || 'ceia', ic: 'pote', max: 2, on: true, ok: false, how: '', items: [] });

function optCompare(opt) {
  const ws = curWeek(), plan = ensurePlan(ws), d = Math.max(0, todayIdx(ws));
  const P = state.settings.people;
  const p2 = JSON.parse(JSON.stringify(plan));
  delete p2.x[`${d}-${opt.meal}`];
  if (opt.meal === 'jantar' && p2.dn[d] === 'x') p2.dn[d] = 'm';
  const official = dayMeals(p2, d, P).find(m => m.key === opt.meal);
  OPTS.__tmp = opt;
  p2.x[`${d}-${opt.meal}`] = '__tmp';
  if (opt.meal === 'jantar') p2.dn[d] = 'x';
  const mine = dayMeals(p2, d, P).find(m => m.key === opt.meal);
  delete OPTS.__tmp;
  return { mine: sumNutr(mine.items), official: sumNutr(official.items), officialName: official.name || 'do plano' };
}

function qtyLabel(f, q) {
  if (f.startsWith('@')) return q === 1 ? '1 porção' : `${q}×`;
  const food = F[f];
  if (food.m === 'count') return `${q} un`;
  return `${q} ${food.u === 'ml' ? 'ml' : 'g'}`;
}

function optForm() {
  const o = sheetCtx.opt;
  const cmp = o.items.length ? optCompare(o) : null;
  const P = state.settings.people;
  const ultra = o.items.some(([f]) => F[f] && (F[f].nova === 4 || looksUltra(F[f].ingr)));
  return `<div class="form">
    <h2>${sheetCtx.isNew ? 'Nova opção da casa' : 'Opção da casa'}</h2>
    <div class="ff-head">
      <div class="big-ic">${icon(o.ic)}</div>
      <div class="ff-names"><input data-ofield="n" placeholder="Nome (ex.: Biscoito com requeijão)" value="${esc(o.n)}"></div>
    </div>
    <div class="ctl col"><span>No lugar de</span><div class="chips">${Object.entries(MEAL_N).map(([k, n]) => `<button class="${o.meal === k ? 'on' : ''}" data-act="of" data-k="meal" data-v="${k}">${n}</button>`).join('')}</div></div>
    <div class="gallery">${[...GALLERY, 'meal_cafe', 'meal_lanche', 'meal_ceia', 'snack_iogurte', 'dinner_salada'].map(g => `<button class="${o.ic === g ? 'on' : ''}" data-act="of" data-k="ic" data-v="${g}">${icon(g)}</button>`).join('')}</div>
    <h3 class="sub">Ingredientes <small>por pessoa</small></h3>
    <div class="ingr">${o.items.map(([f, q], i) => `<div class="ingr-row">
        ${icon(f.startsWith('@') ? PLACEHOLDERS[f].ic : f)}<span>${esc(f.startsWith('@') ? PLACEHOLDERS[f].n : F[f].n)}</span>
        <div class="stepper"><button data-act="oq" data-i="${i}" data-dir="-1">−</button><b>${qtyLabel(f, q)}</b><button data-act="oq" data-i="${i}" data-dir="1">+</button></div>
        <button class="x" data-act="orm" data-i="${i}">✕</button></div>`).join('') || '<p class="tip">Nenhum ainda.</p>'}</div>
    <button class="btn ghost wide" data-act="o-add">${icon('plus', 'mini')} Ingrediente</button>
    ${cmp ? `<div class="compare">
      <div><b>Sua opção</b><span>${nutriLine(cmp.mine, P) || '—'}</span></div>
      <div><b>Plano (${esc(cmp.officialName)})</b><span>${nutriLine(cmp.official, P) || '—'}</span></div>
      ${cmp.mine.kcal && cmp.official.kcal ? `<p class="${cmp.mine.prot < cmp.official.prot * .7 ? 'warn-tip' : ''}">${diffText(cmp.mine, cmp.official)}</p>` : ''}
    </div>` : ''}
    ${ultra ? `<p class="tip warn-tip">⚠️ Tem item com cara de ultraprocessado. Melhor deixar pra poucas vezes.</p>` : ''}
    <div class="ctl"><span>Até quantas vezes por semana</span><div class="stepper"><button data-act="of-max" data-dir="-1">−</button><b>${o.max}×</b><button data-act="of-max" data-dir="1">+</button></div></div>
    <div class="ctl"><span>Liberado pela nutri<small>tira o selo “fora do plano”</small></span><button class="switch ${o.ok ? 'on' : ''}" data-act="of" data-k="ok" data-v="${o.ok ? 0 : 1}"><i></i></button></div>
    <details><summary>como fazer</summary><textarea data-ofield="how" rows="3" placeholder="Modo de preparo (opcional)">${esc(o.how || '')}</textarea></details>
    <div class="actions">
      ${!sheetCtx.isNew ? `<button class="btn danger" data-act="o-del">${icon('trash', 'mini')} Excluir</button>` : ''}
      <button class="btn" data-act="o-save">${icon('check', 'mini')} Salvar</button>
    </div></div>`;
}
function diffText(a, b) {
  const dk = r1(a.kcal - b.kcal), dp = r1(a.prot - b.prot);
  const sg = v => (v > 0 ? `+${v}` : `${v}`);
  return `Diferença: ${sg(dk)} kcal e ${sg(dp)} g de proteína em relação ao plano.`;
}
function openOptForm(opt, isNew) {
  sheetCtx = { form: 'opt', opt: JSON.parse(JSON.stringify(opt)), isNew };
  openSheet(optForm(), sheetCtx);
}
function saveOpt() {
  const o = sheetCtx.opt;
  if (!o.n.trim()) return toast('Dê um nome à opção', 'meal_ceia');
  if (!o.items.length) return toast('Coloque pelo menos 1 ingrediente', 'meal_ceia');
  if (sheetCtx.isNew) { o.id = 'o_' + Math.random().toString(36).slice(2, 8); state.options.push(o); }
  else state.options = state.options.map(x => (x.id === o.id ? o : x));
  syncCustom(state); replan(); save(); closeSheet();
  toast(o.on && o.max ? `Entra até ${o.max}× na semana` : 'Opção salva', 'calendar');
}

// cria uma sugestão pronta, cadastrando os alimentos que faltarem
function addOptionTemplate(tplKey) {
  const t = OPTION_TEMPLATES.find(x => x.tpl === tplKey);
  const items = t.items.map(([f, q]) => {
    if (!f.startsWith('tpl:')) return [f, q];
    const k = f.slice(4);
    const SAME = { requeijao: /requeij/i, biscoito: /biscoit|bolacha|cracker/i, mussarela: /mussarela|muçarela|mozzarella/i,
      prato: /prato/i, parmesao: /parmes/i, macarrao: /macarr|massa/i, manteiga: /manteiga/i, mate: /mate/i };
    let food = state.foods.find(x => x.tpl === k) || state.foods.find(x => SAME[k]?.test(x.n));
    if (!food) { food = fromTemplate(k, 'c_' + k + '_' + Math.random().toString(36).slice(2, 5)); state.foods.push(food); }
    return [food.id, q];
  });
  syncCustom(state);
  openOptForm({ ...NEW_OPT(t.meal), n: t.n, ic: t.ic, max: t.max, how: t.how, tpl: t.tpl, items }, true);
}

// ---------- trocar uma refeição inteira
function mealSwapSheet(d, key) {
  const ws = selWs(), plan = state.plans[ws], P = state.settings.people;
  const clone = () => JSON.parse(JSON.stringify(plan));
  const mealOf = p2 => dayMeals(p2, d, P).find(m => m.key === key);
  const k = `${d}-${key}`;
  const off = patch => { const p2 = clone(); delete p2.x[k]; if (key === 'jantar' && p2.dn[d] === 'x') p2.dn[d] = 'm'; patch?.(p2); return mealOf(p2); };
  const list = [];
  if (key === 'lanche') for (const [s, v] of Object.entries(SNACKS)) list.push({ v: `sn:${s}`, n: v.n, ic: v.ic, meal: off(p => (p.sn[d] = s)) });
  else if (key === 'jantar') {
    list.push({ v: 'dn:m', n: 'Marmita (igual almoço)', ic: 'marmita', meal: off(p => (p.dn[d] = 'm')) });
    for (const [s, v] of Object.entries(LIGHT)) list.push({ v: `dn:${s}`, n: v.n, ic: v.ic, meal: off(p => (p.dn[d] = s)) });
  } else list.push({ v: 'plan', n: key === 'cafe' ? 'Fruta, pão, ovos e café' : 'Iogurte natural com granola', ic: MEALS.find(m => m.key === key).ic, meal: off() });
  for (const o of Object.values(OPTS).filter(o => o.meal === key)) {
    const p2 = clone(); p2.x[k] = o.id; if (key === 'jantar') p2.dn[d] = 'x';
    list.push({ v: `x:${o.id}`, n: o.n, ic: o.ic, fora: !o.ok, meal: mealOf(p2) });
  }
  const cur = plan.x?.[k] ? `x:${plan.x[k]}` : key === 'lanche' ? `sn:${plan.sn[d]}` : key === 'jantar' ? `dn:${plan.dn[d]}` : 'plan';
  const html = list.map(o => `<button class="opt-row ${o.v === cur ? 'on' : ''}" data-act="pick" data-v="${o.v}">
      ${icon(o.ic)}<span><b>${esc(o.n)}</b>${o.fora ? '<em class="selo">fora do plano</em>' : ''}<small>${nutriLine(sumNutr(o.meal.items), P)}</small></span></button>`).join('');
  openSheet(`<h2>${MEAL_N[key] || 'Trocar'}</h2><p class="tip">Vale só pra ${dayName(ws, d).toLowerCase()}.</p>
    <div class="opt-list">${html}</div>
    <button class="btn ghost wide" data-act="o-new" data-meal="${key}">${icon('plus', 'mini')} Criar opção da casa</button>`, { swap: { k: 'meal', d, m: key } });
}

// ---------- seções novas nos Ajustes
function ajustesExtras() {
  const tpls = OPTION_TEMPLATES.filter(t => !state.options.some(o => o.tpl === t.tpl));
  return `
    <section class="card set col">
      <div class="set-h">${icon('meal_ceia')}<b>Opções da casa</b></div>
      <p class="tip">Trocas suas pra alguma refeição. Entram no cardápio até o limite da semana.</p>
      ${state.options.map(o => `<div class="opt-line">
        <button class="opt-main" data-act="o-edit" data-id="${o.id}">${icon(o.ic)}<span><b>${esc(o.n)}</b><small>${MEAL_N[o.meal]} · até ${o.max}×/sem</small>${o.ok ? '' : '<em class="selo">fora do plano</em>'}</span></button>
        <button class="switch ${o.on ? 'on' : ''}" data-act="o-toggle" data-id="${o.id}"><i></i></button></div>`).join('')}
      ${tpls.length ? `<div class="sugs"><small>Sugestões:</small>${tpls.map(t => `<button data-act="o-tpl" data-k="${t.tpl}">+ ${esc(t.n)}</button>`).join('')}</div>` : ''}
      <button class="btn ghost wide" data-act="o-new">${icon('plus', 'mini')} Nova opção</button>
    </section>
    <section class="card set col">
      <div class="set-h">${icon('pote')}<b>Meus alimentos</b></div>
      ${state.foods.length ? `<div class="row-scroll">${state.foods.map(f => `<button class="tile small" data-act="food-edit" data-f="${f.id}">${icon(f.id)}<small>${esc(f.n)}</small></button>`).join('')}</div>` : '<p class="tip">Nenhum ainda. Cadastre pelo print do Desrotulando, pelo código de barras ou digitando.</p>'}
      <button class="btn ghost wide" data-act="food-new">${icon('plus', 'mini')} Novo alimento</button>
    </section>`;
}

// ---------- eventos
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act, ds = el.dataset;
  switch (a) {
    case 'imp-print': $('#pic-print').click(); break;
    case 'imp-code': $('#pic-code').click(); break;
    case 'food-new': openFoodForm({ ...NEW_FOOD(ds.cat), _fresh: true }, true, sheetCtx?.mode === 'opt' ? sheetCtx.then : null); break;
    case 'tpl-food': openFoodForm(fromTemplate(ds.k), true); break;
    case 'food-edit': openFoodForm(state.foods.find(f => f.id === ds.f), false); break;
    case 'ff': {
      const c = sheetCtx.food;
      c[ds.k] = ds.k === 'always' ? !!+ds.v : ds.v;
      if (ds.k === 'loc') c.days = c.days || 30;
      if (ds.k === 'u') sheetCtx.plAuto = true;
      rerenderForm();
      break;
    }
    case 'ff-step': {
      const c = sheetCtx.food, v = c[ds.k] || 0, dir = +ds.dir;
      const step = v >= 60 ? 15 : v >= 14 ? 7 : 1;
      c[ds.k] = Math.max(ds.k === 'days' ? 1 : 0, v + dir * step);
      rerenderForm();
      break;
    }
    case 'ff-save': saveFood(); break;
    case 'ff-del': deleteFood(); break;
    case 'o-new': openOptForm(NEW_OPT(ds.meal), true); break;
    case 'o-edit': openOptForm(state.options.find(o => o.id === ds.id), false); break;
    case 'o-tpl': addOptionTemplate(ds.k); break;
    case 'o-toggle': {
      const o = state.options.find(x => x.id === ds.id);
      o.on = !o.on; syncCustom(state); replan(); save();
      break;
    }
    case 'of': {
      const o = sheetCtx.opt;
      o[ds.k] = ds.k === 'ok' ? !!+ds.v : ds.v;
      rerenderForm();
      break;
    }
    case 'of-max': sheetCtx.opt.max = Math.max(0, Math.min(7, sheetCtx.opt.max + +ds.dir)); rerenderForm(); break;
    case 'oq': {
      const it = sheetCtx.opt.items[+ds.i], f = it[0];
      const step = f.startsWith('@') ? .5 : F[f].m === 'count' ? .5 : it[1] >= 50 ? 10 : 5;
      it[1] = Math.max(step, Math.round((it[1] + +ds.dir * step) * 10) / 10);
      rerenderForm();
      break;
    }
    case 'orm': sheetCtx.opt.items.splice(+ds.i, 1); rerenderForm(); break;
    case 'o-add': openCatalog('opt', { then: { opt: sheetCtx.opt, isNew: sheetCtx.isNew } }); break;
    case 'opt-add': {
      const { opt, isNew } = sheetCtx.then;
      const f = ds.f;
      opt.items.push([f, f.startsWith('@') ? 1 : F[f].m === 'count' ? 1 : F[f].custom ? 30 : F[f].por || 30]);
      openOptForm(opt, isNew);
      break;
    }
    case 'o-save': saveOpt(); break;
    case 'o-del': {
      if (!confirm('Excluir essa opção?')) break;
      state.options = state.options.filter(o => o.id !== sheetCtx.opt.id);
      syncCustom(state); replan(); save(); closeSheet();
      break;
    }
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (sheetCtx?.form === 'food') {
    if (t.dataset.field) { sheetCtx.food[t.dataset.field] = t.value; if (t.dataset.field === 'pack') sheetCtx.plAuto = true; }
    if (t.dataset.nu) {
      const v = t.value.trim().replace(',', '.');
      sheetCtx.food.nu ||= {};
      if (v === '' || Number.isNaN(+v)) delete sheetCtx.food.nu[t.dataset.nu]; else sheetCtx.food.nu[t.dataset.nu] = +v;
      if (sheetCtx.food.nu.src !== 'print' && sheetCtx.food.nu.src !== 'off') { delete sheetCtx.food.nu.approx; sheetCtx.food.nu.src = 'manual'; }
    }
  }
  if (sheetCtx?.form === 'opt' && t.dataset.ofield) sheetCtx.opt[t.dataset.ofield] = t.value;
});

document.addEventListener('change', e => {
  const t = e.target;
  if ((t.id === 'pic-print' || t.id === 'pic-code') && t.files[0]) {
    const file = t.files[0];
    t.value = '';
    if (t.id === 'pic-print') handlePrint(file); else handleCode(file);
  }
});

// ---------- início
render();
if (!state.onboarded) showTour(0);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
