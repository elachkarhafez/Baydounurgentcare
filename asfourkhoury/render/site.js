/* ASFOUR: the page is the premiere of the Asfour movie. The engine gives the intro machinery; the beats, the trailer,
   the method, the poster and the slate are this site's own. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM, esc = UI.esc;
const LOGO = /*PARTS*/;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const DPR = Math.min(devicePixelRatio || 1, 1.5);
const ease = { out: 'cubic-bezier(.2,.7,.2,1)', slam: 'cubic-bezier(.55,0,.85,.3)', back: 'cubic-bezier(.2,.9,.3,1.3)' };
const anim = (el, kf, o) => el && el.animate ? el.animate(kf, Object.assign({ duration: 400, easing: ease.out, fill: 'both' }, o)) : null;
const shakeEl = (el, a = 6, d = 220) => !RM() && anim(el, [{ translate: '0 0' }, { translate: `${-a}px ${a * .5}px` }, { translate: `${a * .8}px ${-a * .4}px` }, { translate: `${-a * .4}px ${a * .3}px` }, { translate: '0 0' }], { duration: d, easing: 'linear', fill: 'none' });

/* ---------- sound: Web Audio only, muted until the visitor turns it on ---------- */
const Snd = (() => {
  let ctx = null, on = false, master = null;
  const btn = $('.snd');
  function init() {
    if (ctx) return;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
  }
  function noise(dur) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  const env = (g, t, a, peak, dur) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  const fx = {
    whoosh() {
      const t = ctx.currentTime, s = noise(.7), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(2800, t + .35); f.frequency.exponentialRampToValueAtTime(420, t + .65);
      env(g, t, .14, .55, .66); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + .7);
    },
    boom() {
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(36, t + .45);
      env(g, t, .004, .95, .55); o.connect(g).connect(master); o.start(t); o.stop(t + .58);
      const s = noise(.16), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
      f.type = 'lowpass'; f.frequency.value = 1100; env(g2, t, .002, .45, .15); s.connect(f).connect(g2).connect(master); s.start(t); s.stop(t + .17);
    },
    clang() {
      const t = ctx.currentTime;
      [523, 1187, 1903, 2711, 3420, 4480].forEach((fq, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i ? 'sine' : 'triangle'; o.frequency.value = fq * (1 + (Math.random() - .5) * .012);
        env(g, t, .002, .3 / (i + 1), 1.3 - i * .16); o.connect(g).connect(master); o.start(t); o.stop(t + 1.35);
      });
      const s = noise(.05), g = ctx.createGain(); env(g, t, .001, .4, .05); s.connect(g).connect(master); s.start(t); s.stop(t + .06);
    },
    clack() {
      const t = ctx.currentTime, s = noise(.08), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'highpass'; f.frequency.value = 1400; env(g, t, .001, .8, .07); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + .09);
      const o = ctx.createOscillator(), g2 = ctx.createGain(); o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(90, t + .08);
      env(g2, t, .001, .5, .1); o.connect(g2).connect(master); o.start(t); o.stop(t + .11);
    },
    ohh() {
      const t = ctx.currentTime;
      for (let v = 0; v < 8; v++) {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), base = 120 + Math.random() * 140;
        o.type = 'sawtooth'; o.frequency.setValueAtTime(base * 1.3, t); o.frequency.exponentialRampToValueAtTime(base * .78, t + 1.2);
        f.type = 'bandpass'; f.frequency.value = 520 + Math.random() * 260; f.Q.value = 5;
        env(g, t + v * .025, .2, .06, 1.35); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 1.45);
      }
    }
  };
  function play(n) { if (!on || !ctx) return; try { if (ctx.state === 'suspended') ctx.resume(); fx[n](); } catch (e) { } }
  btn.addEventListener('click', () => {
    init(); on = !!ctx && !on;
    btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
    if (on) play('clang');
  });
  function enable() {
    if (on) return; init(); on = !!ctx;
    btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
  }
  return { play, enable };
})();

/* his own call from the top of every reel: the whistle, then him saying ASFOUR. It starts with the intro. Phones block
   sound until a tap, so then a chip offers it and replays the intro from the top in sync. Tapping the title plays it too. */
const Call = (() => {
  let a = null, chip = null;
  const get = () => a || (a = Object.assign(new Audio('media/asfour-call.mp3'), { preload: 'auto' }));
  function play() { const x = get(); try { x.currentTime = 0; } catch (e) { } return x.play(); }
  function clear() { if (chip) { chip.remove(); chip = null; } }
  /* after the intro the chip stays a moment longer, then fades out */
  function linger() { const c = chip; if (!c) return; setTimeout(() => { if (chip !== c) return; c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = clear; }, 4000); }
  function offer() {
    const it = window.__intro; if (!it || it.done || chip) return;
    chip = document.createElement('button'); chip.type = 'button'; chip.className = 'i-call';
    chip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Tap for sound</span>';
    document.body.appendChild(chip);
    chip.addEventListener('click', () => {
      const it = window.__intro; clear(); Snd.enable();
      if (it && !it.done) { play().catch(() => { }); it.seek(0); it.play(); } else titleSlam();
    });
  }
  /* registered before the intro's own listener, so a tap on the chip doesn't count as a skip */
  addEventListener('pointerdown', e => { if (chip && chip.contains(e.target)) e.stopImmediatePropagation(); }, true);
  function start() { get(); play().catch(offer); return 0; }
  return { start, play, clear, linger };
})();

