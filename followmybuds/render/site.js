/* Followmybuds: the page runs on his watch. The Follow My Buds badge is the watch face on his wrist in every overhead
   spread he films, so turning the bezel is how you change the table. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, a, par) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
const fmtK = n => n >= 100000 ? Math.round(n / 1000) + 'K' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : String(Math.round(n));

/* ---------- 1. the opening: line art draws, yellow pours in, glasses glint, the drool drop falls and bounces,
   FOLLOW MY BUDS types round the ring with a caret, then a watch bezel closes round it and it flies to the nav ---------- */
const LET = ['F', 'O1', 'L1', 'L2', 'O2', 'W', 'M', 'Y', 'B', 'U', 'D', 'S'];
function pour(c, at, dur) {
  const first = c.svg.querySelector('.pr-part');
  const cid = c.S.id + 'pour', clip = mk('clipPath', { id: cid }, c.svg.querySelector('defs'));
  mk('circle', { cx: 450, cy: 450, r: 447 }, clip);
  const g = mk('g', { 'clip-path': `url(#${cid})` });
  let d = 'M-900 0';
  for (let x = -900; x <= 1800; x += 75) d += ` Q${x + 37.5} ${(x / 75) % 2 ? 26 : -26} ${x + 75} 0`;
  d += ' V1100 H-900Z';
  const w = mk('path', { d, fill: '#FDDC03' }, g);
  const w2 = mk('path', { d, fill: '#F0CC00', opacity: .55 }, g);
  c.svg.insertBefore(g, first);
  c.temp(g); c.temp(clip);
  c.animate(w, [{ transform: 'translate(0px,940px)' }, { transform: 'translate(-300px,-40px)' }], { at, dur, ease: 'cubic-bezier(.35,.55,.3,1)' });
  c.animate(w2, [{ transform: 'translate(-150px,980px)' }, { transform: 'translate(120px,-10px)' }], { at, dur: dur * 1.05, ease: 'cubic-bezier(.35,.55,.3,1)' });
  return at + dur;
}
function glint(c, at) {
  const cid = c.S.id + 'lens', clip = mk('clipPath', { id: cid }, c.svg.querySelector('defs'));
  ['p1', 'p3'].forEach(id => mk('use', { href: `#${c.S.id}-${id}` }, clip));
  const g = mk('g', { 'clip-path': `url(#${cid})` }, c.S.fx);
  const bar = mk('g', {}, g);
  mk('rect', { x: -60, y: 300, width: 46, height: 320, fill: '#fff', opacity: .95, transform: 'skewX(-28)' }, bar);
  mk('rect', { x: 4, y: 300, width: 14, height: 320, fill: '#fff', opacity: .8, transform: 'skewX(-28)' }, bar);
  c.temp(g); c.temp(clip);
  c.animate(bar, [{ transform: 'translateX(-60px)' }, { transform: 'translateX(560px)' }], { at, dur: .42, ease: 'cubic-bezier(.5,0,.3,1)' });
  return at + .42;
}
function drool(c, at) {
  const dr = c.S.parts.drip.g;
  c.animate(dr, [{ scale: '1 1' }, { scale: '1.1 1.45', offset: .55 }, { scale: '1 1' }], { at: at - .12, dur: .4, ease: 'ease-in-out' });
  const kf = [
    { opacity: 0, translate: '-93px -86px', scale: '.35', easing: 'ease-out' },
    { opacity: 1, translate: '-90px -78px', scale: '.62', offset: .16, easing: 'cubic-bezier(.55,0,.95,.55)' },
    { opacity: 1, translate: '0px 24px', scale: '1.12 .8', offset: .56, easing: 'cubic-bezier(.2,.7,.4,1)' },
    { opacity: 1, translate: '0px -18px', scale: '.92 1.1', offset: .76, easing: 'cubic-bezier(.5,0,.6,1)' },
    { opacity: 1, translate: '0px 4px', scale: '1.04 .96', offset: .9 },
    { opacity: 1, translate: '0px 0px', scale: '1 1' }
  ];
  ['fallBlue', 'fallInk'].forEach(id => c.animate(c.S.parts[id].g, kf, { at, dur: .82, ease: 'linear' }));
  return at + .82;
}
function typeRing(c, at, step) {
  const caret = mk('rect', { x: -6, y: -34, width: 12, height: 68, rx: 4, fill: '#1C1714' }, c.S.fx);
  c.temp(caret);
  const pos = LET.map(id => {
    const b = c.S.parts[id].p.bbox, x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2;
    const a = Math.atan2(y - 450, x - 450), r = Math.hypot(x - 450, y - 450), a2 = a + .13;
    return { id, x: 450 + Math.cos(a2) * r, y: 450 + Math.sin(a2) * r, deg: a2 * 57.3 - 90 + 180 };
  });
  const T = at + LET.length * step, dur = T - at + .5;
  const kf = [{ opacity: 0, transform: `translate(${pos[0].x - 40}px,${pos[0].y}px) rotate(${pos[0].deg}deg)` }];
  pos.forEach((p, k) => {
    const o = (k * step) / dur;
    kf.push({ opacity: 1, transform: `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.deg.toFixed(1)}deg)`, offset: Math.min(.99, o + .001), easing: 'steps(1,end)' });
    c.animate(c.S.parts[p.id].g, [{ opacity: 0, scale: .7 }, { opacity: 1, scale: 1.12, offset: .5 }, { opacity: 1, scale: 1 }], { at: at + k * step, dur: .14, ease: 'ease-out' });
  });
  const last = kf[kf.length - 1].transform;
  kf.push({ opacity: 0, transform: last, offset: (LET.length * step + .12) / dur, easing: 'steps(1,end)' });
  kf.push({ opacity: 1, transform: last, offset: (LET.length * step + .26) / dur, easing: 'steps(1,end)' });
  kf.push({ opacity: 0, transform: last });
  c.animate(caret, kf, { at, dur, ease: 'linear' });
  return T;
}
function bezelClose(c, at) {
  const g = mk('g', {}, c.svg);
  c.svg.insertBefore(g, c.S.fx);
  const ring = mk('circle', { cx: 450, cy: 450, r: 474, fill: 'none', stroke: '#3d3834', 'stroke-width': 40, pathLength: 1, 'stroke-dasharray': '1 1', transform: 'rotate(-90 450 450)' }, g);
  const ticks = mk('g', {}, g);
  for (let k = 0; k < 60; k++) {
    const a = k / 60 * Math.PI * 2, r0 = k % 10 ? 462 : 456, r1 = 486;
    mk('line', { x1: 450 + Math.sin(a) * r0, y1: 450 - Math.cos(a) * r0, x2: 450 + Math.sin(a) * r1, y2: 450 - Math.cos(a) * r1, stroke: k % 10 ? '#9a918a' : '#FDDC03', 'stroke-width': k % 10 ? 3 : 8, 'stroke-linecap': 'round' }, ticks);
  }
  c.temp(g);
  c.animate(ring, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at, dur: .34, ease: 'cubic-bezier(.6,0,.2,1)' });
  c.animate(ticks, [{ opacity: 0, transform: 'rotate(-40deg)', transformOrigin: '450px 450px' }, { opacity: 1, transform: 'rotate(0deg)', transformOrigin: '450px 450px' }], { at: at + .12, dur: .36, ease: 'cubic-bezier(.2,.8,.2,1.2)' });
  return at + .48;
}
/* ---------- 2. the pass: clips, the white name box, the views, the watch ---------- */
const S = C.spots, stage = $('#stage'), vids = $$('.vid', stage), watch = $('#watch'), bezel = $('#bezel'), ringEl = $('#ring');
let idx = 0, front = 0, ang = 0, heroOn = true, started = false, ringAnim = null, holdT = 0;

