/* Squeaks Window Cleaning. Concept: the page is a window you squeegee clean, because a clean pane is the whole job.
   Engine: Sign (intro), Order (the quote text hand-off), UI (bar, rail, reveal, toast). Everything else is this site's. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------- the mascot, rendered from the traced parts (window body, glass tones, squeegee arm, its navy outline) ---------- */
// traced on its own from the same logo (render/mkmascot.py), kept in a <template>
const MASCOT = $('#mascot-tpl').innerHTML;
$$('.mascot-slot').forEach(s => {
  s.innerHTML = MASCOT;
  s.classList.add(s.dataset.mascot === 'wave' ? 'm-wave' : 'm-peek');
});
// the peeking mascots hop up when their heading comes into view
const peekIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); peekIO.unobserve(e.target); } }), { threshold: .6 });
$$('.m-peek').forEach(s => peekIO.observe(s));

/* ---------- the opening: frame draws, fills blue, the mascot squeegees its foggy panes, SQUEAKS pops letter by letter,
   a shine and a sparkle, bubbles, then a giant squeegee wipes the curtain off the page and the logo lands in the nav ---------- */
const sign = $('#sign');
let introDone = false;
function fogWipe(c, b) {
  // a fogged layer over the mascot's four panes, cleared left to right by a squeegee blade (the arm's stroke)
  const at = b.at, dur = b.dur, g = document.createElementNS(SVGNS, 'g');
  g.innerHTML = '<rect x="26" y="26" width="124" height="138" rx="4" fill="#EEF7FB" opacity=".88"/>';
  const fog = g.firstChild;
  const blade = document.createElementNS(SVGNS, 'g');
  blade.innerHTML = '<rect x="-5" y="18" width="10" height="154" rx="4" fill="#030D29"/><rect x="-2" y="22" width="4" height="146" rx="2" fill="#C3C7CB"/>';
  c.svg.append(g, blade); c.temp(g); c.temp(blade);
  fog.style.transformBox = 'fill-box'; fog.style.transformOrigin = '100% 50%';
  c.animate(fog, [{ opacity: 0, scale: '1 1' }, { opacity: .88, scale: '1 1', offset: .25 }, { opacity: .88, scale: '1 1', offset: .4 }, { opacity: .88, scale: '0 1' }], { at: at - .3, dur: dur + .3, ease: 'linear' });
  c.animate(blade, [{ opacity: 0, translate: '24px 0px' }, { opacity: 1, translate: '24px 0px', offset: .3 }, { opacity: 1, translate: '152px 0px', offset: .9 }, { opacity: 0, translate: '156px 0px' }], { at: at - .1, dur: dur + .15, ease: 'cubic-bezier(.5,0,.3,1)' });
  return at + dur;
}
function curtainWipe(c, b) {
  // the hand-off: a screen-tall squeegee drags across and the curtain goes with it
  const ov = document.querySelector('.pr-ov');
  const blade = document.createElement('div');
  blade.className = 'wipe-blade';
  blade.style.cssText = 'position:fixed;top:-4vh;left:0;z-index:9991;width:26px;height:108vh;border-radius:8px;background:linear-gradient(90deg,#030D29 0 30%,#C3C7CB 30% 70%,#030D29 70%);box-shadow:0 0 0 3px #1C9CF1;pointer-events:none';
  document.body.appendChild(blade); c.temp(blade);
  const w = innerWidth + 40;
  c.animate(blade, [{ translate: '-140px 0px', rotate: '-4deg' }, { translate: w + 'px 0px', rotate: '4deg' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.55,0,.35,1)' });
  if (ov) c.animate(ov, [{ clipPath: 'inset(0 0 0 0%)' }, { clipPath: 'inset(0 0 0 100%)' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.55,0,.35,1)' });
  return b.at + b.dur;
}
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#030D29' },
  exit: 'fade',
  handoff: { at: 1.8, dur: .58 },
  stageWidth: Math.min(innerWidth * .82, 520),
  beats: [
    { type: 'trace', target: 'ink', at: 0, dur: .8, stagger: .02 },
    { type: 'trace', target: ['mark', 'arm'], at: .08, dur: .55, stagger: .004, order: 'y' },
    { type: 'fill', target: 'ink', at: .5, dur: .3 },
    { type: 'fill', target: 'mark', at: .55, dur: .35, stagger: .004, order: 'y' },
    { type: 'fill', target: 'arm', at: .7, dur: .3, stagger: .01 },
    { type: 'custom', at: .95, dur: .45, run: fogWipe },
    { type: 'particles', from: [150, 60], shape: 'bubble', count: 12, color: ['#9CDEF0', '#48C9ED', '#fff'], at: 1.05, dur: .4, size: 9, speed: 46, spread: 120, angle: -60 },
    { type: 'pop', target: 'word', at: 1.08, dur: .42, stagger: .065, from: .2, over: 1.22 },
    { type: 'fill', target: 'shadow', at: 1.3, dur: .35 },
    { type: 'sweep', at: 1.55, dur: .5 },
    { type: 'particles', from: [92, 120], shape: 'star', count: 7, color: ['#fff', '#9CDEF0', '#1C9CF1'], at: 1.62, dur: .2, size: 12, speed: 120, spread: 360, gravity: 0, life: .6 },
    { type: 'custom', at: 1.8, dur: .52, run: curtainWipe }
  ],
  // deferred: on a repeat visit or reduced motion the engine calls this synchronously, before the pane code below exists
  onDone: () => setTimeout(() => { introDone = true; startPane(); })
});

/* ---------- the pane: their photo behind a dirty window; drag a squeegee across it ---------- */
const pane = $('#pane'), cv = $('#grime'), ctx = cv.getContext('2d'), sq = $('#squeegee'), hint = $('#hint');
const btnAuto = $('#autoclean'), btnRedo = $('#redo'), btnSound = $('#sound'), done = $('#done');
const GX = 28, GY = 21;
let W = 0, H = 0, DPR = 1, grid = new Uint8Array(GX * GY), cleaned = 0, finished = false, demoRan = false, busy = false;
let last = null, ang = 0, blade = 80;

function rnd(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 >>> 0) / 4294967296); }
function drawGrime() {
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height; DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalCompositeOperation = 'source-over';
  blade = Math.max(64, Math.min(130, W * .24));
  sq.style.width = blade * 1.1 + 'px';
  const R = rnd(7);
  // milky haze, heavier at the bottom where the rain runs
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(214,220,222,.9)'); g.addColorStop(.6, 'rgba(196,198,190,.93)'); g.addColorStop(1, 'rgba(160,150,128,.96)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // blotches of dust
  for (let i = 0; i < 70; i++) {
    const x = R() * W, y = R() * H, rr = 10 + R() * W * .12, a = .05 + R() * .1;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, rr);
    rg.addColorStop(0, `rgba(${120 + R() * 40 | 0},${112 + R() * 30 | 0},${96 + R() * 20 | 0},${a})`); rg.addColorStop(1, 'rgba(120,110,95,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill();
  }
  // dried water spots
  for (let i = 0; i < 90; i++) {
    const x = R() * W, y = R() * H, rr = 1.5 + R() * 5;
    ctx.strokeStyle = `rgba(255,255,255,${.25 + R() * .35})`; ctx.lineWidth = .8 + R();
    ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke();
    ctx.fillStyle = `rgba(110,100,85,${.08 + R() * .12})`; ctx.beginPath(); ctx.arc(x + .5, y + .5, rr * .8, 0, 7); ctx.fill();
  }
  // drip streaks
  for (let i = 0; i < 16; i++) {
    const x = R() * W, y = R() * H * .5, len = H * (.2 + R() * .5);
    const lg = ctx.createLinearGradient(0, y, 0, y + len);
    lg.addColorStop(0, 'rgba(120,108,88,0)'); lg.addColorStop(.3, 'rgba(120,108,88,.22)'); lg.addColorStop(1, 'rgba(120,108,88,0)');
    ctx.strokeStyle = lg; ctx.lineWidth = 2 + R() * 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 3, y + len * .3, x - 3, y + len * .6, x + 1, y + len); ctx.stroke();
  }
  // pollen specks
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(${90 + R() * 60 | 0},${80 + R() * 40 | 0},50,${.2 + R() * .4})`; ctx.fillRect(R() * W, R() * H, 1 + R() * 1.6, 1 + R() * 1.6); }
  // someone wrote in the dirt, like on every dirty window
  ctx.globalCompositeOperation = 'destination-out';
  ctx.font = `italic 700 ${Math.round(W * .1)}px Montserrat, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.78)';
  ctx.save(); ctx.translate(W / 2, H * .5); ctx.rotate(-.06); ctx.fillText('wash me', 0, 0); ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
  grid.fill(0); cleaned = 0; finished = false;
  cv.classList.remove('cleared'); cv.style.opacity = '';
}

