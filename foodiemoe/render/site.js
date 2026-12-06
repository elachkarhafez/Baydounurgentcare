/* Foodie Moe. Concept: the page is his story mode, because his bio says "Where every meal tells a story" and he plays
   (Epic Games creator code). Each spot is a chapter on a game screen, with his own words typed out in a dialogue box. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const GOLD = '#D99D60', GOLD_D = '#A16835';
const svgEl = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* ---------- 1. the opening: his badge rebuilt around the traced wordmark ---------- */
/* drawn doodles in the badge's gold line style (the 150 px avatar is too small to trace them), centred on 0,0, about 100 units */
const DOODLES = [
  ['pad', -90, 'M-42 -14Q-54 -16 -55 2L-58 22Q-60 36 -46 36Q-38 36 -32 24L32 24Q38 36 46 36Q60 36 58 22L55 2Q54 -16 42 -14ZM-34 4L-18 4M-26 -4L-26 12', [[22, 0, 5], [34, 9, 5]]],
  ['heart', -128, 'M-30 30Q-46 14 -44 -6Q-40 -40 0 -42Q40 -40 44 -6Q46 26 6 32L-26 48Z', [], 'M0 18C-30 -2 -20 -28 0 -14C20 -28 30 -2 0 18Z'],
  ['hat', -52, 'M-30 12C-50 10 -52 -22 -30 -22C-30 -46 8 -52 12 -32C28 -46 54 -30 42 -8C52 2 46 14 32 12ZM-28 12L-28 34L30 34L30 12M-12 16L-12 30M8 16L8 30', []],
  ['steam', -30, 'M-14 34C-28 18 -2 8 -14 -8C-22 -20 -10 -30 -12 -40M8 34C-6 18 20 8 8 -8C0 -20 12 -30 10 -40', []],
  ['burger', -165, 'M-46 -8C-46 -44 46 -44 46 -8ZM-50 4Q-40 12 -30 4Q-20 12 -10 4Q0 12 10 4Q20 12 30 4Q40 12 50 4M-48 16L48 16M-44 26L44 26Q44 40 30 40L-30 40Q-44 40 -44 26Z', [[-18, -24, 3], [2, -30, 3], [20, -22, 3]]],
  ['pizza', -12, 'M-44 -30Q0 -48 44 -30L0 46ZM-40 -22Q0 -38 40 -22', [[-10, -12, 7], [12, 4, 6], [-2, 22, 5]]],
  ['fries', 172, 'M-30 -4L30 -4L22 42L-22 42ZM-18 -4L-22 -44M-6 -4L-6 -50M8 -4L10 -46M20 -4L26 -40', []],
  ['fork', 148, 'M0 52L0 -6M-14 -50L-14 -18Q-14 -6 0 -6Q14 -6 14 -18L14 -50M0 -50L0 -18', []],
  ['spoon', 32, 'M0 52L0 0M0 0C-18 0 -20 -50 0 -50C20 -50 18 0 0 0Z', []]
];
const RING = { x: 512, y: 318, r: 690 };
const WORDS = 'EAT · EXPLORE · ENJOY';

