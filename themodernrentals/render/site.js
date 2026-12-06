/* The Modern Rentals: the page lets visitors use the pieces the way their guests do. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
const ease = { out: t => 1 - Math.pow(1 - t, 3), back: t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
function tween(dur, fn, ef) { return new Promise(res => { const t0 = performance.now(); const f = now => { const t = Math.min(1, (now - t0) / dur); fn((ef || ease.out)(t), t); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); }
const seen = (node, fn, th) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: th || .45 }); io.observe(node); };

/* the traced mark (ring + MR) for the nav and the bar front */
function markSvg(cls) {
  const ps = LOGO.parts.filter(p => p.group === 'mark');
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg class="${cls || ''}" viewBox="${b[0] - 4} ${b[1] - 4} ${b[2] - b[0] + 8} ${b[3] - b[1] + 8}" aria-hidden="true">${ps.map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('')}</svg>`;
}
$('.brand-mark').innerHTML = markSvg();

/* 1. the opening: gold line draws the ring and MR, the letters rise, the rules grow, mist lifts, the drapes part */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#B38E49', strokeWidth: 2.2 },
  exit: 'split',
  handoff: { at: 2.05, dur: .6 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .95, ease: 'cubic-bezier(.6,0,.3,1)' },
    { type: 'trace', target: 'mr', at: .12, dur: .8 },
    { type: 'fill', target: 'mark', at: .78 },
    { type: 'particles', from: 'mr', shape: 'dot', count: 26, color: ['#CFB38A', '#FFFDF8', '#B38E49'], angle: -90, spread: 2.2, speed: 60, gravity: -30, size: 5, life: 1.5, at: .8, dur: .9, opacity: .8 },
    { type: 'rise', target: 'the', at: .95, stagger: .07, dy: 22 },
    { type: 'rise', target: 'modern', at: 1.06, stagger: .06, dy: 30 },
    { type: 'custom', at: 1.3, run(c, b) {
      ['ruleL', 'ruleR'].forEach((id, k) => {
        const g = c.S.parts[id] && c.S.parts[id].g; if (!g) return;
        g.style.transformOrigin = k ? '0% 50%' : '100% 50%';
        c.animate(g, [{ scale: '0 1', opacity: 0 }, { scale: '1 1', opacity: 1 }], { at: b.at, dur: .55, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      return b.at + .55;
    } },
    { type: 'rise', target: 'rentals', at: 1.36, stagger: .04, dy: 14 },
    { type: 'rise', target: 'tag', at: 1.62, dy: 8 },
    { type: 'sweep', at: 1.62 },
    { type: 'particles', from: 'ring', shape: 'star', count: 7, color: ['#CFB38A', '#FFFFFF'], speed: 40, gravity: 0, size: 9, life: .7, at: 1.75, dur: .25 }
  ],
  onDone: () => { document.documentElement.classList.add('ready'); }
});

/* nav hairline */
const nav = $('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });

/* 2. hero fan of their real photos */
(function fan() {
  const cards = $$('.fan .card'), cap = $('.fan-cap span'), caps = ['Leave a message…', 'Scent From Heaven', 'Floor to ceiling', 'The telephone booth'];
  let i = 0, timer;
  const set = () => cards.forEach((c, k) => { const d = (k - i + cards.length) % cards.length; c.dataset.pos = d === 0 ? 'c' : d === 1 ? 'r' : d === cards.length - 1 ? 'l' : 'b'; });
  const next = () => { i = (i + 1) % cards.length; set(); cap.classList.add('out'); setTimeout(() => { cap.textContent = caps[i]; cap.classList.remove('out'); }, 420); };
  set();
  if (RM) return;
  const run = () => { clearInterval(timer); timer = setInterval(() => { if (!document.hidden) next(); }, 3400); };
  cards.forEach((c, k) => c.addEventListener('click', () => { if (c.dataset.pos !== 'c') { i = k; set(); cap.textContent = caps[i]; run(); } }));
  run();
})();

/* sound: muted until the visitor turns it on */
const Snd = { on: false, ctx: null, nodes: [] };
Snd.ac = () => { if (!Snd.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) Snd.ctx = new A(); } if (Snd.ctx && Snd.ctx.state === 'suspended') Snd.ctx.resume(); return Snd.ctx; };
Snd.tone = (freqs, dur, vol, at) => {
  if (!Snd.on) return; const a = Snd.ac(); if (!a) return;
  const t = a.currentTime + (at || 0), g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .05, t + .02); g.gain.setValueAtTime(vol || .05, t + dur - .05); g.gain.linearRampToValueAtTime(0, t + dur); g.connect(a.destination);
  freqs.forEach(f => { const o = a.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + .02); Snd.nodes.push(o); });
};
Snd.click = () => { if (!Snd.on) return; const a = Snd.ac(); if (!a) return; const b = a.createBuffer(1, 600, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6); const s = a.createBufferSource(), g = a.createGain(); g.gain.value = .25; s.buffer = b; s.connect(g); g.connect(a.destination); s.start(); };
Snd.stop = () => { Snd.nodes.forEach(o => { try { o.stop(); } catch (e) { } }); Snd.nodes = []; };
const soundBtn = $('#sound');
soundBtn.addEventListener('click', () => { Snd.on = !Snd.on; soundBtn.setAttribute('aria-pressed', Snd.on); soundBtn.textContent = Snd.on ? 'Sound on' : 'Sound off'; if (Snd.on) { Snd.ac(); Snd.tone([880], .12, .04); } else Snd.stop(); });

/* 3. the audio guestbook phone */
(function phone() {
  const svg = $('#phoneSvg'), hs = $('#handset'), cord = $('#cord'), wheel = $('#wheel'), cap = $('#pcap'), dialedEl = $('#dialed'), saved = $('#saved'), wave = $('#wave');
  const CX = 160, CY = 164, HR = 35, STOP = 50, ang = k => -20 - (k - 1) * 28, need = k => STOP - ang(k);
  /* wheel with ten finger holes, digits underneath */
  let d = `M${CX - 48} ${CY}a48 48 0 1 0 96 0a48 48 0 1 0 -96 0Z`;
  const dg = $('#digits');
  for (let k = 1; k <= 10; k++) {
    const a = ang(k) * Math.PI / 180, x = CX + HR * Math.cos(a), y = CY + HR * Math.sin(a);
    d += `M${(x - 7.5).toFixed(2)} ${y.toFixed(2)}a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z`;
    el('text', { x: x.toFixed(2), y: y.toFixed(2) }, dg).textContent = k % 10;
  }
  $('#wheelPath').setAttribute('d', d);

  let lifted = false, busy = false, rot = 0, digits = '', msgs = 0, recording = false;
  const H0 = { x: 0, y: 0, r: 0 }, H1 = { x: -14, y: -66, r: -16 };
  const coil = (x0, y0, x1, y1) => { const n = 9, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; let p = `M${x0} ${y0}`; for (let i = 1; i <= n * 2; i++) { const t = i / (n * 2), s = (i % 2 ? 1 : -1) * 5; p += `Q${(x0 + dx * (t - .5 / (n * 2)) + nx * s).toFixed(1)} ${(y0 + dy * (t - .5 / (n * 2)) + ny * s).toFixed(1)} ${(x0 + dx * t).toFixed(1)} ${(y0 + dy * t).toFixed(1)}`; } return p; };
  const endOf = h => { const r = h.r * Math.PI / 180, px = 86 - 160, py = 88 - 78; return [160 + h.x + px * Math.cos(r) - py * Math.sin(r), 78 + h.y + px * Math.sin(r) + py * Math.cos(r)]; };
  const pose = h => { hs.style.transform = `translate(${h.x}px,${h.y}px) rotate(${h.r}deg)`; const e = endOf(h); cord.setAttribute('d', coil(64, 200, e[0], e[1])); };
  pose(H0);
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, r: a.r + (b.r - a.r) * t });
  const say = html => { cap.innerHTML = html; };
  const ring = on => svg.classList.toggle('ringing', on);

  async function lift() {
    if (lifted || busy) return; busy = true; ring(false); clearTimeout(ringT); Snd.stop();
    await tween(RM ? 1 : 650, t => pose(lerp(H0, H1, t)), ease.back);
    lifted = true; busy = false; hs.setAttribute('aria-label', 'Hang up the receiver');
    Snd.tone([350, 440], 2.4, .035);
    say('Dial tone. At your event, guests hear <em>your greeting</em> next.');
  }
  async function hang() {
    if (!lifted || busy) return; busy = true; Snd.stop(); recording = false;
    await tween(RM ? 1 : 520, t => pose(lerp(H1, H0, t)), ease.out);
    Snd.click(); lifted = false; busy = false; hs.setAttribute('aria-label', 'Lift the receiver');
  }
  hs.addEventListener('click', () => lifted ? (hang(), say('Hung up. Lift it again any time.')) : lift());
  hs.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hs.click(); } });

  /* rotary dial: drag a hole round to the finger stop, or tap a hole */
  const pt = e => { const m = svg.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
  const angAt = (x, y) => Math.atan2(y - CY, x - CX) * 180 / Math.PI;
  let drag = null;
  const setRot = r => { rot = r; wheel.style.transform = `rotate(${r}deg)`; };
  async function release(k, full) {
    const from = rot, ms = RM ? 1 : Math.max(220, from * 2.6);
    let lastTick = from;
    await tween(ms, t => { const r = from * (1 - t); if (lastTick - r > 28) { Snd.click(); lastTick = r; } setRot(r); }, t => t);
    setRot(0);
    if (full) {
      digits = (digits + (k % 10)).slice(-10);
      dialedEl.textContent = 'Dialed ' + digits.replace(/(\d{3})(?=\d)/g, '$1 ');
      if (!lifted) say('Lift the receiver first, then dial. Or just press <em>Leave a message</em>.');
      else say(digits.length < 3 ? 'Keep going. Guests never have to dial at a real event, they just pick up.' : 'Nice dialing. Now press <em>Leave a message</em>.');
    }
  }
  wheel.addEventListener('pointerdown', e => {
    if (busy) return; const [x, y] = pt(e), a = angAt(x, y), dist = Math.hypot(x - CX, y - CY);
    if (dist < 20 || dist > 52) return;
    let best = 1, bd = 1e9; for (let k = 1; k <= 10; k++) { const dd = Math.abs(((a - ang(k)) % 360 + 540) % 360 - 180); if (dd < bd) { bd = dd; best = k; } }
    if (bd > 16) return;
    e.preventDefault(); wheel.setPointerCapture(e.pointerId);
    drag = { k: best, a0: a, last: a, acc: 0, moved: false };
  });
  wheel.addEventListener('pointermove', e => {
    if (!drag) return; const [x, y] = pt(e), a = angAt(x, y); let da = ((a - drag.last) % 360 + 540) % 360 - 180; drag.last = a;
    drag.acc = Math.max(0, Math.min(need(drag.k), drag.acc + da)); if (drag.acc > 4) drag.moved = true; setRot(drag.acc);
  });
  const up = async () => {
    if (!drag) return; const dr = drag; drag = null;
    if (!dr.moved) { busy = true; const n = need(dr.k); await tween(RM ? 1 : n * 2, t => setRot(n * t), ease.out); busy = false; return release(dr.k, true); }
    release(dr.k, dr.acc >= need(dr.k) - 10);
  };
  wheel.addEventListener('pointerup', up); wheel.addEventListener('pointercancel', up);
  wheel.addEventListener('keydown', async e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const k = 1 + Math.floor(Math.random() * 10), n = need(k); await tween(RM ? 1 : n * 2, t => setRot(n * t)); release(k, true); } });

  /* waveform */
  const g = wave.getContext('2d'); let amp = 0, phase = 0, raf = 0;
  const bars = 48, hist = new Float32Array(bars);
  function draw() {
    const W = wave.width, Hh = wave.height; g.clearRect(0, 0, W, Hh);
    phase += .16; const target = recording ? .35 + .65 * Math.abs(Math.sin(phase * .7) * Math.sin(phase * 1.9 + 1) + .25 * Math.sin(phase * 5.3)) : 0;
    amp += (target - amp) * .25; hist.copyWithin(0, 1); hist[bars - 1] = amp * (.55 + Math.random() * .45);
    const bw = W / bars;
    for (let i = 0; i < bars; i++) { const h = Math.max(3, hist[i] * Hh * .9); g.fillStyle = i > bars - 4 ? '#85683A' : '#B38E49'; g.globalAlpha = .35 + .65 * (i / bars); g.fillRect(i * bw + bw * .2, (Hh - h) / 2, bw * .6, h); }
    g.globalAlpha = 1;
    if (recording || hist.some(v => v > .01)) raf = requestAnimationFrame(draw); else { raf = 0; g.clearRect(0, 0, W, Hh); idle(); }
  }
  function idle() { const W = wave.width, Hh = wave.height, bw = W / bars; g.fillStyle = '#CFB38A'; for (let i = 0; i < bars; i++) g.fillRect(i * bw + bw * .2, Hh / 2 - 1.5, bw * .6, 3); }
  idle();
  const sleep = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 600) : ms));
  const lines = ['a sweet message', 'a funny story', 'some marriage advice'];
  const leave = $('#leave');
  leave.addEventListener('click', async () => {
    if (recording || busy) return;
    leave.disabled = true;
    if (!lifted) await lift();
    await sleep(500); Snd.stop();
    say('<em>Beep.</em> The guest talks after the tone.'); Snd.tone([1000], .35, .05);
    await sleep(450);
    recording = true; if (!raf) raf = requestAnimationFrame(draw);
    const kind = lines[msgs % lines.length], t0 = performance.now();
    const tick = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); say(`Recording <b>0:0${Math.min(s, 9)}</b>. Sample: ${kind}…`); }, 200);
    await sleep(3600);
    clearInterval(tick); recording = false;
    await hang();
    msgs++;
    say('Saved. The couple can play it back for years.');
    saved.innerHTML = `<b>${msgs}</b> message${msgs > 1 ? 's' : ''} in the guestbook so far`;
    if (saved.animate && !RM) saved.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
    leave.disabled = false; leave.textContent = 'Leave another';
  });

  /* it rings when you get there, and once more if nobody answers */
  let ringT;
  const startRing = () => { if (lifted) return; ring(true); Snd.tone([440, 480], 1.6, .03); ringT = setTimeout(() => { ring(false); if (!lifted) say('Tap the receiver to pick up.'); }, 2600); };
  if (!RM) seen($('.phone-stage'), () => setTimeout(startRing, 400)); else say('Tap the receiver to pick up.');
})();

/* 4. the perfume bar */
(function perfume() {
  const NOTES = [['Rose', '#D9A9A0'], ['Jasmine', '#EFE3B8'], ['Citrus', '#E9C76A'], ['Vanilla', '#E6D3B0'], ['Oud', '#7A5636'], ['White musk', '#DCD3CA']];
  const disp = $('#dispensers'), fx = $('#fx'), layers = $('#layers'), notesEl = $('#notes'), nameIn = $('#scentName'), printBtn = $('#print'), label = $('#label');
  $('#barMark').innerHTML = markSvg().replace('<svg', '<svg width="40" height="44" x="0" y="0"');
  const X = i => 22 + i * 54;
  NOTES.forEach(([n, c], i) => {
    const g = el('g', { class: 'disp', 'data-i': i, role: 'button', tabindex: '-1', 'aria-hidden': 'true' }, disp);
    el('rect', { x: X(i) + 7, y: 8, width: 26, height: 7, rx: 2, fill: 'url(#gGold)' }, g);
    el('rect', { class: 'glass', x: X(i) + 4, y: 14, width: 32, height: 64, rx: 7, fill: 'rgba(255,255,255,.7)', stroke: '#8D7C63', 'stroke-width': 1.2 }, g);
    el('rect', { class: 'liq', x: X(i) + 7, y: 30, width: 26, height: 45, rx: 5, fill: c, opacity: .85 }, g);
    el('path', { d: `M${X(i) + 11} 20v50`, stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: .7 }, g);
    el('rect', { x: X(i) + 16, y: 78, width: 8, height: 9, rx: 2, fill: 'url(#gGold)' }, g);
    g.addEventListener('click', () => pick(i));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'note'; b.style.setProperty('--c', c); b.setAttribute('aria-pressed', 'false'); b.innerHTML = `<i></i>${esc(n)}`;
    b.addEventListener('click', () => pick(i)); notesEl.appendChild(b);
  });
  let picks = [], printed = false;
  const chips = $$('.note', notesEl), dEls = $$('.disp', disp);
  const sync = () => {
    chips.forEach((b, i) => { const on = picks.includes(i); b.setAttribute('aria-pressed', on); b.disabled = !on && picks.length >= 3; });
    dEls.forEach((g, i) => g.classList.toggle('on', picks.includes(i)));
    const ready = picks.length === 3; nameIn.disabled = !ready; printBtn.disabled = !ready;
    nameIn.placeholder = ready ? 'Like "June Garden"' : `Pick ${3 - picks.length} more note${3 - picks.length === 1 ? '' : 's'}`;
  };
  const LH = 15, BOTTOM = 166;
  function pour(i) {
    const n = picks.length - 1, [, c] = NOTES[i], x0 = X(i) + 20, y0 = 88;
    const liq = dEls[i].querySelector('.liq'); liq.style.transform = 'scaleY(.82)'; setTimeout(() => liq.style.transform = '', 600);
    const r = el('rect', { x: 150, y: BOTTOM - LH * (n + 1), width: 60, height: LH + 1, fill: c }, layers);
    if (RM || !r.animate) return;
    r.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 700, delay: 380, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' });
    for (let k = 0; k < 4; k++) {
      const dr = el('circle', { cx: x0, cy: y0, r: 3.2 - k * .4, fill: c, stroke: 'rgba(133,104,58,.4)', 'stroke-width': .6 }, fx);
      const mx = (x0 + 180) / 2, dx = 180 - x0;
      const a = dr.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${(mx - x0)}px,${-6}px)`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px,${110 - y0 + 8}px)`, opacity: .2 }], { duration: 520, delay: k * 70, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' });
      a.onfinish = () => dr.remove();
    }
  }
  function pick(i) {
    if (printed) reset(true);
    const at = picks.indexOf(i);
    if (at >= 0) { picks.splice(at, 1); layers.textContent = ''; picks.forEach((p, n) => el('rect', { x: 150, y: BOTTOM - LH * (n + 1), width: 60, height: LH + 1, fill: NOTES[p][1] }, layers)); sync(); return; }
    if (picks.length >= 3) { UI.toast('Three notes is the limit. Tap one to swap it.'); return; }
    picks.push(i); pour(i); sync();
    if (picks.length === 3) setTimeout(() => { if (matchMedia('(pointer:fine)').matches) nameIn.focus({ preventScroll: true }); }, 900);
  }
  function printLabel() {
    if (picks.length < 3) return;
    const nm = nameIn.value.trim() || 'My Signature';
    $('#lName').textContent = nm; $('#lNotes').textContent = picks.map(p => NOTES[p][0]).join(' · ');
    label.classList.remove('on'); void label.offsetWidth; label.classList.add('on'); printed = true;
    Snd.tone([660], .08, .03); Snd.tone([880], .1, .03, .12);
  }
  printBtn.addEventListener('click', printLabel);
  nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); printLabel(); } });
  function spray() {
    if (RM) { UI.toast('Psst. Smells like a good party.'); return; }
    const bulb = $('#bulb'); bulb.animate([{ transform: 'scale(1)' }, { transform: 'scale(.7,.85)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
    for (let k = 0; k < 22; k++) {
      const p = el('circle', { cx: 172, cy: 103, r: 1 + Math.random() * 2.6, fill: k % 3 ? '#FFFDF8' : (picks.length ? NOTES[picks[k % picks.length]][1] : '#CFB38A'), opacity: .9 }, fx);
      const a = Math.PI + (Math.random() - .5) * .9, v = 50 + Math.random() * 90;
      const an = p.animate([{ transform: 'translate(0,0)', opacity: .95 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 18}px) scale(2.2)`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: Math.random() * 160, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
      an.onfinish = () => p.remove();
    }
  }
  $('#spray').addEventListener('click', spray);
  function reset(keepName) { picks = []; layers.textContent = ''; label.classList.remove('on'); printed = false; if (!keepName) nameIn.value = ''; sync(); }
  $('#reset').addEventListener('click', () => reset());
  sync();
  /* teach it: the first note pours by itself the first time the bar is on screen */
  seen($('.scent-stage'), () => setTimeout(() => { if (!picks.length) pick(0); }, RM ? 0 : 500), .5);
})();

