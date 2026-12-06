/* Joewee Maroun. Her bio "Beauty, curls & vibes" is three turns of one curl. Pull a turn and the curl springs open
   onto those reels; the last turn is a note to her inbox. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const H = document.documentElement;
const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const fmt = n => n.toLocaleString('en-US');
const turnOf = id => C.turns.find(t => t.id === id);
const onEnter = (el, fn, th) => {
  if (!el) return;
  if (RM() || !('IntersectionObserver' in window)) { fn(el); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: th || .3 });
  io.observe(el);
};
const SVGNS = 'http://www.w3.org/2000/svg';
const F = { turn: 'curls', asks: new Set(['A reel']) };
let briefReady = false;

/* ---------- the opening: the curl drops in and springs, Joewee writes itself, sparkles, a shine, into the nav ---------- */
const sign = $('#sign');
let heroStarted = false;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 3, strokeColor: '#2E1C18' },
  exit: 'lift',
  handoff: { at: 1.78, dur: .55 },
  stageWidth: Math.min(innerWidth * .86, 560),
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .62 },
    { type: 'custom', at: 0, run(c) {
      const spring = [
        { opacity: 0, transform: 'translateY(-140px) scale(.7,1.5)' },
        { opacity: 1, transform: 'translateY(0) scale(1.18,.72)', offset: .34 },
        { transform: 'translateY(-26px) scale(.9,1.2)', offset: .52 },
        { transform: 'translateY(0) scale(1.07,.9)', offset: .68 },
        { transform: 'translateY(-6px) scale(.97,1.05)', offset: .82 },
        { opacity: 1, transform: 'none' }
      ];
      c.pick('mark').forEach(x => { x.g.style.transformOrigin = '50% 100%'; c.animate(x.g, spring, { at: 0, dur: 1.1, ease: 'cubic-bezier(.3,.5,.4,1)' }); });
      return 1.1;
    } },
    { type: 'fill', target: 'mark', at: .5, dur: .3 },
    { type: 'trace', target: 'word', at: .42, dur: .55, stagger: .07 },
    { type: 'fill', target: 'word', at: .82, dur: .3, stagger: .06 },
    { type: 'rise', target: 'sub', at: 1.08, dur: .4, stagger: .018, dy: 26 },
    { type: 'particles', from: 'mark', shape: 'star', count: 14, color: ['#DEB893', '#DB4581', '#FFFFFF'], at: .38, dur: .2, life: .85 },
    { type: 'particles', from: 'word', shape: 'star', count: 10, color: ['#DB4581', '#C99A5B', '#5D6131'], at: 1.05, dur: .3, life: .8, spread: 160, angle: -90 },
    { type: 'sweep', at: 1.3, dur: .45 }
  ],
  onDone: () => setTimeout(startHero, 0)
});
setTimeout(() => { if (!heroStarted && !H.classList.contains('pr-intro')) startHero(); }, 300);
const brand = $('.brand');
const boing = () => { brand.classList.remove('boing'); void brand.offsetWidth; brand.classList.add('boing'); };
brand.addEventListener('animationend', () => brand.classList.remove('boing'));
brand.addEventListener('click', boing);
if (matchMedia('(hover: hover) and (pointer: fine)').matches) brand.addEventListener('pointerenter', boing);
addEventListener('scroll', () => $('.nav').classList.toggle('scrolled', scrollY > 8), { passive: true });