function mark(x, y) {
  const r = blade / 2;
  for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) {
    const k = gy * GX + gx; if (grid[k]) continue;
    const cx = (gx + .5) / GX * W, cy = (gy + .5) / GY * H;
    if (Math.abs(cx - x) < r * .95 && Math.abs(cy - y) < r * .95) { grid[k] = 1; cleaned++; }
  }
}
function swipe(x, y) {
  // the blade sits across the direction of travel; the swept area between the old and new blade is cleared
  if (!last) { last = { x, y }; placeSq(x, y); return; }
  const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy);
  if (d < 1.5) return;
  const target = Math.atan2(dy, dx) + Math.PI / 2;
  let diff = ((target - ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (Math.abs(diff) > Math.PI / 2) diff = diff > 0 ? diff - Math.PI : diff + Math.PI;
  const a0 = ang; ang += diff * .35;
  const h = blade / 2, ux0 = Math.cos(a0) * h, uy0 = Math.sin(a0) * h, ux1 = Math.cos(ang) * h, uy1 = Math.sin(ang) * h;
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.moveTo(last.x - ux0, last.y - uy0); ctx.lineTo(last.x + ux0, last.y + uy0); ctx.lineTo(x + ux1, y + uy1); ctx.lineTo(x - ux1, y - uy1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, h * .35, 0, 7); ctx.fill();
  // a thin wet edge trails the blade
  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x - ux1, y - uy1); ctx.lineTo(x + ux1, y + uy1); ctx.stroke();
  for (let t = 0; t <= 1; t += .25) mark(last.x + dx * t, last.y + dy * t);
  squeak(d);
  last = { x, y }; placeSq(x, y);
  if (!finished && cleaned / grid.length > .72) finish();
}
function placeSq(x, y) {
  const w = blade * 1.1;
  sq.style.transform = `translate(${x - w / 2}px,${y - w * .14}px) rotate(${ang}rad)`;
  sq.style.transformOrigin = `${w / 2}px ${w * .14}px`;
}