(function ticks() {
  const g = $('#ticks');
  for (let k = 0; k < 60; k++) {
    const a = k / 60 * Math.PI * 2, major = k % 10 === 0;
    if (!major) mk('line', { x1: 100 + Math.sin(a) * 79, y1: 100 - Math.cos(a) * 79, x2: 100 + Math.sin(a) * 88, y2: 100 - Math.cos(a) * 88, stroke: '#57514c', 'stroke-width': 1.2 }, g);
  }
  S.forEach((s, k) => {
    const a = k / S.length * Math.PI * 2;
    const t = mk('text', { x: 100 + Math.sin(a) * 84, y: 100 - Math.cos(a) * 84 + 4.2, 'text-anchor': 'middle', fill: k ? '#ffffff' : '#FDDC03', 'font-family': 'Oswald, sans-serif', 'font-weight': 600, 'font-size': 12, transform: `rotate(${k * 60} ${100 + Math.sin(a) * 84} ${100 - Math.cos(a) * 84})` }, g);
    t.textContent = k + 1;
  });
})();

const load = (v, s) => { if (v.dataset.id !== s.id) { v.poster = `media/clips/${s.id}.jpg`; v.src = `media/clips/${s.id}.mp4`; v.dataset.id = s.id; } };
const canPlay = () => !RM() && heroOn && !document.hidden;
function playFront() { const v = vids[front]; if (canPlay()) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }

