/* ClearLux Cleaning: the page is a dusty black surface you wipe back to clear, because they're ClearLux and the logo is a gold ring on black. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = () => Math.min(devicePixelRatio || 1, 2);

/* their sparkle traces as a soft lens-flare blob; draw it crisp at the same spot instead */
(() => {
  const s = LOGO.parts.find(p => p.id === 'star'); if (!s) return;
  const [x0, y0, x1, y1] = s.bbox, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = (y1 - y0) * .62, h = r * 1.25, k = r * .1;
  s.d = `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + h} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - h} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
})();

/* 2. hero: dust drifting in a light beam over black; every few seconds a gold swirl runs the ring of the logo and pushes the dust out */
const heroDust = (() => {
  const cv = $('.hero-dust'), hero = $('.hero'), ctx = cv.getContext('2d');
  let W = 0, H = 0, motes = [], sweepA = -1, sweepT = 0, raf = 0, on = false, vis = true, last = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function size() {
    const r = hero.getBoundingClientRect(), d = DPR(); W = r.width; H = r.height;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(110, W * H / 5200));
    while (motes.length < n) motes.push(mote(true)); motes.length = n;
  }
  function mote(any) { return { x: rnd(0, W), y: any ? rnd(0, H) : -6, r: rnd(.6, 2.2), a: rnd(.12, .55), vx: rnd(-6, 6), vy: rnd(3, 11), ph: rnd(0, 6.28), gold: Math.random() < .35 }; }
  function ring() {
    const a = sign.querySelector('[data-id="arc"]'), hr = hero.getBoundingClientRect();
    if (!a) return null; const b = a.getBoundingClientRect();
    return { x: b.left - hr.left + b.width / 2, y: b.top - hr.top + b.height / 2, r: Math.max(b.width, b.height) / 2 };
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!vis) return;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    ctx.clearRect(0, 0, W, H);
    const R = ring();
    // the light beam
    const g = ctx.createLinearGradient(W * .15, 0, W * .65, H);
    g.addColorStop(0, 'rgba(246,219,142,0)'); g.addColorStop(.45, 'rgba(246,219,142,.055)'); g.addColorStop(1, 'rgba(246,219,142,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W * .2, 0); ctx.lineTo(W * .55, 0); ctx.lineTo(W * .95, H); ctx.lineTo(W * .45, H); ctx.fill();
    // the swirl: once every ~4.5 s a gold tail runs the ring
    sweepT += dt; if (sweepT > 4.5) { sweepT = 0; sweepA = 0; }
    if (sweepA >= 0 && R) {
      sweepA += dt * 4.2; const a1 = -2.2 + sweepA, rr = R.r * 1.06;
      for (let i = 0; i < 26; i++) {
        const s0 = a1 - i * .045; ctx.strokeStyle = `rgba(252,234,165,${(1 - i / 26) * .75 * Math.min(1, (6.6 - sweepA) / 1.2)})`; ctx.lineWidth = 2.4 - i * .07;
        ctx.beginPath(); ctx.arc(R.x, R.y, rr, s0 - .05, s0); ctx.stroke();
      }
      if (sweepA > 6.6) sweepA = -1;
    }
    for (const m of motes) {
      m.ph += dt; m.x += (m.vx + Math.sin(m.ph * .7) * 4) * dt; m.y += m.vy * dt;
      if (R && sweepA >= 0) { // pushed out along the swirl
        const dx = m.x - R.x, dy = m.y - R.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), head = -2.2 + sweepA;
        let da = ((ang - head) % 6.283 + 6.283) % 6.283; if (da > 3.14) da -= 6.283;
        if (d < R.r * 1.35 && Math.abs(da) < .5) { m.x += dx / d * 140 * dt; m.y += dy / d * 140 * dt; m.a *= .97; }
      }
      if (m.y > H + 6 || m.x < -10 || m.x > W + 10 || m.a < .04) Object.assign(m, mote(false));
      const tw = .6 + .4 * Math.sin(m.ph * 2);
      ctx.fillStyle = m.gold ? `rgba(246,219,142,${m.a * tw})` : `rgba(225,221,201,${m.a * tw * .8})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
    }
  }
  function start() {
    if (on) return; on = true; size(); addEventListener('resize', size);
    if (RM()) { frame(0); cancelAnimationFrame(raf); return; }
    new IntersectionObserver(es => vis = es[0].isIntersecting).observe(hero);
    sweepT = 3.6; raf = requestAnimationFrame(frame);
  }
  return { start };
})();
/* 1. the opening: the gold ring sweeps round and draws, dust gets pushed out of it, the script writes itself,
   CLEANING rises letter by letter, the sparkle glints, a shine crosses, and the curtain lifts as the logo settles into the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glass: false, hot: false, glowColors: { script: '#F6DB8E', ring: '#E0C16F', spark: '#FFF3C8' } },
  exit: 'lift',
  handoff: { at: 1.9, dur: .45 },
  beats: [
    { type: 'custom', at: 0, run: c => { c.animate(c.S.parts.arc.g, [{ rotate: '-75deg', scale: .92 }, { rotate: '0deg', scale: 1 }], { at: 0, dur: .95, ease: 'cubic-bezier(.2,.8,.2,1)' }); return .95; } },
    { type: 'trace', target: 'ring', at: 0, dur: .8 },
    { type: 'particles', from: 'arc', at: .05, dur: .7, shape: 'dot', count: 26, color: ['#A7A597', '#768272', '#E1DDC9'], opacity: .55, size: 3, speed: 90, spread: 360, life: .9, gravity: 0 },
    { type: 'fill', target: 'ring', at: .62, dur: .35 },
    { type: 'trace', target: 'script', at: .35, dur: .55, stagger: .16, order: 'list' },
    { type: 'fill', target: 'script', at: .8, dur: .35, stagger: .12, order: 'list' },
    { type: 'rise', target: 'caps', at: 1.12, dur: .4, stagger: .05, dy: 14 },
    { type: 'fill', target: 'caps', at: 1.12, dur: .3, stagger: .05 },
    { type: 'pop', target: 'spark', at: 1.42, dur: .45, from: 0, over: 1.5 },
    { type: 'custom', at: 1.42, run: c => { c.animate(c.S.parts.star.g, [{ rotate: '-90deg' }, { rotate: '0deg' }], { at: 1.42, dur: .6 }); return 2.02; } },
    { type: 'particles', from: 'star', at: 1.5, dur: .25, shape: 'star', count: 9, color: ['#FFF3C8', '#F6DB8E', '#E0C16F'], size: 7, speed: 70, life: .7, gravity: 0 },
    { type: 'sweep', at: 1.62, dur: .5 }
  ],
  onDone: () => { document.documentElement.classList.add('opened'); heroDust.start(); }
});


/* 3. the signature: pick a space, wipe it clear */
const G = 'class="ln"', F = 'class="fl"';
const SCENES = {
  home: { label: 'a living room', quote: 'Quote my home', svc: 'home', svg: `
    <path ${G} d="M0 246H400"/><ellipse ${F} cx="262" cy="262" rx="112" ry="13"/><ellipse ${G} cx="262" cy="262" rx="112" ry="13"/>
    <rect ${G} x="38" y="40" width="96" height="120" rx="3"/><path ${G} d="M86 40V160M38 100H134"/><path ${G} d="M30 34Q46 100 28 168M142 34Q126 100 144 168M24 34H148"/>
    <path ${G} d="M172 246V196Q172 182 186 182H338Q352 182 352 196V246"/><path ${G} d="M182 182V150Q182 136 196 136H328Q342 136 342 150V182"/>
    <path ${G} d="M162 246V200Q162 190 172 190M362 246V200Q362 190 352 190"/><path ${G} d="M262 136V182M196 206H328"/>
    <rect ${G} x="228" y="66" width="68" height="46" rx="2"/><path ${F} d="M234 104L252 84L266 98L276 88L290 104Z"/>
    <path ${G} d="M384 246V128M364 128H404L396 98H372Z"/><path ${F} d="M372 98H396L404 128H364Z"/>
    <path ${G} d="M62 246L67 214H101L106 246"/><path ${G} d="M84 214Q70 186 76 168M84 214Q94 184 108 174M84 214Q82 190 92 160M84 214Q66 200 56 190"/>` },
  office: { label: 'an office', quote: 'Quote my office', svc: 'office', svg: `
    <path ${G} d="M0 248H400"/><rect ${G} x="250" y="28" width="122" height="112" rx="3"/><path ${G} d="M250 44H372M250 60H372M250 76H372M250 92H372M250 108H372M250 124H372"/>
    <path ${G} d="M36 172H300M50 172V248M286 172V248"/><rect ${G} x="208" y="172" width="70" height="40"/><path ${G} d="M232 192H254"/>
    <rect ${G} x="104" y="92" width="116" height="70" rx="4"/><rect ${F} x="112" y="100" width="100" height="54"/><path ${G} d="M162 162V172M146 172H178"/>
    <rect ${G} x="66" y="148" width="18" height="24" rx="2"/><path ${G} d="M84 154Q94 156 84 166"/><path ${G} d="M75 142Q70 134 76 128M78 142Q84 134 80 126"/>
    <circle ${G} cx="78" cy="58" r="20"/><path ${G} d="M78 58V45M78 58L88 64"/>
    <path ${G} d="M308 204H366M360 204V146Q360 134 348 134H340M336 204V232M312 244L336 232L360 244"/><path ${F} d="M308 204H366V212H308Z"/>` },
  car: { label: 'a car interior', quote: 'Quote my car', svc: 'car', svg: `
    <path ${G} d="M18 40Q200 6 382 40L362 118Q200 102 38 118Z"/><path ${F} d="M18 40Q200 6 382 40L362 118Q200 102 38 118Z"/>
    <rect ${G} x="176" y="16" width="50" height="13" rx="6"/><path ${G} d="M201 29V40"/>
    <path ${G} d="M0 152Q200 120 400 152V176H0Z"/><rect ${G} x="246" y="128" width="54" height="30" rx="4"/><rect ${F} x="250" y="132" width="46" height="22"/>
    <rect ${G} x="206" y="138" width="30" height="12" rx="4"/><rect ${G} x="310" y="138" width="30" height="12" rx="4"/>
    <circle ${G} cx="118" cy="196" r="56"/><circle ${G} cx="118" cy="196" r="44"/><circle ${G} cx="118" cy="196" r="13"/><path ${G} d="M74 196H105M131 196H162M118 209V240"/>
    <path ${G} d="M234 176L218 300M332 176L348 300"/><circle ${G} cx="262" cy="250" r="15"/><circle ${G} cx="306" cy="250" r="15"/><circle ${F} cx="262" cy="250" r="9"/><circle ${F} cx="306" cy="250" r="9"/>
    <path ${G} d="M276 190V212M262 212H290"/>` },
  vendor: { label: 'a vendor booth', quote: 'Quote my booth', svc: 'vendor', svg: `
    <path ${G} d="M14 252H386"/><path ${G} d="M56 66L200 30L344 66Z"/><path ${F} d="M56 66L200 30L344 66Z"/>
    <path ${G} d="M56 66Q80 86 104 66Q128 86 152 66Q176 86 200 66Q224 86 248 66Q272 86 296 66Q320 86 344 66"/>
    <path ${G} d="M66 70V252M334 70V252"/><path ${G} d="M88 184H312V246H88Z"/><path ${F} d="M88 184H312V246H88Z"/><path ${G} d="M140 184V246M200 184V246M260 184V246"/>
    <rect ${G} x="104" y="152" width="34" height="32" rx="2"/><rect ${G} x="146" y="164" width="28" height="20" rx="2"/><path ${G} d="M226 184V160Q226 150 236 150H248Q258 150 258 160V184M230 150V142H254V150"/>
    <rect ${G} x="276" y="158" width="26" height="26" rx="13"/><rect ${G} x="150" y="96" width="100" height="36" rx="3"/><path ${G} d="M166 114H234"/>` }
};

