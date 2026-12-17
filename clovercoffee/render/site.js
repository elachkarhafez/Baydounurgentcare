/* Clover Coffee Co. The page is opening day, noon to 11, because they open Sun Dec 20 and stay open late after. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgEl = (tag, a = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* a little four-heart clover, drawn like theirs: hearts point in to the middle */
const heart = s => `M0 ${-s * .08}C${-s * .95} ${-s * .55} ${-s * .55} ${-s * 1.35} 0 ${-s * .98}C${s * .55} ${-s * 1.35} ${s * .95} ${-s * .55} 0 ${-s * .08}Z`;
function clover(s, col, parent) {
  const g = svgEl('g', {}, parent);
  [0, 90, 180, 270].forEach(r => svgEl('path', { d: heart(s), fill: col, transform: `rotate(${r})` }, g));
  return g;
}

/* 1. the opening: the ring draws, the four hearts unfold from the centre and fill, CLOVER rises letter by letter,
   COFFEE CO. and EST. 2026 follow, little clovers scatter, a gold light crosses, then it flies into the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Clover Coffee Co., est. 2026', glow: false, strokeWidth: 7 },
  exit: 'split',
  handoff: { at: 2.05, dur: .55 },
  stageWidth: Math.min(innerWidth * .8, 380),
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .7, stagger: .08 },
    { type: 'fill', target: 'ring', at: .55, dur: .3 },
    { type: 'custom', at: .1, run(c) {
      ['leafN', 'leafE', 'leafS', 'leafW'].forEach((id, k) => {
        const x = c.S.parts[id];
        c.animate(x.g, [{ opacity: 0, scale: .15, rotate: '-75deg' }, { opacity: 1, scale: 1.06, rotate: '4deg', offset: .7 }, { opacity: 1, scale: 1, rotate: '0deg' }], { at: .12 + k * .09, dur: .62, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      c.animate(c.S.parts.rim.g, [{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }], { at: .3, dur: .55, ease: 'cubic-bezier(.2,.8,.2,1)' });
      return 1;
    } },
    { type: 'trace', target: 'leaves', at: .15, dur: .6, stagger: .09 },
    { type: 'trace', target: 'rim', at: .3, dur: .55 },
    { type: 'fill', target: 'rim', at: .7, dur: .3 },
    { type: 'fill', target: 'leaves', at: .78, dur: .35, stagger: .06 },
    { type: 'rise', target: 'word', at: 1.0, dur: .5, stagger: .06, dy: 160 },
    { type: 'trace', target: 'rule', at: 1.3, dur: .35 },
    { type: 'fill', target: 'rule', at: 1.6, dur: .25 },
    { type: 'rise', target: 'sub', at: 1.38, dur: .4, stagger: .025, dy: 60 },
    { type: 'rise', target: 'est', at: 1.55, dur: .4, stagger: .025, dy: 40 },
    { type: 'particles', from: 'leaves', count: 16, at: .95, dur: .35, life: 1.1, speed: 620, gravity: 260, spread: 360, size: 110, color: ['#45503A', '#CAAB55', '#B5A47E'],
      shape: (s, col) => clover(s * .5, col) },
    { type: 'sweep', at: 1.7, dur: .6 }
  ]
});

/* 2. hero: a few clovers drift behind the copy, slowly */
(() => {
  const d = $('.drift'); if (!d || RM) return;
  const cols = ['#45503A', '#B5A47E', '#CAAB55'];
  for (let k = 0; k < 9; k++) {
    const g = clover(6 + (k % 3) * 4, cols[k % 3], d), x = (k * 47 + 20) % 390, y = 40 + ((k * 89) % 440);
    g.setAttribute('opacity', (.18 + (k % 3) * .08).toFixed(2));
    g.style.cssText = `--x0:${x}px;--y0:${y}px;--x1:${x + (k % 2 ? 30 : -30)}px;--y1:${y - 120}px;--t:${16 + k * 2}s;--dl:${-k * 3}s;--r:${k % 2 ? 160 : -160}deg`;
  }
})();

