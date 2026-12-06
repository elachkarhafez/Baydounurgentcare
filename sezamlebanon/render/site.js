/* SEzAM. The page is their box: a bun seals shut in the opening, you pull buns open to see inside,
   then fill a real Duo or Trio Box and hand it to their Instagram DMs. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
const money = v => v == null ? 'ask at the counter' : (+v).toFixed(2);
const SPR = ['#F6C944', '#3F9BDB', '#63AE55', '#F2A23E', '#E13E30'];

/* ---------- 1. the opening: a bun presses shut, SEzAM stamps on like the box lid, cheese stretches, then it flies to the nav ---------- */
function bunHalves(g, cx, cy, w) {
  /* drawn sealed bun: dome top, shallow bottom, crimped seam. Returns the parts so a beat can move them */
  const defs = mk('defs', {}, g), gid = 'bg' + Math.random().toString(36).slice(2, 7);
  const lg = mk('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [[0, '#F0AE5A'], [.55, '#D98632'], [1, '#B4621E']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, lg));
  const h = w * .36, b = w * .16, x0 = cx - w / 2, x1 = cx + w / 2;
  const top = mk('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, g);
  mk('path', { d: `M${x0} ${cy}C${x0} ${cy - h * 1.25} ${x1} ${cy - h * 1.25} ${x1} ${cy}Z`, fill: `url(#${gid})` }, top);
  mk('path', { d: `M${x0 + w * .12} ${cy - h * .55}C${cx - w * .2} ${cy - h * .95} ${cx + w * .05} ${cy - h * .98} ${cx + w * .2} ${cy - h * .9}`, fill: 'none', stroke: '#FFE2AE', 'stroke-width': w * .03, 'stroke-linecap': 'round', opacity: .55 }, top);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * .8 + .1, x = x0 + w * a, y = cy - h * (.55 + Math.sin(a * Math.PI) * .32) + (i % 2) * w * .02;
    mk('ellipse', { cx: x.toFixed(1), cy: y.toFixed(1), rx: w * .022, ry: w * .011, fill: '#FFF4DA', transform: `rotate(${(i * 37) % 60 - 30} ${x.toFixed(1)} ${y.toFixed(1)})` }, top);
  }
  const bot = mk('g', { style: 'transform-box:fill-box;transform-origin:50% 0%' }, g);
  mk('path', { d: `M${x0} ${cy}C${x0 + w * .04} ${cy + b * 1.1} ${x1 - w * .04} ${cy + b * 1.1} ${x1} ${cy}Z`, fill: '#C26F27' }, bot);
  let seam = `M${x0} ${cy}`; const n = 22;
  for (let i = 1; i <= n; i++) { const x = x0 + w * i / n, y = cy + (i % 2 ? w * .018 : -w * .006); seam += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
  const crimp = mk('path', { d: seam, fill: 'none', stroke: '#8E4612', 'stroke-width': w * .016, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, g);
  return { top, bot, crimp };
}
const sprinkle = (s, col, r) => mk('rect', { x: -s, y: -s * .28, width: s * 2, height: s * .56, rx: s * .28, fill: col });

const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'SEzAM', glow: false, strokeColor: '#111' },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .74, 420),
  handoff: { at: 1.9, dur: .55 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const [vx, vy, vw, vh] = c.vb, cx = vx + vw / 2, cy = vy + vh / 2 + 6, g = mk('g', {}, c.S.fx); c.temp(g);
      const B = bunHalves(g, cx, cy, vw * .62);
      c.animate(B.top, [{ translate: `0px ${-vh * 1.1}px`, opacity: 0 }, { translate: '0px 0px', opacity: 1, offset: .82 }, { translate: '0px 6px', opacity: 1 }], { at: 0, dur: .5, ease: 'cubic-bezier(.5,0,.75,0)' });
      c.animate(B.bot, [{ translate: `0px ${vh * 1.1}px`, opacity: 0 }, { translate: '0px 0px', opacity: 1, offset: .82 }, { translate: '0px -4px', opacity: 1 }], { at: 0, dur: .5, ease: 'cubic-bezier(.5,0,.75,0)' });
      c.animate(B.top, [{ scale: '1 1' }, { scale: '1.06 .86' }, { scale: '1 1' }], { at: .42, dur: .3, ease: 'ease-out' });
      c.animate(B.crimp, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { at: .46, dur: .32, ease: 'cubic-bezier(.45,.05,.35,1)' });
      /* the sealed bun drops behind the lid as the letters stamp on */
      c.animate(g, [{ opacity: 1, transform: 'translate(0px,0px) scale(1)' }, { opacity: 0, transform: `translate(${cx * .55}px,${cy * .7}px) scale(.45)` }], { at: .68, dur: .24, ease: 'cubic-bezier(.6,0,.8,.4)' });
      return .95;
    } },
    { type: 'particles', from: [311, 82], shape: 'crumb', count: 14, color: ['#D98632', '#F0AE5A', '#FFF4DA'], at: .46, dur: .08, speed: 260, spread: 160, angle: -90, gravity: 700, life: .55 },
    { type: 'custom', at: .8, run(c) { c.pick('word').forEach((x, k) => { const at = .8 + k * .07; c.animate(x.g, [{ opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1.9, offset: .02 }, { opacity: 1, scale: .93, offset: .7 }, { opacity: 1, scale: 1 }], { at, dur: .3, ease: 'cubic-bezier(.55,0,.4,1)' }); }); return 1.4; } },
    { type: 'particles', from: 'word', shape: sprinkle, count: 30, color: SPR, at: .95, dur: .3, speed: 380, spread: 360, gravity: 520, size: 11, life: .9 },
    { type: 'custom', at: 1.3, run(c) {
      /* cheese stretch: strands pull down from the letters, thin out and snap */
      const xs = [60, 168, 272, 384, 470, 560], g = mk('g', {}, c.S.fx); c.temp(g);
      xs.forEach((x, i) => {
        const L = 46 + (i * 23) % 40, at = 1.3 + i * .04;
        const s = mk('rect', { x: x - 4, y: 128, width: 8, height: L, rx: 4, fill: '#FFE7A3', stroke: '#E9B12F', 'stroke-width': 1.5, style: 'transform-box:fill-box;transform-origin:50% 0%' }, g);
        c.animate(s, [{ scale: '1 0', opacity: 1 }, { scale: '.7 1', opacity: 1, offset: .6 }, { scale: '.35 1.15', opacity: 1, offset: .8 }, { scale: '.2 .2', opacity: 0 }], { at, dur: .55, ease: 'cubic-bezier(.3,.6,.3,1)' });
        const drop = mk('circle', { cx: x, cy: 128 + L, r: 5, fill: '#FFE7A3', stroke: '#E9B12F', 'stroke-width': 1.5 }, g);
        c.animate(drop, [{ opacity: 0, translate: '0px 0px' }, { opacity: 1, translate: '0px 0px', offset: .45 }, { opacity: 0, translate: '0px 70px' }], { at: at + .3, dur: .45, ease: 'cubic-bezier(.5,0,.9,.5)' });
      });
      return 2.0;
    } },
    { type: 'sweep', at: 1.55, dur: .5 }
  ]
});

