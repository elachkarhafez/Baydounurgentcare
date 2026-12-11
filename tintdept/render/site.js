/* TINT DEPT. behaviour. Machinery from kit/prime (UI: bar, reveal, rail, toast, esc); the opening, the shade
   visualiser and the booking ticket are this site's own. */
const { UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const D = document, HTML = D.documentElement;

/* ---------- shared state: the visualiser and the booking ticket edit the same choices ---------- */
const state = {
  car: 'maybach',
  shade: 35,                         // a number from C.shades, or 'unsure' (ticket only)
  lastShade: 35,
  win: { front: true, back: true, strip: false, ws: false },
  type: '', film: '', time: ''
};
const listeners = [];
const changed = () => listeners.forEach(f => f());

/* ---------- small helpers ---------- */
const smsHref = body => 'sms:' + C.phone + '?&body=' + encodeURIComponent(body);
const todayISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
function rnd(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function logoSVG(cls) {
  const [x, y, w, h] = LOGO.viewBox;
  return `<svg class="${cls}" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false">` +
    LOGO.parts.map(p => `<path data-id="${p.id}" d="${p.d}" fill="#fff" fill-rule="evenodd"/>`).join('') + '</svg>';
}

/* ---------- 1. the opening (about 2.5 s) ----------
   Clear glass, slip solution sprayed on, a sheet of black film pulled across from the left with a heat-shimmer edge.
   The traced wordmark is under the film and shows exactly where the film has passed (a transform-only wipe),
   wet and hazy until the squeegee sweeps across and each letter clears. Then the logo glides into the nav and the
   film lifts off the page into the black band along the top. Transform and opacity only, one paused timeline. */
function intro(onDone) {
  const key = HTML.dataset.introKey || 'pr:tintdept';
  let seen = false;
  try { seen = !!sessionStorage.getItem(key); } catch (e) { }
  const end = () => {
    HTML.classList.remove('pr-intro', 'pr-lock', 'pr-run');
    try { sessionStorage.setItem(key, '1'); } catch (e) { }
    onDone();
  };
  if (/[?&]nointro\b/.test(location.search) || RM() || seen || !D.body.animate) { end(); return; }
  HTML.classList.add('pr-intro', 'pr-lock', 'pr-run');
  try { history.scrollRestoration = 'manual'; } catch (e) { }
  scrollTo(0, 0);

  const vw = innerWidth, vh = innerHeight, r = rnd(2113);
  const ov = D.createElement('div');
  ov.className = 'intro'; ov.setAttribute('aria-hidden', 'true');
  let drops = '';
  for (let k = 0; k < 30; k++) {
    const s = 4 + r() * 8, x = r() * vw, y = r() * vh;
    drops += `<i class="i-drop" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px"></i>`;
  }
  let beads = '';
  for (let k = 0; k < 9; k++) beads += `<b style="top:${(8 + k * 10.5 + r() * 4).toFixed(1)}%"></b>`;
  const sub = 'PREMIUM WINDOW TINT'.split('').map(ch => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  ov.innerHTML = `<div class="i-sheet"><div class="i-glass"><div class="i-refl"></div>${drops}</div>
    <div class="i-film"><div class="i-edge"><i style="left:6px"></i><i style="left:21px"></i><i style="left:39px"></i></div></div>
    <div class="i-squeegee">${beads}</div></div>
    <div class="i-stage"><div class="i-wipe"><div class="i-inner">${logoSVG('i-logo')}<p class="i-sub">${sub}</p></div></div></div>`;
  const skip = D.createElement('button');
  skip.type = 'button'; skip.className = 'i-skip'; skip.textContent = 'Skip';
  D.body.append(ov, skip);

  const q = s => ov.querySelector(s), qa = s => [...ov.querySelectorAll(s)];
  const logo = q('.i-logo'), navLogo = $('.brand img');
  // measure the resting positions before any animation moves them
  const lr = logo.getBoundingClientRect(), nr = navLogo.getBoundingClientRect();
  const anims = [];
  const A = (el, kf, at, dur, ease, extra) => {
    const a = el.animate(kf, Object.assign({ delay: at * 1000, duration: dur * 1000, easing: ease || 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }, extra || {}));
    a.pause(); anims.push(a); return a;
  };

  // spray: beads of slip solution land from the bottom right, like the bottle in their reel
  const far = Math.hypot(vw, vh);
  qa('.i-drop').forEach(d => {
    const x = parseFloat(d.style.left), y = parseFloat(d.style.top), t = .02 + Math.hypot(vw - x, vh - y) / far * .2;
    A(d, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)' }], t, .2, 'cubic-bezier(.2,.9,.3,1.25)');
  });
  A(q('.i-refl'), [{ transform: 'translateX(0) skewX(-12deg)' }, { transform: `translateX(${(vw * .5).toFixed(0)}px) skewX(-12deg)` }], 0, 1.2, 'ease-out');

  // the film: one sheet pulled across; the logo wipe rides the same clock, so letters show exactly behind the edge
  const F0 = .16, F1 = .94, FE = 'cubic-bezier(.62,0,.3,1)', off = vw + 80;
  A(q('.i-film'), [{ transform: `translateX(${-off}px)` }, { transform: 'translateX(0)' }], F0, F1 - F0, FE);
  A(q('.i-wipe'), [{ transform: `translateX(${-off}px)` }, { transform: 'translateX(0)' }], F0, F1 - F0, FE);
  A(q('.i-inner'), [{ transform: `translateX(${off}px)` }, { transform: 'translateX(0)' }], F0, F1 - F0, FE);
  // heat shimmer along the leading edge
  qa('.i-edge i').forEach((l, k) => A(l, [
    { transform: 'translateX(0) scaleX(1)', opacity: .9 }, { transform: `translateX(${2 + k}px) scaleX(1.9)`, opacity: .35 },
    { transform: `translateX(${-1 - k}px) scaleX(.7)`, opacity: .8 }, { transform: 'translateX(0) scaleX(1)', opacity: .9 }
  ], F0 + k * .03, .15, 'linear', { iterations: 6 }));

  // squeegee: a light bar sweeps across the laid film; each letter clears as it passes
  const S0 = .96, S1 = 1.48, sx0 = -170, sx1 = vw + 30;
  A(q('.i-squeegee'), [
    { transform: `translateX(${sx0}px)`, opacity: 0 }, { transform: `translateX(${sx0 + (sx1 - sx0) * .08}px)`, opacity: 1, offset: .08 },
    { transform: `translateX(${sx0 + (sx1 - sx0) * .92}px)`, opacity: 1, offset: .92 }, { transform: `translateX(${sx1}px)`, opacity: 0 }
  ], S0, S1 - S0, 'linear');
  // the bar moves linearly, so each letter clears when the bright lip (about 130px into the bar) reaches its centre
  const [, , vbw] = LOGO.viewBox;
  qa('.i-logo path').forEach(p => {
    const part = LOGO.parts.find(x => x.id === p.dataset.id), cx = lr.left + (part.bbox[0] + part.bbox[2]) / 2 / vbw * lr.width;
    const u = Math.min(1, Math.max(0, (cx - 130 - sx0) / (sx1 - sx0)));
    A(p, [{ opacity: .36, transform: 'translateY(2.5%)' }, { opacity: 1, transform: 'translateY(0)' }], S0 + u * (S1 - S0) - .02, .2, 'cubic-bezier(.2,.8,.2,1)');
  });
  // their reel's line under the logo
  qa('.i-sub span').forEach((s, k) => A(s, [{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], 1.22 + k * .02, .32));

  // hand-off: the logo glides into the nav; the film lifts off the page into the black band at the top
  const HO = 1.72, HD = .6, HE = 'cubic-bezier(.7,0,.2,1)';
  const sc = nr.width / lr.width, dx = nr.left - lr.left, dy = nr.top - lr.top;
  A(logo, [{ transform: 'translate(0px,0px) scale(1)' }, { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${sc.toFixed(4)})` }], HO, HD, HE);
  A(q('.i-sub'), [{ opacity: 1 }, { opacity: 0 }], HO - .06, .22, 'ease-in');
  A(q('.i-sheet'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], HO + .05, HD, HE);
  let T = HO + HD + .08;
  $$('[data-intro-after]').forEach((el, k) => {
    const at = HO + .2 + k * .04;
    A(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], at, .38);
    T = Math.max(T, at + .38);
  });
  const clock = D.body.animate([], { duration: T * 1000 });
  clock.pause(); anims.push(clock);

  let done = false, safety = 0;
  const eat = e => { e.preventDefault(); e.stopPropagation(); };
  const onKey = e => { if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) stop(); };
  const onPtr = () => { addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 600); stop(); };
  function stop() {
    if (done) return;
    done = true;
    anims.forEach(a => a.cancel());
    ov.remove(); skip.remove();
    removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPtr, true); clearTimeout(safety);
    scrollTo(0, 0); ctl.done = true; end();
  }
  const ctl = {
    duration: T, done: false,
    get time() { return (clock.currentTime || 0) / 1000; },
    play() { const now = D.timeline.currentTime, t = clock.currentTime || 0; anims.forEach(a => { a.startTime = now - t; }); },
    pause() { anims.forEach(a => a.pause()); },
    seek(s) { anims.forEach(a => { a.currentTime = Math.max(0, s) * 1000; }); },
    finish: stop
  };
  clock.finished.then(stop, () => { });
  addEventListener('keydown', onKey); addEventListener('pointerdown', onPtr, true);
  window.__intro = ctl;
  const go = () => { if (!window.__qaPause && !done) { ctl.play(); safety = setTimeout(stop, (T + 4) * 1000); } };
  D.fonts && D.fonts.status !== 'loaded' ? Promise.race([D.fonts.ready, new Promise(res => setTimeout(res, 600))]).then(() => requestAnimationFrame(go)) : requestAnimationFrame(go);
}

/* ---------- 2. the shade visualiser ----------
   Their own photo, with the glass outlined by hand. Each glass pixel is re-shaded relative to how dark it already is:
   darker film scales the light coming through but keeps the reflections (sky, brick) riding on the glass, lighter glass
   lifts what's behind it. Only glass pixels are touched; the photo stays whole. */
const V = { frame: $('#visFrame'), canvas: $('#visCanvas'), still: $('#visStill'), cache: {}, car: null, disp: null, target: null, raf: 0, last: 0, scrub: null };
V.ctx = V.canvas.getContext('2d');

function boxBlur(a, w, h, bb, rad) {
  // separable box blur on the alpha bytes inside bb (feathers the hand-drawn edges)
  const [x0, y0, x1, y1] = bb, t = new Float32Array(a.length);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let s = 0, n = 0;
    for (let k = -rad; k <= rad; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += a[y * w + xx]; n++; } }
    t[y * w + x] = s / n;
  }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let s = 0, n = 0;
    for (let k = -rad; k <= rad; k++) { const yy = y + k; if (yy >= 0 && yy < h) { s += t[yy * w + x]; n++; } }
    a[y * w + x] = s / n;
  }
}
async function prepCar(car) {
  if (V.cache[car.id]) return V.cache[car.id];
  const img = new Image();
  img.decoding = 'async'; img.src = car.src;
  await img.decode();
  const W = car.w, H = car.h, sc = car.scale || 1;
  const off = D.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.drawImage(img, 0, 0, W, H);
  const base = o.getImageData(0, 0, W, H);
  const zoneNames = ['front', 'rear', 'ws'], masks = {}, bb = [W, H, 0, 0];
  const draw = polys => {
    o.clearRect(0, 0, W, H); o.fillStyle = '#fff'; o.beginPath();
    polys.forEach(p => { p.forEach(([x, y], i) => i ? o.lineTo(x * sc, y * sc) : o.moveTo(x * sc, y * sc)); o.closePath(); });
    o.fill();
    const d = o.getImageData(0, 0, W, H).data, a = new Float32Array(W * H);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
    return a;
  };
  let wsTop = H, wsBot = 0;
  zoneNames.forEach(z => {
    const polys = car.zones[z] || [];
    polys.forEach(p => p.forEach(([x, y]) => {
      bb[0] = Math.min(bb[0], Math.floor(x * sc) - 3); bb[1] = Math.min(bb[1], Math.floor(y * sc) - 3);
      bb[2] = Math.max(bb[2], Math.ceil(x * sc) + 3); bb[3] = Math.max(bb[3], Math.ceil(y * sc) + 3);
      if (z === 'ws') { wsTop = Math.min(wsTop, y * sc); wsBot = Math.max(wsBot, y * sc); }
    }));
    masks[z] = polys.length ? draw(polys) : null;
  });
  bb[0] = Math.max(0, bb[0]); bb[1] = Math.max(0, bb[1]); bb[2] = Math.min(W - 1, bb[2]); bb[3] = Math.min(H - 1, bb[3]);
  const rad = Math.max(1, Math.round(car.feather || 1));
  zoneNames.forEach(z => masks[z] && boxBlur(masks[z], W, H, bb, rad));
  // the legal windshield strip: the top band of the windshield (about 4 inches of a ~26 inch tall windshield)
  const band = (wsBot - wsTop) * .17, soft = 2.5;
  const list = [];
  for (let y = bb[1]; y <= bb[3]; y++) for (let x = bb[0]; x <= bb[2]; x++) {
    const i = y * W + x, f = masks.front ? masks.front[i] : 0, rr = masks.rear ? masks.rear[i] : 0, w = masks.ws ? masks.ws[i] : 0;
    if (f + rr + w > .01) list.push(i);
  }
  const n = list.length, idx = new Uint32Array(list), wF = new Float32Array(n), wR = new Float32Array(n), wW = new Float32Array(n), wS = new Float32Array(n), refl = new Float32Array(n);
  const px = base.data;
  for (let k = 0; k < n; k++) {
    const i = idx[k], y = Math.floor(i / W);
    wF[k] = masks.front ? masks.front[i] : 0; wR[k] = masks.rear ? masks.rear[i] : 0; wW[k] = masks.ws ? masks.ws[i] : 0;
    const t = Math.min(1, Math.max(0, (wsTop + band - y) / soft + .5));
    wS[k] = wW[k] * t;
    const L = (.2126 * px[i * 4] + .7152 * px[i * 4 + 1] + .0722 * px[i * 4 + 2]) / 255;
    const s = Math.min(1, Math.max(0, (L - .4) / .45));
    refl[k] = s * s * (3 - 2 * s);
  }
  const out = new ImageData(new Uint8ClampedArray(px), W, H);
  return V.cache[car.id] = { car, img, base: px, out, idx, wF, wR, wW, wS, refl, bb };
}
// how a pixel's light changes when the glass goes from shade b to shade v (refl = how much of the pixel is reflection)
function coef(v, b) {
  const r = v / b;
  if (r <= 1) { const k = Math.pow(r, .72); return { k, keep: .9 * (1 - k), lift: 0 }; }
  return { k: 1, keep: 0, lift: Math.min(2.4, Math.pow(r, .55)) - 1 };
}
function paint() {
  const P = V.car; if (!P) return;
  const car = P.car, d = V.disp;
  const cF = coef(d.front, car.base.front), cR = coef(d.rear, car.base.rear), cW = coef(d.ws, car.base.ws), cS = coef(d.strip, 100);
  const m = (c, rf) => c.lift ? 1 + c.lift * (1 - rf) : c.k + c.keep * rf;
  const src = P.base, o = P.out.data, n = P.idx.length;
  for (let k = 0; k < n; k++) {
    const i = P.idx[k], rf = P.refl[k];
    let f = 1 + P.wF[k] * (m(cF, rf) - 1) + P.wR[k] * (m(cR, rf) - 1) + P.wW[k] * (m(cW, rf) - 1);
    if (P.wS[k] > 0) f *= 1 + P.wS[k] * (m(cS, rf) - 1);
    const j = i * 4;
    o[j] = src[j] * f; o[j + 1] = src[j + 1] * f; o[j + 2] = src[j + 2] * f * (f < 1 ? 1.015 : 1);
  }
  const [x0, y0, x1, y1] = P.bb;
  V.ctx.putImageData(P.out, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}
function targets(shadeNow) {
  const car = V.car.car, s = shadeNow, w = state.win;
  return {
    front: w.front ? s : car.factory,
    rear: w.back ? s : car.factory,
    ws: w.ws ? 70 : car.base.ws,
    strip: w.strip && !w.ws ? s : 100
  };
}
function animateTo(t, instant) {
  V.target = t;
  if (!V.disp || instant || RM()) { V.disp = Object.assign({}, t); paint(); readout(); return; }
  if (!V.raf) { V.last = performance.now(); V.raf = requestAnimationFrame(step); }
}
function step(now) {
  const dt = Math.min(64, now - V.last) / 1000; V.last = now;
  const a = 1 - Math.exp(-dt / .11); let moving = false;
  for (const z in V.target) {
    const c = Math.log(V.disp[z]), g = Math.log(V.target[z]), nv = c + (g - c) * a;
    if (Math.abs(g - nv) > .003) moving = true;
    V.disp[z] = Math.exp(nv);
  }
  if (!moving) Object.assign(V.disp, V.target);
  paint(); readout();
  V.raf = moving ? requestAnimationFrame(step) : 0;
}
function readout() {
  const w = state.win, d = V.disp;
  const v = w.front ? d.front : w.back ? d.rear : w.strip ? d.strip : w.ws ? d.ws : d.front;
  $('#visNum').textContent = Math.round(v);
}
async function showCar(id, instant) {
  const car = C.cars.find(c => c.id === id);
  state.car = id;
  V.frame.style.setProperty('--ar', car.w + ' / ' + car.h);
  $('#visCap').textContent = car.caption;
  if (V.still.getAttribute('src') !== car.src) {
    V.frame.classList.remove('live');
    V.still.src = car.src; V.still.width = car.w; V.still.height = car.h;
    V.still.alt = car.caption + ', parked outside the shop';
  }
  let P;
  try { P = await prepCar(car); } catch (e) { return; }
  if (state.car !== id) return;
  V.car = P; V.canvas.width = car.w; V.canvas.height = car.h;
  V.ctx.putImageData(new ImageData(new Uint8ClampedArray(P.base), car.w, car.h), 0, 0);
  V.disp = null;
  animateTo(targets(state.lastShade), true);
  V.frame.classList.add('live');
  syncVis();
}

/* chips: shade, windows, car */
function shadeChips() {
  $('#shadeChips').innerHTML = C.shades.map(s => `<button type="button" class="shade" role="radio" aria-checked="false" data-s="${s}" aria-label="${s} percent"><i style="--a:${(.94 - s / 100 * .9).toFixed(2)}"></i><b>${s}%</b></button>`).join('');
  $$('#shadeChips .shade').forEach(b => b.addEventListener('click', () => { touch(); setShade(+b.dataset.s); }));
  // arrow keys move along the radio group
  $('#shadeChips').addEventListener('keydown', e => {
    if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
    e.preventDefault();
    const i = C.shades.indexOf(state.lastShade), j = Math.max(0, Math.min(C.shades.length - 1, i + (/Right|Down/.test(e.key) ? 1 : -1)));
    touch(); setShade(C.shades[j]); $(`#shadeChips [data-s="${C.shades[j]}"]`).focus();
  });
}
const WIN = [['full', 'Full car'], ['front', 'Front two'], ['back', 'Back half'], ['strip', 'Windshield strip'], ['ws', 'Full windshield (70%)']];
function winChips(host, light) {
  host.innerHTML = WIN.map(([k, l]) => `<button type="button" class="chip" data-w="${k}" aria-pressed="false">${l}</button>`).join('');
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return;
    if (light) touch();
    const w = state.win, k = b.dataset.w;
    if (k === 'full') { const on = !(w.front && w.back); w.front = on; w.back = on; }
    else if (k === 'strip') { w.strip = !w.strip; if (w.strip) w.ws = false; }
    else if (k === 'ws') { w.ws = !w.ws; if (w.ws) w.strip = false; }
    else w[k] = !w[k];
    changed();
  });
}
function setShade(s) {
  state.shade = s;
  if (typeof s === 'number') state.lastShade = s;
  changed();
}
function syncVis() {
  $$('#shadeChips .shade').forEach(b => { const on = +b.dataset.s === state.lastShade; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  const w = state.win;
  $$('[data-w]').forEach(b => {
    const k = b.dataset.w, on = k === 'full' ? w.front && w.back : !!w[k];
    b.setAttribute('aria-pressed', on);
  });
  $$('#carChips .chip').forEach(b => b.setAttribute('aria-checked', b.dataset.car === state.car));
  const car = C.cars.find(c => c.id === state.car);
  let note = C.shadeNotes[state.lastShade] || '';
  if (car.noRear && w.back) note += ' The C8\'s back glass isn\'t in this shot.';
  if (!w.front && !w.back && !w.strip && !w.ws) note = 'Pick some windows to see the film on them.';
  $('#shadeNote').textContent = note;
  $('#lawNote').hidden = !(w.front || w.ws);
  $('#bookShadeN').textContent = state.lastShade + '%';
  if (V.car) animateTo(targets(V.scrub ? V.scrub.v : state.lastShade));
}

/* drag across the photo for darker or lighter (log scale between 70 and 5), snaps to the nearest shade on release */
const lo = Math.log(5), hi = Math.log(70);
V.frame.addEventListener('pointerdown', e => {
  if (!V.car || e.button > 0) return;
  touch();
  V.scrub = { x: e.clientX, y: e.clientY, p: (hi - Math.log(state.lastShade)) / (hi - lo), v: state.lastShade, id: e.pointerId, on: false };
});
V.frame.addEventListener('pointermove', e => {
  const s = V.scrub; if (!s || e.pointerId !== s.id) return;
  const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (!s.on) { if (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) > 10) V.scrub = null; return; } s.on = true; try { V.frame.setPointerCapture(e.pointerId); } catch (x) { } }
  const p = Math.min(1, Math.max(0, s.p + dx / V.frame.clientWidth * 1.15));
  s.v = Math.exp(hi - p * (hi - lo));
  animateTo(targets(s.v));
});
const endScrub = () => {
  const s = V.scrub; V.scrub = null; if (!s || !s.on) return;
  let best = C.shades[0];
  C.shades.forEach(x => { if (Math.abs(Math.log(x) - Math.log(s.v)) < Math.abs(Math.log(best) - Math.log(s.v))) best = x; });
  setShade(best);
};
V.frame.addEventListener('pointerup', endScrub);
V.frame.addEventListener('pointercancel', endScrub);

/* the demo: until someone touches it, the glass walks down the shades by itself (teaches the idea in the first second) */
const demo = { seq: [70, 50, 35, 20, 15, 5, 15, 35], i: 0, timer: 0, on: false, vis: true, stopped: false };
function touch() {
  if (demo.stopped) return;
  demo.stopped = true; clearInterval(demo.timer); $('#vis').classList.add('touched');
}
function startDemo() {
  if (RM() || demo.stopped) return;
  demo.timer = setInterval(() => {
    if (!demo.vis || D.hidden || demo.stopped || !V.car) return;
    demo.i = (demo.i + 1) % demo.seq.length; setShade(demo.seq[demo.i]);
  }, 1500);
  new IntersectionObserver(es => { demo.vis = es[0].isIntersecting; }, { threshold: .4 }).observe(V.frame);
}

/* ---------- 3. the reel, with chapters ---------- */
function reel() {
  const v = $('#reel'), list = $('#chapters'), tg = $('#reelToggle');
  const fmt = t => '0:' + String(Math.floor(t)).padStart(2, '0');
  list.innerHTML = C.chapters.map(([t, h, s], i) => `<li><button type="button" data-t="${t}" aria-current="${i ? 'false' : 'true'}"><time>${fmt(t)}</time><b>${esc(h)}</b><small>${esc(s)}</small></button></li>`).join('');
  const btns = $$('button', list);
  let userPaused = RM();
  const setTg = () => { tg.textContent = v.paused ? 'Play' : 'Pause'; tg.setAttribute('aria-label', (v.paused ? 'Play' : 'Pause') + ' the reel'); };
  const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => { }); };
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    if (v.preload === 'none') v.preload = 'auto';
    const t = +b.dataset.t, seek = () => { v.currentTime = t; userPaused = false; play(); };
    if (v.readyState >= 1) seek(); else { v.addEventListener('loadedmetadata', seek, { once: true }); v.load(); }
  });
  tg.addEventListener('click', () => { if (v.paused) { userPaused = false; if (v.preload === 'none') v.preload = 'auto'; play(); } else { userPaused = true; v.pause(); } });
  v.addEventListener('play', setTg); v.addEventListener('pause', setTg);
  v.addEventListener('timeupdate', () => {
    let k = 0; C.chapters.forEach(([t], i) => { if (v.currentTime + .05 >= t) k = i; });
    btns.forEach((b, i) => b.setAttribute('aria-current', i === k));
  });
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; if (!userPaused) play(); }
    else v.pause();
  }), { threshold: .35 }).observe(v);
  setTg();
}