function typeInto(el, text, at) {
  el.innerHTML = [...text].map(ch => `<span class="ch">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
  if (RM()) return;
  [...el.children].forEach((sp, k) => sp.animate([{ opacity: 0, transform: 'translateY(.25em)' }, { opacity: 1, transform: 'none' }], { duration: 160, delay: at + k * 34, easing: 'ease-out', fill: 'backwards' }));
}
let countRaf = 0;
function countTo(el, n, ms) {
  cancelAnimationFrame(countRaf);
  if (RM()) { el.textContent = fmtK(n); return; }
  const t0 = performance.now();
  const tick = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = fmtK(n * e); if (p < 1) countRaf = requestAnimationFrame(tick); };
  countRaf = requestAnimationFrame(tick);
}
function paint(s, anim) {
  const box = $('#tagBox'), ln = $('#tagLn');
  typeInto(box, s.lines[0], anim ? 260 : 0);
  typeInto(ln, s.lines[1] || '', anim ? 260 + s.lines[0].length * 34 : 0);
  if (anim && !RM()) {
    box.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 300, delay: 120, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'backwards' });
    if (s.lines[1]) ln.animate([{ borderTopColor: 'transparent' }, { borderTopColor: 'currentColor' }], { duration: 200, delay: 380, fill: 'backwards' });
  }
  countTo($('#viewsN'), s.views, anim ? 900 : 1);
  $('#mPlace').textContent = s.place;
  $('#mWhat').textContent = s.what;
  $('#mCap').textContent = '“' + s.caption + '”';
  const a = $('#mLink'); a.href = `https://www.instagram.com/p/${s.code}/`; a.textContent = 'Watch this reel on Instagram';
  if (anim && !RM()) $('.meta').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  $$('#spots button').forEach((b, k) => { const on = S[k] === s; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  const ab = $('#spots').children[S.indexOf(s)], rail = $('#spots');
  if (ab && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: ab.offsetLeft - rail.firstElementChild.offsetLeft, behavior: RM() || !anim ? 'auto' : 'smooth' });
  watch.setAttribute('aria-valuenow', S.indexOf(s) + 1); watch.setAttribute('aria-valuetext', s.name + ', ' + fmtK(s.views) + ' views');
  stage.setAttribute('aria-label', `${s.name}, ${s.place}. ${fmtK(s.views)} views`);
}
function turnBezel(i, anim) {
  let t = -i * 60, d = ((t - ang) % 360 + 540) % 360 - 180; t = ang + d;
  if (anim && !RM() && d) {
    const over = d > 0 ? 7 : -7;
    bezel.animate([{ transform: `rotate(${ang}deg)` }, { transform: `rotate(${t + over}deg)`, offset: .7 }, { transform: `rotate(${t}deg)` }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' });
    $('#wdrop').animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)', offset: .25 }, { opacity: 1, transform: 'translateY(26px)', offset: .85 }, { opacity: 0, transform: 'translateY(32px) scale(1.4,.5)' }], { duration: 900, easing: 'cubic-bezier(.5,0,.8,.6)' });
  }
  ang = t; bezel.style.transform = `rotate(${t}deg)`;
}
function go(i, dir, user) {
  i = (i + S.length) % S.length;
  if (user) holdAuto();
  if (i === idx) return;
  dir = dir || (i > idx ? 1 : -1);
  const s = S[i], a = vids[front], b = vids[1 - front];
  load(b, s); try { b.currentTime = 0; } catch (e) {}
  front = 1 - front; idx = i;
  b.classList.add('on'); a.classList.remove('on');
  playFront();
  if (!RM()) {
    a.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 46}%) rotate(${-dir * 8}deg) scale(.9)` }], { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)' });
    b.animate([{ opacity: 0, transform: `translateX(${dir * 40}%) rotate(${dir * 6}deg) scale(1.1)` }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  setTimeout(() => { if (vids[1 - front] === a) a.pause(); }, 720);
  turnBezel(i, true); paint(s, true);
  const nx = S[(i + 1) % S.length], pre = new Image(); pre.src = `media/clips/${nx.id}.jpg`;
}

/* autoplay: the yellow ring on the watch fills, then the bezel clicks to the next table */
function arm() {
  if (ringAnim) ringAnim.cancel();
  if (RM()) return;
  ringAnim = ringEl.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 5600, easing: 'linear' });
  ringAnim.onfinish = () => { go(idx + 1, 1); arm(); };
  if (!canPlay()) ringAnim.pause();
}
function holdAuto() {
  if (ringAnim) ringAnim.cancel();
  clearTimeout(holdT); holdT = setTimeout(arm, 12000);
}

$('#spots').innerHTML = S.map((s, k) => `<button type="button" role="tab" aria-selected="${k === 0}" aria-controls="stage">${esc(s.name)}</button>`).join('');
$$('#spots button').forEach((b, k) => b.addEventListener('click', () => go(k, 0, true)));
$('#spots').addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault(); go(idx + (e.key === 'ArrowRight' ? 1 : -1), 0, true); $$('#spots button')[idx].focus();
});
$('.prev', stage).addEventListener('click', () => go(idx - 1, -1, true));
$('.next', stage).addEventListener('click', () => go(idx + 1, 1, true));

/* swipe the table */
let sw = null;
stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sw = { x: e.clientX, y: e.clientY }; });
stage.addEventListener('pointerup', e => {
  if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
});
stage.addEventListener('pointercancel', () => { sw = null; });

/* turn the bezel: drag round the watch, it clicks at each table; a tap is the crown (next) */
let dg = null;
const wAngle = e => { const r = watch.getBoundingClientRect(), cx = r.left + r.width * (120 / 240), cy = r.top + r.height * (130 / 260); return Math.atan2(e.clientY - cy, e.clientX - cx) * 57.3; };
watch.addEventListener('pointerdown', e => {
  dg = { a0: wAngle(e), ang0: ang, x: e.clientX, y: e.clientY, moved: false, last: idx };
  bezel.getAnimations().forEach(a => a.cancel());
  watch.setPointerCapture(e.pointerId); holdAuto();
});
watch.addEventListener('pointermove', e => {
  if (!dg) return;
  if (Math.hypot(e.clientX - dg.x, e.clientY - dg.y) > 6) dg.moved = true;
  if (!dg.moved) return;
  let d = wAngle(e) - dg.a0; d = ((d % 360) + 540) % 360 - 180;
  dg.a0 = wAngle(e); dg.ang0 += d; ang = dg.ang0;
  bezel.style.transform = `rotate(${ang}deg)`;
  const i = ((Math.round(-ang / 60) % S.length) + S.length) % S.length;
  if (i !== dg.last) { const dir = i === (dg.last + 1) % S.length ? 1 : -1; dg.last = i; if (navigator.vibrate) navigator.vibrate(6); swapTo(i, dir); }
});
function swapTo(i, dir) {
  const keep = ang; go(i, dir, true); ang = keep; bezel.getAnimations().forEach(a => a.cancel()); bezel.style.transform = `rotate(${ang}deg)`;
}
const endDrag = () => {
  if (!dg) return;
  const moved = dg.moved; dg = null;
  if (!moved) { go(idx + 1, 1, true); return; }
  turnBezel(idx, true);
};
watch.addEventListener('pointerup', endDrag);
watch.addEventListener('pointercancel', endDrag);
watch.addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (k) { e.preventDefault(); go(idx + k, k, true); }
  if (e.key === 'Home') { e.preventDefault(); go(0, -1, true); }
});

function startHero() {
  if (started) return; started = true;
  load(vids[0], S[0]); paint(S[0], !RM());
  turnBezel(0, false); playFront(); arm();
  new IntersectionObserver(es => { heroOn = es[0].isIntersecting; playFront(); if (ringAnim) heroOn && !document.hidden ? ringAnim.play() : ringAnim.pause(); }, { threshold: .2 }).observe(stage);
  document.addEventListener('visibilitychange', () => { playFront(); if (ringAnim) document.hidden ? ringAnim.pause() : canPlay() && ringAnim.play(); });
}
load(vids[0], S[0]); paint(S[0], false); stage.style.backgroundImage = `url(media/clips/${S[0].id}.jpg)`;

/* ---------- 3. most watched: ranked rows with bars, sort with FLIP, open a row ---------- */
const rowsEl = $('#rows'), maxV = Math.max(...S.map(s => s.views));
const dfmt = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
rowsEl.innerHTML = S.slice().sort((a, b) => b.views - a.views).map((s, k) => `
<li class="row" data-id="${s.id}" style="--d:${(k * .07).toFixed(2)}s">
<button class="row-b" type="button" aria-expanded="false"><span class="rk">${k + 1}</span><span class="lbl rn"><span class="box">${esc(s.name)}</span></span><span class="rv">${fmtK(s.views)}</span><span class="bar-t"><i class="bar-f" style="--w:${(s.views / maxV * 100).toFixed(1)}%;--d:${(.2 + k * .08).toFixed(2)}s"></i></span></button>
<div class="row-x"><div><div class="row-in"><img src="media/covers/${s.id}.jpg" alt="${esc(s.name)} reel cover with his white name box" width="540" height="720" loading="lazy"><div><p>“${esc(s.caption)}”</p><small>@${esc(s.handle)} · ${esc(s.place)} · ${dfmt(s.date)}</small><div class="row-acts"><button type="button" data-play="${s.id}">Play it on the watch</button><a href="https://www.instagram.com/p/${s.code}/" target="_blank" rel="noopener">On Instagram</a></div></div></div></div></div>
</li>`).join('');
rowsEl.addEventListener('click', e => {
  const pb = e.target.closest('[data-play]');
  if (pb) {
    const i = S.findIndex(s => s.id === pb.dataset.play);
    $('.hero').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => go(i, 0, true), RM() ? 0 : 450);
    return;
  }
  const b = e.target.closest('.row-b'); if (!b) return;
  const row = b.parentNode, open = !row.classList.contains('open');
  $$('.row.open', rowsEl).forEach(r => { r.classList.remove('open'); $('.row-b', r).setAttribute('aria-expanded', 'false'); });
  row.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
});
$$('.sort button').forEach(btn => btn.addEventListener('click', () => {
  $$('.sort button').forEach(x => { x.classList.toggle('on', x === btn); x.setAttribute('aria-pressed', x === btn); });
  const key = btn.dataset.sort, rows = $$('.row', rowsEl), first = new Map(rows.map(r => [r, r.getBoundingClientRect()]));
  const by = id => S.find(s => s.id === id);
  rows.sort((a, b) => key === 'views' ? by(b.dataset.id).views - by(a.dataset.id).views : by(b.dataset.id).date.localeCompare(by(a.dataset.id).date));
  rows.forEach((r, k) => { rowsEl.appendChild(r); $('.rk', r).textContent = k + 1; });
  if (RM()) return;
  rows.forEach((r, k) => {
    const f = first.get(r), l = r.getBoundingClientRect(), dx = f.left - l.left, dy = f.top - l.top;
    if (dx || dy) r.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 560, delay: k * 25, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  });
}));

/* ---------- 4. reveals, count-ups, the card rail ---------- */
function countUp(el) {
  const n = +el.dataset.count, f = el.dataset.fmt, show = v => f === 'k1' ? (v / 1000).toFixed(1) + 'K' : f === 'k0' ? Math.round(v / 1000) + 'K' : String(Math.round(v));
  if (RM()) { el.textContent = show(n); return; }
  const t0 = performance.now(), tick = t => { const p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3); el.textContent = show(n * e); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
(function reveals() {
  const els = [...$$('[data-rv]'), rowsEl];
  if (RM() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-count]', e.target).forEach(countUp);
  }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  els.forEach(e => io.observe(e));
})();
UI.rail($('#cards'), $('#cardDots'));

/* ---------- 5. the collab pitch: four steps, your name in his box, then his DMs ---------- */
const form = $('#pitch'), panes = $$('.pane', form), st = { plan: [], kind: '', when: '' };
const TITLES = ["Who's cooking?", "What's the plan?", 'How do I reach you?', 'Send it'];
let step = 0;
const cvName = $('#cvName'), cvPlan = $('#cvPlan'), cover = $('.cover', form);
function bump() { cover.classList.remove('bump'); void cover.offsetWidth; cover.classList.add('bump'); }
$$('input,textarea', form).forEach(inp => inp.addEventListener('input', () => {
  st[inp.name] = inp.value.trim();
  if (inp.name === 'biz') { cvName.textContent = st.biz || 'Your spot'; }
  const er = $(`[data-err="${inp.name}"]`, form); if (er && st[inp.name]) { er.hidden = true; inp.removeAttribute('aria-invalid'); }
}));
$('[name=biz]', form).addEventListener('change', bump);
$$('.chips', form).forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const name = g.dataset.name, single = g.hasAttribute('data-single'), on = b.getAttribute('aria-pressed') !== 'true';
  if (single) $$('button', g).forEach(x => x.setAttribute('aria-pressed', 'false'));
  b.setAttribute('aria-pressed', on);
  const picked = $$('button[aria-pressed=true]', g);
  st[name] = single ? (picked[0] ? picked[0].textContent : '') : picked.map(x => x.textContent);
  if (name === 'plan') { cvPlan.textContent = picked[0] ? picked[0].dataset.tag : 'Coming soon'; bump(); if (picked.length) $('[data-err=plan]', form).hidden = true; }
}));
function message() {
  const L = ['Hi Followmybuds! Collab request from your website.', '', 'Business: ' + st.biz + (st.kind ? ' (' + st.kind + ')' : '')];
  if (st.handle) L.push('Instagram: @' + st.handle.replace(/^@/, ''));
  if (st.area) L.push('Area: ' + st.area);
  L.push('Idea: ' + st.plan.join(', '));
  if (st.when) L.push('When: ' + st.when);
  if (st.note) L.push('Note: ' + st.note);
  L.push('', 'From: ' + st.who);
  if (st.phone) L.push('Phone/WhatsApp: ' + st.phone);
  if (st.email) L.push('Email: ' + st.email);
  return L.join('\n');
}
function check(i) {
  const need = [['biz'], ['plan'], ['who']][i] || [];
  let ok = true;
  need.forEach(n => {
    const v = st[n], empty = Array.isArray(v) ? !v.length : !v;
    const er = $(`[data-err="${n}"]`, form), inp = $(`[name="${n}"]`, form);
    if (er) er.hidden = !empty;
    if (inp) empty ? inp.setAttribute('aria-invalid', 'true') : inp.removeAttribute('aria-invalid');
    if (empty && ok) { ok = false; (inp || $(`[data-name="${n}"] button`, form)).focus({ preventScroll: true }); }
  });
  return ok;
}
function show(i) {
  const back = i < step;
  panes.forEach((p, k) => { p.classList.toggle('on', k === i); p.classList.toggle('left', k < i); p.inert = k !== i; });
  step = i;
  $$('#stepsInd li').forEach((li, k) => li.classList.toggle('on', k <= i));
  $('#stepT').textContent = `${i + 1} of 4: ${TITLES[i]}`;
  $('#back').hidden = i === 0;
  $('#next').hidden = i === 3;
  $('#next').textContent = i === 2 ? 'Preview my message' : 'Next';
  if (i === 3) $('#msg').textContent = message();
  const f = $('input,textarea,.btn', panes[i]);
  if (f && !back && i > 0) setTimeout(() => f.focus({ preventScroll: true }), 60);
}
panes.forEach((p, k) => { p.inert = k !== 0; });
$('#next').addEventListener('click', () => { if (check(step)) show(step + 1); });
$('#back').addEventListener('click', () => show(Math.max(0, step - 1)));
form.addEventListener('submit', e => { e.preventDefault(); if (step < 3 && check(step)) show(step + 1); });
function copy(text) {
  let ok = false;
  try {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); ta.remove();
  } catch (e) {}
  if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
  return ok || !!navigator.clipboard;
}
$('#sendIg').addEventListener('click', () => { copy(message()); UI.toast('Message copied. Paste it in my DMs.', 3200); });
$('#copyMsg').addEventListener('click', () => { UI.toast(copy(message()) ? 'Copied. Send it to @followmybuds on Instagram.' : 'Select the message above and copy it.', 3200); });

/* ---------- 6. page bits ---------- */
UI.bar($('.bar'), '#collab, #closer, footer');
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', a.getAttribute('href')); }));

/* ---------- 7. the opening runs last, so everything it hands off to exists ---------- */
function runIntro() {
Sign.intro($('#sign'), LOGO, {
  mount: { label: 'Followmybuds', glow: false, strokeColor: '#ffffff', strokeWidth: 5 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .66, 330),
  handoff: { at: 1.94, dur: .5 },
  onDone: startHero,
  beats: [
    { type: 'trace', target: ['line', 'hair', 'skin'], at: 0, dur: .62, stagger: .012, order: 'center' },
    { type: 'custom', at: .18, run: c => pour(c, .18, .72) },
    { type: 'fill', target: 'disc', at: .86, dur: .05 },
    { type: 'fill', target: 'skin', at: .42, dur: .3, stagger: .02 },
    { type: 'fill', target: 'hair', at: .55, dur: .3, stagger: .01 },
    { type: 'fill', target: ['line', 'tongue'], at: .62, dur: .28, stagger: .01 },
    { type: 'pop', target: 'drip', at: .72, dur: .3, from: .2, over: 1.3 },
    { type: 'custom', at: .9, run: c => glint(c, .9) },
    { type: 'particles', from: [330, 395], shape: 'star', count: 3, color: '#ffffff', at: 1.12, dur: .06, spread: 360, speed: 40, gravity: 0, size: 26, life: .45 },
    { type: 'custom', at: 1.02, run: c => drool(c, 1.02) },
    { type: 'particles', from: [494, 716], shape: 'dot', count: 8, color: ['#6CCBEC', '#9fe0f7'], at: 1.47, dur: .04, angle: -90, spread: 150, speed: 220, gravity: 1100, size: 12, life: .5 },
    { type: 'custom', at: 1.1, run: c => typeRing(c, 1.1, .052) },
    { type: 'sweep', at: 1.62, dur: .45 },
    { type: 'custom', at: 1.7, run: c => bezelClose(c, 1.7) },
    { type: 'particles', from: 'word', shape: 'star', count: 8, color: ['#ffffff', '#FDDC03'], at: 1.9, dur: .12, spread: 360, speed: 160, gravity: 0, size: 20, life: .5 }
  ]
});
}
runIntro();
