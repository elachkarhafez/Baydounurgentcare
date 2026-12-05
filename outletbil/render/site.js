/* Outletbil: the opening, the lot (live filters, FLIP), the car sheet (gallery, loan calculator), compare,
   the budget finder, the trade-in plate form and the page machinery. Engine: kit/prime (Sign, UI). */
const { Sign, UI } = Prime, C = CONFIG, S = STOCK, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const nf = new Intl.NumberFormat('sv-SE');
const kr = n => nf.format(Math.round(n)) + ' kr';
const mil = n => nf.format(n) + ' mil';
const CARS = S.cars.map((c, i) => Object.assign(c, { ix: i, title: c.h, pic: `media/cars/${c.k}/t.webp` }));
const byKey = Object.fromEntries(CARS.map(c => [c.k, c]));
const L = C.loan;
function monthly(price, dep = L.dep, months = L.months, rate = L.rate) {
  const loan = price * (1 - dep / 100), r = rate / 100 / 12;
  return loan <= 0 ? 0 : loan * r / (1 - Math.pow(1 + r, -months));
}
CARS.forEach(c => { c.mo = Math.round(monthly(c.p)); });
const store = { get(k, d) { try { const v = localStorage.getItem('ob:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ob:' + k, JSON.stringify(v)); } catch (e) { } } };
$$('[data-count]').forEach(e => e.textContent = CARS.length);

/* ---------------------------------------------------------------- 1. the opening: the bay lights up, the plate builds */
const sign = $('#sign');
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
function bayScene(ctx) {
  // their photo bay in perspective: LED panels in the ceiling, white walls, grey tile floor (from their listing photos)
  const ov = $('.pr-ov'); if (!ov) return 0;
  const bay = document.createElement('div'); bay.className = 'bay'; ov.appendChild(bay); ctx.temp(bay);
  const K = 380, VX = 500, VY = 500, P = (x, y, z) => [VX + x / z * K, VY + y / z * K];
  const pts = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  const svg = svgEl('svg', { viewBox: '0 0 1000 1000', preserveAspectRatio: 'xMidYMid slice' }, bay);
  const W = 3.6, TOP = -1.25, FL = 1, ZN = .3, ZB = 6;
  const poly = (a, fill, p = svg) => svgEl('polygon', { points: pts(a), fill }, p);
  poly([P(-W, TOP, ZN), P(W, TOP, ZN), P(W, TOP, ZB), P(-W, TOP, ZB)], '#DCE0E1');            // ceiling
  poly([P(-W, TOP, ZN), P(-W, TOP, ZB), P(-W, FL, ZB), P(-W, FL, ZN)], '#E7EAEA');            // left wall
  poly([P(W, TOP, ZN), P(W, TOP, ZB), P(W, FL, ZB), P(W, FL, ZN)], '#E7EAEA');                // right wall
  poly([P(-W, TOP, ZB), P(W, TOP, ZB), P(W, FL, ZB), P(-W, FL, ZB)], '#F2F4F4');              // back wall
  const floor = poly([P(-W, FL, ZN), P(W, FL, ZN), P(W, FL, ZB), P(-W, FL, ZB)], '#76777A');  // tile floor
  const lines = svgEl('g', { stroke: '#8D8E91', 'stroke-width': 1.4, fill: 'none' }, svg);
  for (let x = -W; x <= W + .01; x += .6) {
    const [a, b] = [P(x, FL, ZN), P(x, FL, ZB)];
    const l = svgEl('line', { x1: b[0], y1: b[1], x2: a[0], y2: a[1], pathLength: 1, 'stroke-dasharray': '1 1', 'vector-effect': 'non-scaling-stroke' }, lines);
    ctx.animate(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .02 + Math.abs(x) * .03, dur: .55, ease: 'cubic-bezier(.3,.6,.2,1)' });
  }
  // transverse tile joints: they stream toward the camera as the car rolls in (1/z spacing, so it reads as depth)
  const clip = svgEl('clipPath', { id: 'bayfl' }, svgEl('defs', {}, svg)); poly([P(-W, FL, ZN), P(W, FL, ZN), P(W, FL, ZB), P(-W, FL, ZB)], '#000', clip);
  const tg = svgEl('g', { 'clip-path': 'url(#bayfl)' }, svg);
  for (let k = 0; k < 11; k++) {
    const z0 = ZB - k * .6; if (z0 <= ZN) break;
    const ln = svgEl('line', { x1: -1, x2: 1, y1: 0, y2: 0, stroke: '#8D8E91', 'stroke-width': 1.4, 'vector-effect': 'non-scaling-stroke' }, tg);
    const kf = [];
    for (let j = 0; j <= 10; j++) {
      const z = Math.max(.12, z0 - 1.2 * j / 10), [, y] = P(0, FL, z), half = W / z * K;
      kf.push({ transform: `translate(${VX}px,${y.toFixed(1)}px) scale(${half.toFixed(1)},1)` });
    }
    ctx.animate(ln, kf.slice(0, 1).concat(kf.slice(0, 1)), { at: 0, dur: .02 });
    ctx.animate(ln, kf, { at: 1.0, dur: .95, ease: 'cubic-bezier(.45,.1,.25,1)' });
    ctx.animate(ln, [{ opacity: 0 }, { opacity: 1 }], { at: .35, dur: .4 });
  }
  // ceiling LED panels flick on, back row first
  const pg = svgEl('g', {}, svg);
  [5.3, 4.4, 3.5, 2.6, 1.95, 1.45].forEach((z, row) => [-2.4, -.8, .8, 2.4].forEach((x, col) => {
    const d = .22, w = .42, a = [P(x - w, TOP, z - d), P(x + w, TOP, z - d), P(x + w, TOP, z + d), P(x - w, TOP, z + d)];
    const glow = poly(a, '#FFFFFF', pg); glow.setAttribute('opacity', '0');
    ctx.animate(glow, [{ opacity: .12 }, { opacity: 1, offset: .25 }, { opacity: .3, offset: .45 }, { opacity: 1 }], { at: .12 + row * .09 + (col % 2) * .03, dur: .32, ease: 'linear' });
  }));
  ctx.animate(floor, [{ opacity: .0 }, { opacity: 1 }], { at: 0, dur: .4 });
  // headlights: two warm pools come up from below, a wash lights the wall
  const hl = [-1, 1].map(s => { const d = document.createElement('i'); d.className = 'hl'; d.style.left = `calc(50% + ${s * 24}vmin - 35vmin)`; bay.appendChild(d); return d; });
  const wash = document.createElement('i'); wash.className = 'wash'; bay.appendChild(wash);
  hl.forEach((d, i) => ctx.animate(d, [{ opacity: 0, transform: 'translateY(40vmin) scale(1.5,1.2)' }, { opacity: .9, transform: 'translateY(4vmin) scale(1.1,1)', offset: .55 }, { opacity: .75, transform: 'translateY(0) scale(1,.9)' }], { at: 1.05 + i * .04, dur: .8, ease: 'cubic-bezier(.2,.7,.2,1)' }));
  ctx.animate(wash, [{ opacity: 0 }, { opacity: .7, offset: .35 }, { opacity: .2 }], { at: 1.35, dur: .7, ease: 'ease-out' });
  return 2.1;
}
const introOpts = {
  mount: { label: 'Outletbil', glow: false, strokeWidth: 1.1 },
  exit: 'lift', stageWidth: Math.min(innerWidth * .8, 560), skipLabel: 'Hoppa över',
  handoff: { at: 1.78, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run: bayScene },
    { type: 'trace', target: 'plate', at: .05, dur: .5 },
    { type: 'fill', target: 'plate', at: .34, dur: .3 },
    { type: 'rise', target: 'word', at: .5, stagger: .06, dur: .5, dy: 9, order: 'x', ease: 'cubic-bezier(.2,.9,.25,1.15)' },
    { type: 'trace', target: 'word', at: .5, stagger: .06, dur: .46, order: 'x' },
    { type: 'fill', target: 'word', at: .86, stagger: .05, dur: .32, order: 'x' },
    { type: 'sweep', at: 1.38, dur: .5 },
    { type: 'particles', from: 'word', shape: 'spark', count: 9, color: ['#ffffff', '#E7D3A9'], at: 1.5, dur: .25, size: 2.2, speed: 60, gravity: 0, spread: 360, life: .5 }
  ],
  onDone: afterIntro
};
function shine() {
  const s = sign.__sign; if (!s || RM()) return;
  s.shine.animate([{ opacity: 1, translate: '0px 0px' }, { opacity: 1, translate: s.travel + 'px 0px' }], { duration: 700, easing: 'cubic-bezier(.45,0,.3,1)' });
}
function afterIntro() {
  setTimeout(shine, 400);
  if (FINE) sign.addEventListener('mouseenter', shine);
  stage.start();
  route();
}