/* 3. before, during and after opening day */
const OPEN = Date.parse(C.openAt), CLOSE = Date.parse(C.closeAt);
const TEXT = {
  during: { kick: 'Mansfield, TX · Opening day', h1: "We're open. Come through before 11.", now: 'Open now until 11 PM', closer: 'Come through tonight, Mansfield.' },
  after: { kick: 'Mansfield, TX · Est. 2026', h1: 'Open every day, and open late.', now: 'Open daily, late hours', closer: 'See you tonight, Mansfield.',
    buddy: 'Pick yours, pick theirs, and send it to them.', stop1: '1601 E Debbie Ln. We opened Sunday, Dec 20. Every day since, we stay late.' }
};
let phase = '';
const pad = n => String(n).padStart(2, '0');
function state() {
  const now = Date.now(), p = now < OPEN ? 'before' : now < CLOSE ? 'during' : 'after';
  if (p !== phase) {
    phase = p; document.documentElement.dataset.phase = p;
    const T = TEXT[p] || {};
    $$('[data-state-text]').forEach(el => { const k = el.dataset.stateText; if (!el.dataset.orig) el.dataset.orig = el.textContent; el.textContent = T[k] || el.dataset.orig; });
    $('.count-row').hidden = p !== 'before';
    const nowEl = $('.count-now'); nowEl.hidden = p === 'before'; nowEl.textContent = T.now || '';
    $$('[data-offer]').forEach(el => { el.hidden = p === 'after'; });
  }
  if (p === 'before') {
    let s = Math.max(0, Math.floor((OPEN - now) / 1000));
    const v = { d: Math.floor(s / 86400), h: pad(Math.floor(s / 3600) % 24), m: pad(Math.floor(s / 60) % 60), s: pad(s % 60) };
    for (const k in v) { const b = $(`[data-c="${k}"]`), t = String(v[k]); if (b.textContent !== t) { b.textContent = t; if (!RM) { b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); } } }
  }
}
state(); setInterval(state, 1000);

/* 4. the day: scrolling the section runs the clock from 12:00 PM to 11:00 PM, and the page goes from afternoon to night */
(() => {
  const day = $('#day'), tEl = $('[data-time]'), sun = $('.sun');
  const A = [247, 242, 230], B = [5, 34, 18], P0 = [10, 64], P1 = [110, -22], P2 = [210, 64];
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let raf = 0;
  function draw() {
    raf = 0;
    const r = day.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * .35 - r.top) / Math.max(1, r.height - vh * .7)));
    const mins = 12 * 60 + Math.round(p * 660 / 5) * 5, h = Math.floor(mins / 60), m = mins % 60;
    tEl.textContent = `${h > 12 ? h - 12 : h}:${pad(m)}`;
    const t = p, x = (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], y = (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1];
    sun.setAttribute('cx', x.toFixed(1)); sun.setAttribute('cy', y.toFixed(1));
    const k = ss(.35, .9, p), c = A.map((a, i) => Math.round(a + (B[i] - a) * k));
    day.style.setProperty('--daybg', `rgb(${c})`);
    day.style.setProperty('--dayfg', k > .5 ? '#F2E3C6' : '#343C2C');
    day.classList.toggle('late', k > .5);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
})();