/* squeak: a short rubber-on-glass chirp, only after a real tap or drag (audio needs a gesture), rate-limited */
let ac = null, lastSq = 0, travel = 0, soundOn = true;
function squeak(d) {
  travel += d; const now = performance.now();
  if (!soundOn || !ac || travel < 160 || now - lastSq < 260) return;
  travel = 0; lastSq = now;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = 1500 + Math.random() * 900;
  o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + .06); o.frequency.exponentialRampToValueAtTime(f * 1.1, t + .11);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + .13);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .14);
}
function audio() { if (!ac && soundOn) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); }
btnSound.addEventListener('click', () => { soundOn = !soundOn; btnSound.setAttribute('aria-pressed', soundOn); if (soundOn) audio(); });

/* pointer: touch, pen and mouse all wipe */
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
let down = false;
cv.addEventListener('pointerdown', e => { if (busy || finished || !introDone) return; // the tap that skips the intro is not a wipe down = true; audio(); cv.setPointerCapture(e.pointerId); last = null; sq.classList.add('on'); hint.textContent = 'Keep going…'; swipe(...pos(e)); });
cv.addEventListener('pointermove', e => {
  if (busy || finished) return;
  if (down) swipe(...pos(e));
  else if (e.pointerType === 'mouse') { const [x, y] = pos(e); sq.classList.add('on'); placeSq(x, y); }
});
const up = () => { down = false; last = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', e => { if (!down && e.pointerType === 'mouse') sq.classList.remove('on'); });

/* the pro stroke: across the top, then an S down the glass (how window cleaners fan a pane) */
function fanPath(from = 0) {
  const pts = [], rows = Math.ceil(H / (blade * .82)), m = blade * .42;
  for (let i = 0; i < rows; i++) {
    const y = Math.min(H - m * .5, m * .7 + i * blade * .82), l2r = i % 2 === 0;
    pts.push([l2r ? -10 : W + 10, y], [l2r ? W + 10 : -10, y]);
  }
  return pts.slice(from * 2);
}
function run(points, ms) {
  return new Promise(res => {
    if (!points.length) return res();
    const segs = []; let total = 0;
    for (let i = 1; i < points.length; i++) { const l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]); segs.push(l); total += l; }
    const t0 = performance.now(); last = null; sq.classList.add('on'); busy = true;
    (function step(now) {
      const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      let dist = e * total, i = 0; while (i < segs.length - 1 && dist > segs[i]) { dist -= segs[i]; i++; }
      const k = segs[i] ? dist / segs[i] : 1, a = points[i], b = points[i + 1];
      swipe(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
      if (p < 1 && !finished) requestAnimationFrame(step); else { busy = false; last = null; res(); }
    })(t0);
  });
}
function demo() {
  // teach it in-world: one pass across the top, then hand it over
  if (demoRan || RM() || finished) return; demoRan = true;
  run(fanPath().slice(0, 2), 1100).then(() => { if (!finished) { sq.classList.remove('on'); hint.textContent = 'Your turn. Drag across the glass.'; } });
}
btnAuto.addEventListener('click', () => {
  audio();
  if (finished) return;
  if (RM()) return finish();
  run(fanPath(), 2400).then(() => { if (!finished) finish(); });
});
btnRedo.addEventListener('click', () => { drawGrime(); done.hidden = true; done.classList.remove('pop'); btnRedo.hidden = true; btnAuto.hidden = false; hint.textContent = 'Drag across the glass to squeegee it.'; });

function finish() {
  finished = true; down = false; sq.classList.remove('on');
  cv.classList.add('cleared');
  const sh = document.createElement('div'); sh.className = 'shine'; pane.appendChild(sh);
  requestAnimationFrame(() => sh.classList.add('go')); setTimeout(() => sh.remove(), 1200);
  if (!RM()) sparkle();
  if (ac && soundOn) { lastSq = 0; travel = 999; squeak(0); setTimeout(() => { lastSq = 0; travel = 999; squeak(0); }, 140); }
  setTimeout(() => { done.hidden = false; done.classList.add('pop'); }, RM() ? 0 : 350);
  btnAuto.hidden = true; btnRedo.hidden = false; hint.textContent = '';
}
function sparkle() {
  const spots = [[.18, .22], [.8, .18], [.62, .55], [.3, .7], [.9, .62]];
  spots.forEach(([fx, fy], i) => {
    const s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('viewBox', '-10 -10 20 20'); s.setAttribute('class', 'spark');
    s.innerHTML = `<path d="M0 -10Q0 0 10 0Q0 0 0 10Q0 0 -10 0Q0 0 0 -10Z" fill="${i % 2 ? '#fff' : '#9CDEF0'}" stroke="#030D29" stroke-width="1"/>`;
    s.style.left = `calc(${fx * 100}% - 9px)`; s.style.top = `calc(${fy * 100}% - 9px)`;
    pane.appendChild(s);
    s.animate([{ scale: 0, rotate: '0deg', opacity: 1 }, { scale: 1.4, rotate: '90deg', opacity: 1, offset: .5 }, { scale: 0, rotate: '180deg', opacity: 0 }], { duration: 900, delay: i * 110, easing: 'ease-out', fill: 'both' }).finished.then(() => s.remove());
  });
}

function startPane() {
  if (!W) drawGrime();
  // play the teaching pass once the pane is on screen
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(demo, 400); } }, { threshold: .6 });
  io.observe(pane);
}
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
fontsReady.then(() => { drawGrime(); if (introDone) startPane(); });
let rw = innerWidth;
addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 40 && !finished) { rw = innerWidth; drawGrime(); } });