/* ---------------------------------------------------------------- 2. open now, in Kungälv's time */
const DAY = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
const hh = h => String(h).padStart(2, '0');
function nowSE() {
  const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: C.tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value);
  return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + +p.minute / 60 };
}
function openText() {
  const n = nowSE(), t = C.hours[n.wd];
  if (t && n.h >= t[0] && n.h < t[1]) return { open: true, text: `Öppet nu, till ${hh(t[1])}` };
  if (t && n.h < t[0]) return { open: false, text: `Stängt just nu, öppnar ${hh(t[0])} idag` };
  for (let i = 1; i < 8; i++) { const d = (n.wd + i) % 7, x = C.hours[d]; if (x) return { open: false, text: `Stängt just nu, öppnar ${i === 1 ? 'i morgon' : DAY[d]} ${hh(x[0])}` }; }
  return { open: false, text: '' };
}
function paintOpen() {
  const o = openText();
  $$('[data-open-now]').forEach(e => e.textContent = 'Rattgatan 33, Kungälv · ' + o.text);
  $$('[data-open-dot]').forEach(e => e.classList.toggle('open', o.open));
  const wd = nowSE().wd, rows = [['Måndag–fredag', [1, 2, 3, 4, 5], '09–18'], ['Lördag', [6], '11–15'], ['Söndag', [0], 'Stängt']];
  $('#hours').innerHTML = rows.map(r => `<li${r[1].includes(wd) ? ' aria-current="date"' : ''}><span>${r[0]}</span><span>${r[2]}</span></li>`).join('');
}
paintOpen(); setInterval(paintOpen, 60000);
$('#mapsLink').href = C.maps;