function badgeFx(c, b) {
  const svg = c.svg, first = svg.querySelector('.pr-part');
  const back = svgEl('g', {}), front = svgEl('g', {});
  svg.insertBefore(back, first); svg.insertBefore(front, svg.querySelector('.pr-fx'));
  c.temp(back); c.temp(front);
  const defs = svg.querySelector('defs');
  const rg = svgEl('radialGradient', { id: 'fmDisc' }, defs);
  svgEl('stop', { offset: 0, 'stop-color': '#2a1d14' }, rg); svgEl('stop', { offset: 1, 'stop-color': '#0b0806' }, rg);
  const disc = svgEl('circle', { cx: RING.x, cy: RING.y, r: RING.r - 8, fill: 'url(#fmDisc)' }, back);
  const ring = svgEl('circle', { cx: RING.x, cy: RING.y, r: RING.r, fill: 'none', stroke: GOLD, 'stroke-width': 12, pathLength: 1, 'stroke-dasharray': '1 1', transform: `rotate(115 ${RING.x} ${RING.y})` }, back);
  const ring2 = svgEl('circle', { cx: RING.x, cy: RING.y, r: RING.r - 26, fill: 'none', stroke: GOLD_D, 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': '1 1', transform: `rotate(-65 ${RING.x} ${RING.y})` }, back);
  const shine = svgEl('circle', { cx: RING.x, cy: RING.y, r: RING.r, fill: 'none', stroke: '#fff4e0', 'stroke-width': 14, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '.09 .91', opacity: 0 }, front);
  c.animate(disc, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { at: 0, dur: .5, ease: 'cubic-bezier(.2,.9,.25,1.1)' });
  disc.style.transformOrigin = `${RING.x}px ${RING.y}px`;
  c.animate(ring, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .02, dur: .62, ease: 'cubic-bezier(.5,0,.3,1)' });
  c.animate(ring2, [{ strokeDashoffset: -1 }, { strokeDashoffset: 0 }], { at: .12, dur: .62, ease: 'cubic-bezier(.5,0,.3,1)' });
  c.animate(shine, [{ opacity: 0, strokeDashoffset: .3 }, { opacity: 1, strokeDashoffset: .1, offset: .2 }, { opacity: 1, strokeDashoffset: -.55, offset: .85 }, { opacity: 0, strokeDashoffset: -.7 }], { at: 1.32, dur: .62, ease: 'cubic-bezier(.45,0,.3,1)' });
  /* doodles pop in round the circle, top first */
  DOODLES.forEach(([name, ang, d, dots, fillD], k) => {
    const a = ang * Math.PI / 180, R = RING.r - 128;
    const pos = svgEl('g', { transform: `translate(${(RING.x + Math.cos(a) * R).toFixed(1)} ${(RING.y + Math.sin(a) * R).toFixed(1)}) scale(1.25)` }, back);
    const g = svgEl('g', { class: 'fm-doodle' }, pos);
    svgEl('path', { d, fill: 'none', stroke: GOLD, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    if (fillD) svgEl('path', { d: fillD, fill: GOLD }, g);
    dots.forEach(([x, y, r]) => svgEl('circle', { cx: x, cy: y, r, fill: GOLD }, g));
    g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%';
    const at = .34 + k * .07;
    c.animate(g, [{ opacity: 0, transform: 'scale(0) rotate(-25deg)' }, { opacity: 1, transform: 'scale(1.22) rotate(6deg)', offset: .6 }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], { at, dur: .42, ease: 'ease-out' });
    if (name === 'steam') c.animate(pos.firstChild.firstChild, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-14px)' }], { at: at + .3, dur: 1.2, ease: 'ease-in-out' });
  });
  /* EAT · EXPLORE · ENJOY ticks in letter by letter along the bottom of the ring */
  const n = WORDS.length, a0 = 128, a1 = 52, R2 = RING.r - 92;
  [...WORDS].forEach((ch, k) => {
    if (ch === ' ') return;
    const deg = a0 + (a1 - a0) * (k / (n - 1)), a = deg * Math.PI / 180;
    const x = RING.x + Math.cos(a) * R2, y = RING.y + Math.sin(a) * R2;
    const t = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: ch === '·' ? GOLD : '#f4f4f2', 'font-family': 'Oswald, sans-serif', 'font-weight': 500, 'font-size': 50, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(deg - 90).toFixed(1)})` }, back);
    t.textContent = ch;
    c.animate(t, [{ opacity: 0 }, { opacity: 1 }], { at: 1.08 + k * .022, dur: .06, ease: 'steps(1,end)' });
  });
  /* everything round the wordmark bows out before the wordmark flies to the nav */
  c.animate(back, [{ opacity: 1 }, { opacity: 0 }], { at: 1.78, dur: .26, ease: 'ease-in' });
  return 2;
}

/* exit: the black stage breaks into pixels from the middle out */
function pixelExit(c, b) {
  const at = b.at, ov = document.querySelector('.pr-ov');
  const g = document.createElement('div'); g.className = 'px-exit'; g.setAttribute('aria-hidden', 'true');
  const cell = innerWidth < 700 ? 34 : 56, cols = Math.ceil(innerWidth / cell), rows = Math.ceil(innerHeight / cell);
  g.style.gridTemplateColumns = `repeat(${cols},1fr)`;
  const cx = cols / 2, cy = rows / 2, maxd = Math.hypot(cx, cy);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = document.createElement('i'); g.appendChild(i);
    const d = Math.hypot(x + .5 - cx, y + .5 - cy) / maxd;
    c.animate(i, [{ opacity: 1 }, { opacity: 0 }], { at: at + d * .34 + rnd() * .12, dur: .05, ease: 'steps(1,end)' });
  }
  document.body.appendChild(g); c.temp(g);
  if (ov) c.animate(ov, [{ opacity: 1 }, { opacity: 0 }], { at, dur: .02 });
  return at + .5;
}

/* a tap or key before the engine starts (fonts still loading) also skips the opening */
let early = false;
const earlySkip = e => { if (!window.__intro && document.documentElement.classList.contains('pr-intro') && !(e.key && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key))) early = true; };
addEventListener('pointerdown', earlySkip, true); addEventListener('keydown', earlySkip, true);
const earlyT = setInterval(() => {
  if (window.__intro && early && !window.__intro.done) window.__intro.finish();
  if (window.__intro || !document.documentElement.classList.contains('pr-intro')) { clearInterval(earlyT); removeEventListener('pointerdown', earlySkip, true); removeEventListener('keydown', earlySkip, true); }
}, 50);
setTimeout(() => clearInterval(earlyT), 6000);

const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: GOLD, strokeWidth: 7 },
  exit: 'lift',
  stageWidth: Math.min(innerWidth * .56, 330),
  handoff: { at: 1.86, dur: .52 },
  beats: [
    { type: 'custom', at: 0, run: badgeFx },
    { type: 'trace', target: 'foodie', at: .2, dur: .78, ease: 'cubic-bezier(.4,0,.3,1)' },
    { type: 'fill', target: 'foodie', at: .82, dur: .3 },
    { type: 'trace', target: 'moe', at: .56, dur: .62, ease: 'cubic-bezier(.4,0,.3,1)' },
    { type: 'fill', target: 'moe', at: 1.06, dur: .28 },
    { type: 'particles', from: 'moe', shape: 'crumb', count: 14, color: [GOLD, '#f4e0c0', GOLD_D], at: 1.08, dur: .2, size: 16, speed: 520, life: .8 },
    { type: 'sweep', at: 1.38, dur: .5 },
    { type: 'particles', from: 'word', shape: 'star', count: 9, color: ['#fff4e0', GOLD], at: 1.44, dur: .3, size: 22, speed: 160, gravity: 0, spread: 360, life: .6 },
    { type: 'custom', at: 1.9, run: pixelExit }
  ],
  onDone: () => setTimeout(afterIntro, 0)
});

/* ---------- 2. hero: the headline types on like a dialogue line ---------- */
let typed = false;
function typeOn(el, speed = 30, done) {
  const full = el.dataset.type || el.textContent;
  if (RM) { el.textContent = full; done && done(); return; }
  el.innerHTML = '<span class="t-on"></span><span class="t-off"></span>';
  const on = el.firstChild, off = el.lastChild;
  off.textContent = full; el.classList.add('typing');
  let k = 0;
  const step = () => {
    k++; on.textContent = full.slice(0, k); off.textContent = full.slice(k);
    if (k < full.length) setTimeout(step, speed + (full[k - 1] === ' ' ? 30 : 0));
    else { setTimeout(() => el.classList.remove('typing'), 900); done && done(); }
  };
  step();
}
function afterIntro() {
  if (typed) return; typed = true;
  setTimeout(() => typeOn($('.type'), 34), 120);
  hero.start();
}

/* ---------- 3. the screen: draws a clip into a canvas, with a pixel dissolve between chapters ---------- */
class Screen {
  constructor(el) {
    this.el = el; this.cv = $('canvas', el); this.ctx = this.cv.getContext('2d', { alpha: false });
    this.sm = document.createElement('canvas'); this.sx = this.sm.getContext('2d');
    this.fit(); new ResizeObserver(() => this.fit()).observe(el);
  }
  fit() {
    const r = this.el.getBoundingClientRect();
    /* the clips are 480x640: a backing store bigger than the source only costs fill rate */
    this.dpr = Math.max(1, Math.min(devicePixelRatio || 1, 2, 480 / Math.max(1, r.width)));
    this.W = Math.max(2, Math.round(r.width * this.dpr)); this.H = Math.max(2, Math.round(r.height * this.dpr));
    if (this.cv.width !== this.W) this.cv.width = this.W;
    if (this.cv.height !== this.H) this.cv.height = this.H;
  }
  draw(src, px = 1, zoom = 1) {
    const sw0 = src.videoWidth || src.naturalWidth, sh0 = src.videoHeight || src.naturalHeight;
    if (!sw0 || !sh0) return false;
    const { W, H, ctx } = this, k = Math.max(W / sw0, H / sh0) * zoom, sw = W / k, sh = H / k, sx = (sw0 - sw) / 2, sy = (sh0 - sh) / 2;
    if (px <= 1.05) { ctx.imageSmoothingEnabled = true; ctx.drawImage(src, sx, sy, sw, sh, 0, 0, W, H); return true; }
    const p = Math.round(px) * this.dpr, w = Math.max(1, Math.ceil(W / p)), h = Math.max(1, Math.ceil(H / p));
    if (this.sm.width < w || this.sm.height < h) { this.sm.width = Math.max(w, this.sm.width); this.sm.height = Math.max(h, this.sm.height); }
    this.sx.imageSmoothingEnabled = true; this.sx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(this.sm, 0, 0, w, h, 0, 0, w * p, h * p);
    return true;
  }
  fillBlack() { this.ctx.fillStyle = '#120c09'; this.ctx.fillRect(0, 0, this.W, this.H); }
}
const img = src => { const i = new Image(); i.decoding = 'async'; i.src = src; return i; };
const byId = Object.fromEntries(C.chapters.map(ch => [ch.id, ch]));
function setSticker(el, ch) {
  el.classList.add('swap');
  setTimeout(() => { el.textContent = ch.name; el.className = 'sticker' + (ch.font && ch.font !== 'slab' ? ' f-' + ch.font : ''); }, 160);
}
function visibleWatch(el, fn) { const io = new IntersectionObserver(es => fn(es[0].isIntersecting), { threshold: .2 }); io.observe(el); }

/* hero montage: five 1.4 s cuts in one file, pixelated round each cut so the cut becomes a level change */
const hero = (() => {
  const box = $('#heroScreen'), scr = new Screen(box), v = $('video', box), poster = img('media/hero.webp');
  const SEG = 1.4, CUTS = ['crunchyz', 'papasmia', 'marvellous', 'chicas', 'blaze'], name = $('[data-hud-name]', box), chEl = $('[data-hud-ch]', box);
  let vis = true, started = false, raf = 0, seg = -1;
  const loop = () => {
    raf = 0;
    if (!vis || document.hidden) return;
    if (v.readyState >= 2 && !RM) {
      const t = v.currentTime, m = t % SEG, d = Math.min(m, SEG - m), s = Math.floor(t / SEG) % CUTS.length;
      const px = d < .16 ? 1 + Math.pow(1 - d / .16, 2) * 24 : 1;
      scr.draw(v, px);
      if (s !== seg) { seg = s; const ch = byId[CUTS[s]]; setSticker(name, ch); chEl.textContent = 'CH ' + String(C.chapters.indexOf(ch) + 1).padStart(2, '0'); }
    } else if (poster.complete) scr.draw(poster);
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  poster.onload = () => { if (!scr.draw(poster)) scr.fillBlack(); };
  visibleWatch(box, on => { vis = on; if (!started) return; if (on) { if (!RM) v.play().catch(() => { }); kick(); } else v.pause(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis && started) { if (!RM) v.play().catch(() => { }); kick(); } });
  return { start() { if (started) return; started = true; if (!RM) v.play().catch(() => { }); kick(); } };
})();
/* the intro gate covers the page before paint; if the intro was skipped this visit, start straight away */
if (!document.documentElement.classList.contains('pr-intro')) afterIntro();

/* ---------- 4. story mode: chapter screen + dialogue box + chapter rail ---------- */
const story = (() => {
  const box = $('#chScreen'), scr = new Screen(box);
  /* two video elements: the next chapter loads in the spare while this one plays, so a change never waits on the network */
  let v = $('video', box), spare = v.cloneNode(), preT = 0;
  box.insertBefore(spare, v);
  const rail = $('#chRail'), dots = $('#chDots'), N = C.chapters.length;
  const els = { no: $('[data-ch-no]'), likes: $('[data-ch-likes]'), sticker: $('[data-ch-sticker]'), timer: $('[data-ch-timer]'), text: $('[data-dialog-text]'), more: $('[data-dialog-more]'), loot: $('[data-loot]'), tag: $('[data-ch-tag]'), link: $('[data-ch-link]'), ap: $('[data-autoplay]'), apl: $('[data-ap-label]') };
  rail.innerHTML = C.chapters.map((ch, i) => `<button class="ch" type="button" role="listitem" data-i="${i}" aria-current="false"><img src="media/ch/${ch.id}.webp" alt="" loading="lazy" width="44" height="44"><span><b>CH ${String(i + 1).padStart(2, '0')}</b><span>${UI.esc(ch.name)}</span></span></button>`).join('');
  const chips = $$('.ch', rail);
  const posters = {};
  const posterOf = ch => posters[ch.id] || (posters[ch.id] = img(`media/ch/${ch.id}.webp`));
  let i = 0, vis = false, auto = true, raf = 0, phase = 'idle', t0 = 0, cur = null, ready = false, stillT = 0, line = 0, typing = null, booted = false;
  const OUT = .22, IN = .3, STILL = 5.5;

  function frame() {
    raf = 0;
    if (!vis || document.hidden) return;
    const now = performance.now() / 1000, ch = C.chapters[i];
    let px = 1;
    if (phase === 'out') { const p = Math.min(1, (now - t0) / OUT); px = 1 + p * p * 26; if (p >= 1) swap(); }
    else if (phase === 'in') { const p = Math.min(1, (now - t0) / IN); px = 1 + Math.pow(1 - p, 2) * 26; if (p >= 1) phase = 'idle'; }
    const src = cur && cur.still ? null : (ready && v.readyState >= 2 ? v : null);
    if (src) scr.draw(src, px);
    else {
      const pimg = posterOf(cur || ch);
      if (pimg.complete && pimg.naturalWidth) {
        let z = 1;
        if (cur && cur.still && !RM) { const p = Math.min(1, (now - stillT) / STILL); z = 1 + .07 * p; els.timer.style.transform = `scaleX(${p})`; if (p >= 1 && phase === 'idle') ended(); }
        scr.draw(pimg, px, z);
      } else scr.fillBlack();
    }
    if (src && v.duration) els.timer.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && vis) raf = requestAnimationFrame(frame); };

  function go(n, opts = {}) {
    i = (n + N) % N;
    chips.forEach((c, k) => c.setAttribute('aria-current', k === i ? 'true' : 'false'));
    if (opts.scrollRail !== false && rail.scrollWidth > rail.clientWidth + 2) rail.scrollTo({ left: chips[i].offsetLeft - chips[0].offsetLeft, behavior: RM ? 'auto' : 'smooth' });
    posterOf(C.chapters[i]);
    if (RM || !cur) { swap(); return; }
    phase = 'out'; t0 = performance.now() / 1000; kick();
  }
  function swap() {
    const ch = C.chapters[i]; cur = ch; ready = false;
    if (ch.still) { v.pause(); stillT = performance.now() / 1000; }
    else {
      if (spare.dataset.id === ch.id) { const t = v; v = spare; spare = t; spare.pause(); }
      else if (v.dataset.id !== ch.id) { v.pause(); v.dataset.id = ch.id; v.src = `media/ch/${ch.id}.mp4`; }
      v.loop = !auto;
      try { v.currentTime = 0; } catch (e) { }
      ready = v.readyState >= 2;
      if (!ready) { const me = v; me.addEventListener('loadeddata', () => { if (me === v) ready = true; }, { once: true }); }
      if (vis) v.play().catch(() => { });
    }
    clearTimeout(preT);
    preT = setTimeout(() => {
      const nx = C.chapters[(i + 1) % N];
      if (!nx.still && spare.dataset.id !== nx.id && v.dataset.id !== nx.id) { spare.preload = 'auto'; spare.dataset.id = nx.id; spare.src = `media/ch/${nx.id}.mp4`; spare.load(); }
    }, 1400);
    els.timer.style.transform = 'scaleX(0)';
    phase = RM ? 'idle' : 'in'; t0 = performance.now() / 1000;
    els.no.textContent = `CH ${String(i + 1).padStart(2, '0')}/${N}`;
    els.likes.textContent = '♥ ' + ch.likes.toLocaleString('en-US') + (ch.plays ? '  ▶ ' + ch.plays : '');
    setSticker(els.sticker, ch);
    els.loot.innerHTML = ch.loot.map((l, k) => `<span style="animation-delay:${(.35 + k * .08).toFixed(2)}s">${UI.esc(l)}</span>`).join('');
    els.tag.textContent = ch.tag;
    els.link.href = `https://www.instagram.com/p/${ch.post}/`;
    line = 0; say();
    kick();
  }
  function say() {
    const ch = C.chapters[i], text = ch.lines[line];
    clearTimeout(typing);
    els.more.hidden = line >= ch.lines.length - 1;
    if (RM) { els.text.textContent = text; return; }
    let k = 0;
    const step = () => { k += 2; els.text.textContent = text.slice(0, k); if (k < text.length) typing = setTimeout(step, 28); else typing = null; };
    els.text.textContent = ''; typing = setTimeout(step, 180);
  }
  function more() {
    const ch = C.chapters[i];
    if (typing) { clearTimeout(typing); typing = null; els.text.textContent = ch.lines[line]; return; }
    if (line < ch.lines.length - 1) { line++; say(); }
  }
  function ended() {
    if (auto && vis) go(i + 1);
    else if (cur && cur.still) stillT = performance.now() / 1000;
  }
  [v, spare].forEach(x => x.addEventListener('ended', e => { if (e.target === v) ended(); }));
  function setAuto(on) {
    auto = on; v.loop = !on;
    els.ap.setAttribute('aria-pressed', String(on));
    els.apl.textContent = on ? 'Story plays on its own' : 'Paused on this chapter';
  }
  els.ap.addEventListener('click', () => setAuto(!auto));
  chips.forEach((c, k) => c.addEventListener('click', () => go(k, { scrollRail: false })));
  $('[data-ch-prev]').addEventListener('click', () => go(i - 1));
  $('[data-ch-next]').addEventListener('click', () => go(i + 1));
  els.more.addEventListener('click', more);
  $('#dialog').addEventListener('click', e => { if (e.target !== els.more) more(); });
  let sx = null;
  box.addEventListener('pointerdown', e => { sx = e.clientX; }, { passive: true });
  box.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); }, { passive: true });
  $('.console').addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  UI.rail(rail, dots);
  visibleWatch(box, on => {
    vis = on;
    if (on) { if (!booted) { booted = true; go(0); } else if (cur && !cur.still) v.play().catch(() => { }); kick(); }
    else v.pause();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis) { if (cur && !cur.still) v.play().catch(() => { }); kick(); } });
  if (RM) setAuto(false);
  return { go };
})();