/* ---------- one full-screen canvas for fire bursts (runs only while sparks are alive) ---------- */
const FX = (() => {
  const cv = $('.fx'), cx = cv.getContext('2d'), COLS = ['#F2CD82', '#ECA954', '#DC7935', '#FFFFFF'];
  let W = 0, H = 0, P = [], raf = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  size(); addEventListener('resize', size);
  function burst(x, y, o = {}) {
    if (RM()) return;
    const n = o.n || 36, sp = o.spread != null ? o.spread : Math.PI * 2, a0 = o.angle != null ? o.angle : -Math.PI / 2;
    for (let i = 0; i < n; i++) {
      const a = a0 + (Math.random() - .5) * sp, v = (o.speed || 7) * (.35 + Math.random() * .8);
      P.push({ x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 26 + Math.random() * 30, r: 1 + Math.random() * 2.2, c: COLS[i % 4], spark: Math.random() < .6 });
    }
    if (P.length > 420) P.splice(0, P.length - 420);
    cv.hidden = false;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
    P = P.filter(p => ++p.life < p.max);
    for (const p of P) {
      const ox = p.x, oy = p.y, k = 1 - p.life / p.max;
      p.vx *= .965; p.vy = p.vy * .965 + .17; p.x += p.vx; p.y += p.vy;
      cx.globalAlpha = k; cx.strokeStyle = cx.fillStyle = p.c;
      if (p.spark) { cx.lineWidth = p.r; cx.beginPath(); cx.moveTo(ox - p.vx * 1.6, oy - p.vy * 1.6); cx.lineTo(p.x, p.y); cx.stroke(); }
      else { cx.beginPath(); cx.arc(p.x, p.y, p.r * (.6 + k), 0, 6.283); cx.fill(); }
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    if (P.length) raf = requestAnimationFrame(tick); else { cx.clearRect(0, 0, W, H); raf = 0; cv.hidden = true; }
  }
  cv.hidden = true;
  const at = (el, o = {}) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * (o.y != null ? o.y : .5), Object.assign({ w: r.width * .7, h: r.height * .25 }, o)); };
  return { burst, at };
})();

/* ---------- a soft glow sprite shared by the ember fields ---------- */
function glowSprite(stops) {
  const s = document.createElement('canvas'); s.width = s.height = 64;
  const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s;
}
const SPR = [
  glowSprite([[0, 'rgba(255,248,225,1)'], [.22, 'rgba(242,205,130,.95)'], [.55, 'rgba(236,169,84,.35)'], [1, 'rgba(220,121,53,0)']]),
  glowSprite([[0, 'rgba(255,214,150,1)'], [.3, 'rgba(236,169,84,.8)'], [.65, 'rgba(220,121,53,.3)'], [1, 'rgba(220,121,53,0)']]),
  glowSprite([[0, 'rgba(240,140,70,.95)'], [.35, 'rgba(220,121,53,.6)'], [.7, 'rgba(160,60,20,.22)'], [1, 'rgba(120,30,10,0)']])
];