/* ---------------------------------------------------------------- 3. the stage: newest arrivals in their bay */
const stage = (() => {
  const track = $('#stage'), dots = $('#stageDots'), list = CARS.slice(0, 6), DUR = 4800;
  track.innerHTML = list.map((c, i) => `<button type="button" class="slide" data-car="${c.k}" aria-label="${esc(c.h)}, ${c.y}, ${kr(c.p)}. Visa bilen">
    <span class="slide-ph"><img src="media/cars/${c.k}/0.webp" srcset="media/cars/${c.k}/t.webp 480w, media/cars/${c.k}/0.webp 960w" sizes="(min-width: 900px) 380px, 84vw" width="960" height="720" alt="" ${i > 1 ? 'loading="lazy"' : 'fetchpriority="high"'}></span>
    <span class="slide-plate"><span style="min-width:0"><h3>${esc(c.h)}</h3><small>${c.y} · ${mil(c.m)} · ${esc(c.g)}</small></span><span class="slide-price">${kr(c.p)}<small><br>ca ${kr(c.mo)}/mån</small></span><i class="bar-p"></i></span>
  </button>`).join('');
  const slides = [...track.children];
  dots.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Bil ${i + 1} av ${slides.length}"></button>`).join('');
  const D = [...dots.children];
  let cur = 0, timer = 0, bar = null, paused = false, vis = true, started = false;
  const x0 = () => slides[0].offsetLeft;
  const idx = () => { let b = 0, bd = 1e9; slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft - x0() - track.scrollLeft); if (d < bd) { bd = d; b = i; } }); return b; };
  const paint = i => { D.forEach((d, j) => { d.classList.toggle('on', i === j); d.setAttribute('aria-current', i === j); }); };
  function go(i, user) {
    cur = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[cur].offsetLeft - x0(), behavior: RM() ? 'auto' : 'smooth' });
    paint(cur); light(cur);
    if (user) restart();
  }
  function light(i) { slides.forEach((s, j) => s.classList.toggle('lit', j === i)); }
  function tick() {
    if (bar) bar.cancel();
    if (!started || paused || !vis || document.hidden || RM()) return;
    const b = slides[cur].querySelector('.bar-p');
    bar = b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, easing: 'linear' });
    bar.onfinish = () => go(cur + 1);
  }
  function restart() { clearTimeout(timer); timer = setTimeout(tick, 650); }
  track.addEventListener('scroll', () => { const i = idx(); if (i !== cur) { cur = i; paint(i); light(i); restart(); } }, { passive: true });
  D.forEach((d, i) => d.addEventListener('click', () => go(i, true)));
  $$('[data-stage]').forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.stage, true)));
  const pause = v => { paused = v; v ? (bar && bar.cancel()) : restart(); };
  track.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pause(true));
  track.addEventListener('pointerleave', e => e.pointerType === 'mouse' && pause(false));
  track.addEventListener('touchstart', () => pause(true), { passive: true });
  track.addEventListener('touchend', () => setTimeout(() => pause(false), 2500), { passive: true });
  track.addEventListener('focusin', () => pause(true)); track.addEventListener('focusout', () => pause(false));
  new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? restart() : bar && bar.cancel(); }, { threshold: .35 }).observe(track);
  document.addEventListener('visibilitychange', () => document.hidden ? bar && bar.cancel() : restart());
  paint(0);
  return { start() { if (started) return; started = true; light(0); restart(); } };
})();

/* ---------------------------------------------------------------- 4. the lot: live filters, sort, FLIP */
const F = { q: '', flags: new Set(), brand: '', max: null, year: null, mil: null, body: new Set(), fuel: new Set(), sort: 'new', mode: 'cash' };
let limit = 12;
const cmpSet = new Set(store.get('cmp', []).filter(k => byKey[k]));
const lot = $('#cars'), nodes = new Map();
const range = (sel, min, max, step, val, fmt) => { const r = $(sel); Object.assign(r, { min, max, step }); r.value = val; r._fmt = fmt; return r; };
const paintRange = r => { r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); };
const MAXP = Math.ceil(Math.max(...CARS.map(c => c.p)) / 10000) * 10000, MAXM = Math.ceil(Math.max(...CARS.map(c => c.mo)) / 500) * 500;
const YMIN = Math.min(...CARS.map(c => c.y)), YMAX = Math.max(...CARS.map(c => c.y)), MMAX = Math.ceil(Math.max(...CARS.map(c => c.m)) / 1000) * 1000;
const rMax = $('#fMax'), rYear = range('#fYear', YMIN, YMAX, 1, YMIN), rMil = range('#fMil', 0, MMAX, 1000, MMAX);
function setMaxRange() {
  const m = F.mode === 'month';
  Object.assign(rMax, { min: m ? 1000 : 50000, max: m ? MAXM : MAXP, step: m ? 250 : 10000 });
  rMax.value = F.max == null ? rMax.max : F.max; paintRange(rMax);
  $('#fMaxT').textContent = m ? 'Per månad högst' : 'Pris högst';
  $('#fMaxV').textContent = F.max == null ? 'inget tak' : (m ? kr(F.max) + '/mån' : kr(F.max));
}
// brand select and the body / fuel options, with counts
const count = (k) => CARS.reduce((o, c) => (o[c[k]] = (o[c[k]] || 0) + 1, o), {});
const brands = count('mk');
$('#fBrand').insertAdjacentHTML('beforeend', Object.keys(brands).sort((a, b) => a.localeCompare(b, 'sv')).map(b => `<option value="${esc(b)}">${esc(b)} (${brands[b]})</option>`).join(''));
const opts = (el, k, set) => { const n = count(k); $(el).innerHTML = Object.keys(n).filter(Boolean).sort((a, b) => n[b] - n[a]).map(v => `<label><input type="checkbox" value="${esc(v)}"><span>${esc(v)} <em>${n[v]}</em></span></label>`).join(''); $(el).addEventListener('change', e => { e.target.checked ? set.add(e.target.value) : set.delete(e.target.value); limit = 12; render(); }); };
opts('#fBody', 'b', F.body); opts('#fFuel', 'f', F.fuel);

