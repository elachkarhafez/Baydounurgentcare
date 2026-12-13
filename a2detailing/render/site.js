/* A2 Mobile Detailing. The page is a car commercial shot in your driveway: their reels, their before/afters, and a
   drawn car you foam and rinse yourself. Engine: window.Prime (Sign + UI). Everything else here is this site's own. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

/* ---------- 1. the opening: headlight trails draw the car, the ring ignites, the chrome A and red 2 slam in,
   a shine sweeps the metal, MOBILE DETAILING snaps in, a burst of foam and water, then the badge lands on the reel ---------- */
const sign = $('#sign');
const slam = (id, from, at) => ({
  type: 'custom', at, run: c => {
    const x = c.S.parts[id];
    c.animate(x.g, [
      { opacity: 0, scale: 2.6, translate: from },
      { opacity: 1, scale: .92, translate: '0px 0px', offset: .62, easing: 'cubic-bezier(.3,0,.2,1)' },
      { opacity: 1, scale: 1.04, translate: '0px 0px', offset: .82 },
      { opacity: 1, scale: 1, translate: '0px 0px' }
    ], { at, dur: .42, ease: 'cubic-bezier(.6,0,.9,.5)' });
    return at + .42;
  }
});
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glass: false, hot: true, strokeWidth: .9, colors: { A: 'url(#a2chrome)', two: 'url(#a2red)' }, glowColors: { ring: '#ffffff', redring: '#ff3b26', car: '#ffffff', tail: '#ff3b26' } },
  exit: 'split',
  handoff: { at: 2.02, dur: .52 },
  beats: [
    // headlight light-trails race across, then the car line draws behind them
    { type: 'custom', at: 0, run: c => {
      const rows = [[46, '#ffffff', 1.3, 0], [52, '#E0452E', 2, .06], [58, '#ffffff', .8, .12], [64, '#CA2C20', 1.4, .16], [40, '#ffffff', .6, .2]];
      rows.forEach(([y, col, h, d]) => {
        const g = mk('linearGradient', { id: 'trl' + y }, c.svg.querySelector('defs'));
        [[0, 0], [.75, .8], [1, 1]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': col, 'stop-opacity': a }, g));
        const r = mk('rect', { x: -40, y, width: 120, height: h, rx: h / 2, fill: `url(#trl${y})`, class: 'pr-trail' }, c.S.fx);
        c.temp(r); c.temp(g);
        c.animate(r, [{ opacity: 0, transform: 'translate(-160px,0) scaleX(.4)' }, { opacity: 1, transform: 'translate(40px,0) scaleX(1.4)', offset: .45 }, { opacity: 0, transform: 'translate(260px,0) scaleX(.6)' }], { at: d, dur: .78, ease: 'cubic-bezier(.5,0,.3,1)' });
      });
      return 1;
    } },
    { type: 'trace', target: 'car', at: .12, dur: .7 },
    { type: 'fill', target: 'car', at: .68, dur: .3 },
    { type: 'ignite', target: 'tail', at: .74, dur: .4 },
    { type: 'trace', target: 'ring', at: .2, dur: .7, ease: 'cubic-bezier(.6,0,.3,1)' },
    { type: 'fill', target: 'ring', at: .78, dur: .3 },
    { type: 'ignite', target: 'redring', at: .82, dur: .5, values: [0, 1, .2, 1, .5, 1] },
    slam('A', '-26px -8px', .95),
    slam('two', '26px 8px', 1.07),
    // impact: the badge shakes, a red shockwave rings out, foam and water fly
    { type: 'custom', at: 1.2, run: c => {
      c.animate(c.svg, [{ translate: '0 0' }, { translate: '1.6px -1px' }, { translate: '-1.4px .8px' }, { translate: '.8px .4px' }, { translate: '0 0' }], { at: 1.2, dur: .26, ease: 'linear' });
      const w = mk('circle', { cx: 100, cy: 95, r: 30, fill: 'none', stroke: '#E0452E', 'stroke-width': 2.4 }, c.S.fx); c.temp(w);
      c.animate(w, [{ opacity: 0, r: 52, strokeWidth: 3 }, { opacity: .9, r: 56, strokeWidth: 3, offset: .06 }, { opacity: 0, r: 112, strokeWidth: .4 }], { at: 1.2, dur: .6, ease: 'cubic-bezier(.2,.7,.2,1)' });
      return 1.8;
    } },
    { type: 'particles', from: [100, 96], shape: 'bubble', count: 22, color: ['#ffffff', '#e9f4ff', '#d9d9d9'], at: 1.2, dur: .2, speed: 70, spread: 360, angle: -90, gravity: -18, size: 7, life: 1.1, opacity: .9 },
    { type: 'particles', from: [100, 96], shape: 'dot', count: 26, color: ['#cfe8ff', '#ffffff'], at: 1.2, dur: .12, speed: 130, spread: 360, gravity: 160, size: 2.6, life: .8 },
    { type: 'sweep', at: 1.28, dur: .55 },
    { type: 'custom', at: 1.3, run: c => {
      c.pick('streaks').forEach((x, k) => c.animate(x.g, [{ opacity: 0, transformOrigin: '0% 50%', scale: '0 1' }, { opacity: 1, transformOrigin: '0% 50%', scale: '1 1' }], { at: 1.3 + k * .05, dur: .3, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return 1.6;
    } },
    { type: 'pop', target: 'mobile', at: 1.36, dur: .34, stagger: .045, from: .2, over: 1.22 },
    { type: 'rise', target: 'detailing', at: 1.56, dur: .3, stagger: .028, dy: -5 },
    { type: 'trace', target: ['ruleL', 'ruleR', 'ruleB0', 'ruleB1'], at: 1.6, dur: .35, stagger: .03 },
    { type: 'fill', target: ['ruleL', 'ruleR', 'ruleB0', 'ruleB1'], at: 1.8, dur: .2 },
    { type: 'pop', target: 'spark', at: 1.86, dur: .32, from: 0, over: 1.8 },
    { type: 'particles', from: 'spark', shape: 'star', count: 6, color: '#ffffff', at: 1.9, dur: .1, speed: 40, spread: 360, gravity: 0, size: 3.4, life: .6 }
  ],
  onDone: () => Sign.live(sign, { flicker: true, flickerParts: ['redring', 'tail'], toggle: false })
});

/* ---------- 2. hero: their reel montage, the cut label, light trails and water beads ---------- */
const vid = $('#heroVid'), reelEl = $('.reel'), cutEl = $('#cutMake'), ticks = $$('.ticks i');
let lastCut = -1, heroOn = true;
function vidFrame() {
  if (!heroOn || vid.paused) return;
  const t = vid.currentTime, i = Math.min(5, Math.floor(t / 1.5)), p = Math.min(1, (t - i * 1.5) / 1.5);
  if (i !== lastCut) {
    lastCut = i; cutEl.textContent = C.heroCuts[i];
    cutEl.classList.remove('swap'); void cutEl.offsetWidth; cutEl.classList.add('swap');
    ticks.forEach((tk, k) => { tk.classList.toggle('done', k < i); if (k !== i) tk.style.removeProperty('--p'); });
  }
  ticks[i].style.setProperty('--p', p.toFixed(3));
  requestAnimationFrame(vidFrame);
}
vid.addEventListener('play', () => requestAnimationFrame(vidFrame));
if (!RM) {
  new IntersectionObserver(es => { heroOn = es[0].isIntersecting; if (heroOn) vid.play().catch(() => {}); else vid.pause(); }, { threshold: .2 }).observe(reelEl);
} else {
  reelEl.addEventListener('click', () => vid.paused ? vid.play() : vid.pause());
}
// water beads on the glass, seeded so every visit looks the same
(() => {
  const host = $('.beads'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 16; k++) {
    const b = document.createElement('i'); b.className = 'bead'; const z = 4 + r() * (k % 5 === 0 ? 12 : 6);
    b.style.cssText = `left:${(r() * 96).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;width:${z.toFixed(1)}px;height:${(z * 1.08).toFixed(1)}px`;
    host.appendChild(b);
  }
  if (RM) return;
  let raf = 0;
  const par = () => { raf = 0; const y = scrollY; if (y < innerHeight * 1.2) host.style.setProperty('--py', (y * -.14).toFixed(1) + 'px'); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(par); }, { passive: true });
})();

/* ---------- 3. number tickers: odometer roll, then land ---------- */
(() => {
  const els = $$('[data-count]');
  const roll = el => {
    const end = +el.dataset.count; if (RM) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1100, start = end === 0 ? 9 : 0;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? Math.round(start + (end - start) * e + (p < .85 ? Math.random() * 2 - 1 : 0)).toString().replace('-', '') : end;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { roll(e.target); io.unobserve(e.target); } }), { threshold: .6 });
  els.forEach(e => io.observe(e));
})();