/* ---------- hero: her clips in an arch, a curl drawn round it, stickers ---------- */
function coilPath(x0, y0, x1, y1, loops, rad, amp) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  let d = '';
  const N = loops * 40;
  for (let i = 0; i <= N; i++) {
    const s = i / N, th = s * loops * Math.PI * 2;
    const along = s * L - rad * Math.sin(th), across = amp * Math.cos(th) - amp;
    d += (i ? 'L' : 'M') + (x0 + ux * along + nx * across).toFixed(1) + ' ' + (y0 + uy * along + ny * across).toFixed(1);
  }
  return d;
}
const hc = $('#heroCoil');
hc.setAttribute('d', coilPath(-10, 60, 410, 470, 7, 26, 34));
const hcLen = hc.getTotalLength ? hc.getTotalLength() : 2000;
hc.parentNode.style.setProperty('--len', hcLen.toFixed(0));
const vid = $('#heroVid'), now = $('#heroNow');
const CUTS = ['Curls, fresh', 'Cheese pull', 'Brows', 'Wash day'];
let cut = 0;
vid.addEventListener('timeupdate', () => {
  const k = Math.min(CUTS.length - 1, Math.floor(vid.currentTime / 2.6));
  if (k !== cut) { cut = k; now.classList.add('swap'); setTimeout(() => { now.textContent = CUTS[k]; now.classList.remove('swap'); }, 220); }
});
if (RM()) { vid.removeAttribute('autoplay'); vid.pause(); }
function countUp(el) {
  const to = +el.dataset.count;
  if (RM()) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = 1100;
  const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function startHero() {
  if (heroStarted) return; heroStarted = true;
  if (!RM()) { vid.play().catch(() => { }); $('.coilbg').classList.add('draw'); }
  $$('.stick').forEach((s, i) => setTimeout(() => { s.classList.add('pop'); const b = $('b', s); if (b) countUp(b); }, 120 + i * 160));
  if (!RM()) $$('.hero .w').forEach((w, i) => w.animate([{ transform: 'translateY(.4em) rotate(-4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 80 + i * 110, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }));
}

/* ---------- the curl: three turns on a spring ---------- */
const svg = $('#coil'), turnsEl = $('.turns'), rail = $('#rail'), dots = $('#railDots'), turnline = $('#turnline');
const W = 360, CY = 60, LOOPS = 2, ZN = C.turns.length;
const S = C.turns.map(() => ({ w: 1, v: 0, t: 1 }));
let current = 'curls';
const paths = C.turns.map(t => { const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('stroke-width', 7); svg.appendChild(p); return p; });
const shines = C.turns.map(() => { const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('stroke-width', 2); p.setAttribute('stroke', 'rgba(255,255,255,.55)'); svg.appendChild(p); return p; });
turnsEl.innerHTML = C.turns.map(t => `<button class="turn" type="button" role="tab" data-turn="${t.id}" style="--c:${t.color}" aria-selected="false" aria-controls="rail">${esc(t.label)}</button>`).join('');
const tBtns = $$('.turn', turnsEl);
function drawCoil() {
  const sum = S.reduce((a, s) => a + s.w, 0);
  let x0 = 26;
  const span = W - 52;
  S.forEach((s, i) => {
    const zw = span * s.w / sum;
    const stretch = s.w;
    const Rz = Math.max(24, Math.min(54, 46 - (stretch - 1) * 18)), Rb = 42;
    const b = 22;
    let d = '', d2 = '';
    const N = 80;
    for (let k = 0; k <= N; k++) {
      const u = k / N, th = u * LOOPS * Math.PI * 2, R = Rb + (Rz - Rb) * Math.sin(Math.PI * u);
      const x = x0 + u * zw - b * Math.sin(th), y = CY - R * Math.cos(th);
      d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      d2 += (k ? 'L' : 'M') + (x - 1.5).toFixed(1) + ' ' + (y - 2).toFixed(1);
    }
    paths[i].setAttribute('d', d); shines[i].setAttribute('d', d2);
    tBtns[i].style.left = ((x0 + zw / 2) / W * 100).toFixed(2) + '%';
    x0 += zw;
  });
}
let raf = 0, last = 0;
function tick(t) {
  const dt = Math.min(.033, (t - (last || t)) / 1000 || .016); last = t;
  let moving = false;
  S.forEach(s => { const a = -170 * (s.w - s.t) - 11 * s.v; s.v += a * dt; s.w += s.v * dt; if (Math.abs(s.v) > .002 || Math.abs(s.w - s.t) > .002) moving = true; });
  drawCoil();
  raf = moving ? requestAnimationFrame(tick) : 0;
  if (!moving) last = 0;
}
function pull(id, animate) {
  current = id;
  const i = C.turns.findIndex(t => t.id === id);
  S.forEach((s, k) => { s.t = k === i ? 2 : .6; if (animate && k === i) s.v += 3.5; });
  paths.forEach((p, k) => p.setAttribute('stroke', k === i ? C.turns[k].color : '#C99A5B'));
  tBtns.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  turnline.textContent = turnOf(id).line;
  if (animate && !RM()) { if (!raf) raf = requestAnimationFrame(tick); }
  else { S.forEach(s => { s.w = s.t; s.v = 0; }); drawCoil(); }
  fillRail(id, animate);
  setTurnChip(id);
}
tBtns.forEach(b => b.addEventListener('click', () => pull(b.dataset.turn, true)));
turnsEl.addEventListener('keydown', e => {
  if (!/Arrow(Left|Right)/.test(e.key)) return;
  const i = tBtns.indexOf(document.activeElement); if (i < 0) return;
  const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + ZN) % ZN; tBtns[j].focus(); pull(C.turns[j].id, true);
});

/* the reels of a turn */
let playing = null;
function stopPlaying() { if (playing) { const v = $('video', playing); v.pause(); playing.classList.remove('playing'); playing = null; } }
function fillRail(id, animate) {
  stopPlaying();
  const list = C.reels.filter(r => r.turn === id);
  rail.innerHTML = list.map((r, i) => {
    const t = r.tag ? `<a href="https://www.instagram.com/${r.tag}/" target="_blank" rel="noopener">@${esc(r.tag)}</a> ` : '';
    const cap = (r.en || r.cap.replace('@' + (r.tag || '~'), '').trim()) || 'On my Instagram';
    return `<article class="card${animate && !RM() ? ' in-anim' : ''}" style="--d:${(i * .07).toFixed(2)}s">
<button class="cv" type="button" aria-label="Play this reel with sound${r.tag ? ', with @' + esc(r.tag) : ''}">
<img src="media/r/${r.code}.jpg" alt="Joewee in her reel${r.tag ? ' with @' + esc(r.tag) : ''}" width="480" height="640"${i > 1 ? ' loading="lazy"' : ''}>
<video playsinline preload="none" data-src="media/r/${r.code}.mp4"></video>
<span class="views">${icon('eye')}${fmt(r.views)}</span><span class="play">${icon('play')}</span></button>
<p class="cap">${t}${esc(cap)}</p></article>`;
  }).join('');
  rail.scrollLeft = 0;
  UI.rail(rail, dots);
}
rail.addEventListener('click', e => {
  const cv = e.target.closest('.cv'); if (!cv) return;
  const card = cv.closest('.card'), v = $('video', card);
  if (playing === card) { if (v.paused) v.play(); else { v.pause(); card.classList.remove('playing'); playing = null; } return; }
  stopPlaying();
  if (!v.src) v.src = v.dataset.src;
  v.muted = false; v.currentTime = 0;
  v.play().then(() => { card.classList.add('playing'); playing = card; }).catch(() => { v.muted = true; v.play().catch(() => { }); card.classList.add('playing'); playing = card; });
  v.onended = () => { card.classList.remove('playing'); if (playing === card) playing = null; };
});
onEnter($('#curl'), () => {}, .1);
pull('curls', false);
const coilBox = $('.coil');
onEnter(coilBox, () => { if (RM()) return; S.forEach(s => { s.w = 1; s.v = 0; }); drawCoil(); setTimeout(() => pull('curls', true), 250); }, .6);
const vio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) stopPlaying(); }), { threshold: 0 });
vio.observe(rail);