/* ---------- 5. player card: counters, XP bars, achievements that unlock in turn ---------- */
const ICON = {
  heart: '<path d="M12 20C2 13 4 4 12 8C20 4 22 13 12 20Z" fill="#D99D60"/>',
  play: '<rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="#D99D60" stroke-width="2"/><path d="M10 8.5L16 12L10 15.5Z" fill="#D99D60"/>',
  bear: '<circle cx="7" cy="6" r="3" fill="#D99D60"/><circle cx="17" cy="6" r="3" fill="#D99D60"/><circle cx="12" cy="13" r="7.5" fill="#D99D60"/><circle cx="9.5" cy="12" r="1.1" fill="#050403"/><circle cx="14.5" cy="12" r="1.1" fill="#050403"/><ellipse cx="12" cy="15.5" rx="2.4" ry="1.7" fill="#050403"/>',
  door: '<path d="M5 21V5L14 3V21" fill="none" stroke="#D99D60" stroke-width="2"/><path d="M14 5H19V21" fill="none" stroke="#D99D60" stroke-width="2"/><circle cx="11.5" cy="12.5" r="1.2" fill="#D99D60"/><path d="M3 21H21" stroke="#D99D60" stroke-width="2"/>',
  donut: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#D99D60" stroke-width="4"/><path d="M8 7l1 1M15 6l-1 1.5M17 12h-1.5M7 14l1-.5" stroke="#f4f4f2" stroke-width="1.4" stroke-linecap="round"/>'
};
const ACH = [
  ['heart', "455 likes on Jad's Burger", 'My most liked post of the last twelve, and it was for a good cause.'],
  ['play', '12.6K plays on one dessert box', "Chica's Eggs. Creamy, and you all watched it."],
  ['bear', 'Teddy Bear November', "Marvellous Diner, supporting SOS Children's Villages Lebanon."],
  ['door', 'Opening day in Damour', "Tamour Al Asr's new exhibition hall."],
  ['donut', 'Blaze x Xndoughs, tried', 'Hot chicken in a donut. I had to see if it lived up to the hype.']
];
$('#ach').innerHTML = ACH.map(([ic, t, s], k) => `<li style="--d:${(k * .12).toFixed(2)}s"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg></span><span><b>${UI.esc(t)}</b><small>${UI.esc(s)}</small></span></li>`).join('');
const once = (els, fn, th = .25) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), { threshold: th }); els.forEach(e => io.observe(e)); };
once($$('#ach li'), li => li.classList.add('in'), .3);
function count(el) {
  const end = +el.dataset.count, fmt = n => Math.round(n).toLocaleString('en-US');
  if (RM) { el.textContent = fmt(end); return; }
  const t0 = performance.now(), D = 1100;
  const tick = now => { const p = Math.min(1, (now - t0) / D); el.textContent = fmt(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
once($$('[data-count]'), count, .6);
once([$('.player')], el => el.classList.add('in'), .3);

/* ---------- 6. creator code ---------- */
function copyText(text) {
  let ok = false;
  try {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); ta.remove();
  } catch (e) { }
  try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => { }); ok = ok || !!navigator.clipboard; } catch (e) { }
  return ok;
}
function copyCode() {
  const ok = copyText(C.code);
  const v = $('#codeV'); v.classList.remove('flash'); void v.offsetWidth; v.classList.add('flash');
  UI.toast(ok ? 'Copied FOODIEMOE. Paste it at checkout in Fortnite or the Epic Games Store.' : 'Code: FOODIEMOE');
}
$('#copyCode').addEventListener('click', copyCode);
$$('[data-copy-code]').forEach(b => b.addEventListener('click', copyCode));

