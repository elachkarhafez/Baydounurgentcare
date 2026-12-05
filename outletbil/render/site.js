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
  show.start();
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

/* ---------------------------------------------------------------- 3. small motion helpers */
// rolling digits: each digit is a 0-9 strip that slides to its value
function roll(el, n) {
  const s = typeof n === 'number' ? nf.format(n) : String(n);
  el.setAttribute('aria-label', s);
  if (RM()) { el.textContent = s; el._rv = s; return; }
  if (el._rv === s) return;
  const shape = x => x.replace(/\d/g, '0');
  if (!el._rv || shape(el._rv) !== shape(s)) {
    el.classList.add('roll');
    el.innerHTML = [...s].map(ch => /\d/.test(ch) ? `<span class="rc" aria-hidden="true"><span class="rs">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<span>${d}</span>`).join('')}</span></span>` : `<span aria-hidden="true">${ch === ' ' || ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
    void el.offsetWidth;
  }
  const cols = el.querySelectorAll('.rs'); let k = 0;
  [...s].forEach(ch => { if (/\d/.test(ch)) { const c = cols[k]; c.style.setProperty('--rd', (k * .045).toFixed(3) + 's'); c.style.transform = `translateY(${-ch * 1.1}em)`; k++; } });
  el._rv = s;
}
// one rAF-batched scroll listener for everything that follows the page
const onScrollFns = []; let scrollRaf = 0;
addEventListener('scroll', () => { if (scrollRaf) return; scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; const y = scrollY; onScrollFns.forEach(f => f(y)); }); }, { passive: true });
const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };

