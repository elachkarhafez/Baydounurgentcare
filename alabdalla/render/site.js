/* Al Abdalla: the page is Lebanon on charcoal, every branch a coal that catches, because one number (1294) reaches all of them. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM();
const LOGO = /*PARTS*/;
const H = document.documentElement;

/* ---------- 1. app link: the right store for the phone in hand ---------- */
const ua = navigator.userAgent;
const appHref = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? C.appIos : /Android/.test(ua) ? C.appAndroid : C.appWeb;
$$('[data-app]').forEach(a => { a.href = appHref; });

/* ---------- 2. embers: rising sparks over the fire reel (only while on screen) ---------- */
function embers(cv, opts = {}) {
  if (RM || !cv.getContext) return;
  const g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), P = [];
  let w = 0, h = 0, on = false, raf = 0, last = 0;
  const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const spawn = (y) => P.push({ x: Math.random() * w, y: y != null ? y : h + 6, vx: (Math.random() - .5) * 18, vy: -(28 + Math.random() * 60), r: .8 + Math.random() * 2.2, life: 0, max: 2.2 + Math.random() * 2.6, hue: 18 + Math.random() * 30, seed: Math.random() * 6 });
  const n = opts.count || 46;
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    while (P.length < n) spawn(opts.from ? h * (.45 + Math.random() * .55) : null);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt; p.x += (p.vx + Math.sin(p.life * 3 + p.seed) * 14) * dt; p.y += p.vy * dt;
      const k = p.life / p.max; if (k >= 1 || p.y < -10) { P.splice(i, 1); continue; }
      const a = (k < .15 ? k / .15 : 1 - (k - .15) / .85) * .95;
      const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grd.addColorStop(0, `hsla(${p.hue + 20},100%,75%,${a})`); grd.addColorStop(.35, `hsla(${p.hue},100%,55%,${a * .6})`); grd.addColorStop(1, `hsla(${p.hue},100%,45%,0)`);
      g.fillStyle = grd; g.beginPath(); g.arc(p.x, p.y, p.r * 4, 0, 6.283); g.fill();
    }
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  size(); addEventListener('resize', size, { passive: true });
  for (let i = 0; i < n * .6; i++) { spawn(Math.random() * h); P[P.length - 1].life = Math.random() * 2; }
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(cv);
}
$$('.embers').forEach((cv, i) => embers(cv, i ? { count: 34, from: true } : { count: 48 }));

/* ---------- 3. the number catches like coals ---------- */
function ignite(dial, delay = 0) {
  const ds = $$('.d', dial);
  if (RM || !dial.animate) return;
  ds.forEach((d, i) => d.animate([
    { opacity: .12, filter: 'brightness(.35) drop-shadow(0 0 0 rgba(255,122,26,0))', transform: 'translateY(10px)' },
    { opacity: .7, filter: 'brightness(1.6) drop-shadow(0 0 26px rgba(255,170,60,.9))', transform: 'translateY(0)', offset: .35 },
    { opacity: .35, filter: 'brightness(.7) drop-shadow(0 0 8px rgba(255,122,26,.4))', offset: .5 },
    { opacity: 1, filter: 'brightness(1.25) drop-shadow(0 0 30px rgba(255,150,40,.85))', offset: .72 },
    { opacity: 1, filter: 'brightness(1) drop-shadow(0 0 18px rgba(255,122,26,.55))', transform: 'translateY(0)' }
  ], { duration: 900, delay: delay + i * 170, easing: 'linear', fill: 'backwards' }));
}
let heroLit = false;
const lightHero = () => {
  if (heroLit) return; heroLit = true;
  ignite($('.hero .dial'), 120);
  if (!RM) $$('.hero-h span').forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: i * 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
};