/* ---------- 4. before / after: drag the line across their own reel frames ---------- */
(() => {
  const ba = $('.ba'), tabs = $('.ba-tabs'), rng = $('.ba-range'), bImg = $('.ba-b'), aImg = $('.ba-a img'), src = $('#baSrc');
  let x = 50, touched = false;
  const set = v => { x = Math.max(0, Math.min(100, v)); ba.style.setProperty('--x', x + '%'); rng.value = Math.round(x); };
  tabs.innerHTML = C.pairs.map((p, i) => `<button class="tab" role="tab" type="button" aria-selected="${i === 0}" data-i="${i}">${esc(p.make)}</button>`).join('');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('.tab'); if (!b) return; const p = C.pairs[+b.dataset.i];
    $$('.tab', tabs).forEach(t => t.setAttribute('aria-selected', t === b));
    bImg.src = p.b; aImg.src = p.a;
    bImg.alt = `Before: a ${p.make} floor full of dirt and crumbs`; aImg.alt = `After: the same ${p.make} vacuumed with clean carpet lines`;
    src.href = p.url; src.textContent = `Frames from this ${p.make} reel on our Instagram`;
    ba.classList.remove('swap'); void ba.offsetWidth; ba.classList.add('swap');
    sweep(.9);
  });
  const fromEvt = e => { const r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  let drag = false;
  ba.addEventListener('pointerdown', e => { drag = true; touched = true; ba.setPointerCapture(e.pointerId); ba.style.setProperty('--wash', 1); fromEvt(e); });
  ba.addEventListener('pointermove', e => { if (drag) fromEvt(e); });
  const up = () => { drag = false; ba.style.setProperty('--wash', 0); };
  ba.addEventListener('pointerup', up); ba.addEventListener('pointercancel', up);
  rng.addEventListener('input', () => { touched = true; set(+rng.value); });
  function sweep(scale = 1) {
    if (RM) { set(50); return; }
    const keys = [[0, x], [.38, 90], [.72, 14], [1, 50]], t0 = performance.now(), dur = 1700 * scale;
    ba.style.setProperty('--wash', 1);
    const f = now => {
      const p = Math.min(1, (now - t0) / dur);
      let k = 0; while (k < keys.length - 2 && p > keys[k + 1][0]) k++;
      const [p0, v0] = keys[k], [p1, v1] = keys[k + 1], q = (p - p0) / (p1 - p0), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      if (!drag) set(v0 + (v1 - v0) * e);
      if (p < 1 && !drag) requestAnimationFrame(f); else ba.style.setProperty('--wash', 0);
    };
    requestAnimationFrame(f);
  }
  set(50);
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { if (!touched) sweep(); }, 700); } }, { threshold: .6 });
  io.observe(ba);
})();