/* ---------- residential / commercial ---------- */
const seg = $('.seg'), tabs = $$('.seg [role=tab]');
function pickTab(t) {
  tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; const p = $('#' + b.getAttribute('aria-controls')); p.hidden = !on; if (on) { p.classList.remove('show'); void p.offsetWidth; p.classList.add('show'); } });
  seg.classList.toggle('com', t.id === 't-com');
  if (t.id === 't-com' && !pickTab.rail) pickTab.rail = UI.rail($('#com-rail'), $('#com-dots'));
}
tabs.forEach(b => b.addEventListener('click', () => pickTab(b)));
seg.addEventListener('keydown', e => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const i = tabs.indexOf(document.activeElement); if (i < 0) return; const n = tabs[(i + 1) % 2]; n.focus(); pickTab(n); });

/* ---------- rails ---------- */
UI.rail($('#svc-rail'), $('#svc-dots'));
UI.rail($('#rev-rail'), $('#rev-dots'));

/* ---------- area ---------- */
$('#cities').innerHTML = C.cities.map(c => `<option value="${UI.esc(c)}">`).join('');
$('#cities-list').innerHTML = ['Fenton', 'Shelby Twp', 'Washington Twp', 'Rochester', 'Rochester Hills', 'Macomb', 'Sterling Heights', 'Fraser', 'Warren', 'Royal Oak', 'Farmington Hills', 'Bloomfield Hills', 'Birmingham', 'St Clair Shores', 'Grosse Pointe'].map(c => `<li>${c}</li>`).join('');