/* ---------- 7. business inquiry: three steps, then copy + open his DMs ---------- */
(() => {
  const f = $('#qform'), steps = $$('.q-step', f), segs = $$('.q-segs i', f), hud = $('[data-q-step]', f);
  const back = $('#qBack'), next = $('#qNext'), send = $('#qSend'), err = $('#qErr'), pre = $('#qPreview');
  const picks = { kind: [], want: [] };
  let s = 0;
  $$('[data-chips]', f).forEach(g => {
    const key = g.dataset.chips, multi = g.hasAttribute('data-multi');
    $$('button', g).forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      if (!multi) $$('button', g).forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(on));
      picks[key] = $$('button[aria-pressed=true]', g).map(x => x.textContent);
      paint();
    }); });
  });
  const val = n => (f.elements[n].value || '').trim();
  function message() {
    const L = ['Hi Moe! Business inquiry from your website.', ''];
    L.push('Business: ' + (val('biz') || '-') + (picks.kind.length ? ' (' + picks.kind[0] + ')' : '') + (val('area') ? ', ' + val('area') : ''));
    if (picks.want.length) L.push('Looking for: ' + picks.want.join(', '));
    if (val('when')) L.push('When: ' + val('when'));
    if (val('notes')) L.push('Notes: ' + val('notes'));
    L.push('', 'Name: ' + (val('who') || '-'), 'Contact: ' + (val('contact') || '-'));
    return L.join('\n');
  }
  function paint() { pre.textContent = message(); }
  f.addEventListener('input', e => { if (e.target.classList) e.target.classList.remove('bad'); err.textContent = ''; paint(); });
  function check(k) {
    const need = k === 0 ? ['biz'] : k === 2 ? ['who', 'contact'] : [];
    const bad = need.filter(n => !val(n));
    need.forEach(n => f.elements[n].classList.toggle('bad', bad.includes(n)));
    if (bad.length) { err.textContent = k === 0 ? 'Add your business name first.' : 'Add your name and a way to reach you.'; f.elements[bad[0]].focus(); return false; }
    return true;
  }
  function show(k) {
    const dir = k > s ? 1 : -1;
    steps.forEach((st, j) => { st.classList.toggle('on', j === k); st.classList.toggle('left', j < k); st.setAttribute('aria-hidden', String(j !== k)); st.inert = j !== k; });
    segs.forEach((g, j) => g.classList.toggle('on', j <= k));
    s = k; hud.textContent = `QUEST ${k + 1}/3`;
    back.hidden = k === 0; next.hidden = k === 2; send.hidden = k !== 2;
    err.textContent = ''; paint();
    const first = $('input,button', steps[k]); if (first && dir) setTimeout(() => first.focus({ preventScroll: true }), 50);
  }
  next.addEventListener('click', () => { if (check(s)) show(s + 1); });
  back.addEventListener('click', () => show(s - 1));
  send.addEventListener('click', () => {
    if (!check(2)) return;
    const ok = copyText(message());
    window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
    UI.toast(ok ? 'Message copied. Paste it in the chat that just opened.' : 'Copy the message above, then paste it in my DMs.', 4200);
  });
  f.addEventListener('submit', e => e.preventDefault());
  steps.forEach((st, j) => { st.inert = j !== 0; st.setAttribute('aria-hidden', String(j !== 0)); });
  paint();
})();

/* ---------- 8. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer, #quest');
UI.reveal();