/* ---------- 5. the detail bay: a drawn car under road grime. Swipe to foam it, swipe to rinse it, it shines ---------- */
const Bay = (() => {
  const cv = $('#bayCv'), stage = $('.stage'), ctx = cv.getContext('2d'), DW = 1000, DH = 440;
  const BODY = new Path2D('M62 334C52 322 50 304 54 292C58 280 66 272 80 268C150 254 260 244 382 232C410 214 440 190 474 176C520 160 600 158 650 166C716 176 790 200 846 222C870 220 892 214 906 212C916 214 920 220 918 226C932 238 940 256 940 278C940 296 938 314 930 330C926 336 916 338 900 338L858 338C856 296 822 262 780 262C738 262 704 296 702 338L324 338C322 296 288 262 246 262C204 262 170 296 168 338L84 338C74 338 66 338 62 334Z');
  const GLASS = new Path2D('M404 236C432 218 458 196 482 184C524 168 588 166 636 172C690 180 744 200 790 222C700 228 560 234 404 236Z');
  const WHEELS = [[246, 336], [780, 336]];
  const WHEELP = new Path2D(); WHEELS.forEach(([x, y]) => { WHEELP.moveTo(x + 62, y); WHEELP.arc(x, y, 62, 0, Math.PI * 2); });
  const ALL = new Path2D(); ALL.addPath(BODY); ALL.addPath(GLASS); ALL.addPath(WHEELP);
  const st = { phase: 'foam', foamP: 0, rinseP: 0, k: 1, w: 0, h: 0, dpr: 1, s: 1, ox: 0, oy: 0, dirtA: 1, foamA: 1, shine: -1, done: false, interacted: false, visible: false };
  let clean, dirt, foam, beads, brush, rbrush, raf = 0, last = null, queue = [], parts = [], ghost = null, autoT = null;
  const lay = () => { const c = document.createElement('canvas'); c.width = Math.round(DW * st.k); c.height = Math.round(DH * st.k); const g = c.getContext('2d'); g.setTransform(st.k, 0, 0, st.k, 0, 0); return [c, g]; };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // coverage grid over the car
  const CELL = 22, cells = [];
  (() => {
    const t = document.createElement('canvas').getContext('2d');
    for (let y = 150; y < 404; y += CELL) for (let x = 40; x < 960; x += CELL) if (t.isPointInPath(ALL, x + CELL / 2, y + CELL / 2)) cells.push({ x: x + CELL / 2, y: y + CELL / 2, f: 0, r: 0 });
  })();
  const mark = (x, y, rad, key) => { let n = 0; for (const c of cells) if (!c[key] && (c.x - x) ** 2 + (c.y - y) ** 2 < rad * rad) { c[key] = 1; n++; } return n; };
  const pct = key => cells.reduce((a, c) => a + c[key], 0) / cells.length;

  function paintClean(g) {
    g.clearRect(0, 0, DW, DH);
    // floor: contact shadow and a red bounce like a studio floor
    let gr = g.createRadialGradient(500, 396, 10, 500, 396, 480); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.scale(1, .07); g.fillStyle = gr; g.beginPath(); g.arc(500, 396 / .07, 480, 0, 7); g.fill(); g.restore();
    gr = g.createLinearGradient(80, 0, 920, 0); gr.addColorStop(0, 'rgba(202,44,32,0)'); gr.addColorStop(.5, 'rgba(224,69,46,.55)'); gr.addColorStop(1, 'rgba(202,44,32,0)');
    g.fillStyle = gr; g.fillRect(80, 399, 840, 2);
    // tyres and chrome rims
    WHEELS.forEach(([x, y]) => {
      g.fillStyle = '#0b0b0c'; g.beginPath(); g.arc(x, y, 62, 0, 7); g.fill();
      g.strokeStyle = '#1d1d20'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 55, 0, 7); g.stroke();
      g.fillStyle = '#B3261C'; g.beginPath(); g.arc(x - 6, y - 4, 30, Math.PI * .9, Math.PI * 1.6); g.lineTo(x - 6, y - 4); g.fill();
      const rg = g.createRadialGradient(x - 14, y - 16, 4, x, y, 46); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.45, '#cfcfcf'); rg.addColorStop(.8, '#7d7d7d'); rg.addColorStop(1, '#d9d9d9');
      g.strokeStyle = rg; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 44, 0, 7); g.stroke();
      g.fillStyle = rg;
      for (let k = 0; k < 5; k++) { g.save(); g.translate(x, y); g.rotate(k * Math.PI * 2 / 5 + .3); g.beginPath(); g.moveTo(-5, -8); g.lineTo(-9, -42); g.lineTo(9, -42); g.lineTo(5, -8); g.closePath(); g.fill(); g.restore(); }
      g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
      g.fillStyle = '#B3261C'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    });
    // paint: logo red, lit from above
    g.save(); g.clip(BODY);
    gr = g.createLinearGradient(0, 160, 0, 340); gr.addColorStop(0, '#f05a40'); gr.addColorStop(.32, '#CA2C20'); gr.addColorStop(.62, '#8f1c14'); gr.addColorStop(1, '#3a0906');
    g.fillStyle = gr; g.fillRect(0, 0, DW, DH);
    gr = g.createLinearGradient(50, 0, 950, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(.18, 'rgba(0,0,0,0)'); gr.addColorStop(.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)');
    g.fillStyle = gr; g.fillRect(0, 0, DW, DH);
    // softbox reflection along the shoulder and a sharp horizon line low on the doors
    const band = (y0, y1, w, a) => { const lg = g.createLinearGradient(90, 0, 920, 0); lg.addColorStop(0, `rgba(255,255,255,0)`); lg.addColorStop(.25, `rgba(255,255,255,${a})`); lg.addColorStop(.7, `rgba(255,255,255,${a * .85})`); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = lg; g.lineWidth = w; g.beginPath(); g.moveTo(80, y0); g.bezierCurveTo(350, y0 - 10, 650, y1 - 6, 930, y1); g.stroke(); };
    band(276, 246, 26, .12); band(274, 244, 6, .8); band(300, 276, 2, .3);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 10; g.beginPath(); g.moveTo(60, 326); g.lineTo(940, 326); g.stroke();
    // door seams, intake, mirror
    g.strokeStyle = 'rgba(20,0,0,.55)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(468, 238); g.bezierCurveTo(462, 270, 466, 306, 476, 336); g.stroke();
    g.beginPath(); g.moveTo(660, 230); g.bezierCurveTo(668, 262, 672, 300, 668, 336); g.stroke();
    g.fillStyle = 'rgba(10,0,0,.7)'; g.beginPath(); g.moveTo(600, 300); g.lineTo(660, 292); g.lineTo(656, 312); g.lineTo(606, 316); g.closePath(); g.fill();
    g.restore();
    // glass with a sky streak, chrome trim
    g.save(); g.clip(GLASS); gr = g.createLinearGradient(404, 170, 760, 236); gr.addColorStop(0, '#1c1c20'); gr.addColorStop(1, '#030303'); g.fillStyle = gr; g.fillRect(380, 150, 420, 100);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(520, 168); g.lineTo(560, 168); g.lineTo(500, 236); g.lineTo(462, 236); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = '#d9d9d9'; g.lineWidth = 2.6; g.stroke(GLASS);
    g.fillStyle = '#0b0b0b'; g.beginPath(); g.moveTo(600, 170); g.lineTo(612, 170); g.lineTo(616, 234); g.lineTo(602, 234); g.closePath(); g.fill();
    g.fillStyle = '#7a160f'; g.beginPath(); g.ellipse(420, 238, 18, 8, -.1, 0, 7); g.fill();
    // lights: headlight slit and taillight, both glowing
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(70, 276); g.bezierCurveTo(100, 268, 140, 264, 172, 262); g.lineTo(166, 272); g.bezierCurveTo(130, 276, 100, 280, 74, 284); g.closePath(); g.fill();
    g.shadowColor = '#ff3b26'; g.shadowBlur = 16; g.fillStyle = '#E0452E'; g.beginPath(); g.moveTo(896, 236); g.lineTo(934, 246); g.lineTo(936, 258); g.lineTo(898, 250); g.closePath(); g.fill(); g.restore();
    // chrome skirt strip
    gr = g.createLinearGradient(330, 0, 700, 0); gr.addColorStop(0, '#8d8d8d'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, '#8d8d8d');
    g.strokeStyle = gr; g.lineWidth = 3; g.beginPath(); g.moveTo(334, 330); g.lineTo(692, 330); g.stroke();
    // their badge on the rear quarter: chrome A, red 2
    g.save(); g.transform(1, 0, -.18, 1, 0, 0); g.font = 'italic 900 34px Saira, sans-serif';
    gr = g.createLinearGradient(0, 270, 0, 300); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#9c9c9c'); gr.addColorStop(1, '#e9e9e9');
    g.fillStyle = gr; g.fillText('A', 790, 298); g.fillStyle = '#ff6a50'; g.fillText('2', 812, 298); g.restore();
  }

  function paintDirt(g) {
    g.clearRect(0, 0, DW, DH); seed = 11;
    g.save(); g.clip(BODY);
    g.fillStyle = 'rgba(104,86,66,.66)'; g.fillRect(0, 0, DW, DH);
    let gr = g.createLinearGradient(0, 250, 0, 340); gr.addColorStop(0, 'rgba(70,52,36,0)'); gr.addColorStop(1, 'rgba(58,42,28,.92)'); g.fillStyle = gr; g.fillRect(0, 240, DW, 110);
    for (let k = 0; k < 170; k++) { const x = 60 + rnd() * 880, y = 170 + Math.pow(rnd(), .55) * 170, r = 4 + rnd() * 22; g.fillStyle = `rgba(${70 + rnd() * 30 | 0},${54 + rnd() * 20 | 0},${36 + rnd() * 14 | 0},${.18 + rnd() * .3})`; g.beginPath(); g.ellipse(x, y, r, r * (.5 + rnd() * .6), rnd() * 3, 0, 7); g.fill(); }
    for (let k = 0; k < 28; k++) { const x = 90 + rnd() * 820, y = 236 + rnd() * 30, l = 18 + rnd() * 50; g.strokeStyle = `rgba(78,60,42,${.25 + rnd() * .3})`; g.lineWidth = 1.5 + rnd() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 4 - 2, y + l); g.stroke(); }
    g.restore();
    g.save(); g.clip(GLASS); g.fillStyle = 'rgba(150,136,116,.62)'; g.fillRect(380, 150, 420, 100); g.restore();
    g.save(); g.clip(WHEELP); g.fillStyle = 'rgba(64,48,32,.78)'; g.fillRect(0, 0, DW, DH); g.restore();
    g.save(); g.clip(ALL);
    for (let k = 0; k < 700; k++) { const x = 50 + rnd() * 900, y = 160 + Math.pow(rnd(), .7) * 240; g.fillStyle = `rgba(40,30,20,${.3 + rnd() * .5})`; g.fillRect(x, y, 1 + rnd() * 2.4, 1 + rnd() * 2.4); }
    g.restore();
  }

  function makeBrush() {
    const S = 128, c = document.createElement('canvas'); c.width = c.height = Math.round(S * st.k); const g = c.getContext('2d'); g.scale(st.k, st.k);
    let gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(255,255,255,.96)'); gr.addColorStop(.6, 'rgba(248,250,252,.82)'); gr.addColorStop(1, 'rgba(240,244,248,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    let sd = 5; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 46; k++) {
      const a = r2() * 6.283, d = Math.sqrt(r2()) * 44, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 2.5 + r2() * 9;
      g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = 'rgba(176,186,198,.85)'; g.lineWidth = .9;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .25, 0, 7); g.fill();
    }
    const R = document.createElement('canvas'); R.width = R.height = Math.round(S * st.k); const h = R.getContext('2d'); h.scale(st.k, st.k);
    gr = h.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    h.fillStyle = gr; h.beginPath(); h.arc(64, 64, 62, 0, 7); h.fill();
    return [c, R];
  }

  function size() {
    const r = stage.getBoundingClientRect(); if (!r.width) return;
    st.dpr = Math.min(2, devicePixelRatio || 1); st.w = r.width; st.h = r.height;
    cv.width = Math.round(r.width * st.dpr); cv.height = Math.round(r.height * st.dpr);
    st.s = Math.min(cv.width * .94 / 900, cv.height * .8 / 250);
    st.ox = cv.width / 2 - 500 * st.s; st.oy = cv.height / 2 - 282 * st.s;
    if (!clean) {
      st.k = Math.max(.7, Math.min(2, st.s * 1.05));
      let g;[clean, g] = lay(); paintClean(g); clean.g = g;
      [dirt, g] = lay(); paintDirt(g); dirt.g = g;
      [foam, g] = lay(); foam.g = g;
      [beads, g] = lay(); beads.g = g;
      [brush, rbrush] = makeBrush();
    }
    draw();
  }
  const toDesign = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * st.dpr - st.ox) / st.s, ((e.clientY - r.top) * st.dpr - st.oy) / st.s]; };

  function stampFoam(x, y) {
    const g = foam.g, z = 96 + rnd() * 28;
    g.save(); g.clip(ALL); g.translate(x, y); g.rotate(rnd() * 6.28); g.drawImage(brush, -z / 2, -z / 2, z, z); g.restore();
    mark(x, y, 46, 'f');
    if (!RM && parts.length < 140 && rnd() < .5) parts.push({ t: 'b', x: x + (rnd() - .5) * 40, y: y + (rnd() - .5) * 20, vx: (rnd() - .5) * 40, vy: -30 - rnd() * 50, l: 0, L: .8 + rnd() * .6, r: 2 + rnd() * 4 });
  }
  function stampRinse(x, y) {
    const z = 120;
    [foam.g, dirt.g].forEach(g => { g.save(); g.globalCompositeOperation = 'destination-out'; g.drawImage(rbrush, x - z / 2, y - z / 2, z, z); g.restore(); });
    mark(x, y, 50, 'r');
    // beads stay on the clean paint, like a fresh coat
    const bg = beads.g; bg.save(); bg.clip(BODY);
    for (let k = 0; k < 3; k++) {
      const bx = x + (rnd() - .5) * 90, by = y + (rnd() - .5) * 60, br = 1.4 + rnd() * 3.2;
      bg.fillStyle = 'rgba(0,0,0,.28)'; bg.beginPath(); bg.arc(bx + .6, by + 1, br, 0, 7); bg.fill();
      bg.fillStyle = 'rgba(255,255,255,.18)'; bg.beginPath(); bg.arc(bx, by, br, 0, 7); bg.fill();
      bg.fillStyle = 'rgba(255,255,255,.95)'; bg.beginPath(); bg.arc(bx - br * .35, by - br * .4, br * .3, 0, 7); bg.fill();
    }
    bg.restore();
    if (!RM) for (let k = 0; k < 4 && parts.length < 160; k++) parts.push({ t: 'w', x: x + (rnd() - .5) * 30, y: y + (rnd() - .5) * 16, vx: (rnd() - .5) * 260, vy: -120 + rnd() * 180, l: 0, L: .5 + rnd() * .5 });
  }
  function along(x0, y0, x1, y1, fn) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 16));
    for (let i = 1; i <= n; i++) fn(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n);
  }
  function stroke(x, y, from) {
    if (st.done || st.phase === 'shine') return;
    const p = from || last; last = [x, y];
    if (!p) { queue.push([x, y, x, y]); } else queue.push([p[0], p[1], x, y]);
    kick();
  }
  function flush() {
    if (!queue.length) return;
    const fn = st.phase === 'foam' ? stampFoam : stampRinse;
    queue.forEach(([a, b, c, d]) => along(a, b, c, d, fn)); queue = [];
    progress();
  }
  const steps = { foam: $('[data-step=foam]'), rinse: $('[data-step=rinse]'), shine: $('[data-step=shine]') }, live = $('#bayLive');
  function progress() {
    if (st.phase === 'foam') {
      st.foamP = pct('f'); steps.foam.style.setProperty('--p', Math.min(1, st.foamP / .8).toFixed(3));
      if (st.foamP >= .8) finishFoam();
    } else if (st.phase === 'rinse') {
      st.rinseP = pct('r'); steps.rinse.style.setProperty('--p', Math.min(1, st.rinseP / .8).toFixed(3));
      if (st.rinseP >= .8) finishRinse();
    }
  }
  function finishFoam() {
    st.phase = 'fill'; last = null;
    const left = cells.filter(c => !c.f); let i = 0;
    const tick = () => { for (let n = 0; n < 6 && i < left.length; n++, i++) stampFoam(left[i].x, left[i].y); kick(); if (i < left.length) setTimeout(tick, 16); else toRinse(); };
    tick();
  }
  function toRinse() {
    st.phase = 'rinse'; steps.foam.classList.add('done'); steps.foam.style.setProperty('--p', 1); steps.rinse.classList.add('on');
    live.textContent = 'Foamed. Now swipe again to rinse it off.';
    if (!st.rinseDemo && !RM) { st.rinseDemo = true; demo([[150, 300], [420, 286], [700, 270]], 700); }
  }
  function finishRinse() {
    st.phase = 'shine'; last = null; steps.rinse.classList.add('done'); steps.rinse.style.setProperty('--p', 1); steps.shine.classList.add('on');
    const t0 = performance.now();
    anim = now => {
      const p = Math.min(1, (now - t0) / (RM ? 1 : 1500));
      st.dirtA = st.foamA = Math.max(0, 1 - p / .35);
      st.shine = p < .3 ? -1 : (p - .3) / .7;
      steps.shine.style.setProperty('--p', p.toFixed(3));
      if (p >= .5 && !st.sparkled && !RM) { st.sparkled = true; [[300, 250], [560, 190], [780, 336], [880, 240], [140, 280]].forEach(([x, y], k) => parts.push({ t: 's', x, y, l: -k * .08, L: .7 })); }
      if (p >= 1) { anim = null; done(); }
    };
    kick();
  }
  function done() {
    st.done = true; st.shine = -1; steps.shine.classList.add('done');
    live.textContent = 'Brand new. That is what we do to the real thing.';
    const d = $('.stage-done'); d.hidden = false; requestAnimationFrame(() => d.classList.add('in'));
  }
  let anim = null;
  function reset() {
    cells.forEach(c => { c.f = 0; c.r = 0; });
    foam.g.clearRect(0, 0, DW, DH); beads.g.clearRect(0, 0, DW, DH); paintDirt(dirt.g);
    Object.assign(st, { phase: 'foam', foamP: 0, rinseP: 0, dirtA: 1, foamA: 1, shine: -1, done: false, sparkled: false });
    Object.values(steps).forEach(s => { s.classList.remove('on', 'done'); s.style.removeProperty('--p'); }); steps.foam.classList.add('on');
    const d = $('.stage-done'); d.classList.remove('in'); setTimeout(() => { if (!st.done) d.hidden = true; }, 400);
    live.textContent = 'Fresh grime. Swipe to foam it.'; parts = []; draw();
  }
  $('#bayAgain').addEventListener('click', reset);

  // the ghost nozzle demos a swipe once, so nobody has to guess
  function demo(pts, dur) {
    const t0 = performance.now(); let prev = null;
    ghost = { x: pts[0][0], y: pts[0][1] };
    anim = now => {
      if (st.interacted && st.phase === 'foam') { ghost = null; anim = null; return; }
      const p = Math.min(1, (now - t0) / dur), seg = p * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), q = seg - i;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q + Math.sin(p * 9) * 8;
      ghost = { x, y }; if (st.phase === 'foam' || st.phase === 'rinse') { queue.push(prev ? [prev[0], prev[1], x, y] : [x, y, x, y]); prev = [x, y]; flush(); }
      if (p >= 1) { ghost = null; anim = null; }
    };
    kick();
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  let tPrev = 0;
  const times = window.__bayTimes = [];
  function frame(now) {
    raf = 0; const dt = Math.min(.05, tPrev ? (now - tPrev) / 1000 : .016); tPrev = now;
    const t0 = performance.now();
    if (anim) anim(now);
    flush();
    for (const p of parts) { p.l += dt; if (p.t !== 's') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.t === 'w' ? 900 : -10) * dt; } }
    parts = parts.filter(p => p.l < p.L);
    draw();
    times.push(performance.now() - t0); if (times.length > 600) times.shift();
    if (anim || parts.length || queue.length) raf = requestAnimationFrame(frame); else tPrev = 0;
  }
  function draw() {
    if (!clean) return;
    const W = cv.width, H = cv.height, s = st.s;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const dw = DW * s, dh = DH * s;
    ctx.drawImage(clean, st.ox, st.oy, dw, dh);
    if (st.dirtA > 0) { ctx.globalAlpha = st.dirtA; ctx.drawImage(dirt, st.ox, st.oy, dw, dh); }
    if (st.foamA > 0) { ctx.globalAlpha = st.foamA; ctx.drawImage(foam, st.ox, st.oy, dw, dh); }
    ctx.globalAlpha = 1; ctx.drawImage(beads, st.ox, st.oy, dw, dh);
    ctx.setTransform(s, 0, 0, s, st.ox, st.oy);
    if (st.shine >= 0) {
      ctx.save(); ctx.clip(ALL); const x = -200 + st.shine * 1400;
      const g = ctx.createLinearGradient(x - 140, 0, x + 140, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.transform(1, 0, -.35, 1, 0, 0); ctx.fillRect(x - 140 + 100, 120, 280, 300); ctx.restore();
    }
    for (const p of parts) {
      const a = Math.max(0, 1 - p.l / p.L);
      if (p.t === 'w') { ctx.strokeStyle = `rgba(214,236,255,${(a * .9).toFixed(2)})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); ctx.stroke(); }
      else if (p.t === 'b') { ctx.strokeStyle = `rgba(255,255,255,${(a * .85).toFixed(2)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.t === 's' && p.l > 0) { const z = 18 * Math.sin(Math.PI * Math.min(1, p.l / p.L)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(p.x, p.y - z); ctx.quadraticCurveTo(p.x, p.y, p.x + z * .7, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + z); ctx.quadraticCurveTo(p.x, p.y, p.x - z * .7, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - z); ctx.fill(); }
    }
    if (ghost) {
      const col = st.phase === 'rinse' ? '159,211,255' : '255,255,255';
      const g = ctx.createRadialGradient(ghost.x, ghost.y, 2, ghost.x, ghost.y, 34); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(.35, `rgba(${col},.35)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ghost.x, ghost.y, 34, 0, 7); ctx.fill();
    }
  }

  // input: mouse paints on hover, touch and pen paint on a sideways swipe (vertical swipes still scroll the page)
  cv.addEventListener('pointerdown', e => { st.interacted = true; ghost = null; last = null; const [x, y] = toDesign(e); if (e.pointerType !== 'mouse') cv.setPointerCapture(e.pointerId); stroke(x, y); });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && !e.buttons && e.pressure === 0) return;
    st.interacted = true;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach(ev => { const [x, y] = toDesign(ev); stroke(x, y); });
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { last = null; }));

  new ResizeObserver(() => size()).observe(stage);
  const start = () => {
    size();
    new IntersectionObserver(es => {
      st.visible = es[0].isIntersecting;
      if (st.visible && !st.demoed && !RM) { st.demoed = true; autoT = setTimeout(() => { if (!st.interacted) demo([[120, 300], [380, 250], [620, 222], [880, 262]], 1200); }, 500); }
    }, { threshold: .55 }).observe(stage);
  };
  (document.fonts && document.fonts.load ? document.fonts.load('italic 900 34px Saira').catch(() => {}) : Promise.resolve()).then(start);
  return { st, reset, cells };
})();
window.__bay = Bay;

/* ---------- 6. services and reels ---------- */
$('#svcRail').innerHTML = C.services.map((s, i) => `
  <article class="card" style="--d:${(i * .09).toFixed(2)}s">
    <img src="${esc(s.photo)}" alt="${esc(s.alt)}" width="720" height="540" loading="lazy" decoding="async">
    <div class="card-b"><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p>
      <div class="price"><span>Price</span><a class="btn btn-red mag" href="#book" data-svc="${esc(s.id)}">Get a quote</a></div></div>
  </article>`).join('');
$('#wallRail').innerHTML = C.work.map((w, i) => `
  <a class="rtile" href="${esc(w.url)}" target="_blank" rel="noopener" style="--d:${(i * .08).toFixed(2)}s" aria-label="${esc(w.make)} reel on Instagram">
    <video muted playsinline loop preload="none" poster="${esc(w.poster)}"><source src="${esc(w.video)}" type="video/mp4"></video>
    <span class="play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5l7 4.5-7 4.5z" fill="#fff"/></svg></span>
    <span class="lab"><b>${esc(w.make)}</b><span>${esc(w.line)}</span></span>
  </a>`).join('');
UI.rail($('#svcRail'), $('#svcDots'));
UI.rail($('#wallRail'), $('#wallDots'));
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rail').forEach(r => io.observe(r));
  if (RM) return;
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target.querySelector('video'); if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .6 });
  $$('.rtile').forEach(t => vio.observe(t));
})();

/* ---------- 7. booking: chips, photos (stay on the phone), message, hand-offs ---------- */
(() => {
  const SV = [['interior', 'Interior'], ['exterior', 'Exterior'], ['full', 'Full detail']];
  const VH = ['Sedan', 'Coupe', 'SUV', 'Truck', 'Minivan'];
  const chip = (name, val, label) => `<label class="chip"><input type="radio" name="${name}" value="${esc(val)}"><span>${esc(label)}</span></label>`;
  $('#fSvc').innerHTML = SV.map(([v, l]) => chip('svc', v, l)).join('');
  $('#fVeh').innerHTML = VH.map(v => chip('veh', v, v)).join('');
  const form = $('#bookForm'), pics = $('#fPics'), thumbs = $('#thumbs'), err = $('#fErr'), prev = $('#msgPrev'), shareB = $('#sendShare');
  const dIn = $('#fDate'); try { dIn.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); } catch (e) {}
  let files = [];
  const val = n => { const x = form.querySelector(`input[name=${n}]:checked`); return x ? x.value : ''; };
  const svcLabel = { interior: 'Interior', exterior: 'Exterior', full: 'Full detail (inside and out)' };
  const day = () => { if (!dIn.value) return ''; const d = new Date(dIn.value + 'T12:00'); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
  function msg() {
    const L = ['Hi A2! I want to book a detail.'];
    if (val('svc')) L.push('Service: ' + svcLabel[val('svc')]);
    if (val('veh')) L.push('Vehicle: ' + val('veh'));
    if (day()) L.push('Day: ' + day());
    if ($('#fArea').value.trim()) L.push('Area: ' + $('#fArea').value.trim());
    if ($('#fName').value.trim()) L.push('Name: ' + $('#fName').value.trim());
    if (files.length) L.push(`I'll send ${files.length} photo${files.length > 1 ? 's' : ''} of the car.`);
    L.push('What would it cost?');
    return L.join('\n');
  }
  const sms = (n, body) => `sms:${n}?&body=${encodeURIComponent(body)}`;
  function refresh() {
    const m = msg(); prev.textContent = m;
    $('#sendText2').href = sms(C.phone2, m);
    const canFiles = files.length && navigator.canShare && (() => { try { return navigator.canShare({ files }); } catch (e) { return false; } })();
    shareB.hidden = !canFiles;
  }
  form.addEventListener('input', refresh); form.addEventListener('change', refresh);
  pics.addEventListener('change', () => {
    [...pics.files].forEach(f => { if (f.type.startsWith('image/') && files.length < 8) files.push(f); });
    pics.value = ''; renderThumbs(); refresh();
  });
  function renderThumbs() {
    $$('img', thumbs).forEach(i => URL.revokeObjectURL(i.src));
    thumbs.innerHTML = files.map((f, i) => `<li><img src="${URL.createObjectURL(f)}" alt="Photo ${i + 1} of your car"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
  }
  thumbs.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; files.splice(+b.dataset.rm, 1); renderThumbs(); refresh(); });
  const check = () => {
    if (!val('svc')) return 'Pick interior, exterior or full detail.';
    if (!$('#fName').value.trim()) return 'Add your name so we know who is texting.';
    return '';
  };
  form.addEventListener('submit', e => {
    e.preventDefault(); const bad = check(); err.textContent = bad;
    if (bad) { (val('svc') ? $('#fName') : form.querySelector('input[name=svc]')).focus(); return; }
    location.href = sms(C.phone, msg());
    if (files.length) UI.toast('Attach your photos in the text, then send it.', 4200);
  });
  shareB.addEventListener('click', () => { navigator.share({ files, text: msg(), title: 'A2 Mobile Detailing' }).catch(() => {}); });
  $('#sendDm').addEventListener('click', () => { try { navigator.clipboard.writeText(msg()); UI.toast('Message copied. Paste it in the DM.', 3600); } catch (e) {} });
  $$('[data-svc]').forEach(a => a.addEventListener('click', () => { const r = form.querySelector(`input[name=svc][value="${a.dataset.svc}"]`); if (r) { r.checked = true; refresh(); } }));
  $('#barText').href = sms(C.phone, 'Hi A2! I want a quote for a detail.');
  refresh();
})();

/* ---------- 8. magnetic buttons (fine pointers), bar, reveals ---------- */
if (FINE && !RM) {
  document.addEventListener('pointermove', e => {
    const m = e.target.closest && e.target.closest('.mag'); if (!m) return;
    const r = m.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
    m.style.transform = `translate(${(dx * 10).toFixed(1)}px,${(dy * 8).toFixed(1)}px)`;
    if (!m.__mag) { m.__mag = 1; m.addEventListener('pointerleave', () => { m.style.transform = ''; }); }
  }, { passive: true });
}
// in-page links glide (instant with reduced motion); the sticky nav is accounted for by scroll-margin
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
