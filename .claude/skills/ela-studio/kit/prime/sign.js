// sign.js: the traced logo as a layered SVG (dim glass, halo, core, hot line, draw-on stroke), its once-per-visit
// intro played from a list of beats, and the live on-page sign. Plain WAAPI: no library, nothing written to inline styles,
// so ending the intro is cancel() on its own animations and every inline position the site set stays put.
const NS = 'http://www.w3.org/2000/svg', D = document, H = D.documentElement;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let uid = 0;
function mk(tag, a, parent) { const e = D.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
function rng(seed) { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const flick = (vals, r) => vals.map((v, k, a) => ({ opacity: v, offset: k === 0 ? 0 : k === a.length - 1 ? 1 : Math.min(.96, Math.max(.04, k / (a.length - 1) + (r() - .5) * .1)) }));
const ON = [0, .8, .1, .95, .3, 1], STUTTER = [1, .15, 1, .45, 1, 1];

// el: the element the sign lives in at rest (its children are replaced, so keep a no-JS <img> fallback in it)
// P: parts.json { viewBox: [x, y, w, h], parts: [{ id, d, fill, bbox, group }] }
// o: { label, glow: true, glass, hot, stroke, colors: { idOrGroup: '#hex' }, glowColors, strokeWidth, blur }
function mount(el, P, o = {}) {
  if (el.__sign) return el.__sign;
  const id = 'prs' + (++uid), vb = P.viewBox, [vx, vy, vw, vh] = vb, size = Math.max(vw, vh), glow = o.glow !== false;
  const svg = mk('svg', { viewBox: vb.join(' '), class: 'pr-sign', role: 'img', 'aria-label': o.label || P.name || '', focusable: 'false' });
  const defs = mk('defs', {}, svg);
  mk('feGaussianBlur', { stdDeviation: o.blur != null ? o.blur : +(size * .014).toFixed(2) }, mk('filter', { id: id + 'h', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs));
  const gr = mk('linearGradient', { id: id + 'g' }, defs);
  [[0, 0], [.5, .9], [1, 0]].forEach(([k, a]) => mk('stop', { offset: k, 'stop-color': '#fff', 'stop-opacity': a }, gr));
  const clip = mk('clipPath', { id: id + 'c' }, defs);
  const sw = o.strokeWidth != null ? o.strokeWidth : +(size * .005).toFixed(2), pick1 = (m, p) => m && (m[p.id] || m[p.group]);
  const parts = {};
  P.parts.forEach(p => {
    const pid = id + '-' + p.id, fill = pick1(o.colors, p) || p.fill || 'currentColor', g = mk('g', { class: 'pr-part', 'data-id': p.id }, svg);
    mk('path', { id: pid, d: p.d, pathLength: 1 }, defs);
    mk('use', { href: '#' + pid }, clip);
    const use = (par, a) => mk('use', Object.assign({ href: '#' + pid }, a), par), x = { p, g, fill };
    if (glow && o.glass !== false) x.glass = use(g, { class: 'pr-glass', fill });
    x.lit = mk('g', { class: 'pr-lit' }, g);
    if (glow) x.halo = use(x.lit, { class: 'pr-halo', fill: pick1(o.glowColors, p) || fill, filter: `url(#${id}h)` });
    x.core = use(x.lit, { class: 'pr-core', fill });
    if (glow && o.hot !== false) x.hot = use(x.lit, { class: 'pr-hot', fill: 'none', stroke: o.hotColor || '#fff', 'stroke-width': +(sw * .6).toFixed(2) });
    if (o.stroke !== false) x.stroke = use(g, { class: 'pr-stroke', fill: 'none', stroke: o.strokeColor || fill, 'stroke-width': sw });
    parts[p.id] = x;
  });
  const shineW = vw * .2, shine = mk('rect', { class: 'pr-shine', x: vx - shineW - vh * .4, y: vy - vh * .1, width: shineW, height: vh * 1.2, fill: `url(#${id}g)` },
    mk('g', { transform: 'skewX(-18)' }, mk('g', { 'clip-path': `url(#${id}c)` }, svg)));
  const fx = mk('g', { class: 'pr-fx' }, svg);
  el.textContent = ''; el.appendChild(svg); el.classList.add('pr-sign-host');
  const all = Object.values(parts);
  const one = t => t === '*' ? all : t.endsWith('*') ? all.filter(x => x.p.id.startsWith(t.slice(0, -1))) : all.filter(x => x.p.id === t || x.p.group === t);
  // target: '*', an id, a group, 'prefix*', or an array of those
  const pick = t => t == null ? all : [...new Set([].concat(t).flatMap(one))];
  return el.__sign = { el, svg, parts, P, vb, fx, shine, travel: vw + shineW + vh * .8, pick, id };
}

const box = L => L.reduce((b, x) => [Math.min(b[0], x.p.bbox[0]), Math.min(b[1], x.p.bbox[1]), Math.max(b[2], x.p.bbox[2]), Math.max(b[3], x.p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
function order(L, how, seed) {
  const c = x => (x.p.bbox[0] + x.p.bbox[2]) / 2, mid = L.length ? (box(L)[0] + box(L)[2]) / 2 : 0, r = rng(seed || 7);
  if (how === 'x') return L.slice().sort((a, b) => c(a) - c(b));
  if (how === 'y') return L.slice().sort((a, b) => a.p.bbox[1] - b.p.bbox[1]);
  if (how === 'center') return L.slice().sort((a, b) => Math.abs(c(a) - mid) - Math.abs(c(b) - mid));
  if (how === 'reverse') return L.slice().reverse();
  if (how === 'random') return L.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return L;
}
function each(c, b, dur0, st0, fn) {
  const L = order(c.pick(b.target), b.order, b.seed), st = b.stagger != null ? b.stagger : st0, dur = b.dur != null ? b.dur : dur0, at = b.at || 0;
  L.forEach((x, k) => fn(x, at + k * st, dur, k));
  return at + Math.max(0, L.length - 1) * st + dur;
}
function shapeOf(kind, s, col, r, blur) {
  const g = mk('g', blur ? { filter: blur } : {});
  const sh = {
    dot: () => mk('circle', { r: s / 2, fill: col }),
    spark: () => mk('rect', { x: -s * 1.4, y: -s * .12, width: s * 2.8, height: s * .24, rx: s * .12, fill: col }),
    seed: () => mk('ellipse', { rx: s * .55, ry: s * .28, fill: col, transform: `rotate(${r() * 180})` }),
    crumb: () => mk('polygon', { fill: col, points: [0, 1, 2, 3, 4].map(k => { const a = k / 5 * 6.283, d = s * (.3 + r() * .3); return (Math.cos(a) * d).toFixed(2) + ',' + (Math.sin(a) * d).toFixed(2); }).join(' ') }),
    steam: () => mk('ellipse', { rx: s * .9, ry: s * 1.5, fill: col, opacity: .5 }),
    bubble: () => mk('circle', { r: s / 2, fill: 'none', stroke: col, 'stroke-width': s * .12 }),
    star: () => mk('path', { fill: col, d: `M0 ${-s}Q0 0 ${s} 0Q0 0 0 ${s}Q0 0 ${-s} 0Q0 0 0 ${-s}Z` }),
    petal: () => mk('path', { fill: col, d: `M0 ${-s * .7}C${s * .6} ${-s * .3} ${s * .4} ${s * .5} 0 ${s * .7}C${-s * .4} ${s * .5} ${-s * .6} ${-s * .3} 0 ${-s * .7}Z` })
  };
  g.appendChild(typeof kind === 'function' ? kind(s, col, r) : (sh[kind] || sh.dot)());
  return g;
}

// every beat: { type, target, at, dur, stagger, order: 'list'|'x'|'y'|'center'|'random'|'reverse', ease, seed }
const BEATS = {
  // the outline draws itself (stroke-dashoffset 1 -> 0)
  trace: (c, b) => each(c, b, .9, .05, (x, at, dur) => x.stroke && c.animate(x.stroke, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0 }], { at, dur, ease: b.ease || 'cubic-bezier(.45,.05,.35,1)' })),
  // the face (and its glow) fills in smoothly and the drawn stroke fades
  fill: (c, b) => each(c, b, .45, .03, (x, at, dur) => { c.animate(x.lit, [{ opacity: 0 }, { opacity: 1 }], { at, dur, ease: b.ease }); if (x.stroke) c.animate(x.stroke, [{ opacity: 1 }, { opacity: 0 }], { at, dur }); }),
  // tube flickers on: halo + core + hot together
  ignite: (c, b, i) => each(c, b, .42, .07, (x, at, dur, k) => c.animate(x.lit, flick(b.values || ON, rng(i * 31 + k + 1)), { at, dur, ease: 'linear' })),
  // a lit part buzzes off and back
  stutter: (c, b, i) => each(c, b, .36, .05, (x, at, dur, k) => c.animate(x.lit, flick(b.values || STUTTER, rng(i * 17 + k + 3)), { at, dur, ease: 'linear' })),
  // parts rise into place one by one (dy in viewBox units)
  rise: (c, b) => each(c, b, .5, .06, (x, at, dur) => c.animate(x.g, [{ opacity: 0, translate: `0px ${b.dy != null ? b.dy : c.vb[3] * .25}px` }, { opacity: 1, translate: '0px 0px' }], { at, dur, ease: b.ease || 'cubic-bezier(.2,.9,.25,1.25)' })),
  pop: (c, b) => each(c, b, .5, .05, (x, at, dur) => c.animate(x.g, [{ opacity: 0, scale: b.from != null ? b.from : 0 }, { opacity: 1, scale: b.over || 1.18, offset: .6 }, { opacity: 1, scale: 1 }], { at, dur, ease: b.ease || 'ease-out' })),
  // a light bar crosses the logo, clipped to its shapes
  sweep: (c, b) => { const dur = b.dur || .55; c.animate(c.S.shine, [{ opacity: 1, translate: '0px 0px' }, { opacity: 1, translate: c.S.travel + 'px 0px' }], { at: b.at || 0, dur, ease: b.ease || 'cubic-bezier(.45,0,.3,1)' }); return (b.at || 0) + dur; },
  // { shape: dot|spark|seed|crumb|steam|bubble|star|petal|fn(size, color, rnd), count, color: '#hex' | [...], from: target | [x, y],
  //   angle (deg, -90 = up), spread (deg), speed, gravity (viewBox units/s), size, life, dur (emit window), opacity }
  particles: (c, b, i) => {
    const [, , vw, vh] = c.vb, r = rng(b.seed || i * 97 + 13), n = b.count != null ? b.count : 18, cols = [].concat(b.color || '#fff');
    const src = Array.isArray(b.from) && typeof b.from[0] === 'number' ? [b.from[0], b.from[1], b.from[0], b.from[1]] : box(c.pick(b.from || '*'));
    const shape = b.shape || 'dot', up = shape === 'steam' || shape === 'bubble', size = b.size || Math.max(vw, vh) * (up ? .03 : .012);
    const speed = b.speed != null ? b.speed : Math.max(vw, vh) * (up ? .18 : .55), grav = b.gravity != null ? b.gravity : up ? -speed * .6 : speed * 1.8;
    const ang = (b.angle != null ? b.angle : -90) * Math.PI / 180, spread = (b.spread != null ? b.spread : up ? 50 : 300) * Math.PI / 180, op = b.opacity != null ? b.opacity : 1;
    let end = b.at || 0;
    for (let k = 0; k < n; k++) {
      const x0 = src[0] + (src[2] - src[0]) * r(), y0 = src[1] + (src[3] - src[1]) * r(), a = ang + (r() - .5) * spread, v = speed * (.45 + r() * .55);
      const life = (b.life || (up ? 1.4 : .9)) * (.7 + r() * .5), at = (b.at || 0) + r() * (b.dur != null ? b.dur : .25), spin = shape === 'spark' ? 0 : (r() - .5) * 600;
      const node = shapeOf(shape, size * (.6 + r() * .8), cols[k % cols.length], r, shape === 'steam' && `url(#${c.S.id}h)`), rot = shape === 'spark' ? a * 57.3 : 0;
      c.S.fx.appendChild(node); c.temp(node);
      c.animate(node, [0, 1, 2, 3, 4, 5, 6].map(j => {
        const t = j / 6 * life, sway = up ? Math.sin(t * 4 + k) * size * .8 : 0;
        return { transform: `translate(${(x0 + Math.cos(a) * v * t + sway).toFixed(2)}px,${(y0 + Math.sin(a) * v * t + grav * t * t / 2).toFixed(2)}px) rotate(${(rot + spin * j / 6).toFixed(1)}deg) scale(${up ? (1 + j / 4).toFixed(2) : 1})`, opacity: j === 0 || j === 6 ? 0 : op * (j === 1 ? 1 : 1 - (j - 1) / 7) };
      }), { at, dur: life, ease: 'linear' });
      end = Math.max(end, at + life);
    }
    return end;
  },
  // { type: 'custom', at, run(ctx, beat) } ctx: { S, el, svg, vb, pick, animate(node, keyframes, { at, dur, ease }), temp(node) }; return the end time
  custom: (c, b) => { const e = b.run(c, b); return typeof e === 'number' ? e : (b.at || 0) + (b.dur || 0); }
};
const DEFAULT = [{ type: 'trace', at: .05, dur: .8, stagger: .04 }, { type: 'fill', at: .75, stagger: .03 }, { type: 'sweep', at: 1.3 }];

// o: { beats, key, onDone, mount, after: '[data-intro-after]', exit: 'fade'|'split'|'lift', handoff: { at, dur }, stageWidth, skipLabel, force }
function intro(el, P, o = {}) {
  const key = o.key || H.dataset.introKey || 'pr-intro:' + location.pathname;
  const S = mount(el, P, o.mount);
  const finish = () => { H.classList.remove('pr-intro', 'pr-lock', 'pr-run'); try { sessionStorage.setItem(key, '1'); } catch (e) { } o.onDone && o.onDone(); };
  let seen = false; try { seen = !!sessionStorage.getItem(key); } catch (e) { }
  if (/[?&]nointro\b/.test(location.search) || RM() || (seen && !o.force) || !el.animate) { finish(); return; }
  H.classList.add('pr-intro', 'pr-lock');
  const go = () => requestAnimationFrame(() => play(S, o, finish));
  D.fonts && D.fonts.status !== 'loaded' ? Promise.race([D.fonts.ready, new Promise(r => setTimeout(r, 600))]).then(go) : go();
}

function play(S, o, finish) {
  try { history.scrollRestoration = 'manual'; } catch (e) { }
  scrollTo(0, 0);
  const el = S.el, anims = [], temps = [], touched = new WeakMap();
  const ov = D.createElement('div'); ov.className = 'pr-ov'; ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = '<i></i><i></i>';
  const skip = D.createElement('button'); skip.type = 'button'; skip.className = 'pr-skip'; skip.textContent = o.skipLabel || 'Skip';
  D.body.append(ov, skip); H.classList.add('pr-run'); el.classList.add('pr-flying');
  function animate(node, kf, t = {}) {
    const props = Object.keys(kf[0] || {}).filter(k => k !== 'offset' && k !== 'easing');
    let s = touched.get(node); if (!s) touched.set(node, s = new Set());
    const first = props.some(p => !s.has(p)); props.forEach(p => s.add(p));
    // the first beat to touch a property holds its start state from t=0; later beats on it only take over when they start
    const a = node.animate(kf, { delay: (t.at || 0) * 1000, duration: Math.max(1, (t.dur != null ? t.dur : .4) * 1000), easing: t.ease || 'cubic-bezier(.2,.7,.2,1)', fill: first ? 'both' : 'forwards' });
    a.pause(); anims.push(a); return a;
  }
  const c = { S, el, svg: S.svg, vb: S.vb, pick: S.pick, animate, temp: n => temps.push(n) };
  let end = 0;
  (o.beats || DEFAULT).slice().sort((a, b) => (a.at || 0) - (b.at || 0)).forEach((b, i) => {
    if (!BEATS[b.type]) throw new Error('Sign.intro: unknown beat ' + b.type);
    end = Math.max(end, BEATS[b.type](c, b, i) || 0);
  });
  // hand-off: the sign plays centre stage, slowly pushes in, then flies into its place on the page
  const ho = o.handoff || {}, at = ho.at != null ? ho.at : end + .1, hd = ho.dur || .6, r0 = el.getBoundingClientRect();
  let T = at + hd;
  if (r0.width && r0.height) {
    const s = Math.min((o.stageWidth || Math.min(innerWidth * .78, 440)) / r0.width, innerHeight * .5 / r0.height);
    const dx = innerWidth / 2 - (r0.left + r0.width / 2), dy = innerHeight / 2 - (r0.top + r0.height / 2), mv = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    animate(el, [{ translate: mv, scale: s * .94 }, { translate: mv, scale: s, offset: at / T, easing: ho.ease || 'cubic-bezier(.7,0,.2,1)' }, { translate: '0px 0px', scale: 1 }], { at: 0, dur: T, ease: 'linear' });
  }
  const ex = o.exit || 'fade', [ia, ib] = ov.children, ee = 'cubic-bezier(.7,0,.2,1)';
  if (ex === 'split') { animate(ia, [{ translate: '0 0' }, { translate: '-101% 0' }], { at: at + hd * .1, dur: hd, ease: ee }); animate(ib, [{ translate: '0 0' }, { translate: '101% 0' }], { at: at + hd * .1, dur: hd, ease: ee }); }
  else if (ex === 'lift') animate(ov, [{ translate: '0 0' }, { translate: '0 -101%' }], { at: at + hd * .1, dur: hd, ease: ee });
  else animate(ov, [{ opacity: 1 }, { opacity: 0 }], { at: at + hd * .25, dur: hd * .75, ease: 'ease-in-out' });
  D.querySelectorAll(o.after || '[data-intro-after]').forEach((n, k) => {
    const s = at + hd * .55 + k * .05; T = Math.max(T, s + .45);
    animate(n, [{ opacity: 0, translate: '0px 12px' }, { opacity: 1, translate: '0px 0px' }], { at: s, dur: .45 });
  });
  const clock = skip.animate([], { duration: T * 1000 }); clock.pause(); anims.push(clock);

  let done = false, safety;
  const onKey = e => { if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) stop(); };
  const onPtr = () => {
    // the tap that skips must not also press whatever is under it
    const eat = e => { e.preventDefault(); e.stopPropagation(); };
    addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 600);
    stop();
  };
  function stop() {
    if (done) return; done = true;
    anims.forEach(a => a.cancel()); temps.forEach(n => n.remove());
    ov.remove(); skip.remove(); el.classList.remove('pr-flying');
    removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPtr, true); clearTimeout(safety);
    scrollTo(0, 0); ctl.done = true; finish();
  }
  const ctl = {
    duration: T, done: false,
    get time() { return (clock.currentTime || 0) / 1000; },
    play() { const now = D.timeline.currentTime, t = clock.currentTime || 0; anims.forEach(a => a.startTime = now - t); },
    pause() { anims.forEach(a => a.pause()); },
    seek(s) { anims.forEach(a => { a.currentTime = Math.max(0, s) * 1000; }); },
    progress(p) { ctl.seek(p * T); },
    finish: stop
  };
  clock.finished.then(stop, () => { });
  addEventListener('keydown', onKey); addEventListener('pointerdown', onPtr, true);
  window.__intro = ctl;
  if (!window.__qaPause) { ctl.play(); safety = setTimeout(() => { if (!window.__qaPause) stop(); }, (T + 4) * 1000); }
  return ctl;
}

// the sign on the page: tap/Enter toggles it, a fine pointer brightens the halo, a random part flickers now and then
function live(el, o = {}) {
  const S = el.__sign; if (!S) return null;
  const all = Object.values(S.parts), lits = all.map(x => x.lit);
  let on = true, timer, vis = true;
  const blink = (L, vals, dur) => L.forEach(t => t.animate(flick(vals, rng(Math.random() * 1e9)), { duration: dur * 1000, delay: Math.random() * 120, easing: 'linear', fill: 'backwards' }));
  function set(v) {
    if (v === on || H.classList.contains('pr-intro')) return;
    on = v; el.classList.toggle('pr-off', !on);
    if (o.toggle !== false) el.setAttribute('aria-pressed', on);
    if (!RM()) blink(lits, on ? ON : [1, .3, .9, .15, 0], on ? .45 : .35);
    el.dispatchEvent(new CustomEvent('sign', { detail: { on } }));
  }
  if (o.toggle !== false) {
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-pressed', 'true');
    el.setAttribute('aria-label', o.label || (S.svg.getAttribute('aria-label') + ' sign. Tap to switch it off and on'));
    el.addEventListener('click', () => set(!on));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!on); } });
  }
  if (o.pointerGlow !== false && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const area = o.area || el.closest('section') || D.body; let raf = 0, last;
    area.addEventListener('pointermove', e => {
      last = e; if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; const r = el.getBoundingClientRect(), d = Math.hypot(last.clientX - r.left - r.width / 2, last.clientY - r.top - r.height / 2);
        S.svg.style.setProperty('--pr-glow', (1 - Math.min(1, d / (o.reach || 520)) * .55).toFixed(2));
      });
    });
    area.addEventListener('pointerleave', () => S.svg.style.removeProperty('--pr-glow'));
  }
  if (o.flicker !== false && !RM()) {
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(el);
    const pool = o.flickerParts ? S.pick(o.flickerParts) : all;
    const tick = () => { timer = setTimeout(() => {
      if (on && vis && !D.hidden && !H.classList.contains('pr-intro') && pool.length) blink([pool[Math.floor(Math.random() * pool.length)].lit], Math.random() < .5 ? STUTTER : [1, .1, 1], .3);
      tick();
    }, (o.every || 4.5) * 1000 + Math.random() * 6500); };
    tick();
  }
  return { set, toggle: () => set(!on), get on() { return on; }, stop() { clearTimeout(timer); } };
}

export const Sign = { mount, intro, live, beats: BEATS };