/* ---------- in my words ---------- */
const rb = c => C.reels.find(r => r.code === c);
const LINES = [
  [rb('DgkWNxyNaS9').ar, rb('DgkWNxyNaS9').en, 'DgkWNxyNaS9'],
  [rb('DgYMZ8RxNOy').ar, rb('DgYMZ8RxNOy').en, 'DgYMZ8RxNOy'],
  ['حبيته كتير سهل لي حياتي', 'I loved it, it made my life so much easier', 'DgYMZ8RxNOy'],
  [rb('DgMtn9vRTCi').ar, rb('DgMtn9vRTCi').en, 'DgMtn9vRTCi'],
  [rb('DgLMsXaRdoU').ar, rb('DgLMsXaRdoU').en, 'DgLMsXaRdoU']
];
$('#lines').innerHTML = LINES.map(([ar, en, code], i) => `<li data-reveal style="--d:${(i % 2 * .08).toFixed(2)}s"><img src="media/r/${code}.jpg" alt="" width="60" height="80" loading="lazy"><div><p class="ar" lang="ar" dir="rtl">${esc(ar)}</p><p class="en">${esc(en)}</p></div></li>`).join('');

/* ---------- brands ---------- */
$('#brands').innerHTML = C.brands.map(([h, n], i) => `<li data-reveal style="--d:${(i * .05).toFixed(2)}s"><a href="https://www.instagram.com/${h}/" target="_blank" rel="noopener"><b>@${esc(h)}</b><span>${esc(n)}</span></a></li>`).join('');
$$('.numrow b[data-count]').forEach(b => onEnter(b, countUp, .6));