/* ---------- 4. the opening: the flame mark catches part by part, embers lift, ALABDALLA slams in ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: true, glowColors: { red: '#ff3a1f', purple: '#e04fd0', tipL: '#ffd56b', tipR: '#ffd56b', word: '#ffd9a8' }, strokeColor: '#ff9a3c', strokeWidth: 6 },
  exit: 'lift',
  stageWidth: Math.min(innerWidth * .94, 560),
  handoff: { at: 2.0, dur: .55 },
  beats: [
    { type: 'custom', at: 0, dur: 1.2, run: (c, b) => { c.animate(c.svg, [{ scale: '2.3', transformOrigin: '50% 24%' }, { scale: '2.15', transformOrigin: '50% 24%', offset: .66, easing: 'cubic-bezier(.65,0,.25,1)' }, { scale: '1', transformOrigin: '50% 24%' }], { at: 0, dur: 1.25, ease: 'linear' }); return 1.25; } },
    { type: 'trace', target: 'mark', at: 0, dur: .45, stagger: .1 },
    { type: 'ignite', target: 'red', at: .3, dur: .42 },
    { type: 'ignite', target: 'purple', at: .5, dur: .4 },
    { type: 'ignite', target: ['tipL', 'tipR'], at: .7, dur: .38, stagger: .1 },
    { type: 'fill', target: 'mark', at: .4, dur: .45, stagger: .14 },
    { type: 'particles', from: 'mark', shape: 'spark', count: 26, color: ['#FDB92A', '#ff7a1a', '#E60513', '#fff1c4'], angle: -90, spread: 70, at: .5, dur: 1.1, life: 1.1, gravity: -120 },
    { type: 'particles', from: 'mark', shape: 'dot', count: 18, color: ['#FDB92A', '#ff7a1a'], angle: -90, spread: 120, at: .9, dur: .9, life: 1.3, gravity: -60 },
    { type: 'trace', target: 'word', at: .95, dur: .2, stagger: .03 },
    { type: 'pop', target: 'word', at: 1.0, dur: .32, stagger: .045, from: 2.6, over: .92, order: 'center', ease: 'cubic-bezier(.5,0,.7,.4)' },
    { type: 'fill', target: 'word', at: 1.05, dur: .25, stagger: .045, order: 'center' },
    { type: 'custom', at: 1.38, dur: .3, run: (c, b) => { c.animate(c.svg, [{ translate: '0 0' }, { translate: '-7px 4px' }, { translate: '6px -3px' }, { translate: '-4px 2px' }, { translate: '2px -1px' }, { translate: '0 0' }], { at: b.at, dur: b.dur, ease: 'linear' }); return b.at + b.dur; } },
    { type: 'particles', from: 'word', shape: 'spark', count: 20, color: ['#FDB92A', '#fff7ec', '#ff7a1a'], spread: 200, at: 1.38, dur: .15, life: .7 },
    { type: 'stutter', target: 'tipR', at: 1.6, dur: .3 },
    { type: 'sweep', at: 1.65, dur: .5 }
  ],
  onDone: () => { lightHero(); Sign.live(sign, { toggle: false, pointerGlow: true, flicker: true, flickerParts: 'mark', every: 5 }); }
});
// if the intro was skipped entirely (second visit, reduced motion) onDone runs at once; this covers a slow start too
setTimeout(lightHero, 3200);

/* ---------- 5. reveals that never leave empty boxes: hidden only once JS runs, triggered well before they enter ---------- */
(function reveal() {
  const els = $$('[data-reveal]');
  if (RM || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
  els.forEach(e => io.observe(e));
  addEventListener('beforeprint', () => els.forEach(e => e.classList.add('in')));
})();
const years = $('.years');
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { years.classList.add('drawn'); o.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(years);

/* ---------- 6. mini nav after the hero ---------- */
const mini = $('.mini');
new IntersectionObserver(es => mini.classList.toggle('on', !es[0].isIntersecting), { rootMargin: '-60px 0px 0px 0px' }).observe($('.hero'));

/* ---------- 7. the branch finder ---------- */
const P = (lng, lat) => [(lng - 35.05) * 83, (34.72 - lat) * 100];
const OUTLINE = [[35.97,34.64],[35.9,34.55],[35.84,34.47],[35.8,34.44],[35.73,34.36],[35.68,34.3],[35.655,34.25],[35.64,34.12],[35.62,34.03],[35.6,33.98],[35.56,33.92],[35.52,33.905],[35.47,33.9],[35.48,33.85],[35.47,33.78],[35.42,33.7],[35.37,33.57],[35.3,33.45],[35.22,33.33],[35.19,33.27],[35.2,33.2],[35.12,33.1],[35.18,33.09],[35.3,33.08],[35.4,33.06],[35.5,33.09],[35.53,33.18],[35.56,33.27],[35.6,33.26],[35.62,33.3],[35.7,33.32],[35.8,33.37],[35.86,33.43],[35.95,33.53],[36.05,33.6],[36.04,33.7],[36.07,33.82],[36.2,33.86],[36.28,33.93],[36.37,34.02],[36.45,34.13],[36.6,34.2],[36.53,34.36],[36.43,34.5],[36.37,34.63],[36.2,34.64],[36.05,34.63]];
const landD = 'M' + OUTLINE.map(p => P(...p).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
const svg = $('.map'), gGlow = $('.glows', svg), gPins = $('.pins', svg), gMe = $('.me', svg);
['.land', '.land-dots', '.coast'].forEach(s => $(s, svg).setAttribute('d', landD));
const NS = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const REG = Object.fromEntries(C.regions);
const B = C.branches.map(b => ({ ...b, xy: P(b.lng, b.lat) }));
const markSvg = (() => {
  const ps = LOGO.parts.filter(p => ['red', 'purple', 'tipL', 'tipR'].includes(p.id));
  const x0 = Math.min(...ps.map(p => p.bbox[0])), y0 = Math.min(...ps.map(p => p.bbox[1])), x1 = Math.max(...ps.map(p => p.bbox[2])), y1 = Math.max(...ps.map(p => p.bbox[3]));
  return `<svg viewBox="${x0 - 10} ${y0 - 10} ${x1 - x0 + 20} ${y1 - y0 + 20}" aria-hidden="true">${ps.map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('')}</svg>`;
})();

B.forEach((b, i) => {
  const [x, y] = b.xy;
  b.glow = el('circle', { class: 'glow', cx: x, cy: y, r: 9 }); gGlow.appendChild(b.glow);
  b.pin = el('g', { class: 'pin', tabindex: '0', role: 'button', 'aria-label': `${b.name} branch` });
  b.ring = el('circle', { class: 'ring', cx: x, cy: y, r: 2.4, 'stroke-width': .6 });
  b.core = el('circle', { class: 'core', cx: x, cy: y, r: 2.1, 'stroke-width': .6 });
  b.hit = el('circle', { cx: x, cy: y, r: 5, fill: 'transparent' });
  b.pin.append(b.ring, b.core, b.hit); gPins.appendChild(b.pin);
  b.pin.addEventListener('click', () => select(b, { scrollRail: true }));
  b.pin.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(b, { scrollRail: true }); } });
});