/* ---------- drifting embers (hero + closer), paused off screen and in hidden tabs ---------- */
function embers(cv, o = {}) {
  if (!cv) return;
  const cx = cv.getContext('2d'), N = o.n || (innerWidth < 700 ? 44 : 84), P = [];
  let W = 1, H = 1, vis = false, raf = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  const spawn = (p, init) => Object.assign(p, { x: Math.random() * W, y: init ? Math.random() * H : H + 12, v: .25 + Math.random() * .85, s: 4 + Math.random() * 12, ph: Math.random() * 6.28, w: .4 + Math.random() * 1.2, a: .3 + Math.random() * .7, k: Math.floor(Math.random() * 3) });
  size(); for (let i = 0; i < N; i++) P.push(spawn({}, true));
  function draw(t) {
    cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      if (t) { p.y -= p.v; p.x += Math.sin(t * .001 * p.w + p.ph) * .35; if (p.y < -14) spawn(p); }
      const fl = .65 + .35 * Math.sin(t * .006 * p.w + p.ph * 3), top = Math.min(1, p.y / (H * .2 + 1));
      cx.globalAlpha = Math.max(0, p.a * fl * top); cx.drawImage(SPR[p.k], p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    cx.globalAlpha = 1;
  }
  const loop = t => { raf = 0; if (!vis || document.hidden) return; draw(t); raf = requestAnimationFrame(loop); };
  const kick = () => { if (vis && !raf && !RM() && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(cv);
  document.addEventListener('visibilitychange', kick);
  addEventListener('resize', () => { size(); if (RM()) draw(0); });
  if (RM()) draw(0);
}

/* =========================== THE TITLE SEQUENCE =========================== */
const sign = $('#sign');
const S = Sign.mount(sign, LOGO, {
  label: 'Asfour', glow: false, strokeColor: '#F2CD82', strokeWidth: 6,
  colors: { title: 'url(#gChrome)', chef: 'url(#gHat)', tools: 'url(#gSteel)', fire: 'url(#gFire)' }
});
(function chrome() {
  const NSS = 'http://www.w3.org/2000/svg';
  Object.values(S.parts).forEach(x => {
    const grp = x.p.group, href = x.core.getAttribute('href');
    if (grp === 'title' || grp === 'tools') x.core.setAttribute('fill-rule', 'evenodd');
    if (grp === 'title' || grp === 'chef') { x.core.setAttribute('stroke', '#05070F'); x.core.setAttribute('stroke-width', '4'); x.core.setAttribute('paint-order', 'stroke'); }
    if (grp !== 'title') return;
    for (let k = 5; k >= 1; k--) {
      const u = document.createElementNS(NSS, 'use');
      u.setAttribute('href', href); u.setAttribute('fill', 'url(#gExt)'); u.setAttribute('fill-rule', 'evenodd');
      u.setAttribute('transform', `translate(${(-k * 3.6).toFixed(1)} ${(k * 4.8).toFixed(1)})`);
      x.lit.insertBefore(u, x.core);
    }
  });
})();

const VB = LOGO.viewBox;
function stageBox() {
  const r = sign.getBoundingClientRect(), sw = Math.min(innerWidth * .9, 540);
  const s = Math.min(sw / r.width, innerHeight * .5 / r.height);
  return { w: r.width * s, h: r.height * s };
}
const shake = (c, at, a = 8) => c.animate(c.svg, [{ translate: '0px 0px' }, { translate: `${-a}px ${a * .6}px` }, { translate: `${a * .8}px ${-a * .5}px` }, { translate: `${-a * .4}px ${a * .3}px` }, { translate: '0px 0px' }], { at, dur: .2, ease: 'linear' });
const sparks = (c, from, at, n, i) => Sign.beats.particles(c, { from, shape: 'spark', count: n, color: ['#F2CD82', '#FFFFFF', '#ECA954'], at, dur: .06, speed: 1200, gravity: 1800, size: 30, life: .5, seed: i * 13 + 5 }, i);
/* the curtain halves get a burning edge only when they tear apart */
function edges(c, at) {
  document.querySelectorAll('.pr-ov i').forEach(i => { const e = document.createElement('b'); e.className = 'edge'; i.appendChild(e); c.animate(e, [{ opacity: 0 }, { opacity: 1 }], { at, dur: .12 }); });
  return at + .12;
}

function slam(c, id, at, i) {
  const x = c.S.parts[id]; if (!x) return at;
  c.animate(x.g, [
    { opacity: 0, scale: 3.4, translate: '0px -70px', easing: ease.slam },
    { opacity: 1, scale: .93, translate: '0px 8px', offset: .6, easing: 'ease-out' },
    { opacity: 1, scale: 1.05, translate: '0px -3px', offset: .8 },
    { opacity: 1, scale: 1, translate: '0px 0px' }], { at, dur: .3, ease: 'linear' });
  shake(c, at + .18, id === 'R' ? 16 : 9);
  const b = x.p.bbox; sparks(c, [(b[0] + b[2]) / 2, b[3] - 10], at + .18, 7, 40 + i);
  return at + .3;
}

/* fire erupting behind the letters: a canvas drawn from the intro clock, so seeking a frame shows the same fire */
function introFire(c, at, out) {
  const cv = document.createElement('canvas'); cv.className = 'i-fire'; document.body.appendChild(cv); c.temp(cv);
  const cx = cv.getContext('2d'), W = innerWidth, H = innerHeight, d = innerWidth < 700 ? Math.min(devicePixelRatio || 1, 1.25) : 1;
  cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0);
  const N = innerWidth < 700 ? 150 : 190, rnd = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(77), P = [];
  for (let i = 0; i < N; i++) {
    const burst = i < N * .3;
    P.push({ b: burst ? at + rnd() * .14 : at + .1 + rnd() * (out - at + .2), l: (burst ? .7 : .5) + rnd() * .6, fx: .03 + rnd() * .94, v: (burst ? 1.1 : .55) + rnd() * .7, s: .5 + rnd(), sw: rnd() * 6.28, k: rnd() });
  }
  const tb = VB, fx0 = (320 - tb[0]) / tb[2], fx1 = (1992 - tb[0]) / tb[2], fyb = (1005 - tb[1]) / tb[3];
  c.animate(cv, [{ opacity: 0 }, { opacity: 1 }], { at, dur: .2 });
  c.animate(cv, [{ opacity: 1 }, { opacity: 0 }], { at: out, dur: .5 });
  const frame = () => {
    if (!cv.isConnected) return;
    const t = window.__intro ? window.__intro.time : 0, r = sign.getBoundingClientRect();
    cx.clearRect(0, 0, W, H);
    if (t >= at - .02) {
      const x0 = r.left + r.width * fx0, x1 = r.left + r.width * fx1, yb = r.top + r.height * fyb, span = x1 - x0, hgt = r.height;
      const ramp = Math.min(1, (t - at) / .25) * (t > out ? Math.max(0, 1 - (t - out) / .5) : 1);
      const g = cx.createRadialGradient((x0 + x1) / 2, yb, 0, (x0 + x1) / 2, yb, span * .62);
      g.addColorStop(0, `rgba(242,160,80,${.55 * ramp})`); g.addColorStop(.45, `rgba(220,121,53,${.25 * ramp})`); g.addColorStop(1, 'rgba(220,121,53,0)');
      cx.fillStyle = g; cx.fillRect(x0 - span * .2, yb - span * .65, span * 1.4, span * 1.3);
      cx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        const age = t - p.b; if (age < 0 || age > p.l) continue;
        const k = age / p.l, x = x0 + span * p.fx + Math.sin(age * 7 + p.sw) * span * .014, y = yb - age * p.v * hgt * 1.15;
        const sz = hgt * (.2 + .26 * p.s) * (k < .15 ? k / .15 : 1 - (k - .15) * .85);
        cx.globalAlpha = Math.min(1, Math.max(0, (1 - k) * 1.15));
        cx.drawImage(SPR[k < .28 ? 0 : k < .6 ? 1 : 2], x - sz * .32, y - sz * .75, sz * .64, sz * 1.5);
        if (p.k < .25 && k > .3) { const e = hgt * .045; cx.drawImage(SPR[0], x + Math.sin(age * 13 + p.sw) * span * .03 - e / 2, y - hgt * .5 * k - e / 2, e, e); }
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return out + .5;
}

function swing(c, at) {
  const L = c.S.parts.spatL, R = c.S.parts.spatR;
  if (L) c.animate(L.g, [{ rotate: '-85deg', easing: 'cubic-bezier(.6,0,.9,.45)' }, { rotate: '9deg', offset: .78, easing: 'ease-out' }, { rotate: '0deg' }], { at, dur: .42, ease: 'linear' });
  if (R) c.animate(R.g, [{ rotate: '85deg', easing: 'cubic-bezier(.6,0,.9,.45)' }, { rotate: '-9deg', offset: .78, easing: 'ease-out' }, { rotate: '0deg' }], { at, dur: .42, ease: 'linear' });
  return at + .42;
}
function hatDrop(c, at) {
  ['hat', 'band'].forEach(id => { const x = c.S.parts[id]; if (x) c.animate(x.g, [{ translate: '0px -560px', easing: 'cubic-bezier(.5,0,.9,.4)' }, { translate: '0px 0px', offset: .62, easing: 'ease-out' }, { translate: '0px -46px', offset: .8, easing: 'ease-in' }, { translate: '0px 0px' }], { at, dur: .44, ease: 'linear' }); });
  return at + .44;
}
function stamp(c, at, out) {
  const el = document.createElement('div'), b = stageBox();
  el.className = 'i-stamp'; el.innerHTML = '<svg aria-hidden="true"><use href="#crown"/></svg><span>Al Malak</span>';
  el.style.top = Math.min(innerHeight - 60, innerHeight / 2 + b.h / 2 + 14) + 'px';
  document.body.appendChild(el); c.temp(el);
  c.animate(el, [{ opacity: 0, scale: 2.8, rotate: '-18deg', easing: ease.slam }, { opacity: 1, scale: .9, rotate: '-5deg', offset: .7 }, { opacity: 1, scale: 1, rotate: '-6deg' }], { at, dur: .26, ease: 'linear' });
  c.animate(el, [{ opacity: 1 }, { opacity: 0 }], { at: out, dur: .25 });
  shake(c, at + .18, 6);
  return at + .26;
}
function flare(c, at) {
  const el = document.createElement('div'); el.className = 'i-flare'; document.body.appendChild(el); c.temp(el);
  c.animate(el, [{ opacity: 0, translate: '-70vw 0' }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .7 }, { opacity: 0, translate: '70vw 0' }], { at, dur: .62, ease: 'cubic-bezier(.45,0,.35,1)' });
  return at + .62;
}

const SLAM = ['A', 'S', 'F', 'O', 'U', 'R'], T0 = .3, DT = .11, OUT = 2.32;
Sign.intro(sign, LOGO, {
  exit: 'split', stageWidth: Math.min(innerWidth * .9, 540), handoff: { at: OUT, dur: .62 }, skipLabel: 'Skip',
  beats: [
    { type: 'custom', at: 0, run: () => Call.start() },
    { type: 'particles', from: [(VB[0] + VB[2] / 2), VB[1] + VB[3] * .62], shape: 'spark', count: 30, color: ['#F2CD82', '#FFFFFF', '#ECA954'], at: .04, dur: .2, speed: 1500, gravity: 1600, size: 36, life: .6 },
    { type: 'custom', at: OUT, run: c => edges(c, OUT + .02) },
    ...SLAM.map((id, i) => ({ type: 'custom', at: T0 + i * DT, run: c => slam(c, id, T0 + i * DT, i) })),
    { type: 'custom', at: .98, run: c => introFire(c, .98, OUT) },
    { type: 'trace', target: ['spatL', 'spatR', 'hat', 'band'], at: 1.0, dur: .42, stagger: .03 },
    { type: 'custom', at: 1.0, run: c => swing(c, 1.0) },
    { type: 'sweep', at: 1.08, dur: .62 },
    { type: 'fill', target: 'tools', at: 1.36, dur: .14 },
    { type: 'custom', at: 1.37, run: c => { shake(c, 1.37, 12); sparks(c, [1012, 588], 1.37, 12, 90); sparks(c, [1378, 586], 1.37, 12, 91); return 1.6; } },
    { type: 'custom', at: 1.16, run: c => hatDrop(c, 1.16) },
    { type: 'fill', target: 'chef', at: 1.42, dur: .16 },
    { type: 'pop', target: 'flame', at: 1.56, dur: .36, from: 0, over: 1.35 },
    { type: 'particles', from: 'flame', shape: 'dot', count: 14, color: ['#F2CD82', '#ECA954', '#DC7935'], at: 1.6, dur: .5, angle: -90, spread: 70, speed: 380, gravity: -160, size: 9, life: .9 },
    { type: 'custom', at: 1.72, run: c => stamp(c, 1.72, OUT) },
    { type: 'custom', at: 1.98, run: c => flare(c, 1.98) }
  ],
  onDone: afterIntro
});

/* the title on the page: tap it for another slam */
function titleSlam() {
  Call.play().catch(() => { });
  if (RM()) return;
  SLAM.forEach((id, i) => { const x = S.parts[id]; x && x.g.animate([{ scale: 1, translate: '0px 0px' }, { scale: 1.16, translate: '0px -40px', offset: .4 }, { scale: .96, translate: '0px 6px', offset: .75 }, { scale: 1, translate: '0px 0px' }], { duration: 380, delay: i * 55, easing: 'ease-out' }); });
  const fl = S.parts.flame; fl && fl.g.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], { duration: 500, delay: 150, easing: 'ease-out' });
  setTimeout(() => { FX.at(sign, { n: 46, y: .8, speed: 8 }); shakeEl(sign, 5); Snd.play('boom'); }, 260);
}
sign.setAttribute('role', 'button'); sign.tabIndex = 0; sign.setAttribute('aria-label', 'Asfour title. Tap for a slam');
sign.addEventListener('click', titleSlam);
sign.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); titleSlam(); } });