/* ---------- the brief: the last turn, a note to her inbox ---------- */
const fTurn = $('#fTurn'), fAsk = $('#fAsk');
fTurn.innerHTML = C.turns.map(t => `<button type="button" class="chip" data-v="${t.id}" style="--c:${t.color}" aria-pressed="false">${esc(t.label)}</button>`).join('');
fAsk.innerHTML = C.asks.map(a => `<button type="button" class="chip" data-v="${esc(a)}" aria-pressed="false">${esc(a)}</button>`).join('');
function setTurnChip(id) { F.turn = id; if (!briefReady) return; $$('.chip', fTurn).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id ? 'true' : 'false')); render(); }
fTurn.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setTurnChip(b.dataset.v); });
fAsk.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  const v = b.dataset.v; F.asks.has(v) ? F.asks.delete(v) : F.asks.add(v);
  b.setAttribute('aria-pressed', F.asks.has(v) ? 'true' : 'false'); render();
});
$$('.chip', fAsk).forEach(b => b.setAttribute('aria-pressed', F.asks.has(b.dataset.v) ? 'true' : 'false'));
const val = id => $('#' + id).value.trim();
function subject() { return `Collab inquiry: ${val('fBrand') || 'your brand'} x Joewee (${turnOf(F.turn).label})`; }
function message() {
  const brand = val('fBrand') || '[your brand]', name = val('fName') || '[your name]';
  const asks = [...F.asks].join(', ') || 'Open to ideas';
  return `Hi Joewee,\n\nI'm ${name} from ${brand}.${val('fWhat') ? ' It\'s about ' + val('fWhat') + '.' : ''}\n\nThe turn: ${turnOf(F.turn).label}\nWhat we'd like: ${asks}\nTiming: ${val('fWhen') || 'Flexible'}\n\nFound you through your website.\n${name}`;
}
const mailA = $('#sendMail'), note = $('.note');
let bumpT;
function render() {
  $('#noteSub').textContent = 'Subject: ' + subject();
  $('#noteBody').textContent = message();
  mailA.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(message().replace(/\n/g, '\r\n'));
  clearTimeout(bumpT); bumpT = setTimeout(() => { note.classList.remove('bump'); void note.offsetWidth; note.classList.add('bump'); }, 60);
}
$('#form').addEventListener('input', e => { e.target.classList.remove('bad'); $('#err').textContent = ''; render(); });
$('#form').addEventListener('submit', e => e.preventDefault());
function check() {
  const miss = ['fBrand', 'fName'].filter(id => !val(id));
  miss.forEach(id => $('#' + id).classList.add('bad'));
  if (miss.length) { $('#err').textContent = 'Add your ' + (miss[0] === 'fBrand' ? 'brand' : 'name') + ' first so she knows who is writing.'; $('#' + miss[0]).focus(); return false; }
  return true;
}
mailA.addEventListener('click', e => { if (!check()) { e.preventDefault(); return; } UI.toast('Opening your email app'); });
$('#sendDm').addEventListener('click', () => {
  if (!check()) return;
  const ok = Order.copy(subject() + '\n\n' + message());
  UI.toast(ok ? 'Copied. Paste it in her DMs.' : 'Opening her DMs');
  Order.open('https://ig.me/m/' + C.ig, true);
});
briefReady = true;
setTurnChip(F.turn);

/* ---------- closer curl springs when it shows up ---------- */
const cc = $('#closerCurl'), cp = LOGO.parts.filter(p => p.group === 'mark');
if (cp.length) {
  const bx = [Math.min(...cp.map(p => p.bbox[0])), Math.min(...cp.map(p => p.bbox[1])), Math.max(...cp.map(p => p.bbox[2])), Math.max(...cp.map(p => p.bbox[3]))];
  cc.setAttribute('viewBox', `${bx[0] - 4} ${bx[1] - 4} ${bx[2] - bx[0] + 8} ${bx[3] - bx[1] + 8}`);
  cc.innerHTML = cp.map(p => `<path d="${p.d}" fill="${p.id === 'curl' ? '#2E1C18' : '#DEB893'}"/>`).join('');
  onEnter(cc, el => { if (!RM()) el.animate([{ transform: 'translateY(-60px) scale(.8,1.4)', opacity: 0 }, { transform: 'scale(1.15,.8)', opacity: 1, offset: .4 }, { transform: 'translateY(-10px) scale(.95,1.1)', offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'backwards' }); }, .5);
}

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '.hero-cta, #brief, #closer, footer');
UI.reveal();
/* reveal fallback: anything on screen or above it shows, and a jump (anchor link, scrollTo) shows it at once, so no
   section is ever an empty box waiting for gradual scrolling */
function sweep(jump) {
  $$('[data-reveal]:not(.in)').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight * .95) { if (jump) el.classList.add('now'); el.classList.add('in'); }
  });
}
let lastY = scrollY;
addEventListener('scroll', () => { const j = Math.abs(scrollY - lastY) > innerHeight * .5; lastY = scrollY; sweep(j); }, { passive: true });
addEventListener('hashchange', () => sweep(true));
addEventListener('load', () => sweep(true));
sweep(true);