/* ---------------------------------------------------------------- 4. the showroom: their bay, newest arrivals in a depth stack */
const show = (() => {
  const wrap = $('#showWrap'), st = $('#show'), bg = $('#showBg'), info = $('#showInfo'), dots = $('#stageDots');
  const list = CARS.slice(0, 6), N = list.length, DUR = 5200;
  st.innerHTML = list.map((c, i) => {
    const src = `media/cars/${c.k}/0.webp`, ss = `media/cars/${c.k}/t.webp 480w, ${src} 960w`, sz = '(min-width: 900px) 470px, (min-width: 600px) 56vw, 76vw';
    const near = i < 2 || i === N - 1;
    return `<button type="button" class="sl" data-i="${i}" aria-label="${esc(c.h)}, ${c.y}, ${kr(c.p)}. Visa bilen">
      <span class="sl-ph"><img src="${src}" srcset="${ss}" sizes="${sz}" width="960" height="720" alt="" draggable="false" ${i === 0 ? 'fetchpriority="high"' : near ? '' : 'loading="lazy"'}><i class="sl-dim"></i><i class="sl-sw"></i></span>
      <span class="sl-rf" aria-hidden="true"><img src="${src}" srcset="${ss}" sizes="${sz}" width="960" height="720" alt="" draggable="false" loading="lazy"></span></button>`;
  }).join('');
  const sl = [...st.children], dims = sl.map(s => s.querySelector('.sl-dim')), prevO = sl.map(() => 0);
  dots.innerHTML = sl.map((_, i) => `<button type="button" aria-label="Bil ${i + 1} av ${N}"></button>`).join('');
  const D = [...dots.children];
  let cur = 0, started = false, paused = false, vis = true, bar = null, timer = 0, dragged = false;

  // the bay drawn to the box's own aspect: ceiling with LED panels, walls, tile floor converging on the car
  function drawBay() {
    const w = wrap.clientWidth, h = wrap.clientHeight + 20; if (!w) return;
    const stR = st.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    const ceilY = Math.max(10, (stR.top - wr.top) * .55 + 6), floorY = (stR.top - wr.top) + stR.height * .82 + 20;
    const ZB = 6, VY = (ceilY + floorY) / 2, K = (floorY - ceilY) / 2 * ZB, W = .5 * w * ZB / K, VX = w / 2;
    const P = (x, y, z) => [VX + x / z * K, VY + y / z * K], pts = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
    const ZN = .35;
    let s = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">`;
    s += `<polygon fill="#DFE3E4" points="${pts([P(-W, -1, ZN), P(W, -1, ZN), P(W, -1, ZB), P(-W, -1, ZB)])}"/>`;
    s += `<polygon fill="#E8EBEB" points="${pts([P(-W, -1, ZN), P(-W, -1, ZB), P(-W, 1, ZB), P(-W, 1, ZN)])}"/>`;
    s += `<polygon fill="#E8EBEB" points="${pts([P(W, -1, ZN), P(W, -1, ZB), P(W, 1, ZB), P(W, 1, ZN)])}"/>`;
    s += `<polygon fill="#F1F3F3" points="${pts([P(-W, -1, ZB), P(W, -1, ZB), P(W, 1, ZB), P(-W, 1, ZB)])}"/>`;
    s += `<polygon fill="#86878A" points="${pts([P(-W, 1, ZN), P(W, 1, ZN), P(W, 1, ZB), P(-W, 1, ZB)])}"/>`;
    s += '<g stroke="#97989B" stroke-width="1" fill="none">';
    for (let x = -W; x <= W + 1e-6; x += W / 5) { const a = P(x, 1, ZN), b = P(x, 1, ZB); s += `<line x1="${b[0].toFixed(1)}" y1="${b[1].toFixed(1)}" x2="${a[0].toFixed(1)}" y2="${a[1].toFixed(1)}"/>`; }
    for (let z = ZB; z > ZN; z -= .55) { const a = P(-W, 1, z), b = P(W, 1, z); s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`; }
    s += '</g><g fill="#fff">';
    [5.3, 4.5, 3.8, 3.2, 2.7, 2.3, 1.95].forEach((z, row) => [-.66, -.22, .22, .66].forEach(f => {
      const x = f * W, d = .16, hw = W * .1;
      const a = [P(x - hw, -1, z - d), P(x + hw, -1, z - d), P(x + hw, -1, z + d), P(x - hw, -1, z + d)];
      if (a.some(p => p[1] > -40)) s += `<polygon class="pn" style="--d:${(row * .08 + Math.abs(f) * .1).toFixed(2)}s" points="${pts(a)}"/>`;
    }));
    s += '</g></svg>';
    bg.innerHTML = s;
  }
  function layout(frac = 0) {
    sl.forEach((s, i) => {
      let o = i - cur; if (o > N / 2) o -= N; if (o < -N / 2) o += N; o -= frac;
      const a = Math.abs(o);
      if (Math.abs(o - prevO[i]) > 2.5 && !wrap.classList.contains('drag')) { s.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transition = ''; })); }
      prevO[i] = o;
      s.style.transform = `translate3d(${(o * 66).toFixed(2)}%,${(-a * 3).toFixed(2)}%,0) scale(${(1 - Math.min(a, 2) * .17).toFixed(3)})`;
      s.style.opacity = a > 1.8 ? 0 : 1;
      s.style.zIndex = String(20 - Math.round(a * 4));
      dims[i].style.setProperty('--dim', (Math.min(a, 1) * .38).toFixed(2));
      const on = a < .5; s.tabIndex = on ? 0 : -1; s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }
  function paintInfo(animate) {
    const c = list[cur];
    info.innerHTML = `<span class="si-t"><h3>${esc(c.h)}</h3><small>${c.y} · ${mil(c.m)} · ${esc(c.g)}</small></span><span class="si-p">${kr(c.p)}<small><br>ca ${kr(c.mo)}/mån</small></span><i class="si-bar"></i>`;
    info.setAttribute('aria-label', `${c.h}, ${c.y}, ${kr(c.p)}. Visa bilen`); info.setAttribute('role', 'button'); info.tabIndex = 0;
    if (animate && !RM()) [...info.children].slice(0, 2).forEach((e, k) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120 + k * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    D.forEach((d, j) => { d.classList.toggle('on', j === cur); d.setAttribute('aria-current', j === cur); });
  }
  function sweep() { if (RM()) return; const sw = sl[cur].querySelector('.sl-sw'); sw.animate([{ transform: 'translateX(-120%)' }, { transform: 'translateX(120%)' }], { duration: 1200, delay: 380, easing: 'cubic-bezier(.45,0,.3,1)' }); }
  function go(i, user) {
    cur = ((i % N) + N) % N; layout(); paintInfo(true); sweep(); restart(user ? 2200 : 700);
  }
  function tick() {
    if (bar) bar.cancel();
    if (!started || paused || !vis || document.hidden || RM()) return;
    const b = info.querySelector('.si-bar'); if (!b) return;
    bar = b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, easing: 'linear' });
    bar.onfinish = () => go(cur + 1);
  }
  function restart(ms = 700) { clearTimeout(timer); if (bar) bar.cancel(); timer = setTimeout(tick, ms); }
  // drag with momentum: the whole stack follows the finger, a flick carries it
  let drag = null;
  wrap.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, w: st.offsetWidth * .66, hist: [[performance.now(), e.clientX]] }; dragged = false; });
  wrap.addEventListener('pointermove', e => {
    if (!drag) { if (FINE && e.pointerType === 'mouse') { px = e.clientX / innerWidth - .5; parallax(); } return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved) { if (Math.abs(dx) < 8) return; if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } drag.moved = true; wrap.classList.add('drag'); try { wrap.setPointerCapture(drag.id); } catch (er) { } paused = true; if (bar) bar.cancel(); }
    drag.dx = dx; drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift();
    layout(-dx / drag.w);
  });
  const end = () => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved) return;
    dragged = true; wrap.classList.remove('drag');
    const [t0, x0] = d.hist[0], [t1, x1] = d.hist[d.hist.length - 1], v = (x1 - x0) / Math.max(16, t1 - t0);
    let step = -(d.dx || 0) / d.w; step += -v * 2.2;                  // momentum: a fast flick goes further
    step = Math.max(-2, Math.min(2, Math.round(step)));
    paused = false; go(cur + step, true);
  };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
  st.addEventListener('click', e => {
    const s = e.target.closest('.sl'); if (!s) return;
    if (dragged) { dragged = false; return; }
    const i = +s.dataset.i;
    if (i !== cur) go(i, true); else openCar(list[cur].k, true, s.querySelector('.sl-ph img'));
  });
  info.addEventListener('click', () => openCar(list[cur].k, true, sl[cur].querySelector('.sl-ph img')));
  info.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); info.click(); } });
  D.forEach((d, i) => d.addEventListener('click', () => go(i, true)));
  $$('[data-stage]').forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.stage, true)));
  wrap.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1), true); } });
  const pause = v => { paused = v; v ? bar && bar.cancel() : restart(); };
  wrap.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pause(true));
  wrap.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { pause(false); px = 0; parallax(); } });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? restart() : bar && bar.cancel(); }, { threshold: .3 }).observe(wrap);
  document.addEventListener('visibilitychange', () => document.hidden ? bar && bar.cancel() : restart());
  // parallax: the bay drifts slower than the cars as the page scrolls, and leans with a fine pointer
  let px = 0, sy = 0;
  function parallax() {
    if (RM()) return;
    bg.style.transform = `translate3d(${(-px * 16).toFixed(1)}px,${(sy * .22).toFixed(1)}px,0)`;
    st.style.transform = `translateX(-50%) translate3d(${(px * 10).toFixed(1)}px,${(sy * .08).toFixed(1)}px,0)`;
  }
  onScrollFns.push(y => { if (y < innerHeight * 1.2) { sy = y; parallax(); } });
  let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { drawBay(); wrap.classList.add('done'); }, 150); });
  drawBay(); layout(); paintInfo(false);
  return {
    start() {
      if (started) return; started = true;
      wrap.classList.add('lit'); setTimeout(() => wrap.classList.add('done'), 1800);
      sweep(); restart(1400);
      const stats = { n: CARS.length, min: Math.min(...CARS.map(c => c.p)), year: String(Math.max(...CARS.map(c => c.y))) };
      $$('[data-stat]').forEach((e, k) => setTimeout(() => roll(e, stats[e.dataset.stat]), 250 + k * 140));
    },
    slideImg(k) { return list[cur].k === k ? sl[cur].querySelector('.sl-ph img') : null; }
  };
})();
// the bay ceiling panels: once lit, stay lit without replaying on resize
document.head.insertAdjacentHTML('beforeend', '<style>.show.done .pn{animation:none;opacity:1}</style>');

/* ---------------------------------------------------------------- 5. nav morph + scroll progress */
(() => {
  const nav = $('.nav'), prog = $('#navProg'), hero = $('.hero');
  onScrollFns.push(y => {
    nav.classList.toggle('solid', y > 8);
    nav.classList.toggle('past', y > hero.offsetHeight - 80);
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
  });
})();

/* ---------------------------------------------------------------- 6. the lot: live filters, histograms, keyed layout animation */
const F = { q: '', flags: new Set(), brand: '', max: null, year: null, mil: null, body: new Set(), fuel: new Set(), sort: 'new', mode: 'cash' };
let limit = 12;
const cmpSet = new Set(store.get('cmp', []).filter(k => byKey[k]));
const lot = $('#cars'), nodes = new Map();
const range = (sel, min, max, step, val) => { const r = $(sel); Object.assign(r, { min, max, step }); r.value = val; return r; };
const paintRange = r => { r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); };
const MAXP = Math.ceil(Math.max(...CARS.map(c => c.p)) / 10000) * 10000, MAXM = Math.ceil(Math.max(...CARS.map(c => c.mo)) / 500) * 500;
const YMIN = Math.min(...CARS.map(c => c.y)), YMAX = Math.max(...CARS.map(c => c.y)), MMAX = Math.ceil(Math.max(...CARS.map(c => c.m)) / 1000) * 1000;
const rMax = $('#fMax'), rYear = range('#fYear', YMIN, YMAX, 1, YMIN), rMil = range('#fMil', 0, MMAX, 1000, MMAX);
function setMaxRange() {
  const m = F.mode === 'month';
  Object.assign(rMax, { min: m ? 500 : 50000, max: m ? MAXM : MAXP, step: m ? 250 : 10000 });
  rMax.value = F.max == null ? rMax.max : F.max; paintRange(rMax);
  $('#fMaxT').textContent = m ? 'Per månad högst' : 'Pris högst';
  $('#fMaxV').textContent = F.max == null ? 'inget tak' : (m ? kr(F.max) + '/mån' : kr(F.max));
}
const count = k => CARS.reduce((o, c) => (o[c[k]] = (o[c[k]] || 0) + 1, o), {});
const brands = count('mk');
$('#fBrand').insertAdjacentHTML('beforeend', Object.keys(brands).sort((a, b) => a.localeCompare(b, 'sv')).map(b => `<option value="${esc(b)}">${esc(b)} (${brands[b]})</option>`).join(''));
const opts = (el, k, set) => { const n = count(k); $(el).innerHTML = Object.keys(n).filter(Boolean).sort((a, b) => n[b] - n[a]).map(v => `<label><input type="checkbox" value="${esc(v)}"><span>${esc(v)} <em>${n[v]}</em></span></label>`).join(''); $(el).addEventListener('change', e => { e.target.checked ? set.add(e.target.value) : set.delete(e.target.value); limit = 12; render(); }); };
opts('#fBody', 'b', F.body); opts('#fFuel', 'f', F.fuel);

function match(c, skip) {
  if (F.brand && c.mk !== F.brand) return false;
  for (const f of F.flags) if (!c.fl.includes(f)) return false;
  if (skip !== 'max' && F.max != null && (F.mode === 'month' ? c.mo : c.p) > F.max) return false;
  if (skip !== 'year' && F.year != null && c.y < F.year) return false;
  if (skip !== 'mil' && F.mil != null && c.m > F.mil) return false;
  if (F.body.size && !F.body.has(c.b)) return false;
  if (F.fuel.size && !F.fuel.has(c.f)) return false;
  if (F.q) {
    const hay = c._hay || (c._hay = [c.h, c.v, c.mk, c.f, c.b, c.c, c.g, c.y, c.r, ...c.e.map(i => S.eq[i])].join(' ').toLowerCase());
    if (!F.q.split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
// histograms: the stock under each slider, bars outside the chosen range go pale
const BINS = 16, histMax = {};
function hist(el, id, vals, lo, hi, sLo, sHi) {
  if (!el._b) { el.innerHTML = '<i></i>'.repeat(BINS); el._b = [...el.children]; }
  const cnt = new Array(BINS).fill(0);
  vals.forEach(v => { cnt[Math.min(BINS - 1, Math.max(0, Math.floor((v - lo) / (hi - lo) * BINS)))]++; });
  const key = id + F.mode; if (!histMax[key]) histMax[key] = Math.max(1, ...cnt);
  el._b.forEach((b, i) => {
    const mid = lo + (i + .5) / BINS * (hi - lo);
    b.style.transform = `scaleY(${cnt[i] ? Math.max(.08, cnt[i] / histMax[key]).toFixed(3) : .03})`;
    b.classList.toggle('off', mid < sLo || mid > sHi);
  });
}
function hists() {
  const m = F.mode === 'month';
  hist($('#hMax'), 'max', CARS.filter(c => match(c, 'max')).map(c => m ? c.mo : c.p), +rMax.min, +rMax.max, -Infinity, F.max == null ? Infinity : F.max);
  hist($('#hYear'), 'year', CARS.filter(c => match(c, 'year')).map(c => c.y), YMIN, YMAX + 1, F.year || -Infinity, Infinity);
  hist($('#hMil'), 'mil', CARS.filter(c => match(c, 'mil')).map(c => c.m), 0, MMAX, -Infinity, F.mil == null ? Infinity : F.mil);
}
const SORT = { new: (a, b) => a.ix - b.ix, pa: (a, b) => a.p - b.p, pd: (a, b) => b.p - a.p, mil: (a, b) => a.m - b.m, year: (a, b) => b.y - a.y || a.m - b.m };
const priceHTML = c => F.mode === 'month' ? `<span data-num="${c.mo}">${kr(c.mo)}</span>/mån<small>${kr(c.p)}</small>` : `<span data-num="${c.p}">${kr(c.p)}</span>${c.x ? `<small>${kr(c.x)} ex moms</small>` : `<small>ca ${kr(c.mo)}/mån</small>`}`;
function cardEl(c) {
  const li = document.createElement('li'); li.className = 'car';
  li.innerHTML = `<button type="button" class="car-btn" data-car="${c.k}"><span class="car-ph"><img src="${c.pic}" width="480" height="360" alt="${esc(c.h + ' ' + c.v)}" loading="lazy" decoding="async">${c.ix < 6 ? '<b class="car-new">Ny i lager</b>' : ''}</span>
    <span class="car-t"><h3>${esc(c.h)}</h3><span class="car-v">${esc(c.v)}</span><span class="car-s">${c.y} · ${mil(c.m)} · ${esc(c.g === 'Automatisk' ? 'Automat' : c.g)} · ${esc(c.f.replace('Hybrid el/', 'Hybrid '))}</span><span class="car-p">${priceHTML(c)}</span></span></button>
    <button type="button" class="cmp" data-cmp="${c.k}" aria-pressed="false" aria-label="Jämför ${esc(c.h)}"><svg class="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><svg class="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`;
  return li;
}
// keyed list with layout animation: stayers glide (FLIP), leavers fade where they stood, newcomers rise in a stagger
function keyed(box, items, keyOf, make, cache, animate, enter = 'translateY(18px) scale(.96)') {
  const anim = animate && !RM();
  const live = [...box.children].filter(n => !n.classList.contains('leaving'));
  const boxR = box.getBoundingClientRect(), first = new Map();
  if (anim) live.forEach(n => first.set(n.dataset.k, n.getBoundingClientRect()));
  const keep = new Set(items.map(keyOf)), frag = document.createDocumentFragment();
  items.forEach(it => {
    const k = keyOf(it); let n = cache.get(k);
    if (!n) { n = make(it); n.dataset.k = k; cache.set(k, n); }
    if (n.classList.contains('leaving')) { clearTimeout(n._t); n.getAnimations().forEach(a => a.cancel()); n.classList.remove('leaving'); n.style.cssText = ''; }
    frag.appendChild(n);
  });
  const ghosts = [...box.children].filter(n => n.classList.contains('leaving') && !keep.has(n.dataset.k));
  box.replaceChildren(frag, ...ghosts);
  if (!anim) { ghosts.forEach(n => { n.remove(); n.classList.remove('leaving'); n.style.cssText = ''; }); return; }
  live.forEach(n => {
    const k = n.dataset.k; if (keep.has(k)) return;
    const r = first.get(k); if (!r || r.bottom < -50 || r.top > innerHeight + 50) return;
    n.classList.add('leaving');
    Object.assign(n.style, { position: 'absolute', left: (r.left - boxR.left) + 'px', top: (r.top - boxR.top) + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0' });
    box.appendChild(n);
    n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.92)' }], { duration: 280, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' });
    n._t = setTimeout(() => { if (n.classList.contains('leaving')) { n.remove(); n.classList.remove('leaving'); n.style.cssText = ''; n.getAnimations().forEach(a => a.cancel()); } }, 300);
  });
  let e = 0;
  items.forEach(it => {
    const n = cache.get(keyOf(it)), a = first.get(keyOf(it)), b = n.getBoundingClientRect();
    if (a) { const dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    else if (b.top < innerHeight + 80 && b.bottom > -80) n.animate([{ opacity: 0, transform: enter }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90 + Math.min(e++, 10) * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  });
}
function render(animate = true) {
  const list = CARS.filter(c => match(c)).sort(SORT[F.sort]), shown = list.slice(0, limit);
  keyed(lot, shown, c => c.k, cardEl, nodes, animate);
  paintCmp();
  $$('[data-shown]').forEach(e => roll(e, list.length));
  $('#empty').hidden = list.length > 0;
  const more = $('#more'); more.hidden = list.length <= limit; more.textContent = `Visa fler bilar (${list.length - limit} kvar)`;
  const adv = (F.brand ? 1 : 0) + (F.max != null ? 1 : 0) + (F.year != null ? 1 : 0) + (F.mil != null ? 1 : 0) + F.body.size + F.fuel.size;
  $$('[data-fcount]').forEach(e => { e.textContent = adv; e.classList.toggle('on', adv > 0); });
  const note = $('#budgetNote');
  note.hidden = F.max == null;
  if (F.max != null) note.innerHTML = `Högst ${F.mode === 'month' ? kr(F.max) + '/mån' : kr(F.max)} <button type="button" aria-label="Ta bort pristaket">×</button>`;
  hists();
}
function tickNum(el, to) {
  const from = +el.textContent.replace(/\D/g, '') || 0; if (from === to || RM()) { el.textContent = nf.format(to); return; }
  const t0 = performance.now(), d = 380;
  const step = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = nf.format(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function rollPrices() {
  nodes.forEach((n, k) => { const c = byKey[k], p = n.querySelector('.car-p'); if (p) p.innerHTML = priceHTML(c); });
  if (RM()) return;
  $$('.car-p', lot).forEach((p, i) => { if (inView(p)) p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * 25, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); });
}
let qT; $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { F.q = e.target.value.trim().toLowerCase(); limit = 12; render(); }, 140); });
$$('[data-flag]').forEach(b => b.addEventListener('click', () => { const f = b.dataset.flag, on = !F.flags.has(f); on ? F.flags.add(f) : F.flags.delete(f); b.setAttribute('aria-pressed', on); limit = 12; render(); }));
$('#sort').addEventListener('change', e => { F.sort = e.target.value; render(); });
$('#fBrand').addEventListener('change', e => { F.brand = e.target.value; limit = 12; render(); });
function setMode(m) {
  if (F.mode === m) return;
  F.max = null; F.mode = m; $('.seg').classList.toggle('month', m === 'month');
  $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  setMaxRange(); rollPrices(); render(false);
}
$$('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
let rT2; const soon = () => { cancelAnimationFrame(rT2); rT2 = requestAnimationFrame(() => render()); };
rMax.addEventListener('input', () => { F.max = +rMax.value >= +rMax.max ? null : +rMax.value; setMaxRange(); limit = 12; soon(); });
rYear.addEventListener('input', () => { F.year = +rYear.value <= YMIN ? null : +rYear.value; $('#fYearV').textContent = F.year || 'alla'; paintRange(rYear); limit = 12; soon(); });
rMil.addEventListener('input', () => { F.mil = +rMil.value >= MMAX ? null : +rMil.value; $('#fMilV').textContent = F.mil == null ? 'inget tak' : mil(F.mil); paintRange(rMil); limit = 12; soon(); });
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

/* ---------------------------------------------------------------- 7. compare: bars race, best value glows */
function paintCmp() {
  $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', cmpSet.has(b.dataset.cmp)));
  const t = $('#tray'); t.hidden = cmpSet.size === 0; $('#trayN').textContent = cmpSet.size;
  $('#trayGo').disabled = cmpSet.size < 2; $('#trayGo').textContent = cmpSet.size < 2 ? 'Välj en till' : 'Jämför';
  store.set('cmp', [...cmpSet]);
}
function toggleCmp(k, btn) {
  if (cmpSet.has(k)) cmpSet.delete(k);
  else if (cmpSet.size >= 3) { UI.toast('Du kan jämföra tre bilar åt gången'); return; }
  else { cmpSet.add(k); if (btn && !RM()) btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'cubic-bezier(.2,.9,.3,1.3)' }); }
  paintCmp();
  if (!RM() && cmpSet.size) $('#tray').animate([{ transform: 'translateY(6px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
}
const hkOf = c => { const m = (c.h + ' ' + c.v).match(/(\d{2,3})\s?hk/i); return m ? +m[1] : null; };
const cmpSheet = UI.sheet($('#compare'));
function openCompare(from) {
  const cs = [...cmpSet].map(k => byKey[k]), L3 = ['A', 'B', 'C'];
  const num = [
    ['Pris', c => c.p, kr, 'min'], ['Per månad', c => c.mo, v => kr(v) + '/mån', 'min'], ['Årsmodell', c => c.y, v => v, 'max', true], ['Miltal', c => c.m, mil, 'min'],
    ['Effekt', hkOf, v => v + ' hk', 'max'], ['Utrustning', c => c.e.length, v => v + ' st', 'max'], ['Årlig skatt', c => +c.t || null, kr, 'min']
  ];
  let d = 0;
  const rows = num.map(([lab, get, fmt, best, yr]) => {
    const vals = cs.map(get); if (vals.filter(v => v != null).length < 2) return '';
    const ok = vals.filter(v => v != null), mx = Math.max(...ok), mn = Math.min(...ok), b = best === 'min' ? mn : mx, tie = ok.every(v => v === b);
    return `<div class="cr"><h4>${lab}</h4>${vals.map((v, i) => {
      const frac = v == null ? 0 : yr ? (v - mn + 2) / (mx - mn + 2) : Math.max(.06, v / mx);
      return `<div class="cb${v === b && !tie ? ' best' : ''}"><span class="tag">${L3[i]}</span><span class="tr"><i style="--v:${frac.toFixed(3)};--d:${(d++ * .05).toFixed(2)}s"></i></span><b>${v == null ? '–' : esc(fmt(v))}</b></div>`;
    }).join('')}</div>`;
  }).join('');
  const txt = [['Växellåda', c => c.g], ['Drivmedel', c => c.f], ['Kaross', c => c.b], ['Färg', c => c.c || '–']];
  $('#compare').innerHTML = `<div class="d-top"><h2 id="cmpTitle" style="font-size:18px">Jämför bilar</h2><button type="button" class="pr-x" data-close aria-label="Stäng">×</button></div>
  <div class="cmp-cars" style="--n:${cs.length}">${cs.map((c, i) => `<div class="cmp-car"><img src="${c.pic}" alt="" width="480" height="360"><span class="tag">${L3[i]}</span><b>${esc(c.h)}</b><button type="button" class="linkbtn" data-car="${c.k}">Visa bilen</button></div>`).join('')}</div>
  <div class="cmp-rows">${rows}<table class="cmp-txt"><tbody>${txt.map(([l, g]) => `<tr><th scope="row">${l}</th>${cs.map((c, i) => `<td><span class="tag" style="position:static;display:inline-grid;width:18px;height:18px;font-size:11px;margin-right:6px">${L3[i]}</span>${esc(g(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="cmp-foot"><button type="button" class="btn btn-line" id="cmpClear">Rensa</button><a class="btn btn-ink" data-tel href="tel:${C.phone}" style="flex:1">Ring och fråga</a></div>`;
  const box = $('#compare'); box.classList.remove('cmp-go');
  cmpSheet.open(from);
  requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('cmp-go')));
  if (!RM()) $$('.cmp-car', box).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120 + i * 80, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
$('#trayGo').addEventListener('click', e => openCompare(e.currentTarget));
$('#trayClear').addEventListener('click', () => { cmpSet.clear(); paintCmp(); });
document.addEventListener('click', e => {
  const cb = e.target.closest('[data-cmp]'); if (cb) { toggleCmp(cb.dataset.cmp, cb.classList.contains('cmp') ? cb : null); return; }
  if (e.target.closest('#cmpClear')) { cmpSet.clear(); paintCmp(); cmpSheet.close(); return; }
  const car = e.target.closest('[data-car]'); if (car) openCar(car.dataset.car, true, car);
});

/* ---------------------------------------------------------------- 8. the car sheet: morph in, gallery, spec bars, loan dial */
const detail = $('#detail');
const dSheet = UI.sheet(detail, { onClose: () => { if (/^#bil-/.test(location.hash)) { history.state && history.state.car ? history.back() : history.replaceState(null, '', location.pathname + location.search); } } });
let gal = null, openKey = null;
const pct = (n, of) => Math.round(n / of * 100);
const HKMAX = Math.max(...CARS.map(hkOf).filter(Boolean)), PMAX = Math.max(...CARS.map(c => c.p)), MLMAX = Math.max(...CARS.map(c => c.m));
function specBars(c) {
  const n = CARS.length, hk = hkOf(c), out = [];
  const cheaper = CARS.filter(x => x.p > c.p).length, less = CARS.filter(x => x.m > c.m).length, older = CARS.filter(x => x.y < c.y).length;
  out.push(['Pris', kr(c.p), c.p / PMAX, cheaper ? `Billigare än ${pct(cheaper, n)} % av bilarna i lager` : 'Den dyraste bilen i lager just nu']);
  out.push(['Miltal', mil(c.m), Math.max(.03, c.m / MLMAX), less ? `Har gått kortare än ${pct(less, n)} % av bilarna i lager` : 'Har gått längst i lagret']);
  out.push(['Årsmodell', c.y, (c.y - YMIN + 1) / (YMAX - YMIN + 1), older ? `Nyare än ${pct(older, n)} % av bilarna i lager` : 'Bland de äldsta i lager']);
  if (hk) out.push(['Effekt', hk + ' hk', hk / HKMAX, 'Enligt annonsen']);
  return `<dl class="bars">${out.map((r, i) => `<div class="sbar"><dt>${r[0]}</dt><dd>${esc(r[1])}</dd><span class="tr"><i style="--v:${r[2].toFixed(3)};--d:${(.15 + i * .1).toFixed(2)}s"></i></span><small>${esc(r[3])}</small></div>`).join('')}</dl>`;
}
function openCar(k, push, from) {
  const c = byKey[k]; if (!c) return;
  if (cmpSheet.isOpen) cmpSheet.close(true);
  detail.getAnimations().forEach(a => a.cancel());
  openKey = k;
  const imgs = Array.from({ length: c.n }, (_, i) => `media/cars/${c.k}/${i}.webp`);
  const eqAll = c.e.map(i => S.eq[i]), EQN = 14;
  const other = [['Växellåda', c.g], ['Drivmedel', c.f], ['Kaross', c.b], ['Färg', c.c], ['Besiktas senast', c.i], ['Årlig skatt', c.t ? kr(+c.t) : '']].filter(r => r[1]);
  detail.innerHTML = `<div class="d-top"><span class="d-reg"><i></i><span>${esc(c.r)}</span></span><button type="button" class="pr-x" data-close aria-label="Stäng">×</button></div>
  <div class="d-body"><div class="d-media"><div class="gal"><div class="gal-track" id="galTrack">${imgs.map((s, i) => `<figure${i === 0 ? ` style="background-image:url(${c.pic})"` : ''}><img data-src="${s}" alt="${esc(c.h)}, bild ${i + 1} av ${imgs.length}" width="960" height="720" draggable="false"></figure>`).join('')}</div>
    <span class="gal-n" id="galN">1 / ${imgs.length}</span><span class="gal-hint" id="galHint">Dubbeltryck för att zooma</span><button type="button" class="arw" data-g="-1" aria-label="Föregående bild"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="arw" data-g="1" aria-label="Nästa bild"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <div class="gal-rail"><b id="galRail"></b></div>
    <div class="thumbs" id="galThumbs">${imgs.map((s, i) => `<button type="button" aria-label="Bild ${i + 1}"><img src="${i === 0 ? c.pic : s}" alt="" loading="lazy" width="96" height="72"></button>`).join('')}</div>
    <p class="fine" style="padding:8px 12px 0">Alla ${c.N} bilder finns i <a href="https://outletbil.se${esc(c.u)}" target="_blank" rel="noopener">annonsen på outletbil.se</a>.</p></div>
  <div class="d-info">
    <div><h2 id="dTitle">${esc(c.h)}</h2><p class="d-v">${esc(c.v)}</p>
      <p class="d-price"><b>${kr(c.p)}</b>${c.x ? `<span>${kr(c.x)} exkl. moms</span>` : ''}</p></div>
    ${specBars(c)}
    <dl class="specs">${other.map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
    <div class="calc"><h3>Räkna på månadskostnaden</h3>
      <div class="calc-viz"><div class="dial"><svg viewBox="0 0 128 72" aria-hidden="true"><path class="arc-bg" d="M10 64A54 54 0 0 1 118 64" stroke-width="9" fill="none" stroke-linecap="round"/><path class="arc" id="cArc" d="M10 64A54 54 0 0 1 118 64" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/><g class="needle" id="cNeedle"><line x1="64" y1="64" x2="64" y2="22" stroke="#0B0C0D" stroke-width="2.5" stroke-linecap="round"/><circle cx="64" cy="64" r="4.5" fill="#0B0C0D"/></g></svg><p class="dial-n"><b id="cOut">0</b><small>kr/mån</small></p></div>
        <div class="curve"><svg viewBox="0 0 200 96" aria-hidden="true"><path class="ar" id="cArea"/><path class="ln" id="cLine" pathLength="1" stroke-dasharray="1 1"/><circle class="dot" id="cDot" r="5" cx="0" cy="0"/><text x="10" y="94">12 mån</text><text x="190" y="94" text-anchor="end">84 mån</text></svg></div></div>
      <div class="calc-row"><label for="cDep">Kontantinsats <b id="cDepV"></b></label><input type="range" id="cDep" min="${L.minDep}" max="${L.maxDep}" step="5" value="${L.dep}"></div>
      <div class="calc-row"><label for="cM">Löptid <b id="cMV"></b></label><input type="range" id="cM" min="${L.minM}" max="${L.maxM}" step="12" value="${L.months}"></div>
      <p class="fine">Räkneexempel med ${nf.format(L.rate).replace('.', ',')} % ränta, samma värden som Santanders kalkylator på outletbil.se. Privatpersoner lånar upp till 80 % av priset. Uppläggnings- och administrationsavgift tillkommer och räntan kan ändras, så fråga oss om dagsaktuell ränta.</p></div>
    <div class="d-act"><a class="btn btn-ink" href="tel:${C.phone}">Ring om bilen</a><a class="btn btn-line" href="${mailto(c)}">Mejla</a>
      <button type="button" class="btn btn-line" data-trade="${c.k}">Byt in din bil</button><button type="button" class="btn btn-line" data-cmp="${c.k}" aria-pressed="${cmpSet.has(c.k)}">${cmpSet.has(c.k) ? 'Vald för jämförelse' : 'Jämför'}</button></div>
    ${eqAll.length ? `<div><h3>Utrustning</h3><ul class="eq" id="eqList">${eqAll.slice(0, EQN).map((e, i) => `<li style="--i:${i}">${esc(e)}</li>`).join('')}</ul>${eqAll.length > EQN ? `<button type="button" class="linkbtn" id="eqMore">Visa all utrustning (${eqAll.length})</button>` : ''}</div>` : ''}
    ${c.d.length > 1 ? `<div><h3>Från annonsen</h3><ul class="d-desc">${c.d.slice(1, 16).map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
    <p class="d-src fine">Uppgifterna kommer från annonsen på outletbil.se den 5 december 2026. Ring gärna och kolla att bilen finns kvar.</p>
  </div></div>`;
  loanViz(c);
  const em = $('#eqMore', detail); if (em) em.addEventListener('click', () => { const ul = $('#eqList', detail); ul.classList.remove('go'); ul.innerHTML = eqAll.map((e, i) => `<li style="--i:${Math.max(0, i - EQN)}">${esc(e)}</li>`).join(''); void ul.offsetWidth; ul.classList.add('go'); [...ul.children].slice(0, EQN).forEach(li => li.style.animationDelay = '0s'); em.remove(); });
  gallery(c, imgs.length);
  detail.scrollTop = 0; $$('.d-info,.d-media', detail).forEach(e => e.scrollTop = 0);
  const src = from && (from.tagName === 'IMG' ? from : from.querySelector && from.querySelector('img'));
  const morph = !RM() && src && src.complete && src.naturalWidth && inView(src);
  detail.classList.toggle('morph', !!morph);
  dSheet.open(from);
  if (morph) morphIn(src); else if (!RM()) detail.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 300 });
  // the reveal: spec bars fill, chips cascade, the loan curve draws
  requestAnimationFrame(() => requestAnimationFrame(() => { detail.classList.add('go'); const ul = $('#eqList', detail); if (ul) ul.classList.add('go'); }));
  if (push && !/^#bil-/.test(location.hash)) history.pushState({ car: k }, '', '#bil-' + k);
  else if (push) history.replaceState({ car: k }, '', '#bil-' + k);
}
function flyImg(src, from, to, dur, done) {
  const im = new Image(); im.src = src; im.className = 'morph-img'; im.alt = '';
  im.style.width = to.width + 'px'; im.style.height = to.height + 'px';
  document.body.appendChild(im);
  const a = im.animate([
    { transform: `translate(${from.left}px,${from.top}px) scale(${from.width / to.width},${from.height / to.height})` },
    { transform: `translate(${to.left}px,${to.top}px) scale(1,1)` }
  ], { duration: dur, easing: 'cubic-bezier(.2,.8,.15,1)', fill: 'forwards' });
  a.onfinish = () => { done && done(); im.remove(); };
  return a;
}
function morphIn(src) {
  const fig = $('#galTrack figure', detail), to = fig.getBoundingClientRect(), from = src.getBoundingClientRect();
  fig.style.visibility = 'hidden'; src.style.visibility = 'hidden';
  flyImg(src.currentSrc || src.src, from, to, 560, () => { fig.style.visibility = ''; src.style.visibility = ''; });
  $$('.d-top, .d-info, .thumbs, .gal-rail, .d-media > .fine', detail).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 140 + i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  $('.pr-scrim') && $('.pr-scrim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
}
// closing: the photo flies back into its card (or the showroom) when that card is on screen
const baseClose = dSheet.close;
let closing = false;
dSheet.close = quiet => {
  if (!dSheet.isOpen || closing) return;
  const k = openKey, n = nodes.get(k), targets = [n && n.isConnected && !n.classList.contains('leaving') && n.querySelector('.car-ph img'), show.slideImg(k)].filter(Boolean);
  const target = targets.find(t => inView(t) && t.naturalWidth);
  const figs = $$('#galTrack figure', detail), fi = gal ? gal.index() : 0, fig = figs[fi], fimg = fig && fig.querySelector('img');
  if (RM() || !target || !fig || !inView(fig)) { detail.classList.remove('morph'); baseClose(quiet); return; }
  closing = true; detail.classList.add('morph');
  const from = fig.getBoundingClientRect(), to = target.getBoundingClientRect();
  target.style.visibility = 'hidden';
  const srcUrl = fimg && fimg.classList.contains('ld') ? fimg.currentSrc : (byKey[k].pic);
  flyImg(srcUrl, from, to, 520, () => { target.style.visibility = ''; });
  const fade = detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
  fade.onfinish = () => { baseClose(quiet); closing = false; setTimeout(() => fade.cancel(), 340); };
};
function mailto(c) {
  const s = `Intresserad av ${c.h} (${c.r})`;
  const b = `Hej!\r\n\r\nJag är intresserad av ${c.h} ${c.v}, ${c.y}, ${mil(c.m)}, ${kr(c.p)}.\r\nRegnummer: ${c.r}\r\nAnnons: https://outletbil.se${c.u}\r\n\r\nFinns den kvar?\r\n\r\nNamn:\r\nTelefon:\r\n`;
  return `mailto:${C.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
}
// loan: a dial for the monthly cost, a curve of cost against term that redraws as the deposit changes
function loanViz(c) {
  const dep = $('#cDep', detail), mo = $('#cM', detail), out = $('#cOut', detail), arc = $('#cArc', detail), needle = $('#cNeedle', detail);
  const line = $('#cLine', detail), area = $('#cArea', detail), dot = $('#cDot', detail);
  const top = monthly(c.p, L.minDep, L.minM), terms = [12, 24, 36, 48, 60, 72, 84];
  const X = m => 10 + (m - 12) / 72 * 180, Y = v => 80 - v / top * 70;
  let pts = terms.map(m => [X(m), Y(monthly(c.p, +dep.value, m))]), tw = 0;
  const path = p => { let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 0; i < p.length - 1; i++) { const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2; d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`; } return d; };
  const drawCurve = p => { const d = path(p); line.setAttribute('d', d); area.setAttribute('d', d + `L190 80L10 80Z`); };
  const placeDot = () => { const i = terms.indexOf(+mo.value); dot.style.transform = `translate(${pts[i][0].toFixed(1)}px,${pts[i][1].toFixed(1)}px)`; };
  function update(fromDep) {
    paintRange(dep); paintRange(mo);
    $('#cDepV', detail).textContent = `${dep.value} % (${kr(c.p * dep.value / 100)})`; $('#cMV', detail).textContent = `${mo.value} mån`;
    const v = Math.round(monthly(c.p, +dep.value, +mo.value)), f = Math.min(1, v / top);
    roll(out, v);
    arc.style.strokeDashoffset = (1 - f).toFixed(4);
    needle.style.transform = `rotate(${(-90 + 180 * f).toFixed(1)}deg)`;
    const target = terms.map(m => [X(m), Y(monthly(c.p, +dep.value, m))]);
    if (fromDep && !RM()) {
      const start = pts.map(p => p.slice()), t0 = performance.now(); cancelAnimationFrame(tw);
      const step = t => { const k = Math.min(1, (t - t0) / 320), e = 1 - Math.pow(1 - k, 3); pts = start.map((p, i) => [p[0], p[1] + (target[i][1] - p[1]) * e]); drawCurve(pts); placeDot(); if (k < 1) tw = requestAnimationFrame(step); };
      tw = requestAnimationFrame(step);
    } else { pts = target; drawCurve(pts); placeDot(); }
  }
  dep.addEventListener('input', () => update(true)); mo.addEventListener('input', () => update(false));
  update(false);
  arc.style.transition = 'stroke-dashoffset .5s cubic-bezier(.2,.8,.2,1)';
  if (!RM()) {
    const f = Math.min(1, monthly(c.p) / top);
    arc.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1 - f }], { duration: 1100, delay: 250, easing: 'cubic-bezier(.2,.8,.15,1)', fill: 'backwards' });
    needle.animate([{ transform: 'rotate(-90deg)' }, { transform: `rotate(${(-90 + 180 * f).toFixed(1)}deg)` }], { duration: 1100, delay: 250, easing: 'cubic-bezier(.2,.8,.2,1.15)', fill: 'backwards' });
    line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1000, delay: 350, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
    area.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 900, fill: 'backwards' });
  }
  line.style.strokeDashoffset = '0';
}
// gallery: swipe with momentum (native on touch, dragged with a mouse), a progress rail, double-tap and pinch zoom
function gallery(c, n) {
  const track = $('#galTrack', detail), figs = [...track.children], th = [...$('#galThumbs', detail).children], rail = $('#galRail', detail), hint = $('#galHint', detail);
  const load = i => { const im = figs[i] && figs[i].querySelector('img'); if (im && !im.src) { im.decoding = 'async'; im.onload = () => im.classList.add('ld'); im.src = im.dataset.src; } };
  load(0); load(1);
  let gi = 0, raf = 0;
  const setG = i => { gi = i; $('#galN', detail).textContent = `${i + 1} / ${n}`; th.forEach((b, j) => b.classList.toggle('on', j === i)); load(i); load(i + 1); load(i - 1); };
  const paintRail = () => { const max = track.scrollWidth - track.clientWidth; rail.style.transform = `scaleX(${((track.scrollLeft + track.clientWidth) / track.scrollWidth).toFixed(4)})`; };
  const goG = i => { i = Math.max(0, Math.min(n - 1, i)); unzoom(); track.scrollTo({ left: figs[i].offsetLeft, behavior: RM() ? 'auto' : 'smooth' }); setG(i); };
  track.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; paintRail(); const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== gi) { setG(i); unzoom(); } }); }, { passive: true });
  th.forEach((b, i) => b.addEventListener('click', () => goG(i)));
  $$('[data-g]', detail).forEach(b => b.addEventListener('click', () => goG(gi + +b.dataset.g)));
  // mouse drag with momentum
  let md = null;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || zoom.z > 1) return; md = { x: e.clientX, l: track.scrollLeft, h: [[performance.now(), e.clientX]], moved: false }; });
  addEventListener('pointermove', e => { if (!md) return; const dx = e.clientX - md.x; if (!md.moved && Math.abs(dx) > 4) { md.moved = true; track.classList.add('dragging'); } if (md.moved) { track.scrollLeft = md.l - dx; md.h.push([performance.now(), e.clientX]); if (md.h.length > 6) md.h.shift(); } });
  addEventListener('pointerup', () => {
    if (!md) return; const d = md; md = null; if (!d.moved) return;
    const [t0, x0] = d.h[0], [t1, x1] = d.h[d.h.length - 1], v = (x1 - x0) / Math.max(16, t1 - t0);
    const w = track.clientWidth, target = Math.round((track.scrollLeft - v * 260) / w);
    track.classList.remove('dragging'); goG(target);
    track.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
  });
  // zoom: double-tap / double-click toggles 2.4x at the point, pinch scales, one finger pans while zoomed
  const zoom = { z: 1, x: 0, y: 0, fig: null };
  const apply = (fig, anim) => { const im = fig.querySelector('img'); fig.classList.toggle('panning', !anim); im.style.transform = zoom.z > 1 ? `translate(${zoom.x.toFixed(1)}px,${zoom.y.toFixed(1)}px) scale(${zoom.z.toFixed(3)})` : ''; fig.classList.toggle('zoomed', zoom.z > 1); };
  const clamp = fig => { const w = fig.clientWidth, h = fig.clientHeight; zoom.x = Math.min(0, Math.max(w - w * zoom.z, zoom.x)); zoom.y = Math.min(0, Math.max(h - h * zoom.z, zoom.y)); };
  function unzoom() { if (zoom.fig) { zoom.z = 1; zoom.x = zoom.y = 0; apply(zoom.fig, true); zoom.fig = null; } }
  function zoomAt(fig, cx, cy, z) {
    const r = fig.getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
    if (zoom.fig && zoom.fig !== fig) unzoom();
    zoom.fig = fig; const k = z / zoom.z; zoom.x = px - (px - zoom.x) * k; zoom.y = py - (py - zoom.y) * k; zoom.z = z; clamp(fig);
  }
  figs.forEach(fig => {
    fig.addEventListener('dblclick', e => { if (zoom.z > 1) unzoom(); else { zoomAt(fig, e.clientX, e.clientY, 2.4); apply(fig, true); } });
    const pts = new Map(); let lastTap = 0, pinch = null, pan = null;
    fig.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') { if (zoom.z > 1 && zoom.fig === fig) { pan = { x: e.clientX, y: e.clientY, ox: zoom.x, oy: zoom.y }; fig.setPointerCapture(e.pointerId); } return; }
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: zoom.fig === fig ? zoom.z : 1 }; pan = null; }
      else if (zoom.z > 1 && zoom.fig === fig) { pan = { x: e.clientX, y: e.clientY, ox: zoom.x, oy: zoom.y }; }
    });
    fig.addEventListener('pointermove', e => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(fig, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(1, Math.min(3.5, pinch.z * d / pinch.d))); apply(fig, false); e.preventDefault(); }
      else if (pan) { zoom.x = pan.ox + e.clientX - pan.x; zoom.y = pan.oy + e.clientY - pan.y; clamp(fig); apply(fig, false); }
    });
    const up = e => {
      pts.delete(e.pointerId);
      if (pinch && pts.size < 2) { pinch = null; if (zoom.z < 1.08) unzoom(); return; }
      if (pan) { pan = null; fig.classList.remove('panning'); return; }
      if (e.pointerType !== 'mouse' && e.type === 'pointerup') { const t = performance.now(); if (t - lastTap < 300) { if (zoom.z > 1) unzoom(); else { zoomAt(fig, e.clientX, e.clientY, 2.4); apply(fig, true); } lastTap = 0; } else lastTap = t; }
    };
    fig.addEventListener('pointerup', up); fig.addEventListener('pointercancel', up);
  });
  gal = { go: d => goG(gi + d), index: () => gi };
  setG(0); paintRail();
  if (!RM()) { hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 2600); }
}
document.addEventListener('keydown', e => { if (dSheet.isOpen && gal && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); gal.go(e.key === 'ArrowRight' ? 1 : -1); } });
detail.addEventListener('click', e => {
  const t = e.target.closest('[data-trade]'); if (!t) return;
  const c = byKey[t.dataset.trade]; $('#want').value = `${c.h} ${c.v} (${c.r})`;
  detail.classList.remove('morph'); baseClose(true); history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => { trade.reset(); $('#salj').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }); setTimeout(() => $('#reg').focus({ preventScroll: true }), 700); }, 80);
});
detail.addEventListener('click', e => { const b = e.target.closest('.d-act [data-cmp]'); if (b) setTimeout(() => { b.textContent = cmpSet.has(b.dataset.cmp) ? 'Vald för jämförelse' : 'Jämför'; }, 0); });
function route() { const m = location.hash.match(/^#bil-(\d+)/); if (m && byKey[m[1]] && !dSheet.isOpen) openCar(m[1], false); }
addEventListener('popstate', () => { if (!/^#bil-/.test(location.hash) && dSheet.isOpen) { detail.classList.remove('morph'); baseClose(true); } else route(); });

/* ---------------------------------------------------------------- 9. budget: the cars that fit fly into a row */
(() => {
  const r = $('#budget'), out = $('#budgetOut'), n = $('#budgetN'), row = $('#budgetThumbs'), cache = new Map();
  const make = it => {
    const li = document.createElement('li');
    if (it.more) { li.className = 'more'; li.innerHTML = `<span></span>`; return li; }
    li.innerHTML = `<button type="button" data-car="${it.c.k}" aria-label="${esc(it.c.h)}, ${kr(it.c.mo)}/mån" style="all:unset;display:block;width:100%;height:100%;cursor:pointer"><img src="${it.c.pic}" alt="" width="480" height="360" loading="lazy"></button>`;
    return li;
  };
  const paint = (animate) => {
    paintRange(r);
    const v = +r.value, fit = CARS.filter(c => c.mo <= v).sort((a, b) => b.p - a.p);
    out.textContent = kr(v) + '/mån'; roll(n, fit.length); $('#budgetW').textContent = fit.length === 1 ? 'bil' : 'bilar';
    const per = Math.max(2, Math.floor((row.clientWidth + 6) / ((innerWidth >= 600 ? 88 : 76) + 6)));
    const room = fit.length > per ? per - 1 : per, items = fit.slice(0, room).map(c => ({ k: c.k, c }));
    if (fit.length > room) items.push({ k: 'more', more: true });
    keyed(row, items, it => it.k, make, cache, animate, 'translateX(46px) scale(.7)');
    const m = cache.get('more'); if (m) m.firstChild.textContent = '+' + (fit.length - room);
    $('#budgetGo').textContent = fit.length ? `Visa ${fit.length === 1 ? 'bilen' : 'de ' + fit.length + ' bilarna'}` : 'Ring oss, vi letar';
  };
  let pr = 0; r.addEventListener('input', () => { cancelAnimationFrame(pr); pr = requestAnimationFrame(() => paint(true)); }); paint(false);
  addEventListener('resize', () => paint(false));
  $('#budgetGo').addEventListener('click', () => {
    const v = +r.value;
    if (!CARS.some(c => c.mo <= v)) { location.href = 'tel:' + C.phone; return; }
    setMode('month'); F.max = v; setMaxRange(); limit = 12; render(false);
    $('#bilar').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
  });
})();

/* ---------------------------------------------------------------- 10. trade-in: four sliding steps, the plate, photos that stay on the phone */
const trade = (() => {
  const g = $('.plate-eu g'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; svgEl('circle', { cx: (10 + Math.cos(a) * 6.5).toFixed(2), cy: (10 + Math.sin(a) * 6.5).toFixed(2), r: 1.1 }, g); }
  const form = $('#sellform'), reg = $('#reg'), plate = $('#plate'), chars = $('#plateChars'), err = $('#formErr'), RX = /^[A-Z]{3}\d{2}[A-Z\d]$/;
  const steps = $$('.step', form), track = $('#steps'), vp = $('#stepsVp'), lis = $$('#stepper li'), bar = $('#stepBar'), nav = $('#stepNav'), next = $('#stepNext'), back = $('#stepBack');
  let si = 0, prev = '';
  const paintPlate = () => {
    const v = reg.value;
    chars.innerHTML = v ? [...v].map((ch, i) => ch === ' ' ? '<span>&nbsp;</span>' : `<span class="c${i >= prev.length || prev[i] !== ch ? ' in' : ''}">${esc(ch)}</span>`).join('') : '<span class="g">ABC 123</span>';
    prev = v;
  };
  reg.addEventListener('input', () => {
    const raw = reg.value.toUpperCase().replace(/[^A-ZÅÄÖ0-9]/g, '').slice(0, 6);
    const v = raw.length > 3 ? raw.slice(0, 3) + ' ' + raw.slice(3) : raw;
    if (v !== reg.value) reg.value = v;
    const ok = RX.test(raw), was = plate.classList.contains('ok');
    plate.classList.toggle('ok', ok); if (ok && !was) { const s = $('.plate-shine', plate); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
    paintPlate();
  });
  paintPlate();
  $('#mil').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 6); e.target.value = d ? nf.format(+d) : ''; });
  $('#ask').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d ? nf.format(+d) + ' kr' : ''; });
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { if (!RM()) plate.classList.add('swing'); io.disconnect(); } }, { threshold: .5 }).observe(plate);
  // photos
  const files = [], input = $('#photos'), shots = $('#shots'), drop = $('#drop');
  function addFiles(list) {
    const imgs = [...list].filter(f => /^image\//.test(f.type)), room = 10 - files.length;
    if (imgs.length > room) UI.toast('Max 10 bilder, de första ' + Math.max(0, room) + ' kom med');
    imgs.slice(0, Math.max(0, room)).forEach((f, k) => {
      const it = { f, url: URL.createObjectURL(f) }; files.push(it);
      const li = document.createElement('li'); li.style.setProperty('--i', k);
      li.innerHTML = `<img src="${it.url}" alt="Din bild ${files.length}"><button type="button" aria-label="Ta bort bilden">×</button>`;
      li.querySelector('button').addEventListener('click', () => { const i = files.indexOf(it); if (i >= 0) files.splice(i, 1); li.classList.add('bye'); setTimeout(() => { li.remove(); URL.revokeObjectURL(it.url); fit(); }, RM() ? 0 : 300); });
      shots.appendChild(li); it.li = li;
    });
    fit(); setTimeout(fit, 120);
  }
  input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });
  input.addEventListener('focus', () => drop.classList.add('focus')); input.addEventListener('blur', () => drop.classList.remove('focus'));
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); if (t === 'drop' && e.dataTransfer) addFiles(e.dataTransfer.files); }));
  // steps
  const val = id => $('#' + id).value.trim();
  function fit() { vp.style.height = steps[si].offsetHeight + 'px'; if (si === 1) next.textContent = files.length ? 'Nästa' : 'Hoppa över bilder'; }
  vp.addEventListener('scroll', () => { vp.scrollLeft = 0; });
  form.addEventListener('input', () => { if (!err.hidden) err.hidden = true; });
  function setStep(i, focus) {
    si = i;
    track.style.transform = `translateX(${-i * 100}%)`;
    steps.forEach((s, j) => { s.inert = j !== i; });
    lis.forEach((l, j) => { l.classList.toggle('on', j === i); l.classList.toggle('done', j < i); });
    bar.style.transform = `scaleX(${(i + 1) / 4})`;
    nav.classList.toggle('first', i === 0);
    next.textContent = i < 3 ? (i === 1 && !files.length ? 'Hoppa över bilder' : 'Nästa') : 'Skicka till Outletbil';
    if (i === 3) $('#sum').innerHTML = `<span><b>${esc(val('reg') || '–')}</b>, ${esc(val('mil') || '–')} mil</span><span>${files.length ? files.length + ' bilder bifogade' : 'Inga bilder'}${val('ask') ? ', önskat pris ' + esc(val('ask')) : ''}</span>`;
    err.hidden = true; fit();
    if (focus) { const f = steps[i].querySelector('input:not([type=file]),textarea'); if (f) setTimeout(() => f.focus({ preventScroll: true }), RM() ? 0 : 450); }
  }
  const checks = [
    () => [!RX.test(val('reg').replace(/\s/g, '')) && ['reg', 'Skriv regnumret som ABC 123 eller ABC 12A.'], !val('mil') && ['mil', 'Fyll i mätarställningen.']],
    () => [],
    () => [!val('desc') && ['desc', 'Beskriv bilen med några ord.']],
    () => [!val('nm') && ['nm', 'Fyll i ditt namn.'], val('tel').replace(/\D/g, '').length < 7 && ['tel', 'Fyll i ett telefonnummer.'], !/^\S+@\S+\.\S+$/.test(val('em')) && ['em', 'Fyll i en e-postadress.']]
  ];
  function valid(i) {
    const bad = checks[i]().filter(Boolean);
    $$('[aria-invalid]', steps[i]).forEach(x => x.removeAttribute('aria-invalid'));
    if (!bad.length) { err.hidden = true; return true; }
    bad.forEach(([id]) => $('#' + id).setAttribute('aria-invalid', 'true'));
    err.textContent = bad[0][1]; err.hidden = false; $('#' + bad[0][0]).focus({ preventScroll: true });
    if (!RM()) steps[i].animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 360 });
    return false;
  }
  next.addEventListener('click', () => { if (!valid(si)) return; if (si < 3) setStep(si + 1, true); else send(); });
  back.addEventListener('click', () => { if (si > 0) setStep(si - 1, true); });
  form.addEventListener('submit', e => { e.preventDefault(); next.click(); });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'file') { e.preventDefault(); next.click(); } });
  const done = $('#sfDone');
  function finish(kind) {
    const n = files.length;
    $('#sfDoneTxt').textContent = kind === 'shared' ? 'Bilderna och uppgifterna är delade. Skicka dem till info@outletbil.se om du inte redan valt den adressen, så hör vi av oss.'
      : n ? `Mejlet till info@outletbil.se är öppnat med alla uppgifter. Bifoga dina ${n} bilder i mejlet innan du skickar, de kan inte följa med automatiskt från webbsidan.`
        : 'Mejlet till info@outletbil.se är öppnat med alla uppgifter. Tryck på skicka så hör vi av oss med ett pris.';
    done.hidden = false; vp.hidden = true; nav.hidden = true; $('.sf-head', form).hidden = true;
    UI.toast(kind === 'shared' ? 'Delat' : 'Mejlet är klart att skicka');
  }
  function send() {
    const body = ['Hej Outletbil!', '', 'Jag vill ha en värdering av min bil.', '', `Regnummer: ${val('reg')}`, `Mätarställning: ${val('mil')} mil`, `Beskrivning: ${val('desc')}`,
      val('ask') ? `Önskat pris: ${val('ask')}` : '', val('want') ? `Intresserad av: ${val('want')}` : '', `Bilder: ${files.length ? files.length + ' st' : 'inga'}`, '', `Namn: ${val('nm')}`, `Telefon: ${val('tel')}`, `E-post: ${val('em')}`].filter((l, i, a) => l || a[i - 1]).join('\r\n');
    const subject = 'Värdering av ' + val('reg'), fl = files.map(x => x.f);
    if (fl.length && navigator.canShare && navigator.canShare({ files: fl })) {
      navigator.share({ files: fl, title: subject, text: 'Till: ' + C.email + '\r\n\r\n' + body }).then(() => finish('shared'), er => { if (er && er.name !== 'AbortError') { location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; finish('mail'); } });
      return;
    }
    location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    finish('mail');
  }
  $('#sfAgain').addEventListener('click', () => { done.hidden = true; vp.hidden = false; nav.hidden = false; $('.sf-head', form).hidden = false; setStep(3, true); });
  addEventListener('resize', fit);
  setStep(0, false);
  return { reset() { done.hidden = true; vp.hidden = false; nav.hidden = false; $('.sf-head', form).hidden = false; setStep(0, false); }, step: () => si };
})();