const rail = $('.br-rail'), dotsEl = $('.br-dots');
const card = b => `<article class="br" role="listitem" data-id="${b.id}">
  <div class="br-ph">${b.photo ? `<img src="${b.photo}" alt="Al Abdalla ${UI.esc(b.name)} branch" width="720" height="480" loading="lazy">` : `<div class="draw">${markSvg}</div>`}
    <span class="tag">${UI.esc(REG[b.region])}</span><span class="tag dist" hidden></span></div>
  <div class="br-b"><h3>${UI.esc(b.name)}</h3><p>Closes ${b.closes}</p>
    <div class="br-acts"><a class="btn btn-yel" href="${b.maps}" target="_blank" rel="noopener">Directions</a><a class="btn btn-red" href="tel:1294">Call 1294</a></div></div>
</article>`;
let shown = B.slice(), current = null, region = 'all';
function paintRail() {
  rail.innerHTML = shown.map(card).join('');
  shown.forEach(b => { b.card = rail.querySelector(`[data-id="${b.id}"]`); if (b.dist != null) { const t = b.card.querySelector('.dist'); t.hidden = false; t.textContent = b.dist < 10 ? b.dist.toFixed(1) + ' km' : Math.round(b.dist) + ' km'; } });
  dotsEl.innerHTML = shown.map((b, i) => `<button type="button" aria-label="Show ${UI.esc(b.name)}"></button>`).join('');
  [...dotsEl.children].forEach((d, i) => d.addEventListener('click', () => select(shown[i], { scrollRail: true })));
  rail.scrollLeft = 0;
}
function paintDots(i) { [...dotsEl.children].forEach((d, j) => d.classList.toggle('on', i === j)); }
function select(b, o = {}) {
  current = b;
  B.forEach(x => { x.pin.classList.toggle('sel', x === b); x.card && x.card.classList.toggle('sel', x === b); });
  gPins.appendChild(b.pin);
  placeLabel();
  const i = shown.indexOf(b);
  if (i < 0) { setRegion('all', { keepSel: true }); return select(b, o); }
  paintDots(i);
  if (o.scrollRail) { lockRail = true; rail.scrollTo({ left: b.card.offsetLeft - rail.firstElementChild.offsetLeft, behavior: RM ? 'auto' : 'smooth' }); clearTimeout(lockT); lockT = setTimeout(() => { lockRail = false; }, 700); }
  if (!RM && b.core.animate) b.core.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.8)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
}
let lockRail = false, lockT, railT;
rail.addEventListener('scroll', () => {
  clearTimeout(railT);
  railT = setTimeout(() => {
    if (lockRail || !shown.length) return;
    const x0 = rail.firstElementChild.offsetLeft;
    let best = 0, bd = 1e9;
    shown.forEach((b, i) => { const d = Math.abs(b.card.offsetLeft - x0 - rail.scrollLeft); if (d < bd) { bd = d; best = i; } });
    if (rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2) best = shown.length - 1;
    if (shown[best] !== current) select(shown[best]);
  }, 90);
}, { passive: true });