/* ---------- the quote: builds a text to Squeaks (Order handles the sms: / tel: hand-off) ---------- */
const form = $('#qform'), st = { kind: 'Home', svc: new Set(['Windows']), sides: 'Inside and out', front: 'Small (1 to 4 panes)', freq: 'One time', loads: '1 to 2', stories: '1 story', win: 12, panels: 20 };
const OFTEN = { '1 to 2': 'once a year', '3': 'twice a year', '4+': '4 times a year' };
$$('[data-one]', form).forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip', g).forEach(x => x.setAttribute('aria-pressed', x === b)); st[g.dataset.one] = b.dataset.v; sync();
}));
$('[data-many]', form).addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
  on ? st.svc.add(b.dataset.v) : st.svc.delete(b.dataset.v); sync();
});
$$('.step', form).forEach(s => s.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b === s.firstElementChild ? -1 : 1, k = s.dataset.n; st[k] = Math.max(+s.dataset.min, Math.min(300, st[k] + d));
  $('output', s).textContent = st[k]; sync();
}));
form.addEventListener('input', sync);
form.addEventListener('submit', e => e.preventDefault());

function sizeLines() {
  const L = [];
  if (st.svc.has('Windows')) L.push(st.kind === 'Home' ? `Windows: about ${st.win}, ${st.sides.toLowerCase()}` : `Storefront windows: ${st.front.toLowerCase()}, ${st.freq.toLowerCase()}`);
  if (st.svc.has('Dryer vent')) L.push(`Dryer vent: ${st.loads} loads a week (you suggest ${OFTEN[st.loads]})`);
  if (st.svc.has('Solar panels')) L.push(`Solar panels: about ${st.panels}`);
  if (st.svc.has('Gutters')) L.push(`Gutters: ${st.stories}`);
  if (st.svc.has('Window signs')) L.push('Window signs or decals');
  if (st.svc.has('Something else')) L.push('Something else (see notes)');
  return L;
}
function message() {
  const f = form.elements, name = f.name.value.trim(), city = f.city.value.trim(), notes = f.notes.value.trim();
  return [`Hi Squeaks! Quote request from your website.`, `${st.kind}${city ? ' in ' + city : ''}`, ...sizeLines(), notes ? 'Notes: ' + notes : '', pics.length ? `I'm sending ${pics.length} photo${pics.length > 1 ? 's' : ''} of the job.` : '', name ? `- ${name}` : ''].filter(Boolean).join('\n');
}
const order = Order.create({ key: 'squeaks-quote', name: C.name, currency: 'USD', items: [], channels: { sms: C.phone, tel: C.phone }, format: () => message() });
function sync() {
  $$('#sizes .row').forEach(r => { r.hidden = !st.svc.has(r.dataset.for) || (r.dataset.kind && r.dataset.kind !== st.kind); });
  $('#sizes-none').hidden = $$('#sizes .row').some(r => !r.hidden);
  $('#msg').textContent = message();
  $('#send-sms').href = order.link('sms');
  $('#send-sms').textContent = pics.length && canShareFiles() ? 'Send with photos' : 'Text it to Squeaks';
}
function valid() {
  const okS = st.svc.size > 0, okN = !!form.elements.name.value.trim();
  $('#e-svc').hidden = okS; $('#e-name').hidden = okN;
  if (!okN) form.elements.name.focus();
  return okS && okN;
}