const clear = (() => {
  const pane = $('#pane'), scene = $('#scene'), gc = $('#grime'), tc = $('#trail'), pad = $('#pad'), hint = $('#hint'), glints = $('#glints');
  const g = gc.getContext('2d'), t = tc.getContext('2d');
  const GX = 32, GY = 24; let grid, cleared = 0, done = false, W = 0, H = 0, key = 'home', seed = 1, demoed = false, trail = [], raf = 0, busy = false;
  const ringfg = $('#ringfg'), pct = $('#pct'), pctl = $('#pct-l'), btnAuto = $('#autoclean'), btnQ = $('#quoteThis');
  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function sizeCanvases() {
    const r = pane.getBoundingClientRect(), d = DPR(); W = r.width; H = r.height;
    for (const c of [gc, tc]) { c.width = Math.round(W * d); c.height = Math.round(H * d); c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
  }
  function paintGrime() {
    const r = rng(seed * 7919 + 13); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    // haze in their reel's grime colours
    g.fillStyle = 'rgba(89,96,91,.86)'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H, rr = (.25 + r() * .4) * W, gr = g.createRadialGradient(x, y, 0, x, y, rr);
      const c = i % 3 ? '167,165,151' : '118,130,114'; gr.addColorStop(0, `rgba(${c},.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    // dark smears
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(39,41,42,${.18 + r() * .2})`; g.lineWidth = 8 + r() * 22; g.beginPath(); const x = r() * W, y = r() * H; g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 160, y + (r() - .5) * 90, x + (r() - .5) * 220, y + (r() - .5) * 120); g.stroke(); }
    // cup rings
    for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(80,64,36,${.35 + r() * .2})`; g.lineWidth = 2 + r() * 2; g.beginPath(); g.ellipse(r() * W, r() * H, 16 + r() * 16, 14 + r() * 14, r() * 3, 0, 6.28 * (.75 + r() * .25)); g.stroke(); }
    // crumbs and specks
    for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, s = r() < .85 ? .6 + r() * 1.6 : 2 + r() * 3.5;
      g.fillStyle = r() < .5 ? `rgba(225,221,201,${.35 + r() * .5})` : `rgba(39,41,42,${.4 + r() * .4})`;
      g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + r(), d = s * (.6 + r() * .5); k ? g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) : g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
    // a fine noise of dust
    const n = g.getImageData(0, 0, gc.width, gc.height), D = n.data;
    for (let i = 0; i < D.length; i += 4) { const v = (r() - .5) * 26; D[i] += v; D[i + 1] += v; D[i + 2] += v; }
    g.putImageData(n, 0, 0);
  }
  function reset(k) {
    key = k; seed++; done = false; cleared = 0; grid = new Uint8Array(GX * GY);
    pane.classList.remove('done'); glints.innerHTML = ''; trail = [];
    scene.innerHTML = `<svg viewBox="0 0 400 300" aria-hidden="true">${SCENES[k].svg}</svg>`;
    pane.setAttribute('aria-label', `A dusty drawing of ${SCENES[k].label}. Rub it or press Clean it for me to clear it.`);
    btnQ.textContent = SCENES[k].quote; btnQ.hidden = true; btnAuto.hidden = false;
    sizeCanvases(); paintGrime(); t.clearRect(0, 0, W, H); paint();
  }
  function paint() {
    const p = Math.round(cleared / (GX * GY) * 100), shown = done ? 100 : Math.min(99, Math.round(p / .72));
    ringfg.style.strokeDashoffset = (113.1 * (1 - shown / 100)).toFixed(1);
    pct.textContent = shown + '%'; pctl.textContent = done ? 'clear. Spotless.' : 'clear';
  }
  function wipe(x, y, r) {
    g.globalCompositeOperation = 'destination-out';
    const gr = g.createRadialGradient(x, y, r * .35, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    const cx = W / GX, cy = H / GY, rr = r * .8;
    for (let j = Math.max(0, Math.floor((y - rr) / cy)); j <= Math.min(GY - 1, Math.floor((y + rr) / cy)); j++)
      for (let i = Math.max(0, Math.floor((x - rr) / cx)); i <= Math.min(GX - 1, Math.floor((x + rr) / cx)); i++) {
        const k = j * GX + i; if (!grid[k] && Math.hypot((i + .5) * cx - x, (j + .5) * cy - y) < rr) { grid[k] = 1; cleared++; }
      }
  }
  let lp = null;
  function stroke(x, y) {
    const r = Math.max(22, W * .075);
    if (lp) { const d = Math.hypot(x - lp.x, y - lp.y), n = Math.ceil(d / (r * .3)); for (let i = 1; i <= n; i++) wipe(lp.x + (x - lp.x) * i / n, lp.y + (y - lp.y) * i / n, r); }
    else wipe(x, y, r);
    lp = { x, y }; trail.push({ x, y, t: performance.now() }); if (!raf) raf = requestAnimationFrame(drawTrail);
    paint(); if (!done && cleared / (GX * GY) >= .72) finish();
  }
  function drawTrail() {
    raf = 0; const now = performance.now(); t.clearRect(0, 0, W, H);
    trail = trail.filter(p => now - p.t < 520);
    for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], life = 1 - (now - b.t) / 520;
      t.strokeStyle = `rgba(252,234,165,${life * .8})`; t.lineWidth = 1 + life * 2.4; t.lineCap = 'round'; t.beginPath(); t.moveTo(a.x, a.y); t.lineTo(b.x, b.y); t.stroke(); }
    if (trail.length) raf = requestAnimationFrame(drawTrail);
  }
  function glint(n) {
    for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.left = (12 + Math.random() * 76) + '%'; e.style.top = (14 + Math.random() * 66) + '%'; e.style.animationDelay = (i * .12) + 's'; glints.appendChild(e); }
  }
  function finish() {
    done = true; pane.classList.add('done'); paint(); glint(RM() ? 0 : 6);
    btnQ.hidden = false; btnAuto.hidden = true; hint.classList.add('off');
  }
  // pointer
  const pos = e => { const r = pane.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  pane.addEventListener('pointerdown', e => { if (busy) return; pane.setPointerCapture(e.pointerId); lp = null; hint.classList.add('off'); stroke(...pos(e)); });
  pane.addEventListener('pointermove', e => { if (busy || !pane.hasPointerCapture(e.pointerId)) return; stroke(...pos(e)); });
  pane.addEventListener('pointerup', () => lp = null);
  pane.addEventListener('pointercancel', () => lp = null);
  // the pad plays a path: the first look demos a small spiral, Clean it for me runs the whole panel
  function run(path, dur, then) {
    if (busy) return; busy = true; lp = null; pad.classList.add('on');
    const t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / dur), [x, y] = path(k);
      pad.style.transform = `translate(${x}px,${y}px)`; stroke(x, y);
      if (k < 1 && !(done && then === 'stop')) requestAnimationFrame(step);
      else { busy = false; lp = null; pad.classList.remove('on'); then === 'demo' && !done && (hint.textContent = 'Your turn. Rub it.', hint.classList.remove('off')); }
    })(t0);
  }
  const spiral = k => { const a = k * 6.283 * 2.2, r = (.06 + k * .22) * Math.min(W, H); return [W * .5 + Math.cos(a) * r * 1.3, H * .5 + Math.sin(a) * r]; };
  const sweep = k => { const rows = 5, rk = k * rows, row = Math.min(rows - 1, Math.floor(rk)), f = rk - row, x = row % 2 ? 1 - f : f; return [W * (.06 + x * .88), H * (.1 + row / (rows - 1) * .8)]; };
  btnAuto.addEventListener('click', () => { if (RM()) { for (let k = 0; k <= 1; k += .004) stroke(...sweep(k)); lp = null; if (!done) finish(); return; } run(sweep, 1900, 'stop'); });
  btnQ.addEventListener('click', () => quote.preset(SCENES[key].svc));
  $$('.tabs [data-space]').forEach(b => b.addEventListener('click', () => {
    $$('.tabs [data-space]').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    reset(b.dataset.space); hint.textContent = 'Rub to clear it'; hint.classList.remove('off');
  }));
  let rw = 0; addEventListener('resize', () => { const w = pane.getBoundingClientRect().width; if (Math.abs(w - rw) > 40) { rw = w; reset(key); } });
  reset('home'); rw = W;
  if (!RM()) new IntersectionObserver((es, io) => { if (es[0].isIntersecting && !demoed) { demoed = true; io.disconnect(); setTimeout(() => run(spiral, 1500, 'demo'), 450); } }, { threshold: .6 }).observe(pane);
  return { reset };
})();

/* 4. car packages */
const money = n => '$' + n;
$('#pkrail').innerHTML = C.packages.map((p, i) => `
  <article class="pk${i === 0 ? ' feat' : ''}">
    <div class="pk-top"><h3>${p.name}</h3><span class="pk-price">${money(p.price)}</span></div>
    <p class="pk-lead">${p.lead}</p>
    <ul>${p.list.map(x => `<li>${x}</li>`).join('')}</ul>
    <button class="btn btn-small ${i === 0 ? 'btn-gold' : 'btn-line'}" type="button" data-pack="${p.id}">Quote ${p.name}</button>
  </article>`).join('');
UI.rail($('#pkrail'), $('#pkdots'));
$$('[data-pack]').forEach(b => b.addEventListener('click', () => quote.preset('car', b.dataset.pack)));

/* the reel, through Instagram's public embed, loaded only when asked */
const reel = $('#reel');
$('#watch').addEventListener('click', () => {
  if (!$('#reel-frame').firstChild) $('#reel-frame').innerHTML = '<iframe src="https://www.instagram.com/reel/DgdCraFHBkL/embed/" title="ClearLux Cleaning reel on Instagram" loading="lazy" allowfullscreen></iframe>';
  reel.hidden = false; document.documentElement.classList.add('pr-modal'); $('#reel-x').focus();
});
const closeReel = () => { reel.hidden = true; document.documentElement.classList.remove('pr-modal'); $('#watch').focus(); };
$('#reel-x').addEventListener('click', closeReel);
reel.addEventListener('click', e => { if (e.target === reel) closeReel(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !reel.hidden) closeReel(); });

/* 5. the quote: becomes an IG DM (copied), a text, or a share with the photos on phones */
const quote = (() => {
  const form = $('#qform'), msgEl = $('#q-msg'), files = [];
  const SVC = { home: 'Home cleaning', office: 'Office / commercial cleaning', car: 'Car detailing', vendor: 'Vendor services' };
  const SIZE = {
    home: { label: 'How big is the place?', opts: ['Studio / 1 bed', '2 bed', '3 bed', '4+ bed'] },
    office: { label: 'About how big?', opts: ['Under 1,000 sq ft', '1,000 to 3,000 sq ft', '3,000+ sq ft', 'Not sure'] },
    car: { label: 'What are we cleaning?', opts: ['Car', 'SUV', 'Truck', 'Van'] },
    vendor: { label: "What's the setup?", text: 'e.g. food truck, market booth, event tables' }
  };
  const val = () => (form.querySelector('[name=svc]:checked') || {}).value || '';
  const pick = n => (form.querySelector(`[name=${n}]:checked`) || {}).value || '';
  const chips = (name, opts) => opts.map(o => `<label class="chip"><input type="radio" name="${name}" value="${o}"><span>${o}</span></label>`).join('');
  $('#pack-chips').innerHTML = chips('pack', [...C.packages.map(p => `${p.name} $${p.price}`), 'Not sure']);
  function fields() {
    const s = val(), S = SIZE[s];
    $('#f-size').hidden = !S; $('#f-pack').hidden = s !== 'car';
    if (S && $('#f-size').dataset.for !== s) {
      $('#f-size').dataset.for = s; $('#size-l').textContent = S.label;
      $('#size-chips').innerHTML = S.opts ? chips('size', S.opts) : ''; $('#size-chips').hidden = !S.opts;
      $('#size-text').hidden = !S.text; $('#size-text').placeholder = S.text || ''; $('#size-text').value = '';
    }
  }
  function message() {
    const s = val(), L = ['Hi ClearLux! Quote request from your website:'];
    if (s) L.push('Service: ' + SVC[s]);
    const size = s === 'vendor' ? $('#size-text').value.trim() : pick('size'); if (size) L.push((s === 'car' ? 'Vehicle: ' : s === 'vendor' ? 'Setup: ' : 'Size: ') + size);
    if (s === 'car' && pick('pack')) L.push('Package: ' + pick('pack'));
    const d = $('#q-date').value; if (d) { const dt = new Date(d + 'T12:00'); L.push('Day: ' + dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })); }
    const a = $('#q-area').value.trim(); if (a) L.push('Area: ' + a);
    const n = $('#q-name').value.trim(); if (n) L.push('Name: ' + n);
    const no = $('#q-note').value.trim(); if (no) L.push('Note: ' + no);
    if (files.length) L.push(`I have ${files.length} photo${files.length > 1 ? 's' : ''} to send you.`);
    return L.join('\n');
  }
  function update() {
    fields(); const m = message(); msgEl.textContent = m;
    $('#send-sms').href = 'sms:' + C.phone + '?&body=' + encodeURIComponent(m);
    $('#send-share').hidden = !(files.length && navigator.canShare && navigator.canShare({ files }));
  }
  function check() {
    const okS = !!val(), okN = !!$('#q-name').value.trim();
    $('#err-svc').hidden = okS; $('#err-name').hidden = okN; $('#q-name').setAttribute('aria-invalid', okN ? 'false' : 'true');
    if (!okS) $('#svc-chips input').focus(); else if (!okN) $('#q-name').focus();
    return okS && okN;
  }
  function copy(text) {
    try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch (e) { }
    try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => { }); } catch (e) { }
  }
  form.addEventListener('input', update); form.addEventListener('change', update);
  $('#q-date').min = new Date().toISOString().slice(0, 10);
  $('#q-photos').addEventListener('change', e => {
    for (const f of e.target.files) if (f.type.startsWith('image/') && files.length < 10) files.push(f);
    e.target.value = ''; thumbs(); update();
  });
  function thumbs() {
    $$('#thumbs img').forEach(i => URL.revokeObjectURL(i.src));
    $('#thumbs').innerHTML = files.map((f, i) => `<li><img src="${URL.createObjectURL(f)}" alt="Photo ${i + 1}"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
  }
  $('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; files.splice(+b.dataset.rm, 1); thumbs(); update(); });
  $('#send-ig').addEventListener('click', () => {
    if (!check()) return; const m = message(); copy(m);
    UI.toast(files.length ? 'Message copied. Paste it in our DMs, then attach your photos.' : 'Message copied. Paste it in our DMs.', 3600);
    window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
  });
  $('#send-sms').addEventListener('click', e => { if (!check()) e.preventDefault(); else if (files.length) UI.toast('Attach your photos in the text before you send.', 3600); });
  $('#send-share').addEventListener('click', async () => {
    if (!check()) return; const m = message(); copy(m);
    try { await navigator.share({ files, text: m, title: 'Quote request for ClearLux Cleaning' }); } catch (e) { }
  });
  function preset(s, pack) {
    const r = form.querySelector(`[name=svc][value=${s}]`); if (r) r.checked = true; update();
    if (pack) { const p = C.packages.find(x => x.id === pack); const c = p && form.querySelector(`[name=pack][value="${p.name} $${p.price}"]`); if (c) c.checked = true; update(); }
    $('#quote').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
  }
  update();
  return { preset };
})();

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