/* the map zooms to an area by animating its viewBox; pins keep their on-screen size */
const FULL = [0, 0, 135, 170];
let vb = FULL.slice(), vbAnim = 0;
function fitBox(pts, pad) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const r = svg.clientWidth / svg.clientHeight || .5, w = x1 - x0, h = y1 - y0;
  if (w / h < r) { const nw = h * r; x0 -= (nw - w) / 2; x1 = x0 + nw; } else { const nh = w / r; y0 -= (nh - h) / 2; y1 = y0 + nh; }
  return [x0, y0, x1 - x0, y1 - y0];
}
function setVB(v) {
  vb = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(2)).join(' '));
  const k = v[2] / 135;
  B.forEach(b => { b.core.setAttribute('r', (2.1 * Math.max(k, .22)).toFixed(2)); b.ring.setAttribute('r', (2.4 * Math.max(k, .22)).toFixed(2)); b.hit.setAttribute('r', (5 * Math.max(k, .22)).toFixed(2)); b.glow.setAttribute('r', (9 * Math.max(k, .3)).toFixed(2)); b.core.setAttribute('stroke-width', (.6 * k).toFixed(2)); });
  $('.coast', svg).style.strokeWidth = (.7 * Math.max(k, .3)).toFixed(2);
  placeLabel();
}
const lbl = $('.lbl-t', svg);
function placeLabel() {
  if (!current) return;
  const k = Math.max(vb[2] / 135, .22), [x, y] = current.xy, fs = 7.5 * k;
  lbl.textContent = current.name;
  lbl.setAttribute('font-size', fs.toFixed(2)); lbl.setAttribute('stroke-width', (fs * .28).toFixed(2));
  const right = x - vb[0] < vb[2] * .55;
  lbl.setAttribute('text-anchor', right ? 'start' : 'end');
  lbl.setAttribute('x', (x + (right ? 4.2 : -4.2) * k).toFixed(2)); lbl.setAttribute('y', (y + fs * .35).toFixed(2));
}
function zoomTo(target) {
  cancelAnimationFrame(vbAnim);
  if (RM) return setVB(target);
  const from = vb.slice(), t0 = performance.now(), D = 750, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = t => { const k = ease(Math.min(1, (t - t0) / D)); setVB(from.map((f, i) => f + (target[i] - f) * k)); if (k < 1) vbAnim = requestAnimationFrame(step); };
  vbAnim = requestAnimationFrame(step);
}
const chipsEl = $('.chips');
chipsEl.innerHTML = C.regions.map(([k, label]) => `<button class="chip" type="button" data-r="${k}" aria-pressed="${k === 'all'}">${label}<i>${k === 'all' ? B.length : B.filter(b => b.region === k).length}</i></button>`).join('');
let lit = false;
function setRegion(r, o = {}) {
  region = r;
  $$('.chip', chipsEl).forEach(c => c.setAttribute('aria-pressed', c.dataset.r === r));
  const inR = b => r === 'all' || b.region === r;
  shown = (o.order || B).filter(inR);
  B.forEach(b => { const on = lit && inR(b); b.pin.classList.toggle('on', on); b.glow.classList.toggle('on', on); });
  $('.count').innerHTML = `<b>${shown.length}</b> ${shown.length === 1 ? 'branch' : 'branches'} ${r === 'all' ? 'lit across Lebanon' : 'in ' + UI.esc(REG[r])}`;
  paintRail();
  zoomTo(r === 'all' && !o.box ? FULL : o.box || fitBox(shown.map(b => b.xy), r === 'beirut' ? 3 : 8));
  if (!o.keepSel) select(shown[0]);
}
chipsEl.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { gMe.innerHTML = ''; B.forEach(b => delete b.dist); setRegion(c.dataset.r); } });