/* ---------- box office numbers roll up like an odometer ---------- */
const odos = $$('[data-count]').map(dd => {
  const txt = dd.textContent.trim(); dd.setAttribute('aria-label', txt); dd.textContent = '';
  const cols = [];
  [...txt].forEach((ch, i) => {
    if (/\d/.test(ch)) {
      const w = document.createElement('span'); w.className = 'odo'; w.setAttribute('aria-hidden', 'true');
      const col = document.createElement('i'); col.style.setProperty('--od', (i * .12) + 's');
      col.innerHTML = '0123456789'.split('').map(n => `<b>${n}</b>`).join('');
      w.appendChild(col); dd.appendChild(w); cols.push([col, +ch]);
    } else { const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); s.textContent = ch; dd.appendChild(s); }
  });
  return cols;
});
function rollNumbers() { odos.forEach(cols => cols.forEach(([col, n]) => { col.style.transform = `translateY(${-n}em)`; })); }

/* ---------- hero parallax: pointer on desktop, tilt where the browser allows it without a prompt, idle drift ---------- */
(function parallax() {
  const hero = $('.hero'), layers = $$('[data-depth]', hero).map(el => [el, +el.dataset.depth]);
  if (RM() || !layers.length) return;
  let tx = 0, ty = 0, x = 0, y = 0, vis = true, raf = 0;
  const loop = t => {
    raf = 0; if (!vis || document.hidden) return;
    const ix = Math.sin(t * .0004) * .25, iy = Math.cos(t * .00033) * .2;
    x += (tx + ix - x) * .06; y += (ty + iy - y) * .06;
    for (const [el, d] of layers) el.style.transform = `translate3d(${(x * d * 16).toFixed(2)}px,${(y * d * 11).toFixed(2)}px,0)`;
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (vis && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
  if (FINE) hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(hero);
  document.addEventListener('visibilitychange', kick);
  kick();
})();

/* =========================== NOW SHOWING: the trailer player =========================== */
const Player = (() => {
  const root = $('.player'), screen = $('.screen', root), video = $('video', screen), bars = $$('.bars i', screen), chap = $('.chap', screen);
  const prog = $('.prog', screen), strip = $('.strip', root), pp = $('.pp', screen), N = C.scenes.length, DUR = 6400;
  let cur = -1, playing = !RM(), vis = false, busy = false, timer = null, started = false;
  prog.innerHTML = C.scenes.map(() => '<li><i></i></li>').join('');
  strip.innerHTML = C.scenes.map((s, i) => `<button type="button" role="tab" aria-selected="false" aria-label="Scene ${i + 1}: ${esc(s.title)}"><img src="media/clip-${i + 1}.webp" alt="" loading="lazy" width="480" height="640"><span>${i + 1}</span></button>`).join('');
  const thumbs = [...strip.children], segs = [...prog.children];
  $('.tag-list').innerHTML = C.tags.map(t => `<span${/[؀-ۿ]/.test(t) ? ' dir="rtl" lang="ar"' : ''}>${esc(t)}</span>`).join('');
  pp.classList.toggle('paused', !playing);

  function meta(i) {
    const s = C.scenes[i];
    $('.sc-no', root).textContent = `Scene ${i + 1} of ${N}`;
    $('.sc-title', root).textContent = s.title;
    $('.sc-stat', root).textContent = s.stat + (s.src === 'S' ? ' on his reels grid' : ' on the post');
    $('.sc-desc', root).textContent = s.desc;
    $('.sc-cap', root).textContent = s.caption ? 'In his caption: ' + s.caption : '';
    const w = $('.sc-watch', root); w.href = `https://www.instagram.com/p/${s.code}/`; w.setAttribute('aria-label', `Watch ${s.title} on Instagram`);
    thumbs.forEach((b, j) => b.setAttribute('aria-selected', j === i ? 'true' : 'false'));
    const tb = thumbs[i]; strip.scrollTo({ left: tb.offsetLeft - strip.clientWidth / 2 + tb.offsetWidth / 2, behavior: RM() ? 'auto' : 'smooth' });
    segs.forEach((li, j) => li.classList.toggle('done', j < i));
  }
  function setClip(i) {
    video.poster = `media/clip-${i + 1}.webp`;
    if (RM()) { video.removeAttribute('src'); video.load(); return; }
    video.src = `media/clip-${i + 1}.mp4`;
    if (vis && playing) video.play().catch(() => { });
  }
  function runTimer() {
    if (timer) timer.cancel();
    const i = $('i', segs[cur]); if (!i) return;
    timer = i.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, easing: 'linear', fill: 'forwards' });
    timer.onfinish = () => { if (playing && vis) go(cur + 1); };
    if (!playing || !vis) timer.pause();
  }
  function go(n, opt = {}) {
    if (busy && !opt.force) return;
    n = (n + N) % N;
    const first = cur < 0; cur = n;
    if (RM() || (first && !opt.show)) { meta(n); setClip(n); runTimer(); return; }
    busy = true; Snd.play('whoosh');
    bars.forEach(b => anim(b, [{ transform: 'scaleY(.12)' }, { transform: 'scaleY(1)' }], { duration: 260, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' }));
    setTimeout(() => {
      meta(n); setClip(n);
      $('small', chap).textContent = `Scene ${n + 1}`; $('b', chap).textContent = C.scenes[n].title;
      anim(chap, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1250, easing: 'linear', fill: 'none' });
      anim($('b', chap), [{ transform: 'scale(1.9)', letterSpacing: '.3em', opacity: 0 }, { transform: 'scale(.96)', letterSpacing: '0em', opacity: 1, offset: .7 }, { transform: 'scale(1)', letterSpacing: '0em', opacity: 1 }], { duration: 300, easing: ease.slam, fill: 'none' });
      anim($('small', chap), [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 120, fill: 'none' });
      shakeEl(screen, 7); Snd.play('boom');
      setTimeout(() => FX.at(screen, { n: 34, y: .55, speed: 7 }), 160);
    }, 270);
    setTimeout(() => bars.forEach(b => anim(b, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.12)' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' })), 1080);
    setTimeout(() => { busy = false; runTimer(); }, 1500);
  }
  function setPlaying(v) {
    playing = v; pp.classList.toggle('paused', !v); pp.setAttribute('aria-label', v ? 'Pause the trailer' : 'Play the trailer');
    if (v && vis) { if (!RM() && !video.getAttribute('src')) setClip(cur); video.play().catch(() => { }); timer && timer.play(); }
    else { video.pause(); timer && timer.pause(); }
  }
  thumbs.forEach((b, i) => b.addEventListener('click', () => go(i, { force: true, show: true })));
  pp.addEventListener('click', () => setPlaying(!playing));
  let x0 = null;
  screen.addEventListener('pointerdown', e => { x0 = e.clientX; });
  screen.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), { force: true, show: true }); });
  strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + N) % N; go(n, { force: true, show: true }); thumbs[n].focus(); } });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
    if (vis && !started) { started = true; go(0, { show: !RM() }); return; }
    if (vis && playing) { video.play().catch(() => { }); timer && timer.play(); } else { video.pause(); timer && timer.pause(); }
  }, { threshold: .45 }).observe(screen);
  meta(0); video.poster = 'media/clip-1.webp';
  return { go, start: () => { started = true; setTimeout(() => go(0, { force: true, show: true }), 450); } };
})();
$$('[data-trailer]').forEach(a => a.addEventListener('click', () => Player.start()));

