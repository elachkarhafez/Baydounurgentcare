/* REMagine Sleep Center. Concept: the page is one night in their sleep lab, because a sleep study reads a night stage by stage.
   The three waves of their logo become the signals they record, and they slow, deepen and quicken as you scroll to morning. */
const { Sign, UI } = Prime, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAVY = '#182845', TEAL = '#00A5B6', GLOW = '#4080D0';

/* 1. the opening: the waves wash in and draw themselves, fill, sway like water, REM lands bold, agine rises,
   sleep centers follows, a few night stars drift up, the sign glows, a light sweep, then it settles into the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: {
    label: 'REMagine Sleep Centers',
    colors: { mark: '#ffffff', rem: '#ffffff', agine: '#ffffff', sub: TEAL },
    glowColors: { mark: GLOW, rem: GLOW, agine: GLOW, sub: TEAL },
    glass: false, hot: false, strokeColor: '#ffffff', strokeWidth: 1.6
  },
  exit: 'fade',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .75, stagger: .1, order: 'y' },
    { type: 'fill', target: 'mark', at: .55, stagger: .08, order: 'y' },
    { type: 'custom', at: .7, run: (ctx, b) => {
        const P = ctx.S.parts, sway = [[0, 0], [7, -1.5], [-5, 1], [3, 0], [0, 0]];
        ['w2', 'w3'].forEach((id, k) => {
          const g = P[id] && P[id].g; if (!g) return;
          ctx.animate(g, sway.map(([x, y]) => ({ transform: `translate(${k ? -x : x}px,${y}px)` })), { at: b.at + k * .08, dur: 1.1, ease: 'ease-in-out' });
        });
        return b.at + 1.2;
      } },
    { type: 'pop', target: 'rem', at: .8, stagger: .07, from: .6, over: 1.08 },
    { type: 'rise', target: 'agine', at: 1.0, stagger: .05, dy: 14 },
    { type: 'rise', target: 'sub', at: 1.25, stagger: .025, dy: 10 },
    { type: 'particles', from: 'mark', shape: 'star', count: 12, color: ['#ffffff', GLOW, TEAL], angle: -90, spread: 70, speed: 60, gravity: -20, size: 7, life: 1.3, dur: .7, opacity: .8, at: .9 },
    { type: 'sweep', at: 1.55 }
  ]
});

/* 2. hero: the logo's three waves breathing slowly behind the night sky */
function fit(cv, cap = 2) {
  const d = Math.min(devicePixelRatio || 1, cap), r = cv.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return { c: cv.getContext('2d'), w, h, d };
}
function whenVisible(el, fn) {
  let on = false, raf = 0;
  const loop = t => { fn(t / 1000); if (on && !RM()) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => {
    on = es[0].isIntersecting; cancelAnimationFrame(raf);
    if (on) raf = requestAnimationFrame(loop);
  }).observe(el);
  addEventListener('resize', () => fn(performance.now() / 1000));
}
const hcv = $('.hero-waves');
whenVisible(hcv, t => {
  const { c, w, h, d } = fit(hcv);
  c.clearRect(0, 0, w, h);
  const breath = .5 + .5 * Math.sin(t * 2 * Math.PI / 5.5);  // one slow breath every 5.5 s
  [[.2, GLOW, .5], [.42, TEAL, .4], [.64, '#ffffff', .18]].forEach(([yf, col, al], i) => {
    c.beginPath();
    const A = (10 + 16 * breath) * d * (1 - i * .15), base = h * yf;
    for (let x = 0; x <= w; x += 6 * d) {
      const y = base + A * Math.sin(x / (w / (2.2 + i * .4)) * 2 * Math.PI + t * .5 + i * 1.7);
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.strokeStyle = col; c.globalAlpha = al; c.lineWidth = 2.4 * d; c.lineCap = 'round'; c.stroke();
  });
  c.globalAlpha = 1;
});

/* 3. the night: scroll walks from lights-out to morning. The hypnogram steps between stages, and the three signals
   (brain activity, breathing, heart rate) take on that stage's rhythm. A drawing, not patient data. */
const night = $('#night'), pin = $('.night-pin'), scv = $('.sig'), copy = $('.stage-copy');
const W = 14, R = 44, L = 74, D = 104;   // hypnogram rows (Awake, REM, Light, Deep)
const PTS = [[0, W], [.15, W], [.16, L], [.27, L], [.28, D], [.3, D], [.31, L], [.40, L], [.41, D], [.58, D], [.59, L], [.61, L], [.62, R], [.80, R], [.81, L], [.83, L], [.84, W], [1, W]];
const d = PTS.map(([x, y], i) => (i ? 'L' : 'M') + (x * 1000).toFixed(0) + ' ' + y).join(' ');
$('.hyp-ghost').setAttribute('d', d); $('.hyp-line').setAttribute('d', d);
const levelAt = p => { let y = W; for (const [x, v] of PTS) { if (x <= p) y = v; else break; } return y; };
const STAGES = [
  ['Lights out', 'You come in for the evening in comfortable sleepwear. We place small sensors with adhesive pads, dim your private room and let you settle.'],
  ['Light sleep', 'As you drift off, the sensors send us your brain activity, eye movements, heart rate and breathing. The test is non-invasive, so all you have to do is sleep.'],
  ['Deep sleep', 'Your brain waves slow down and grow bigger. We keep monitoring while you sleep, so the data shows how you really sleep.'],
  ['<em>REM</em> sleep', 'Dreaming sleep. Your eyes move fast while your body stays still. It\'s the stage in our name, and a full study records it.'],
  ['Morning', 'Our sleep specialists go through the night\'s data and explain the diagnosis to you in clear terms. Then we plan your next steps together.']
];
// rhythm per level: brain (cycles across the screen, amplitude, roughness, spindles, sawtooth), breathing (cycles, amp, irregular), heart (beats)
const PRM = {
  [W]: { bf: 30, ba: .32, bn: .6, sp: 0, sw: 0, rf: 5, ra: .55, ri: .12, hf: 11 },
  [L]: { bf: 16, ba: .42, bn: .3, sp: 1, sw: 0, rf: 4, ra: .5, ri: .05, hf: 9.5 },
  [D]: { bf: 4, ba: .95, bn: .12, sp: 0, sw: 0, rf: 3.4, ra: .62, ri: 0, hf: 8.4 },
  [R]: { bf: 22, ba: .38, bn: .55, sp: 0, sw: 1, rf: 4.8, ra: .45, ri: .45, hf: 10.6 }
};
const cur = Object.assign({}, PRM[W]);
let prog = 0, stage = -1;
const range = () => night.offsetHeight - pin.offsetHeight;
function onScroll() {
  const r = night.getBoundingClientRect();
  prog = Math.min(1, Math.max(0, (56 - r.top) / Math.max(1, range())));
  const s = Math.min(4, Math.floor(prog * 5));
  $('.hyp-clip').setAttribute('width', (prog * 1000).toFixed(1));
  const hd = $('.hdot'), sv = $('.hyp-svg');
  hd.style.left = (prog * 100) + '%'; hd.style.top = (levelAt(prog) / 120 * sv.clientHeight) + 'px';
  night.classList.toggle('is-morning', prog > .86);
  if (s !== stage) {
    const first = stage < 0; stage = s;
    $$('.chips button').forEach((b, i) => b.setAttribute('aria-current', i === s ? 'true' : 'false'));
    $('[data-stage-n]').textContent = s + 1;
    const put = () => { $('[data-stage-t]').innerHTML = STAGES[s][0]; $('[data-stage-p]').textContent = STAGES[s][1]; copy.classList.remove('swap'); };
    if (first || RM()) put(); else { copy.classList.add('swap'); setTimeout(put, 220); }
  }
  if (RM()) drawSig(0);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
$$('.chips button').forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.go, top = night.getBoundingClientRect().top + scrollY - 56;
  scrollTo({ top: top + range() * (i + .5) / 5, behavior: RM() ? 'auto' : 'smooth' });
}));