/* coals catch across the country, south to north, the first time the map is seen */
function lightMap() {
  if (lit) return; lit = true;
  const order = B.slice().sort((a, b) => a.lat - b.lat);
  order.forEach((b, i) => setTimeout(() => {
    if (region !== 'all' && b.region !== region) return;
    b.pin.classList.add('on'); b.glow.classList.add('on');
    if (!RM && b.glow.animate) b.glow.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .5 }, { opacity: .9 }], { duration: 520, easing: 'linear' });
  }, RM ? 0 : 140 + i * 95));
  const cnt = $('.count b'); if (!RM && cnt) { let n = 0; const t = setInterval(() => { n++; if (region === 'all') cnt.textContent = n; if (n >= B.length) clearInterval(t); }, 95); }
}
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { lightMap(); o.disconnect(); } }, { threshold: .35 }).observe($('.map-wrap'));

/* nearest to me: browser location, straight-line distance to every branch */
const km = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const nearBtn = $('.near');
nearBtn.addEventListener('click', () => {
  if (!navigator.geolocation) return UI.toast('Your browser can\'t share a location. Pick an area, or call 1294.');
  nearBtn.setAttribute('aria-busy', 'true');
  navigator.geolocation.getCurrentPosition(pos => {
    nearBtn.removeAttribute('aria-busy');
    const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    B.forEach(b => { b.dist = km(me, b); });
    const order = B.slice().sort((a, b) => a.dist - b.dist), near = order[0];
    if (near.dist > 250) { UI.toast('You look far from Lebanon. Here is the full list, sorted by distance.'); }
    const mxy = P(me.lng, me.lat);
    gMe.innerHTML = ''; if (near.dist <= 250) gMe.appendChild(el('circle', { cx: mxy[0], cy: mxy[1], r: Math.max(vb[2] / 135, .3) * 2, 'stroke-width': .5 }));
    setRegion('all', { order, box: near.dist <= 250 ? fitBox([mxy, near.xy, order[1].xy], 4) : FULL, keepSel: true });
    $$('.chip', chipsEl).forEach(c => c.setAttribute('aria-pressed', 'false'));
    $('.count').innerHTML = `Closest: <b>${UI.esc(near.name)}</b>, about ${near.dist < 10 ? near.dist.toFixed(1) : Math.round(near.dist)} km`;
    select(near, { scrollRail: true });
  }, () => { nearBtn.removeAttribute('aria-busy'); UI.toast('Location is off. Pick an area instead, or just call 1294.'); }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 });
});

setVB(FULL);
setRegion('all');
addEventListener('resize', () => { if (region !== 'all') zoomTo(fitBox(shown.map(b => b.xy), region === 'beirut' ? 3 : 8)); }, { passive: true });

/* ---------- 8. food rail: dots + the grill clip plays only while seen ---------- */
UI.rail($('.food-rail'), $('.food-dots'));
const clip = $('.food video');
if (clip) new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !RM) { clip.preload = 'auto'; clip.play().catch(() => {}); } else clip.pause(); }, { threshold: .5 }).observe(clip);

/* ---------- 9. closer: the number catches again ---------- */
const d2 = $('.dial-2');
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { ignite(d2); o.disconnect(); } }, { threshold: .4 }).observe(d2);

/* ---------- 10. phone bar hides at the closing call ---------- */
UI.bar($('.bar'), '#closer, footer');