/* ---------- 2. hero reels: their own clips, dealt like a stack ---------- */
const reels = $$('.reel'); let front = 0, reelT;
function dealReels(i) {
  front = (i + reels.length) % reels.length;
  reels.forEach((r, k) => {
    const pos = (k - front + reels.length) % reels.length; r.dataset.pos = pos;
    const v = $('video', r);
    if (pos === 0) { v.currentTime = 0; const p = v.play(); p && p.catch(() => { }); } else v.pause();
  });
}
dealReels(0);
const reduce = UI.RM();
if (!reduce) reelT = setInterval(() => { if (!document.hidden) dealReels(front + 1); }, 3400);
reels.forEach((r, k) => r.addEventListener('click', () => { dealReels(k); clearInterval(reelT); if (!reduce) reelT = setInterval(() => dealReels(front + 1), 3400); }));

/* clips lower on the page play only while on screen */
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !reduce) { const p = v.play(); p && p.catch(() => { }); } else v.pause(); }), { threshold: .25 });
$$('video[data-auto]').forEach(v => { v.preload = 'metadata'; vio.observe(v); });

/* ---------- 3. open one up: a drawn sealed bun you pull apart ---------- */
const COL = { beef: '#5B3320', kafta: '#7A3F24', steak: '#8A4A2B', strog: '#A0683A', cstrog: '#D8A866', chicken: '#DDA45A', escalope: '#D48A35', shrimp: '#F08E6E', fish: '#EFD8A8', crab: '#F4A383', mush: '#8F6C4E', shawc: '#D69A4E', shawb: '#6E3A22', cheddar: '#F3B12B', mozz: '#FFF2C8', kcheese: '#FFF6D8', kunafa: '#E8902E', choco: '#4A2618', iceberg: '#8DC453', tomato: '#E2463A', pickle: '#9DA640', slaw: '#EEF0D2', fries: '#F5C24B', chips: '#E9B648', sauce: '#F6E2A6', garlic: '#FBF5E6', tarator: '#F1E6C4' };
const svg = $('#bun'), stage = $('.stage');
mk('ellipse', { cx: 180, cy: 222, rx: 130, ry: 12, fill: 'rgba(17,17,17,.14)' }, svg);
const FACE = 'M-62 14C-62 -74 62 -74 62 14L62 30C62 58 -62 58 -62 30Z';
const cp = mk('clipPath', { id: 'face' }, mk('defs', {}, svg)); mk('path', { d: FACE }, cp);
const strandsG = mk('g', {}, svg);
function half(side) {
  const g = mk('g', {}, svg), inner = mk('g', { 'clip-path': 'url(#face)' }, g);
  mk('path', { d: FACE, fill: '#F6E0B3' }, inner);
  const fill = mk('g', {}, inner);
  for (let i = 0; i < 14; i++) mk('circle', { cx: -50 + (i * 37) % 100, cy: -52 + (i * 23) % 40, r: 1.6 + (i % 3), fill: '#E9C98F' }, inner);
  mk('path', { d: FACE, fill: 'none', stroke: '#B4621E', 'stroke-width': 9 }, g);
  mk('path', { d: 'M-48 -40C-30 -62 20 -64 40 -48', fill: 'none', stroke: '#E8A75A', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .7 }, g);
  return { g, fill, side };
}
const L = half(-1), R = half(1); svg.appendChild(strandsG);
const closed = mk('g', {}, svg); const CB = bunHalves(closed, 180, 150, 250); CB.crimp.removeAttribute('stroke-dasharray');
let cur = C.buns[0], P = 0, anim = 0, cheeseY = [];
const OPEN = .8;
function paintFill(h, b) {
  h.fill.textContent = '';
  const top = -14, bot = 34, n = b.layers.length, step = (bot - top) / n; cheeseY = [];
  b.layers.forEach((k, i) => {
    const y = top + i * step, wav = (s) => { let d = `M-70 ${y + s}`; for (let x = -70; x <= 70; x += 14) d += `Q${x + 7} ${y + s + (((x / 14) + i) % 2 ? 3 : -3)} ${x + 14} ${y + s}`; return d; };
    mk('path', { d: wav(0) + `L70 ${y + step + 3}L-70 ${y + step + 3}Z`, fill: COL[k] || '#ccc' }, h.fill);
    if (k === 'fries' || k === 'chips') for (let x = -56; x < 60; x += 12) mk('rect', { x, y: y + 2, width: 6, height: step - 2, rx: 2, fill: '#FFDB72' }, h.fill);
    if (k === 'pickle') for (let x = -50; x < 60; x += 22) mk('circle', { cx: x, cy: y + step / 2, r: step / 2.4, fill: '#B9C35A', stroke: '#7F8A2E', 'stroke-width': 1.5 }, h.fill);
    if (k === 'tomato') for (let x = -54; x < 60; x += 26) mk('ellipse', { cx: x, cy: y + step / 2, rx: 10, ry: step / 2.6, fill: '#F26B5B' }, h.fill);
    if (k === 'shrimp') for (let x = -48; x < 60; x += 30) mk('path', { d: `M${x} ${y + step - 2}a9 7 0 1 1 12 -2`, fill: 'none', stroke: '#FFC2A8', 'stroke-width': 3 }, h.fill);
    if (['mozz', 'kcheese', 'cheddar'].includes(k)) cheeseY.push(y + step / 2);
  });
  if (!cheeseY.length) cheeseY = [top + (bot - top) * .45];
}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function draw(p) {
  P = p;
  const D = 105 * p, rot = 9 * p;
  L.g.setAttribute('transform', `translate(${180 - D} 150) rotate(${-rot} 0 50) scale(.86)`);
  R.g.setAttribute('transform', `translate(${180 + D} 150) rotate(${rot} 0 50) scale(.86)`);
  const ho = sstep(.04, .22, p); L.g.setAttribute('opacity', ho); R.g.setAttribute('opacity', ho);
  closed.setAttribute('opacity', 1 - sstep(.02, .2, p));
  closed.setAttribute('transform', `translate(0 ${-6 * Math.sin(Math.min(p, .2) / .2 * Math.PI)})`);
  /* strands between the inner cut faces: cheese stretches and snaps, other fillings just part */
  strandsG.textContent = '';
  const cheesy = cur.cheese, maxP = cheesy ? .93 : .3;
  if (p > .05 && p < maxP) {
    const ys = cheesy ? cheeseY.flatMap(y => [y - 6, y, y + 6]) : cheeseY, th = cheesy ? 2.2 + 5 * (1 - p / maxP) : Math.max(.8, 3 * (1 - p / maxP));
    ys.forEach((y, i) => {
      const x1 = 180 - D + 47 * Math.cos(rot * Math.PI / 180), x2 = 180 + D - 47 * Math.cos(rot * Math.PI / 180), yy = 150 + y * .86 + (i % 3 - 1) * 2;
      const sag = 10 + 26 * p + (i % 2) * 6;
      const d = `M${x1} ${yy}Q180 ${yy + sag} ${x2} ${yy}`;
      mk('path', { d, fill: 'none', stroke: '#D99A1E', 'stroke-width': th + 2.4 + (i % 2), 'stroke-linecap': 'round', opacity: .55 }, strandsG);
      mk('path', { d, fill: 'none', stroke: cur.sweet ? '#FFF3CC' : '#FFE9A6', 'stroke-width': th + (i % 2), 'stroke-linecap': 'round' }, strandsG);
    });
  }
}
function tween(to, ms = 700) {
  cancelAnimationFrame(anim); const from = P, t0 = performance.now();
  if (reduce) { draw(to); return; }
  const tick = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); draw(from + (to - from) * e); if (k < 1) anim = requestAnimationFrame(tick); else syncBtn(); };
  anim = requestAnimationFrame(tick);
}
const openBtn = $('#bun-open');
const syncBtn = () => { openBtn.textContent = P > .5 ? 'Close it' : 'Open'; };
function pick(b, reopen = true) {
  cur = b;
  $('#bun-name').textContent = b.name;
  $('#bun-price').textContent = money(b.price);
  $('#bun-desc').innerHTML = b.desc.split(', ').map((s, i) => `<span class="ingr" style="animation-delay:${i * 50}ms">${UI.esc(s)}</span>`).join('');
  $$('#bun-chips button').forEach(x => x.setAttribute('aria-pressed', x.dataset.id === b.id));
  const swap = () => { paintFill(L, b); paintFill(R, b); draw(P); if (reopen) tween(OPEN, 800); };
  if (P > .1 && !reduce) { tween(0, 260); setTimeout(swap, 280); } else swap();
}
function showCat(cat) {
  $$('#bun-tabs button').forEach(t => t.setAttribute('aria-selected', t.dataset.cat === cat));
  const list = C.buns.filter(b => b.cat === cat);
  $('#bun-chips').innerHTML = list.map(b => `<button type="button" data-id="${b.id}" aria-pressed="false">${UI.esc(b.name)}</button>`).join('');
  $$('#bun-chips button').forEach(x => x.addEventListener('click', () => pick(C.buns.find(b => b.id === x.dataset.id))));
}
$('#bun-tabs').innerHTML = C.bunCats.map(([k, n, c]) => `<button type="button" role="tab" data-cat="${k}" aria-selected="false" style="--c:${c}">${n}</button>`).join('');
$$('#bun-tabs button').forEach(t => t.addEventListener('click', () => { showCat(t.dataset.cat); pick(C.buns.find(b => b.cat === t.dataset.cat)); }));
showCat('meat'); pick(C.buns[0], false); draw(0);
openBtn.addEventListener('click', () => { hideHint(); tween(P > .5 ? 0 : OPEN, 800); setTimeout(syncBtn, 820); });
const hint = $('#bun-hint'); let hinted = false; const hideHint = () => { if (!hinted) { hinted = true; hint.style.opacity = 0; } };
/* drag the halves apart */
let drag = null;
stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, p: P, moved: false }; cancelAnimationFrame(anim); });
addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.abs(dy) > Math.abs(dx) + 4) { drag = null; return; }
  if (Math.abs(dx) > 4) { drag.moved = true; hideHint(); }
  const sgn = drag.p > .5 ? -1 : 1, w = stage.clientWidth * .45;
  draw(Math.min(1, Math.max(0, drag.p + sgn * Math.abs(dx) / w)));
});
addEventListener('pointerup', () => {
  if (!drag) return; const moved = drag.moved; drag = null;
  if (!moved) { hideHint(); tween(P > .5 ? 0 : OPEN, 800); return; }
  tween(P > .9 ? 1 : P > .45 ? OPEN : 0, 420);
});
/* it shows itself once when it scrolls into view */
new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); setTimeout(() => { if (P < .1) tween(OPEN, 1100); }, 350); } }), { threshold: .55 }).observe(stage);