/* ---------------------------------------------------------------- 11. team, rails, bar, choreographed reveals */
$('#people').innerHTML = C.team.map(p => `<li class="person" data-reveal><span class="avatar">${p.photo ? `<img src="${p.photo}" alt="" width="96" height="96" loading="lazy">` : esc(p.name.split(' ').map(w => w[0]).join(''))}</span>
  <span><b>${esc(p.name)}</b><small>${esc(p.role)}</small><br>${p.phone ? `<a href="tel:${p.phone}">${esc(p.phoneLabel)}</a>` : ''}<a href="mailto:${p.email}">${esc(p.email)}</a></span></li>`).join('');
$('#people').removeAttribute('data-reveal');
UI.rail($('#hallRail'), $('#hallDots'));
UI.rail($('#bizRail'), $('#bizDots'));
UI.bar($('.bar'), '#closer, .foot');
// headings rise word by word from a mask; everything else in a section follows in order
$$('main h2').forEach(h => {
  if (h.closest('.pr-sheet')) return;
  const words = h.textContent.trim().split(/\s+/);
  h.setAttribute('aria-label', h.textContent.trim());
  h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><i style="--i:${i}">${esc(w)}</i></span>`).join(' ');
  h.classList.add('split'); h.removeAttribute('data-reveal');
});
$$('.howto li, .ph, .bizcard, .hours, .addr, .stats li, .lot-sub, .visit-head p, .team-grid p, .closer p, .closer-cta, .fin-txt p, .sell-txt > p').forEach(e => e.setAttribute('data-reveal', ''));
$$('main section').forEach(sec => $$('[data-reveal]', sec).forEach((e, i) => { if (!e.style.getPropertyValue('--d')) e.style.setProperty('--d', Math.min(i, 8) * .07 + 's'); }));
$$('.fin-txt, .sell-txt, .visit-head, .team-grid > div:first-child, .closer-in').forEach(e => e.removeAttribute('data-reveal'));
(() => {
  const hs = $$('.split');
  if (RM() || !('IntersectionObserver' in window)) { hs.forEach(h => h.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -6% 0px' });
  hs.forEach(h => io.observe(h));
})();
UI.reveal();

/* ---------------------------------------------------------------- 12. go: the opening runs last so everything it hands off to exists */
Sign.intro(sign, LOGO, introOpts);