/* 5. tag your coffee buddy: two Clover cups that drain and refill with whatever you pick */
const DRINKS = [
  { id: 'coffee', label: 'Coffee', say: 'a coffee', stops: ['#E3C9A6', '#B07A4C', '#5E3A20'] },
  { id: 'tea', label: 'Tea', say: 'a tea', stops: ['#E2AA5C', '#C07A2E', '#8A4B17'] },
  { id: 'matcha', label: 'Matcha', say: 'a matcha', stops: ['#6F9440', '#9DBB62', '#EEEAD8'] },
  { id: 'refresher', label: 'Refresher', say: 'a refresher', stops: ['#F48A98', '#E2566C', '#B8304C'] }
];
const pick = [2, 0];
const CUP = 'M30 36 L170 36 L157 280 Q100 288 43 280 Z';
function buildCup(svg, i) {
  const defs = svgEl('defs', {}, svg), id = 'cup' + i;
  svgEl('path', { d: CUP }, svgEl('clipPath', { id: id + 'c' }, defs));
  const g = svgEl('linearGradient', { id: id + 'g', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  const stops = [0, .45, 1].map(o => svgEl('stop', { offset: o }, g));
  const sh = svgEl('linearGradient', { id: id + 's', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  [[0, .0], [.12, .45], [.3, 0], [.85, 0], [.95, .25], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, sh));
  svgEl('ellipse', { cx: 100, cy: 290, rx: 64, ry: 6, fill: 'rgba(0,0,0,.35)' }, svg);
  const inner = svgEl('g', { 'clip-path': `url(#${id}c)` }, svg);
  svgEl('rect', { x: 0, y: 0, width: 200, height: 300, fill: 'rgba(255,255,255,.06)' }, inner);
  const liq = svgEl('g', { class: 'liq' }, inner);
  svgEl('rect', { x: 0, y: 78, width: 200, height: 230, fill: `url(#${id}g)` }, liq);
  const wave = svgEl('path', { class: 'wave', d: 'M-80 80' + Array.from({ length: 6 }, (_, k) => ` q20 -7 40 0 t40 0`).join('') + ' V96 H-80Z' }, liq);
  [[58, 70, -12], [104, 64, 8], [80, 96, 20]].forEach(([x, y, r]) => svgEl('rect', { class: 'ice', x, y, width: 34, height: 30, rx: 7, fill: 'rgba(255,255,255,.26)', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 1.2, transform: `rotate(${r} ${x + 17} ${y + 15})` }, liq));
  [[70, 250, 0], [120, 262, .9], [96, 240, 1.7], [136, 230, 2.2]].forEach(([cx, cy, dl]) => svgEl('circle', { class: 'bub', cx, cy, r: 2.6, fill: 'rgba(255,255,255,.6)', style: `animation-delay:${dl}s` }, liq));
  // the printed Clover logo on the cup front
  const s = 74 / 1910, print = svgEl('g', { transform: `translate(${100 - 1040 * s} ${178 - 1072 * s}) scale(${s})`, opacity: .92 }, inner);
  LOGO.parts.forEach(p => svgEl('path', { d: p.d, fill: '#17190f' }, print));
  svgEl('rect', { x: 0, y: 0, width: 200, height: 300, fill: `url(#${id}s)` }, inner);
  svgEl('path', { d: CUP, fill: 'none', stroke: 'rgba(255,255,255,.6)', 'stroke-width': 2 }, svg);
  svgEl('rect', { x: 24, y: 28, width: 152, height: 10, rx: 4, fill: 'rgba(255,255,255,.3)', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 1.2 }, svg);
  return { stops, wave, fig: svg.closest('.cup') };
}
const cups = $$('.cup svg').map(buildCup);
function paint(i) {
  const d = DRINKS[pick[i]], c = cups[i];
  c.stops.forEach((s, k) => s.setAttribute('stop-color', d.stops[k]));
  c.wave.setAttribute('fill', d.stops[0]);
}
function choose(i, k) {
  if (pick[i] === k) return;
  pick[i] = k;
  $$(`[data-pick="${i}"] .chip`).forEach((b, j) => b.setAttribute('aria-pressed', j === k));
  if (RM) return paint(i);
  const f = cups[i].fig; f.classList.add('drain');
  setTimeout(() => { paint(i); f.classList.remove('drain'); }, 560);
}
$$('[data-pick]').forEach(box => {
  const i = +box.dataset.pick;
  DRINKS.forEach((d, k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = d.label; b.setAttribute('aria-pressed', pick[i] === k);
    b.addEventListener('click', () => choose(i, k));
    box.appendChild(b);
  });
});
paint(0); paint(1);

$('[data-send]').addEventListener('click', () => {
  const me = DRINKS[pick[0]].say, you = DRINKS[pick[1]].say;
  const when = phase === 'before' ? 'Clover Coffee Co. opens Sunday, Dec 20, 12 to 11 PM at 1601 E Debbie Ln, Mansfield. Buy one, get the second 50% off, opening day only.'
    : phase === 'during' ? "Clover Coffee Co. is open right now till 11, 1601 E Debbie Ln, Mansfield. Second drink is 50% off today."
    : 'Clover Coffee Co., 1601 E Debbie Ln, Mansfield. Open late.';
  const text = `I'm getting ${me}, you're getting ${you}. ${when}`;
  if (navigator.share) { navigator.share({ text, url: C.url }).catch(() => { }); return; }
  const body = text + ' ' + C.url;
  try { navigator.clipboard && navigator.clipboard.writeText(body); } catch (e) { }
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) location.href = 'sms:?&body=' + encodeURIComponent(body);
  else UI.toast('Copied. Paste it to your buddy.');
});

/* 6. page bits */
$$('[data-maps]').forEach(a => { a.href = C.maps; });
const vid = $('.arch video');
if (vid) {
  if (RM) { vid.removeAttribute('autoplay'); vid.pause(); }
  else new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? vid.play().catch(() => { }) : vid.pause(); })).observe(vid);
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const h = a.getAttribute('href'), t = h === '#top' ? null : $(h);
  if (h !== '#top' && !t) return;
  e.preventDefault();
  const b = RM ? 'auto' : 'smooth';
  t ? t.scrollIntoView({ behavior: b }) : scrollTo({ top: 0, behavior: b });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