const noise = (() => { const n = []; let v = 0; for (let i = 0; i < 2048; i++) { v = v * .82 + (Math.random() - .5) * .9; n.push(v); } return i => n[((i % 2048) + 2048) % 2048]; })();
const pulse = ph => { ph -= Math.floor(ph); return ph < .14 ? Math.sin(ph / .14 * Math.PI / 2) : ph < .42 ? Math.exp(-(ph - .14) * 6) + .16 * Math.sin((ph - .3) / .12 * Math.PI) * (ph > .3) : Math.exp(-(ph - .14) * 6); };
function drawSig(t) {
  const tgt = PRM[levelAt(prog)], k = RM() ? 1 : .06;
  for (const key in cur) cur[key] += (tgt[key] - cur[key]) * k;
  const { c, w, h, d: dp } = fit(scv), row = h / 3, P = cur, morning = night.classList.contains('is-morning');
  c.clearRect(0, 0, w, h);
  c.lineWidth = 2 * dp; c.lineJoin = 'round'; c.lineCap = 'round';
  const step = 3 * dp, sh = t * .12;   // the trace moves left like a live monitor
  const line = (i, col, fy) => {
    c.beginPath();
    for (let x = 0; x <= w; x += step) { const u = x / w; const y = row * i + row * .58 - fy(u) * row * .34; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = col; c.stroke();
  };
  line(0, morning ? NAVY : '#ffffff', u => {
    const a = (u + sh) * P.bf * 2 * Math.PI;
    let v = (1 - P.sw) * Math.sin(a) + P.sw * (((a / (2 * Math.PI)) % 1) * 2 - 1) * .8;
    v = v * (1 - P.bn) + noise(Math.floor((u + sh) * 420)) * P.bn * 1.4;
    const spin = P.sp * Math.max(0, Math.sin(((u + sh) * 1.6 % 1) * Math.PI * 6 - 4.5)) * Math.sin(a * 3.2) * .6;
    return (v + spin) * P.ba;
  });
  line(1, TEAL, u => {
    const a = (u + sh * .4) * P.rf * 2 * Math.PI;
    return Math.sin(a) * P.ra * (1 + P.ri * Math.sin(a * .37 + 1.3));
  });
  line(2, GLOW, u => (pulse((u + sh * .5) * P.hf) - .4) * 1.15);
}
whenVisible(scv, drawSig);
onScroll(); drawSig(0);

/* 4. rails, self-check, phone bar, reveals */
$$('[data-rail]').forEach(r => UI.rail(r, r.nextElementSibling && r.nextElementSibling.matches('[data-dots]') ? r.nextElementSibling : null));
const picks = $$('.pick button'), out = $('.check-out');
picks.forEach(b => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  out.hidden = !picks.some(x => x.getAttribute('aria-pressed') === 'true');
}));
UI.bar($('.bar'), '#closer, footer, .hero');
UI.reveal();