/* =========================== EAT IT MY WAY =========================== */
(function method() {
  const root = $('.m-stage'), photo = $('.m-photo', root), imgs = $$('.m-img', root), stampEl = $('.m-stamp', root), fin = $('.m-final', root);
  const line = $('.m-line', root), count = $('.m-count', root), dots = $('.m-dots', root), next = $('.m-next', root), tEl = $('.m-t', root), K = C.steps.length;
  let step = -1, flip = 0, seen = false;
  dots.innerHTML = C.steps.map((s, i) => `<button type="button" role="tab" aria-selected="false" aria-label="Move ${i + 1}"></button>`).join('');
  const D = [...dots.children];
  function show(i, quiet) {
    step = i; const s = C.steps[i], img = imgs[flip ^= 1], old = imgs[flip ^ 1];
    img.src = `media/step-${i + 1}.webp`; img.alt = `Move ${i + 1}, frame from his mezza reel at ${s.t}`;
    const land = () => {
      old.classList.remove('show'); img.classList.add('show');
      if (!RM() && !quiet) {
        anim(img, [{ transform: 'scale(1.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, fill: 'none' });
        anim(stampEl, [{ transform: 'scale(2.6) rotate(-18deg)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: ease.slam, fill: 'none' });
        setTimeout(() => { shakeEl(photo, 6); FX.at(photo, { n: 30, y: .2, w: photo.offsetWidth * .3, speed: 6.5 }); Snd.play('boom'); }, 200);
        anim(line, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 120, fill: 'backwards' });
      }
    };
    (img.decode ? img.decode() : Promise.resolve()).then(land, land);
    $('b', stampEl).textContent = i + 1;
    count.textContent = `Move ${i + 1} of ${K}`; line.textContent = s.line; tEl.textContent = `Scene 1 · ${s.t}`;
    D.forEach((b, j) => b.setAttribute('aria-selected', j === i ? 'true' : 'false'));
    next.textContent = i === K - 1 ? 'Run it back' : 'Next move';
    fin.getAnimations().forEach(a => a.cancel());
    if (i === K - 1 && !RM() && !quiet) setTimeout(() => {
      anim(fin, [{ opacity: 0, transform: 'scale(3)' }, { opacity: 1, transform: 'scale(.94)', offset: .55 }, { opacity: 1, transform: 'scale(1)', offset: .7 }, { opacity: 1, transform: 'scale(1)', offset: .9 }, { opacity: 0, transform: 'scale(1.05)' }], { duration: 2200, easing: 'ease-out', fill: 'none' });
      setTimeout(() => { FX.at(photo, { n: 90, y: .5, speed: 10 }); shakeEl(photo, 10, 300); Snd.play('ohh'); }, 300);
    }, 450);
  }
  next.addEventListener('click', () => { next.classList.remove('pulse'); show(step < K - 1 ? step + 1 : 0); });
  D.forEach((b, i) => b.addEventListener('click', () => { next.classList.remove('pulse'); show(i); }));
  let sx = null;
  photo.addEventListener('pointerdown', e => { sx = e.clientX; });
  photo.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { next.classList.remove('pulse'); show((step + (dx < 0 ? 1 : -1) + K) % K); } });
  show(0, true);
  new IntersectionObserver(es => {
    if (!es[0].isIntersecting || seen) return; seen = true;
    for (let i = 2; i <= K; i++) { const im = new Image(); im.src = `media/step-${i}.webp`; }
    if (!RM()) { setTimeout(() => show(0), 250); next.classList.add('pulse'); }
  }, { threshold: .5 }).observe(photo);
})();

/* =========================== GET CAST: the poster maker =========================== */
(function cast() {
  const form = $('.cast-f'), cv = $('.poster'), x = cv.getContext('2d'), wrap = $('.poster-wrap'), flash = $('.flash', wrap);
  const act = $('.poster-act'), save = $('.p-save'), share = $('.p-share');
  const W = 1080, H = 1350, photo = new Image(); photo.src = 'media/hero.webp';
  const chipsHTML = (name, list) => list.map((v, i) => `<label class="chip"><input type="radio" name="${name}" value="${i}"${i ? '' : ' checked'}><span>${esc(v)}</span></label>`).join('');
  $('[data-chips=role]', form).innerHTML = chipsHTML('role', C.roles);
  $('[data-chips=seq]', form).innerHTML = chipsHTML('seq', C.sequels);
  const paths = LOGO.parts.map(p => ({ p, d: new Path2D(p.d) }));
  const rnd = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const state = () => {
    const fd = new FormData(form);
    return { name: (String(fd.get('name') || '').trim().replace(/\s+/g, ' ').slice(0, 18) || 'You').toUpperCase(), role: C.roles[+fd.get('role') || 0], seq: C.sequels[+fd.get('seq') || 0] };
  };
  const fit = (txt, font, size, max) => { let s = size; x.font = font.replace('#', s); while (x.measureText(txt).width > max && s > 12) { s -= 2; x.font = font.replace('#', s); } return s; };
  function grad(y0, y1, stops) { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
  function title(ox, oy, sc) {
    const vb = LOGO.viewBox;
    x.save(); x.translate(ox, oy); x.scale(sc, sc); x.translate(-vb[0], -vb[1]);
    for (const { p, d } of paths) {
      const [, y0, , y1] = p.bbox;
      if (p.group === 'title') {
        for (let k = 7; k >= 1; k--) { x.save(); x.translate(-k * 2.6, k * 3.4); x.fillStyle = grad(y0, y1, [[0, '#8A4318'], [1, '#2B1307']]); x.fill(d, 'evenodd'); x.restore(); }
        x.lineWidth = 5; x.strokeStyle = '#05070F'; x.stroke(d);
        x.fillStyle = grad(y0, y1, [[0, '#FFFFFF'], [.38, '#E4E5EA'], [.5, '#9A9DA8'], [.56, '#F2D7A6'], [.8, '#E7B975'], [1, '#C7652B']]); x.fill(d, 'evenodd');
      } else if (p.group === 'tools') { x.fillStyle = grad(y0, y1, [[0, '#E9EAEE'], [.5, '#8D8F99'], [1, '#C9CBD2']]); x.fill(d, 'evenodd'); }
      else if (p.group === 'fire') { x.fillStyle = grad(y1, y0, [[0, '#DC7935'], [.6, '#ECA954'], [1, '#F2CD82']]); x.fill(d); }
      else { x.lineWidth = 5; x.strokeStyle = '#05070F'; x.stroke(d); x.fillStyle = grad(y0, y1, [[0, '#FFFFFF'], [.55, '#E2E3E8'], [1, '#8D8F99']]); x.fill(d); }
    }
    x.restore();
  }
  function crown(cx0, cy0, s) {
    x.save(); x.translate(cx0, cy0); x.scale(s, s);
    x.beginPath(); x.moveTo(4, 14); x.lineTo(17, 25); x.lineTo(32, 4); x.lineTo(47, 25); x.lineTo(60, 14); x.lineTo(55, 40); x.lineTo(9, 40); x.closePath();
    x.fillStyle = grad(40, 4, [[0, '#DC7935'], [.6, '#ECA954'], [1, '#F2CD82']]); x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#05070F'; x.lineJoin = 'round'; x.stroke();
    x.fillStyle = '#F2CD82'; [[4, 12], [32, 4], [60, 12]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 4, 0, 6.283); x.fill(); });
    x.restore();
  }
  function draw() {
    const st = state(), r = rnd(st.name.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#05070F'; x.fillRect(0, 0, W, H);
    let g = x.createRadialGradient(540, 520, 0, 540, 520, 760); g.addColorStop(0, 'rgba(32,44,63,.95)'); g.addColorStop(1, 'rgba(5,7,15,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    [-58, 58].forEach(a => { x.save(); x.translate(540, 470); x.rotate(a * Math.PI / 180); const lg = x.createLinearGradient(-900, 0, 900, 0); lg.addColorStop(0, 'rgba(104,155,198,0)'); lg.addColorStop(.5, 'rgba(160,200,240,.55)'); lg.addColorStop(1, 'rgba(104,155,198,0)'); x.fillStyle = lg; x.fillRect(-900, -5, 1800, 10); x.fillStyle = 'rgba(104,155,198,.08)'; x.fillRect(-900, -26, 1800, 52); x.restore(); });
    g = x.createRadialGradient(540, H + 40, 0, 540, H + 40, 820); g.addColorStop(0, 'rgba(220,121,53,.7)'); g.addColorStop(.5, 'rgba(220,121,53,.2)'); g.addColorStop(1, 'rgba(220,121,53,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) { const s = 6 + r() * 26, px = r() * W, py = H * (.35 + r() * .65); x.globalAlpha = .25 + r() * .7; x.drawImage(SPR[Math.floor(r() * 3)], px - s / 2, py - s / 2, s, s); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const fx = 315, fy = 128, fw = 450, fh = 600;
    x.fillStyle = '#05070F'; x.fillRect(fx - 10, fy - 10, fw + 20, fh + 20);
    x.fillStyle = '#E7B975'; x.fillRect(fx - 4, fy - 4, fw + 8, fh + 8);
    if (photo.complete && photo.naturalWidth) x.drawImage(photo, fx, fy, fw, fh); else { x.fillStyle = '#202C3F'; x.fillRect(fx, fy, fw, fh); }
    g = x.createLinearGradient(0, fy + fh - 170, 0, fy + fh); g.addColorStop(0, 'rgba(5,7,15,0)'); g.addColorStop(1, 'rgba(5,7,15,.75)'); x.fillStyle = g; x.fillRect(fx, fy + fh - 170, fw, 170);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#F3F1F1';
    x.letterSpacing = '6px';
    fit(`JOSEPH KHOURY    ${st.name}`, '800 #px "Saira Condensed"', 50, 980); x.fillText(`JOSEPH KHOURY    ${st.name}`, 540, 96);
    x.save(); x.translate(fx + 8, fy + 34); x.rotate(-.16);
    x.fillStyle = 'rgba(5,7,15,.82)'; x.fillRect(-20, -34, 250, 62); x.strokeStyle = '#F2CD82'; x.lineWidth = 3; x.strokeRect(-20, -34, 250, 62);
    crown(-6, -24, .78); x.letterSpacing = '5px'; x.font = 'italic 900 30px Saira'; x.textAlign = 'left'; x.fillStyle = '#F2CD82'; x.fillText('AL MALAK', 52, 8); x.restore();
    x.textAlign = 'center'; x.letterSpacing = '0px';
    title(103, 690, .5);
    const s1 = fit(st.seq, 'italic 900 #px Saira', 78, 940);
    x.lineWidth = 10; x.strokeStyle = '#05070F'; x.lineJoin = 'round'; x.strokeText(st.seq, 540, 1172);
    x.fillStyle = grad(1172 - s1 * .8, 1172, [[0, '#F2CD82'], [.55, '#ECA954'], [1, '#DC7935']]); x.fillText(st.seq, 540, 1172);
    x.fillStyle = '#F3F1F1'; fit(`STARRING ${st.name} AS ${st.role.toUpperCase()}`, 'italic 800 #px Saira', 32, 980); x.fillText(`STARRING ${st.name} AS ${st.role.toUpperCase()}`, 540, 1222);
    x.direction = 'rtl'; x.font = '40px Lalezar'; x.fillStyle = '#F2CD82'; x.fillText('بعلّمك تاكل... بس عَ طريقتي!', 540, 1274); x.direction = 'ltr';
    x.fillStyle = 'rgba(243,241,241,.72)'; x.letterSpacing = '3px';
    const bill = `AN AHLAAA PRODUCTION · JOSEPH KHOURY · ${st.name} · 143K FOLLOWERS · NOW SHOWING ON @ZOUZOU800`;
    fit(bill, '600 #px "Saira Condensed"', 24, 990); x.fillText(bill, 540, 1318); x.letterSpacing = '0px';
  }
  let q = 0;
  const redraw = () => { if (!q) q = requestAnimationFrame(() => { q = 0; draw(); }); };
  form.addEventListener('input', redraw); form.addEventListener('change', redraw);
  const fonts = ['800 50px "Saira Condensed"', '600 24px "Saira Condensed"', 'italic 900 78px Saira', 'italic 800 32px Saira', '40px Lalezar'];
  Promise.all([document.fonts ? Promise.all(fonts.map(f => document.fonts.load(f, f.includes('Lalezar') ? 'بع' : 'A'))).catch(() => { }) : 0, new Promise(r => { if (photo.complete) r(); else { photo.onload = r; photo.onerror = r; } })]).then(draw);
  draw();
  let url = '';
  form.addEventListener('submit', e => {
    e.preventDefault(); draw();
    if (!RM()) {
      anim(wrap, [{ transform: 'scale(.86) rotate(-2deg)' }, { transform: 'scale(1.05) rotate(.6deg)', offset: .6 }, { transform: 'scale(1)' }], { duration: 520, easing: ease.back, fill: 'none' });
      anim(flash, [{ opacity: .95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'none' });
      setTimeout(() => { FX.at(wrap, { n: 80, y: .62, speed: 10 }); Snd.play('clang'); setTimeout(() => Snd.play('ohh'), 180); }, 160);
    }
    cv.toBlob(b => {
      if (!b) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(b); save.href = url; save.download = `asfour-poster-${state().name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      act.hidden = false;
      const file = new File([b], save.download, { type: 'image/png' });
      share.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
      share.onclick = () => navigator.share({ files: [file], title: 'Me in ASFOUR', text: 'Starring next to @zouzou800' }).catch(() => { });
    }, 'image/png');
  });
})();

/* =========================== BOOK ASFOUR: the slate =========================== */
(function book() {
  const f = $('.bk'), panes = $$('.bk-p', f), stepsLi = $$('.bk-steps li', f), err = $('.err', f), back = $('.b-back', f), next = $('.b-next', f);
  const slate = $('.slate'), clap = $('.clap i'), thumbs = $('.thumbs', f), msgEl = $('.msg', f), hint = $('.hint', f), shareB = $('.b-share', f), dm = $('.b-dm', f);
  const sv = k => $(`[data-s="${k}"]`, slate);
  let st = 0, photos = [];
  $('[data-chips=type]', f).innerHTML = C.types.map((v, i) => `<label class="chip"><input type="radio" name="type" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('');
  const val = n => { const el = f.elements[n]; return el ? String(el.value || '').trim() : ''; };
  function fmtDate(v) { if (!v) return ''; const d = new Date(v + 'T12:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function paintSlate() {
    sv('brand').textContent = val('brand') || 'Your brand';
    sv('type').textContent = (f.querySelector('[name=type]:checked') || {}).value || 'Pick one';
    const dv = val('date'), dd = dv ? new Date(dv + 'T12:00:00') : null;
    sv('date').textContent = dd && !isNaN(dd) ? dd.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : (f.elements.flex.checked ? 'Flexible' : 'TBD');
    sv('take').textContent = `${st + 1} / 4`;
  }
  function message() {
    const type = (f.querySelector('[name=type]:checked') || {}).value || '';
    const L = ['Hi Asfour! Booking request from your website:', `Brand: ${val('brand')}`, `Type: ${type}`];
    if (val('where')) L.push(`Where: ${val('where')}`);
    const d = fmtDate(val('date')); L.push(`Date: ${d || 'open'}${f.elements.flex.checked ? ' (flexible)' : ''}`);
    if (val('notes')) L.push(`Notes: ${val('notes')}`);
    L.push(`From: ${val('who')} (${val('contact')})`);
    if (photos.length) L.push(`I have ${photos.length} photo${photos.length > 1 ? 's' : ''} to send you.`);
    return L.join('\n');
  }
  function check(n) {
    const bad = [];
    if (n === 0) ['brand', 'who', 'contact'].forEach(k => { if (!val(k)) bad.push(f.elements[k]); });
    if (n === 1 && !f.querySelector('[name=type]:checked')) bad.push(f.querySelector('[name=type]'));
    $$('[aria-invalid]', f).forEach(el => el.removeAttribute('aria-invalid'));
    bad.forEach(el => el.setAttribute('aria-invalid', 'true'));
    err.textContent = bad.length ? (n === 1 ? 'Pick what kind of job it is.' : 'Fill in the brand, your name and how he reaches you.') : '';
    if (bad.length) { bad[0].focus(); shakeEl(f, 5); }
    return !bad.length;
  }
  function clapNow() {
    if (RM()) return;
    anim(clap, [{ rotate: '-14deg' }, { rotate: '0deg', offset: .4, easing: 'ease-in' }, { rotate: '-4deg', offset: .55 }, { rotate: '0deg', offset: .65 }, { rotate: '-14deg' }], { duration: 620, easing: 'ease-out', fill: 'none' });
    setTimeout(() => { shakeEl(slate, 4); Snd.play('clack'); }, 240);
  }
  function go(n) {
    const old = panes[st]; st = n;
    const show = () => {
      panes.forEach((p, i) => { p.hidden = i !== n; });
      if (!RM()) anim(panes[n], [{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 320, fill: 'none' });
      const first = panes[n].querySelector('input:not([type=file]),textarea'); if (first && FINE) first.focus({ preventScroll: true });
    };
    if (RM()) show(); else { const a = anim(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-26px)' }], { duration: 180, fill: 'none' }); a ? a.finished.then(show, show) : show(); }
    stepsLi.forEach((li, i) => li.classList.toggle('on', i <= n));
    back.hidden = n === 0; next.hidden = n === 3; err.textContent = '';
    if (n === 3) msgEl.textContent = message();
    paintSlate(); clapNow();
  }
  next.addEventListener('click', () => { if (check(st)) go(st + 1); });
  back.addEventListener('click', () => go(st - 1));
  f.addEventListener('input', () => { paintSlate(); if (st === 3) msgEl.textContent = message(); });
  f.addEventListener('change', () => { paintSlate(); if (st === 3) msgEl.textContent = message(); });
  f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'file' && st < 3) { e.preventDefault(); next.click(); } });
  const fileIn = f.elements.photos;
  function paintThumbs() {
    thumbs.innerHTML = photos.map((p, i) => `<li><img src="${p.url}" alt="Photo ${i + 1}"><button type="button" data-i="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
    msgEl.textContent = message();
  }
  fileIn.addEventListener('change', () => {
    [...fileIn.files].filter(fl => /^image\//.test(fl.type)).slice(0, Math.max(0, 8 - photos.length)).forEach(fl => photos.push({ file: fl, url: URL.createObjectURL(fl) }));
    fileIn.value = ''; paintThumbs(); hint.textContent = photos.length >= 8 ? 'That’s 8 photos, the most this demo takes.' : '';
  });
  thumbs.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const [p] = photos.splice(+b.dataset.i, 1); URL.revokeObjectURL(p.url); paintThumbs(); });
  const canFiles = (() => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] })); } catch (e) { return false; } })();
  shareB.hidden = !canFiles;
  function copy(text) {
    let ok = false;
    try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) { }
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => { });
    return ok || !!navigator.clipboard;
  }
  const finale = () => { FX.at(dm, { n: 60, y: .3, speed: 9 }); Snd.play('clang'); };
  dm.addEventListener('click', () => {
    const m = message(), ok = copy(m);
    window.open(`https://ig.me/m/${C.ig}`, '_blank', 'noopener');
    hint.textContent = (ok ? 'Copied. Paste it in the chat with @zouzou800' : 'Copy the message above and paste it in the chat with @zouzou800') + (photos.length ? ', then attach your photos there.' : '.');
    finale();
  });
  shareB.addEventListener('click', () => {
    const m = message(), files = photos.map(p => p.file);
    copy(m);
    navigator.share(Object.assign({ text: m, title: 'Booking request for Asfour' }, files.length ? { files } : {})).then(() => { hint.textContent = 'Sent to the share sheet. Pick Instagram and send it to @zouzou800.'; finale(); }).catch(() => { });
  });
  paintSlate();
})();

/* =========================== page machinery =========================== */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  const y = t === document.body ? 0 : t.getBoundingClientRect().top + scrollY - 56;
  scrollTo({ top: y, behavior: RM() ? 'auto' : 'smooth' });
});
embers($('.hero .embers'));
embers($('.closer .embers'), { n: innerWidth < 700 ? 30 : 60 });
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
(function headings() {
  const hs = $$('h2[data-reveal]');
  if (RM()) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const h = e.target;
    anim(h, [{ scale: '1.22', opacity: 0 }, { scale: '.97', opacity: 1, offset: .65 }, { scale: '1', opacity: 1 }], { duration: 420, easing: ease.slam, fill: 'none' });
    setTimeout(() => { const r = h.getBoundingClientRect(); FX.burst(r.left + Math.min(r.width, 300) * .5, r.bottom - 4, { n: 14, w: Math.min(r.width, 300), h: 4, speed: 5 }); }, 260);
  }), { threshold: .6 });
  hs.forEach(h => io.observe(h));
})();

function afterIntro() {
  Call.linger();
  sign.classList.add('live');
  setTimeout(rollNumbers, 30);
}
/* while the intro plays, the numbers roll as the hero lands instead of waiting for the end */
if (document.documentElement.classList.contains('pr-intro') && !window.__qaPause) setTimeout(rollNumbers, (OUT + .7) * 1000);