function match(c) {
  if (F.brand && c.mk !== F.brand) return false;
  for (const f of F.flags) if (!c.fl.includes(f)) return false;
  if (F.max != null && (F.mode === 'month' ? c.mo : c.p) > F.max) return false;
  if (F.year != null && c.y < F.year) return false;
  if (F.mil != null && c.m > F.mil) return false;
  if (F.body.size && !F.body.has(c.b)) return false;
  if (F.fuel.size && !F.fuel.has(c.f)) return false;
  if (F.q) {
    const hay = c._hay || (c._hay = [c.h, c.v, c.mk, c.f, c.b, c.c, c.g, c.y, c.r, ...c.e.map(i => S.eq[i])].join(' ').toLowerCase());
    if (!F.q.split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
const SORT = { new: (a, b) => a.ix - b.ix, pa: (a, b) => a.p - b.p, pd: (a, b) => b.p - a.p, mil: (a, b) => a.m - b.m, year: (a, b) => b.y - a.y || a.m - b.m };
const priceHTML = c => F.mode === 'month' ? `<span data-num="${c.mo}">${kr(c.mo)}</span>/mån<small>${kr(c.p)}</small>` : `<span data-num="${c.p}">${kr(c.p)}</span>${c.x ? `<small>${kr(c.x)} ex moms</small>` : `<small>ca ${kr(c.mo)}/mån</small>`}`;
function cardEl(c) {
  const li = document.createElement('li'); li.className = 'car'; li.dataset.k = c.k;
  li.innerHTML = `<button type="button" class="car-btn" data-car="${c.k}"><span class="car-ph"><img src="${c.pic}" width="480" height="360" alt="${esc(c.h + ' ' + c.v)}" loading="lazy">${c.ix < 6 ? '<b class="car-new">Ny i lager</b>' : ''}</span>
    <span class="car-t"><h3>${esc(c.h)}</h3><span class="car-v">${esc(c.v)}</span><span class="car-s">${c.y} · ${mil(c.m)} · ${esc(c.g === 'Automatisk' ? 'Automat' : c.g)} · ${esc(c.f.replace('Hybrid el/', 'Hybrid '))}</span><span class="car-p">${priceHTML(c)}</span></span></button>
    <button type="button" class="cmp" data-cmp="${c.k}" aria-pressed="false" aria-label="Jämför ${esc(c.h)}"><svg class="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><svg class="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`;
  return li;
}
function render(animate = true) {
  const list = CARS.filter(match).sort(SORT[F.sort]), shown = list.slice(0, limit);
  const first = new Map(); if (animate && !RM()) nodes.forEach((n, k) => { if (n.isConnected) first.set(k, n.getBoundingClientRect()); });
  const frag = document.createDocumentFragment();
  shown.forEach(c => { let n = nodes.get(c.k); if (!n) { n = cardEl(c); nodes.set(c.k, n); } frag.appendChild(n); });
  lot.replaceChildren(frag);
  paintCmp();
  if (animate && !RM()) shown.forEach((c, i) => {
    const n = nodes.get(c.k), a = first.get(c.k), b = n.getBoundingClientRect();
    if (a) { const dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.25,.8,.25,1)' }); }
    else if (b.top < innerHeight + 80) n.animate([{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(i, 8) * 35, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  });
  $$('[data-shown]').forEach(e => tickNum(e, list.length));
  $('#empty').hidden = list.length > 0;
  const more = $('#more'); more.hidden = list.length <= limit; more.textContent = `Visa fler bilar (${list.length - limit} kvar)`;
  const adv = (F.brand ? 1 : 0) + (F.max != null ? 1 : 0) + (F.year != null ? 1 : 0) + (F.mil != null ? 1 : 0) + F.body.size + F.fuel.size;
  $$('[data-fcount]').forEach(e => { e.textContent = adv; e.classList.toggle('on', adv > 0); });
  const note = $('#budgetNote');
  note.hidden = F.max == null;
  if (F.max != null) note.innerHTML = `Högst ${F.mode === 'month' ? kr(F.max) + '/mån' : kr(F.max)} <button type="button" aria-label="Ta bort pristaket">×</button>`;
}
function tickNum(el, to) {
  const from = +el.textContent.replace(/\D/g, '') || 0; if (from === to || RM()) { el.textContent = nf.format(to); return; }
  const t0 = performance.now(), d = 380;
  const step = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = nf.format(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function rollPrices() {
  nodes.forEach((n, k) => { const c = byKey[k], p = n.querySelector('.car-p'); if (!p) return; p.innerHTML = priceHTML(c); });
  if (RM()) return;
  $$('.car-p', lot).forEach(p => { if (p.getBoundingClientRect().top < innerHeight) p.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' }); });
}
let qT; $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { F.q = e.target.value.trim().toLowerCase(); limit = 12; render(); }, 140); });
$$('[data-flag]').forEach(b => b.addEventListener('click', () => { const f = b.dataset.flag, on = !F.flags.has(f); on ? F.flags.add(f) : F.flags.delete(f); b.setAttribute('aria-pressed', on); limit = 12; render(); }));
$('#sort').addEventListener('change', e => { F.sort = e.target.value; render(); });
$('#fBrand').addEventListener('change', e => { F.brand = e.target.value; limit = 12; render(); });
function setMode(m) {
  if (F.mode === m) return;
  if (F.max != null) F.max = null;
  F.mode = m; $('.seg').classList.toggle('month', m === 'month');
  $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  setMaxRange(); rollPrices(); render(false);
}
$$('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
rMax.addEventListener('input', () => { F.max = +rMax.value >= +rMax.max ? null : +rMax.value; setMaxRange(); limit = 12; render(); });
rYear.addEventListener('input', () => { F.year = +rYear.value <= YMIN ? null : +rYear.value; $('#fYearV').textContent = F.year || 'alla'; paintRange(rYear); limit = 12; render(); });
rMil.addEventListener('input', () => { F.mil = +rMil.value >= MMAX ? null : +rMil.value; $('#fMilV').textContent = F.mil == null ? 'inget tak' : mil(F.mil); paintRange(rMil); limit = 12; render(); });
$('#fYearV').textContent = 'alla'; $('#fMilV').textContent = 'inget tak'; paintRange(rYear); paintRange(rMil); setMaxRange();
$('#fReset').addEventListener('click', () => {
  Object.assign(F, { brand: '', max: null, year: null, mil: null }); F.body.clear(); F.fuel.clear();
  $('#fBrand').value = ''; rYear.value = YMIN; rMil.value = MMAX; $('#fYearV').textContent = 'alla'; $('#fMilV').textContent = 'inget tak';
  paintRange(rYear); paintRange(rMil); $$('#filters input[type=checkbox]').forEach(i => i.checked = false); setMaxRange(); limit = 12; render();
});
$('#budgetNote').addEventListener('click', e => { if (e.target.closest('button')) { F.max = null; setMaxRange(); render(); } });
$('#more').addEventListener('click', () => { limit += 12; render(); });
const filterSheet = UI.sheet($('#filters'));
const desk = matchMedia('(min-width: 1000px)');
$('#openFilters').addEventListener('click', e => filterSheet.open(e.currentTarget));
const deskAttrs = () => { const f = $('#filters'); if (desk.matches) { f.removeAttribute('role'); f.removeAttribute('aria-modal'); } else { f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); } };
desk.addEventListener('change', () => { if (desk.matches && filterSheet.isOpen) filterSheet.close(true); deskAttrs(); }); deskAttrs();
render(false);

/* ---------------------------------------------------------------- 5. compare (up to three) */
function paintCmp() {
  $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', cmpSet.has(b.dataset.cmp)));
  const t = $('#tray'); t.hidden = cmpSet.size === 0; $('#trayN').textContent = cmpSet.size;
  $('#trayGo').disabled = cmpSet.size < 2; $('#trayGo').textContent = cmpSet.size < 2 ? 'Välj en till' : 'Jämför';
  store.set('cmp', [...cmpSet]);
}
function toggleCmp(k) {
  if (cmpSet.has(k)) cmpSet.delete(k);
  else if (cmpSet.size >= 3) { UI.toast('Du kan jämföra tre bilar åt gången'); return; }
  else cmpSet.add(k);
  paintCmp();
}
const cmpSheet = UI.sheet($('#compare'));
function openCompare(from) {
  const cs = [...cmpSet].map(k => byKey[k]);
  const rows = [
    ['Pris', c => c.p, kr, 'min'], ['Per månad', c => c.mo, v => kr(v), 'min'], ['Årsmodell', c => c.y, v => v, 'max'], ['Miltal', c => c.m, mil, 'min'],
    ['Växellåda', c => c.g], ['Drivmedel', c => c.f], ['Kaross', c => c.b], ['Färg', c => c.c || '–'],
    ['Utrustning', c => c.e.length, v => v + ' st', 'max'], ['Årlig skatt', c => +c.t || null, v => v == null ? '–' : kr(v), 'min']
  ];
  $('#compare').innerHTML = `<div class="d-top"><h2 id="cmpTitle" style="font-size:18px">Jämför bilar</h2><button type="button" class="pr-x" data-close aria-label="Stäng">×</button></div>
  <div class="cmp-wrap"><table class="cmp-t"><thead><tr><th></th>${cs.map(c => `<th><img src="${c.pic}" alt="" width="480" height="360"><b>${esc(c.h)}</b><button type="button" class="linkbtn" data-car="${c.k}">Visa bilen</button></th>`).join('')}</tr></thead>
  <tbody>${rows.map(([lab, get, fmt, best]) => { const vals = cs.map(get), ok = vals.filter(v => v != null); const b = best && ok.length > 1 ? (best === 'min' ? Math.min(...ok) : Math.max(...ok)) : null;
    return `<tr><th scope="row">${lab}</th>${vals.map(v => `<td${b != null && v === b && ok.filter(x => x === b).length < ok.length ? ' class="best"' : ''}>${esc(fmt ? fmt(v) : v)}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
  <div class="cmp-foot"><button type="button" class="btn btn-line" id="cmpClear">Rensa</button><a class="btn btn-ink" data-tel href="tel:${C.phone}" style="flex:1">Ring och fråga</a></div>`;
  cmpSheet.open(from);
}
$('#trayGo').addEventListener('click', e => openCompare(e.currentTarget));
$('#trayClear').addEventListener('click', () => { cmpSet.clear(); paintCmp(); });
document.addEventListener('click', e => {
  const cb = e.target.closest('[data-cmp]'); if (cb) { toggleCmp(cb.dataset.cmp); return; }
  if (e.target.closest('#cmpClear')) { cmpSet.clear(); paintCmp(); cmpSheet.close(); return; }
  const car = e.target.closest('[data-car]'); if (car) openCar(car.dataset.car, true, car);
});

/* ---------------------------------------------------------------- 6. the car sheet: gallery, loan, actions */
const detail = $('#detail');
const dSheet = UI.sheet(detail, { onClose: () => { if (/^#bil-/.test(location.hash)) { history.state && history.state.car ? history.back() : history.replaceState(null, '', location.pathname + location.search); } } });
let gal = null;
function openCar(k, push, from) {
  const c = byKey[k]; if (!c) return;
  if (cmpSheet.isOpen) cmpSheet.close(true);
  const imgs = Array.from({ length: c.n }, (_, i) => `media/cars/${c.k}/${i}.webp`);
  const eqAll = c.e.map(i => S.eq[i]), EQN = 14;
  detail.innerHTML = `<div class="d-top"><span class="d-reg"><i></i><span>${esc(c.r)}</span></span><button type="button" class="pr-x" data-close aria-label="Stäng">×</button></div>
  <div class="d-body"><div class="d-media"><div class="gal"><div class="gal-track" id="galTrack">${imgs.map((s, i) => `<figure${i === 0 ? ` style="background-image:url(${c.pic})"` : ''}><img data-src="${s}" alt="${esc(c.h)}, bild ${i + 1} av ${imgs.length}" width="960" height="720"></figure>`).join('')}</div>
    <span class="gal-n" id="galN">1 / ${imgs.length}</span><button type="button" class="arw" data-g="-1" aria-label="Föregående bild"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="arw" data-g="1" aria-label="Nästa bild"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <div class="thumbs" id="galThumbs">${imgs.map((s, i) => `<button type="button" aria-label="Bild ${i + 1}"><img src="${i === 0 ? c.pic : s}" alt="" loading="lazy" width="96" height="72"></button>`).join('')}</div>
    <p class="fine" style="padding:8px 12px 0">Alla ${c.N} bilder finns i <a href="https://outletbil.se${esc(c.u)}" target="_blank" rel="noopener">annonsen på outletbil.se</a>.</p></div>
  <div class="d-info">
    <div><h2 id="dTitle">${esc(c.h)}</h2><p class="d-v">${esc(c.v)}</p>
      <p class="d-price"><b>${kr(c.p)}</b>${c.x ? `<span>${kr(c.x)} exkl. moms</span>` : ''}</p></div>
    <dl class="specs">${[['Årsmodell', c.y], ['Miltal', mil(c.m)], ['Växellåda', c.g], ['Drivmedel', c.f], ['Kaross', c.b], ['Färg', c.c], ['Besiktas senast', c.i], ['Årlig skatt', c.t ? kr(+c.t) : '']].filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
    <div class="calc"><h3>Räkna på månadskostnaden</h3>
      <p class="calc-out"><b id="cOut">${nf.format(c.mo)}</b><span>kr/mån</span></p>
      <div class="calc-row"><label for="cDep">Kontantinsats <b id="cDepV"></b></label><input type="range" id="cDep" min="${L.minDep}" max="${L.maxDep}" step="5" value="${L.dep}"></div>
      <div class="calc-row"><label for="cM">Löptid <b id="cMV"></b></label><input type="range" id="cM" min="${L.minM}" max="${L.maxM}" step="12" value="${L.months}"></div>
      <p class="fine">Räkneexempel med ${nf.format(L.rate).replace('.', ',')} % ränta, samma värden som Santanders kalkylator på outletbil.se. Privatpersoner lånar upp till 80 % av priset. Uppläggnings- och administrationsavgift tillkommer och räntan kan ändras, så fråga oss om dagsaktuell ränta.</p></div>
    <div class="d-act"><a class="btn btn-ink" href="tel:${C.phone}">Ring om bilen</a><a class="btn btn-line" href="${mailto(c)}">Mejla</a>
      <button type="button" class="btn btn-line" data-trade="${c.k}">Byt in din bil</button><button type="button" class="btn btn-line" data-cmp="${c.k}" aria-pressed="${cmpSet.has(c.k)}">${cmpSet.has(c.k) ? 'Vald för jämförelse' : 'Jämför'}</button></div>
    ${eqAll.length ? `<div><h3>Utrustning</h3><ul class="eq" id="eqList">${eqAll.slice(0, EQN).map(e => `<li>${esc(e)}</li>`).join('')}</ul>${eqAll.length > EQN ? `<button type="button" class="linkbtn" id="eqMore">Visa all utrustning (${eqAll.length})</button>` : ''}</div>` : ''}
    ${c.d.length > 1 ? `<div><h3>Från annonsen</h3><ul class="d-desc">${c.d.slice(1, 16).map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
    <p class="d-src fine">Uppgifterna kommer från annonsen på outletbil.se den 5 december 2026. Ring gärna och kolla att bilen finns kvar.</p>
  </div></div>`;
  // calculator
  const dep = $('#cDep', detail), mo = $('#cM', detail), out = $('#cOut', detail);
  const calc = () => { paintRange(dep); paintRange(mo); $('#cDepV', detail).textContent = `${dep.value} % (${kr(c.p * dep.value / 100)})`; $('#cMV', detail).textContent = `${mo.value} mån`; tickNum(out, Math.round(monthly(c.p, +dep.value, +mo.value))); };
  dep.addEventListener('input', calc); mo.addEventListener('input', calc); calc();
  out.textContent = nf.format(c.mo);
  const em = $('#eqMore', detail); if (em) em.addEventListener('click', () => { $('#eqList', detail).innerHTML = eqAll.map(e => `<li>${esc(e)}</li>`).join(''); em.remove(); });
  // gallery
  const track = $('#galTrack', detail), figs = [...track.children], th = [...$('#galThumbs', detail).children];
  const load = i => { const im = figs[i] && figs[i].querySelector('img'); if (im && !im.src) { im.onload = () => im.classList.add('ld'); im.src = im.dataset.src; } };
  load(0); load(1);
  let gi = 0;
  const setG = i => { gi = i; $('#galN', detail).textContent = `${i + 1} / ${figs.length}`; th.forEach((b, j) => b.classList.toggle('on', j === i)); load(i); load(i + 1); };
  const goG = i => { i = (i + figs.length) % figs.length; track.scrollTo({ left: figs[i].offsetLeft, behavior: RM() ? 'auto' : 'smooth' }); setG(i); };
  track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== gi) setG(i); }, { passive: true });
  th.forEach((b, i) => b.addEventListener('click', () => goG(i)));
  $$('[data-g]', detail).forEach(b => b.addEventListener('click', () => goG(gi + +b.dataset.g)));
  gal = { go: d => goG(gi + d) };
  setG(0);
  detail.scrollTop = 0; $$('.d-info,.d-media', detail).forEach(e => e.scrollTop = 0);
  dSheet.open(from);
  if (push && !/^#bil-/.test(location.hash)) history.pushState({ car: k }, '', '#bil-' + k);
  else if (push) history.replaceState({ car: k }, '', '#bil-' + k);
}
function mailto(c) {
  const s = `Intresserad av ${c.h} (${c.r})`;
  const b = `Hej!\r\n\r\nJag är intresserad av ${c.h} ${c.v}, ${c.y}, ${mil(c.m)}, ${kr(c.p)}.\r\nRegnummer: ${c.r}\r\nAnnons: https://outletbil.se${c.u}\r\n\r\nFinns den kvar?\r\n\r\nNamn:\r\nTelefon:\r\n`;
  return `mailto:${C.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
}
document.addEventListener('keydown', e => { if (dSheet.isOpen && gal && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); gal.go(e.key === 'ArrowRight' ? 1 : -1); } });
detail.addEventListener('click', e => {
  const t = e.target.closest('[data-trade]'); if (!t) return;
  const c = byKey[t.dataset.trade]; $('#want').value = `${c.h} ${c.v} (${c.r})`;
  dSheet.close(true); history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => { $('#salj').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }); setTimeout(() => $('#reg').focus({ preventScroll: true }), 600); }, 80);
});
detail.addEventListener('click', e => { const b = e.target.closest('.d-act [data-cmp]'); if (b) setTimeout(() => { b.textContent = cmpSet.has(b.dataset.cmp) ? 'Vald för jämförelse' : 'Jämför'; }, 0); });
function route() { const m = location.hash.match(/^#bil-(\d+)/); if (m && byKey[m[1]] && !dSheet.isOpen) openCar(m[1], false); }
addEventListener('popstate', () => { if (!/^#bil-/.test(location.hash) && dSheet.isOpen) dSheet.close(true); else route(); });

/* ---------------------------------------------------------------- 7. budget finder */
(() => {
  const r = $('#budget'), out = $('#budgetOut'), n = $('#budgetN'), th = $('#budgetThumbs');
  let lastKeys = '';
  const paint = () => {
    paintRange(r);
    const v = +r.value, fit = CARS.filter(c => c.mo <= v).sort((a, b) => b.p - a.p);
    out.textContent = kr(v) + '/mån'; tickNum(n, fit.length); $('#budgetW').textContent = fit.length === 1 ? 'bil' : 'bilar';
    const keys = fit.slice(0, 4).map(c => c.k).join();
    if (keys !== lastKeys) {
      lastKeys = keys;
      th.innerHTML = fit.slice(0, 4).map(c => `<li><img src="${c.pic}" alt="" width="480" height="360"></li>`).join('') + (fit.length > 4 ? `<li class="more">+${fit.length - 4}</li>` : '');
    }
    $('#budgetGo').textContent = fit.length ? `Visa ${fit.length === 1 ? 'bilen' : 'de ' + fit.length + ' bilarna'}` : 'Ring oss, vi letar';
  };
  r.addEventListener('input', paint); paint();
  $('#budgetGo').addEventListener('click', () => {
    const v = +r.value;
    if (!CARS.some(c => c.mo <= v)) { location.href = 'tel:' + C.phone; return; }
    setMode('month'); F.max = v; setMaxRange(); limit = 12; render(false);
    $('#bilar').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
  });
})();

/* ---------------------------------------------------------------- 8. trade-in: the plate and the mail hand-off */
(() => {
  // EU band: twelve stars in a ring
  const g = $('.plate-eu g'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; svgEl('circle', { cx: (10 + Math.cos(a) * 6.5).toFixed(2), cy: (10 + Math.sin(a) * 6.5).toFixed(2), r: 1.1 }, g); }
  const reg = $('#reg'), plate = $('.plate'), RX = /^[A-Z]{3}\d{2}[A-Z\d]$/;
  reg.addEventListener('input', () => {
    const raw = reg.value.toUpperCase().replace(/[^A-ZÅÄÖ0-9]/g, '').slice(0, 6);
    const v = raw.length > 3 ? raw.slice(0, 3) + ' ' + raw.slice(3) : raw;
    if (v !== reg.value) reg.value = v;
    plate.classList.toggle('ok', RX.test(raw));
    if (!RM()) { plate.classList.remove('stamp'); void plate.offsetWidth; plate.classList.add('stamp'); }
  });
  const f = $('#sellform'), err = $('#formErr');
  $('#mil').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 6); e.target.value = d ? nf.format(+d) : ''; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const val = id => $('#' + id).value.trim(), raw = val('reg').replace(/\s/g, '');
    const bad = [];
    if (!RX.test(raw)) bad.push(['reg', 'Skriv regnumret som ABC 123 eller ABC 12A.']);
    if (!val('mil')) bad.push(['mil', 'Fyll i mätarställningen.']);
    if (val('tel').replace(/\D/g, '').length < 7) bad.push(['tel', 'Fyll i ett telefonnummer.']);
    if (!val('nm')) bad.push(['nm', 'Fyll i ditt namn.']);
    if (!/^\S+@\S+\.\S+$/.test(val('em'))) bad.push(['em', 'Fyll i en e-postadress.']);
    if (!val('desc')) bad.push(['desc', 'Beskriv bilen med några ord.']);
    $$('#sellform [aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    if (bad.length) { bad.forEach(([id]) => $('#' + id).setAttribute('aria-invalid', 'true')); err.textContent = bad[0][1]; err.hidden = false; $('#' + bad[0][0]).focus(); return; }
    err.hidden = true;
    const body = [`Hej Outletbil!`, ``, `Jag vill ha en värdering av min bil.`, ``, `Regnummer: ${val('reg')}`, `Mätarställning: ${val('mil')} mil`, `Beskrivning: ${val('desc')}`, val('want') ? `Intresserad av: ${val('want')}` : '', ``, `Namn: ${val('nm')}`, `Telefon: ${val('tel')}`, `E-post: ${val('em')}`].filter((l, i, a) => l || a[i - 1]).join('\r\n');
    location.href = `mailto:${C.email}?subject=${encodeURIComponent('Värdering av ' + val('reg'))}&body=${encodeURIComponent(body)}`;
    UI.toast('Mejlet är klart att skicka i din mejlapp');
  });
})();

/* ---------------------------------------------------------------- 9. team, rails, bar, reveals */
$('#people').innerHTML = C.team.map(p => `<li class="person"><span class="avatar">${p.photo ? `<img src="${p.photo}" alt="" width="96" height="96" loading="lazy">` : esc(p.name.split(' ').map(w => w[0]).join(''))}</span>
  <span><b>${esc(p.name)}</b><small>${esc(p.role)}</small><br>${p.phone ? `<a href="tel:${p.phone}">${esc(p.phoneLabel)}</a>` : ''}<a href="mailto:${p.email}">${esc(p.email)}</a></span></li>`).join('');
UI.rail($('#hallRail'), $('#hallDots'));
UI.rail($('#bizRail'), $('#bizDots'));
UI.bar($('.bar'), '#closer, .foot');
UI.reveal();

/* ---------------------------------------------------------------- 10. go: the opening runs last so everything it hands off to exists */
Sign.intro(sign, LOGO, introOpts);