/* ---------- 4. the box ---------- */
const order = Order.create({
  key: 'sezamlebanon', name: 'SEzAM', currency: 'USD', items: C.buns,
  channels: { ig: C.ig },
  format: () => boxMessage()
});
let size = 'trio', slots = [], meal = false;
try { const s = JSON.parse(localStorage.getItem('sezam-box')); if (s) { size = s.size || size; slots = (s.slots || []).filter(id => C.buns.some(b => b.id === id)); meal = !!s.meal; } } catch (e) { }
const miniBun = () => '<svg viewBox="0 0 100 70" aria-hidden="true"><ellipse cx="50" cy="62" rx="40" ry="5" fill="rgba(0,0,0,.12)"/><path d="M8 44C8 6 92 6 92 44Z" fill="#D98632"/><path d="M8 44C10 56 90 56 92 44Z" fill="#C26F27"/><path d="M8 44l6 2 6-2 6 2 6-2 6 2 6-2 6 2 6-2 6 2 6-2 6 2 6-2 6 2 6-2" fill="none" stroke="#8E4612" stroke-width="2"/><g fill="#FFF4DA"><ellipse cx="34" cy="22" rx="3" ry="1.5"/><ellipse cx="52" cy="17" rx="3" ry="1.5"/><ellipse cx="68" cy="24" rx="3" ry="1.5"/><ellipse cx="44" cy="30" rx="3" ry="1.5"/><ellipse cx="62" cy="33" rx="3" ry="1.5"/></g></svg>';
function save() { try { localStorage.setItem('sezam-box', JSON.stringify({ size, slots, meal })); } catch (e) { } }
function renderBox(dropIdx) {
  const B = C.boxes[size]; slots = slots.slice(0, B.n);
  $$('.seg button').forEach(b => b.setAttribute('aria-checked', b.dataset.size === size));
  const el = $('#slots'); el.style.setProperty('--n', B.n);
  el.innerHTML = Array.from({ length: B.n }, (_, i) => {
    const b = C.buns.find(x => x.id === slots[i]);
    return b ? `<div class="slot full"${i === dropIdx ? '' : ' style="animation:none"'}>${miniBun()}<span>${UI.esc(b.name)}</span><button type="button" data-rm="${i}" aria-label="Take ${UI.esc(b.name)} out">&times;</button></div>`
      : `<div class="slot"><em>Bun ${i + 1}</em><em>pick one above</em></div>`;
  }).join('');
  $$('[data-rm]', el).forEach(x => x.addEventListener('click', () => { slots.splice(+x.dataset.rm, 1); save(); renderBox(); }));
  $('#box-el').classList.toggle('meal', meal);
  $('#meal').checked = meal;
  $('#meal-label').textContent = 'Make it a meal: ' + B.mealNote.split(': ')[1];
  $('#box-count').textContent = slots.length + ' of ' + B.n + ' buns';
  $('#box-total').textContent = money(meal ? B.meal : B.box);
}
$$('.seg button').forEach(b => b.addEventListener('click', () => { size = b.dataset.size; save(); renderBox(); }));
$('#meal').addEventListener('change', e => { meal = e.target.checked; save(); renderBox(); });
$('#bun-add').addEventListener('click', e => {
  const B = C.boxes[size];
  if (slots.length >= B.n) { UI.toast('Your ' + (size === 'duo' ? 'Duo' : 'Trio') + ' Box is full. Take one out below.'); return; }
  slots.push(cur.id); save(); renderBox(slots.length - 1);
  Order.fly && order.fly(e.currentTarget, $('#box-el'));
  UI.toast(cur.name + ' is in your box (' + slots.length + ' of ' + B.n + ')');
});
function boxMessage() {
  const B = C.boxes[size], name = ($('#oname').value || '').trim();
  const lines = [`Hi SEzAM! I filled a ${size === 'duo' ? 'Duo' : 'Trio'} Box on your website:`];
  slots.forEach((id, i) => lines.push(`${i + 1}. ${C.buns.find(b => b.id === id).name}`));
  for (let i = slots.length; i < B.n; i++) lines.push(`${i + 1}. (your pick)`);
  lines.push(meal ? `${B.mealNote} (${money(B.meal)} on the menu)` : `Box only (${money(B.box)} on the menu)`);
  if (name) lines.push('Name: ' + name);
  lines.push('Can I get this at City Center?');
  return lines.join('\n');
}
$('#box-send').addEventListener('click', () => {
  if (!slots.length) { UI.toast('Put at least one bun in the box first'); $('#open').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
  order.send('ig');
});
renderBox();

/* ---------- 5. the counter menu and the tabkha list ---------- */
$('#menu-rail').innerHTML = C.menu.map(s => `<article class="mcard" style="--c:${s.color}"><h3>${UI.esc(s.cat)}</h3><ul>${s.items.map(([n, p, d]) => `<li><span>${UI.esc(n)}</span><b>${p == null ? '' : money(p)}</b>${d ? `<small>${UI.esc(d)}</small>` : ''}</li>`).join('')}</ul></article>`).join('');
$('#tabkha').innerHTML = C.tabkha.map(([n, p, d]) => `<li><span>${UI.esc(n)}</span><small>${UI.esc(d)}</small><b>${money(p)}</b></li>`).join('');
UI.rail($('#new-rail'), $('#new-dots'));
UI.rail($('#menu-rail'), $('#menu-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