/* ---------- 4. jobs and the lot ---------- */
function rails() {
  $('#jobs').innerHTML = C.jobs.map(j => `<article class="job"><img src="${j.img}" width="${j.w}" height="${j.h}" loading="lazy" alt="${esc(j.car)} outside the shop, ${esc(j.film)}">
    <h3>${esc(j.car)}</h3><p>${esc(j.film)}</p><div class="ex"><span>${esc(j.extra)}</span><a href="${j.post}" target="_blank" rel="noopener">See the post</a></div></article>`).join('');
  $('#lotRail').innerHTML = C.gallery.map(([src, cap, post]) => `<figure><a href="${post}" target="_blank" rel="noopener" aria-label="${esc(cap)}, open the post on Instagram"><img src="${src}" width="800" height="800" loading="lazy" alt="${esc(cap)}, parked outside 2113 E 9 Mile"></a><figcaption>${esc(cap)}</figcaption></figure>`).join('');
  UI.rail($('#jobs'), $('#jobsDots'));
  UI.rail($('#lotRail'), $('#lotDots'));
}

/* ---------- 5. the booking ticket ---------- */
const TYPES = ['Coupe', 'Sedan', 'SUV', 'Truck', 'Van', 'Other'];
const FILMS = ['XPEL Prime XR', 'Whatever you recommend'];
const TIMES = ['Same day, any time', 'Morning', 'Afternoon', 'Any time'];
function radioChips(host, items, get, set) {
  host.setAttribute('role', 'radiogroup');
  host.innerHTML = items.map(([v, l]) => `<button type="button" class="chip" role="radio" aria-checked="false" data-v="${esc(v)}">${esc(l)}</button>`).join('');
  host.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) set(b.dataset.v); });
  return () => $$('[data-v]', host).forEach(b => { const on = String(get()) === b.dataset.v; b.setAttribute('aria-checked', on); });
}
function winText() {
  const w = state.win, parts = [];
  if (w.front && w.back) parts.push('Full car (sides and back glass)');
  else { if (w.front) parts.push('Front two'); if (w.back) parts.push('Back half'); }
  if (w.strip) parts.push('windshield strip');
  if (w.ws) parts.push('full windshield at 70%');
  return parts.join(' + ');
}
function ticket() {
  const f = $('#ticket'), syncs = [];
  syncs.push(radioChips($('[data-field="type"]'), TYPES.map(t => [t, t]), () => state.type, v => { state.type = v; changed(); }));
  winChips($('[data-field="windows"]'), false);
  syncs.push(radioChips($('[data-field="shade"]'), C.shades.map(s => [s, s + '%']).concat([['unsure', 'Not sure, help me pick']]), () => state.shade, v => setShade(v === 'unsure' ? 'unsure' : +v)));
  syncs.push(radioChips($('[data-field="film"]'), FILMS.map(t => [t, t]), () => state.film, v => { state.film = v; changed(); }));
  syncs.push(radioChips($('[data-field="time"]'), TIMES.map(t => [t, t]), () => state.time, v => {
    state.time = v; if (v === 'Same day, any time') $('#fDate').value = todayISO(); changed();
  }));
  const date = $('#fDate'); date.min = todayISO();
  ['#fModel', '#fDate', '#fName', '#fPhone'].forEach(s => $(s).addEventListener('input', () => { $(s).removeAttribute('aria-invalid'); changed(); }));
  const msg = () => {
    const d = date.value ? new Date(date.value + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
    const same = state.time === 'Same day, any time';
    const when = same ? 'Same day, today' + (d ? ' (' + d + ')' : '') : [d, state.time.toLowerCase()].filter(Boolean).join(', ');
    const model = $('#fModel').value.trim();
    return [
      "Hi Tint Dept., I'd like to book window tint.",
      (state.type || model) && 'Vehicle: ' + [state.type, model].filter(Boolean).join(', '),
      winText() && 'Windows: ' + winText(),
      'Shade: ' + (state.shade === 'unsure' ? 'not sure yet, help me pick' : state.shade + '%'),
      state.film && 'Film: ' + state.film,
      when && 'When: ' + when,
      $('#fName').value.trim() && 'Name: ' + $('#fName').value.trim(),
      $('#fPhone').value.trim() && 'Phone: ' + $('#fPhone').value.trim()
    ].filter(Boolean).join('\n');
  };
  const validate = () => {
    const bad = [];
    if (!$('#fName').value.trim()) bad.push(['#fName', 'your name']);
    if ($('#fPhone').value.replace(/\D/g, '').length < 10) bad.push(['#fPhone', 'a phone number we can text back']);
    if (!winText()) bad.push(['[data-field="windows"] .chip', 'which windows']);
    bad.forEach(([s]) => $(s).setAttribute('aria-invalid', 'true'));
    $('#fErr').textContent = bad.length ? 'Add ' + bad.map(b => b[1]).join(', ') + ' and we\'re set.' : '';
    if (bad.length) $(bad[0][0]).focus();
    return !bad.length;
  };
  const render = () => {
    syncs.forEach(s => s());
    const m = msg();
    $('#fMsg').textContent = m;
    $('#sendSms').href = smsHref(m);
  };
  listeners.push(render);
  $('#sendSms').addEventListener('click', e => { if (!validate()) e.preventDefault(); });
  $('#sendIg').addEventListener('click', () => {
    if (!validate()) return;
    const m = msg();
    const ok = () => UI.toast('Copied. Paste it in our DMs.');
    const fallback = () => { const t = D.createElement('textarea'); t.value = m; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); } catch (x) { } t.remove(); ok(); };
    try { navigator.clipboard ? navigator.clipboard.writeText(m).then(ok, fallback) : fallback(); } catch (x) { fallback(); }
    window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
  });
  f.addEventListener('submit', e => e.preventDefault());
  $('#bookShade').addEventListener('click', () => {
    if (state.shade === 'unsure') setShade(state.lastShade);
    setTimeout(() => { const s = $('[data-field="shade"]'); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); }, RM() ? 0 : 500);
  });
}