/* 5. build your event + the inquiry */
const picked = new Set();
const ICON = { perfume: 'i-perfume', guestbook: 'i-phone', booth: 'i-booth', bar: 'i-bar', draping: 'i-draping' };
const tog = $('#toggles'), pcChips = $('#pcChips'), countEl = $('#count'), roomFx = $('#roomFx');
C.pieces.forEach(p => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tog'; b.dataset.p = p.id; b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<span class="ic"><svg aria-hidden="true"><use href="#${ICON[p.id]}"/></svg></span>${esc(p.short)}`;
  b.addEventListener('click', () => togglePiece(p.id)); tog.appendChild(b);
  const c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.dataset.p = p.id; c.setAttribute('aria-pressed', 'false'); c.textContent = p.short;
  c.addEventListener('click', () => togglePiece(p.id, true)); pcChips.appendChild(c);
});
function sparkle(p) {
  if (RM) return; const g = $(`.piece[data-p="${p}"]`); let bb; try { bb = g.getBBox(); } catch (e) { return; }
  for (let k = 0; k < 7; k++) {
    const x = bb.x + Math.random() * bb.width, y = bb.y + Math.random() * Math.min(bb.height, 120);
    const s = el('path', { d: `M${x} ${y - 5}L${x + 1.3} ${y - 1.3}L${x + 5} ${y}L${x + 1.3} ${y + 1.3}L${x} ${y + 5}L${x - 1.3} ${y + 1.3}L${x - 5} ${y}L${x - 1.3} ${y - 1.3}Z`, fill: k % 2 ? '#B38E49' : '#CFB38A' }, roomFx);
    s.style.transformBox = 'fill-box'; s.style.transformOrigin = '50% 50%';
    const a = s.animate([{ transform: 'scale(0) rotate(0)', opacity: 0 }, { transform: 'scale(1.2) rotate(45deg)', opacity: 1, offset: .4 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 800, delay: 250 + k * 60, easing: 'ease-out', fill: 'both' });
    a.onfinish = () => s.remove();
  }
}
function togglePiece(id, fromForm) {
  const on = !picked.has(id); on ? picked.add(id) : picked.delete(id);
  $(`.piece[data-p="${id}"]`).classList.toggle('on', on);
  $$(`[data-p="${id}"][aria-pressed]`).forEach(b => b.setAttribute('aria-pressed', on));
  if (on && !fromForm) sparkle(id);
  if (on && fromForm) $(`.piece[data-p="${id}"]`).classList.add('on');
  $('#roomEmpty').style.opacity = picked.size ? 0 : 1;
  countEl.textContent = picked.size ? `${picked.size} piece${picked.size > 1 ? 's' : ''} picked` : 'Nothing picked yet';
  updateMsg();
}
/* teach it: draping and the guestbook set themselves up when the room first shows */
seen($('.build-stage'), () => { if (picked.size) return; setTimeout(() => togglePiece('draping'), RM ? 0 : 300); setTimeout(() => togglePiece('guestbook'), RM ? 0 : 1000); }, .5);

/* inquiry */
let evType = '';
const evChips = $('#evChips');
C.events.forEach(t => { const c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.textContent = t; c.setAttribute('aria-pressed', 'false');
  c.addEventListener('click', () => { evType = evType === t ? '' : t; $$('.chip', evChips).forEach(x => x.setAttribute('aria-pressed', x.textContent === evType)); updateMsg(); }); evChips.appendChild(c); });
const F = id => $('#' + id).value.trim();
let photos = [];
const order = Order.create({ key: 'themodernrentals', name: C.name, items: [], channels: { ig: C.ig, email: C.email }, subject: '', format: () => message() });
function niceDate(v) { if (!v) return ''; const d = new Date(v + 'T12:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }); }
function message() {
  const pcs = C.pieces.filter(p => picked.has(p.id)).map(p => p.name);
  const L = ['Hi The Modern Rentals! Inquiry from your website:'];
  L.push('Event: ' + (evType || 'not sure yet'));
  L.push('Date: ' + (niceDate(F('fDate')) || 'not set yet'));
  if (F('fVenue')) L.push('Venue / city: ' + F('fVenue'));
  if (F('fGuests')) L.push('Guests: about ' + F('fGuests'));
  L.push('Pieces: ' + (pcs.length ? pcs.join(', ') : 'would love your suggestions'));
  if (F('fNotes')) L.push('Notes: ' + F('fNotes'));
  if (F('fName')) L.push('Name: ' + F('fName'));
  if (F('fPhone')) L.push('Phone: ' + F('fPhone'));
  if (photos.length) L.push(`I'm attaching ${photos.length} venue/inspiration photo${photos.length > 1 ? 's' : ''}.`);
  return L.join('\n');
}
const subject = () => 'Event inquiry' + (evType ? ': ' + evType : '') + (F('fDate') ? ' on ' + niceDate(F('fDate')) : '');
function updateMsg() {
  $('#msg').textContent = message();
  $('#sendEmail').href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(message().replace(/\n/g, '\r\n'));
  $('#err').textContent = '';
}
$('#inq').addEventListener('input', updateMsg);
const canFiles = f => { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: f })); } catch (e) { return false; } };
const thumbs = $('#thumbs'), shareBtn = $('#sendShare');
function drawThumbs() {
  thumbs.innerHTML = '';
  photos.forEach((p, i) => { const li = document.createElement('li'); li.innerHTML = `<img src="${p.url}" alt="Your photo ${i + 1}"><button type="button" aria-label="Remove photo ${i + 1}">×</button>`;
    li.querySelector('button').addEventListener('click', () => { URL.revokeObjectURL(p.url); photos.splice(i, 1); drawThumbs(); updateMsg(); }); thumbs.appendChild(li); });
  shareBtn.hidden = !(photos.length && canFiles(photos.map(p => p.file)));
}
$('#fPhotos').addEventListener('change', e => {
  [...e.target.files].filter(f => /^image\//.test(f.type)).slice(0, 10 - photos.length).forEach(f => photos.push({ file: f, url: URL.createObjectURL(f) }));
  e.target.value = ''; drawThumbs(); updateMsg();
});
function check() { if (!evType && !F('fDate') && !picked.size) { $('#err').textContent = 'Pick the event, a date or a piece first so we know what you need.'; return false; } return true; }
shareBtn.addEventListener('click', async () => { if (!check()) return; try { await navigator.share({ files: photos.map(p => p.file), title: subject(), text: message() }); } catch (e) { } });
$('#sendEmail').addEventListener('click', e => { if (!check()) { e.preventDefault(); return; } if (photos.length) UI.toast('Attach your photos in the email that opens.'); });
$('#sendDm').addEventListener('click', () => {
  if (!check()) return;
  const ok = Order.copy(message());
  UI.toast(ok ? 'Copied. Paste it in the DM' + (photos.length ? ' and attach your photos.' : '.') : 'Opening Instagram now');
  Order.open('https://ig.me/m/' + C.ig, true);
});
$('#toInquiry').addEventListener('click', () => updateMsg());
updateMsg();

/* page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.rail($('#railPhone'), $('#dotsPhone'));
UI.reveal();