/* photos: real file picker, thumbnails, Web Share with files where the phone supports it */
let pics = [];
const canShareFiles = () => { try { return !!(navigator.canShare && pics.length && navigator.canShare({ files: pics })); } catch (e) { return false; } };
$('#pics').addEventListener('change', e => {
  pics = pics.concat([...e.target.files].filter(f => f.type.startsWith('image/'))).slice(0, 8); e.target.value = ''; drawThumbs(); sync();
});
function drawThumbs() {
  $$('#thumbs img').forEach(i => URL.revokeObjectURL(i.src));
  $('#thumbs').innerHTML = pics.map((f, i) => `<li><img src="${URL.createObjectURL(f)}" alt="Photo ${i + 1}: ${UI.esc(f.name)}"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
  $('#pics-note').textContent = pics.length ? (canShareFiles() ? `${pics.length} photo${pics.length > 1 ? 's' : ''} ready. Your phone will send them with the text.` : `${pics.length} photo${pics.length > 1 ? 's' : ''} picked. This browser can't attach them for you, so add them in the text thread after it opens.`) : 'Optional. Photos help us price it right.';
}
$('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; pics.splice(+b.dataset.rm, 1); drawThumbs(); sync(); });

$('#send-sms').addEventListener('click', async e => {
  if (!valid()) { e.preventDefault(); UI.toast('Add your name and at least one service'); return; }
  if (pics.length && canShareFiles()) {
    e.preventDefault();
    UI.toast('Pick Messages and send it to ' + C.phoneLabel, 4000);
    try { await navigator.share({ files: pics, text: message(), title: 'Quote for Squeaks' }); UI.toast('Sent. Squeaks will text you back.'); }
    catch (err) { if (err && err.name !== 'AbortError') { UI.toast('Opening your texts. Attach the photos there.'); location.href = order.link('sms'); } }
    return;
  }
  if (pics.length) UI.toast('Attach your photos in the text thread', 3600);
});

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
sync();