/* ---------- 6. the page as a shade ladder: the nav reads out the section's film ---------- */
function meter() {
  const m = $('#meter');
  $$('.sec').forEach(s => {
    const v = s.dataset.vlt;
    if (v !== 'clear') s.dataset.edge = ('TINT DEPT.    VLT ' + v + '%    ').repeat(14);
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const v = e.target.dataset.vlt; m.textContent = v === 'clear' ? 'clear' : v + '%';
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('.sec').forEach(s => io.observe(s));
}

/* ---------- wire up ---------- */
$$('[data-tel]').forEach(a => { a.href = 'tel:' + C.phone; });
$('#mapLink').href = C.maps;
$('#igLink').href = $('#igFoot').href = 'https://www.instagram.com/' + C.ig + '/';
$('#lawLink').href = $('#lawFoot').href = C.law;
$('#barSms').href = smsHref("Hi Tint Dept., I'd like to book window tint.");
$('#carChips').innerHTML = C.cars.map(c => `<button type="button" class="chip" role="radio" aria-checked="false" data-car="${c.id}">${esc(c.label)}</button>`).join('');
$('#carChips').addEventListener('click', e => { const b = e.target.closest('[data-car]'); if (b && b.dataset.car !== state.car) { touch(); showCar(b.dataset.car); } });
shadeChips();
winChips($('#winChips'), true);
listeners.push(syncVis);
rails();
ticket();
reel();
meter();
changed();
showCar(state.car, true);
UI.bar($('.bar'), '#book, .foot');
UI.reveal();
function introDone() { startDemo(); }
intro(introDone);
