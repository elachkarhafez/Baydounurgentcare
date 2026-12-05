/* Blazin Coop. The page is their checkered paper basket: pick a lunch deal and it gets packed in front of you. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM, NS = 'http://www.w3.org/2000/svg';
const ITEMS = Object.fromEntries(C.menu.map(m => [m.id, m]));

/* ---------- 1. the opening: rim draws, disc fills, flames lick up, the rooster bursts out of the box,
   BLAZIN then COOP slam in letter by letter, embers and sparks, a shine, then a burning curtain lifts away ---------- */
const sign = $('#sign');
const letters1 = ['B', 'L', 'A', 'Z', 'I', 'N'], letters2 = ['C', 'O1', 'O2', 'P', 'bun'];
const GROUPS = {
  B: [61, 62, 63, 74], L: [64, 70, 75], A: [65, 71, 76], Z: [72, 73, 77], I: [66, 67, 78], N: [68, 69, 79, 80],
  C: [81, 82, 92], O1: [83, 84, 93], O2: [85, 86, 87, 94], P: [88, 89, 95], bun: [90, 91]
};
const ids = k => GROUPS[k].map(n => 'p' + n);
function centre(c, list) {
  const b = list.map(id => c.S.parts[id]).filter(Boolean).reduce((a, x) => [Math.min(a[0], x.p.bbox[0]), Math.min(a[1], x.p.bbox[1]), Math.max(a[2], x.p.bbox[2]), Math.max(a[3], x.p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
}
/* every part of a group scales around one shared point, so the group moves as one piece */
function around(c, list, O, frames, t) {
  list.forEach(id => {
    const x = c.S.parts[id]; if (!x) return;
    const to = `${(O[0] - x.p.bbox[0]).toFixed(1)}px ${(O[1] - x.p.bbox[1]).toFixed(1)}px`;
    c.animate(x.g, frames.map(f => Object.assign({ transformOrigin: to }, f)), t);
  });
  return t.at + t.dur;
}
function fireEdge() {
  const d = document.createElement('div'); d.className = 'fire-edge';
  const tongues = (n, lo, hi, seed) => {
    let s = seed, r = () => (s = (s * 9301 + 49297) % 233280) / 233280, p = 'M0 0H400V8';
    for (let i = n; i >= 0; i--) { const x = i / n * 400, w = 400 / n; p += `Q${(x + w * .5).toFixed(1)} ${(lo + r() * (hi - lo)).toFixed(1)} ${x.toFixed(1)} 8`; }
    return p + 'Z';
  };
  d.innerHTML = `<svg viewBox="0 0 400 110" preserveAspectRatio="none"><path fill="#F0BC2E" d="${tongues(13, 70, 108, 3)}"/><path fill="#EC6F1E" d="${tongues(17, 50, 90, 7)}"/><path fill="#C53119" d="${tongues(11, 30, 70, 11)}"/><path fill="#1A0B07" d="${tongues(23, 10, 34, 5)}"/></svg>`;
  return d;
}
function runIntro() { Sign.intro(sign, LOGO, {
  mount: { label: 'Blazin Coop', glow: false, strokeColor: '#2A0E06', strokeWidth: 1.4 },
  exit: 'lift',
  handoff: { at: 2.05, dur: .5 },
  stageWidth: Math.min(innerWidth * .74, 380),
  beats: [
    { type: 'custom', at: 0, run: c => { const ov = document.querySelector('.pr-ov'); if (ov) { const f = fireEdge(); ov.appendChild(f); c.temp(f); } return 0; } },
    { type: 'trace', target: 'rim', at: 0, dur: .5, stagger: .03 },
    { type: 'fill', target: 'rim', at: .32, dur: .25 },
    { type: 'fill', target: 'disc', at: .4, dur: .25 },
    { type: 'trace', target: 'outline', at: .35, dur: .35 },
    { type: 'fill', target: 'outline', at: .8, dur: .15 },
    { type: 'custom', at: .5, run: c => around(c, c.pick('flames').map(x => x.p.id), [118, 130], [
      { transform: 'scale(.6,0)', opacity: 0 }, { offset: .55, transform: 'scale(1.05,1.18)', opacity: 1 }, { offset: .78, transform: 'scale(.97,.94)', opacity: 1 }, { transform: 'scale(1,1)', opacity: 1 }
    ], { at: .5, dur: .55, ease: 'cubic-bezier(.3,.7,.3,1)' }) },
    { type: 'particles', from: 'flames', shape: 'spark', count: 20, color: ['#F0BC2E', '#EC6F1E', '#FFF4D6'], at: .62, dur: .9, angle: -90, spread: 80, gravity: -60, speed: 150, life: .8 },
    { type: 'custom', at: .82, run: c => around(c, c.pick('rooster').map(x => x.p.id), [140, 168], [
      { transform: 'translate(0px,30px) scale(.55,.12)', opacity: 0 },
      { offset: .3, transform: 'translate(0px,-14px) scale(.84,1.24)', opacity: 1 },
      { offset: .56, transform: 'translate(0px,4px) scale(1.14,.86)', opacity: 1 },
      { offset: .8, transform: 'translate(0px,-2px) scale(.97,1.04)', opacity: 1 },
      { transform: 'translate(0px,0px) scale(1,1)', opacity: 1 }
    ], { at: .82, dur: .62, ease: 'linear' }) },
    { type: 'custom', at: 1.2, run: c => {
      let end = 0;
      [[letters1, 1.2], [letters2, 1.6]].forEach(([L, t0]) => L.forEach((k, i) => {
        const list = ids(k), O = centre(c, list), at = t0 + i * .065;
        end = around(c, list, O, [{ transform: 'translate(0px,-16px) scale(2.3)', opacity: 0 }, { offset: .62, transform: 'translate(0px,1px) scale(.88)', opacity: 1 }, { transform: 'translate(0px,0px) scale(1)', opacity: 1 }], { at, dur: .26, ease: 'cubic-bezier(.5,0,.6,1)' });
      }));
      [1.28, 1.68].forEach(at => c.animate(c.svg, [{ translate: '0px 0px' }, { translate: '3px -2px' }, { translate: '-3px 2px' }, { translate: '2px 1px' }, { translate: '0px 0px' }], { at, dur: .22, ease: 'linear' }));
      return end;
    } },
    { type: 'particles', from: 'blazin', shape: 'spark', count: 14, color: ['#F0BC2E', '#FFFFFF'], at: 1.3, dur: .35, life: .5 },
    { type: 'particles', from: 'coop', shape: 'spark', count: 10, color: ['#EC6F1E', '#F0BC2E'], at: 1.72, dur: .3, life: .45 },
    { type: 'sweep', at: 1.92, dur: .45 }
  ],
  onDone: () => startBasket()
}); }

/* ---------- 2. the basket: drawn in SVG, packed piece by piece ---------- */
const svg = $('#basket');
const mk = (tag, a = {}, par) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HEATS = [['#E6A24E', '#C47A2E', '#8A4E1C'], ['#E49048', '#C2652A', '#84401A'], ['#DE6E36', '#B84A22', '#7A2B12'], ['#D2512A', '#A3301A', '#6E1C0E'], ['#B8341C', '#861F10', '#55120A'], ['#9A2414', '#651309', '#3A0904']];
const defs = mk('defs', {}, svg);
defs.innerHTML = `
<pattern id="chk" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)"><rect width="26" height="26" fill="#FDFBFB"/><rect width="13" height="13" fill="#E53F2B"/><rect x="13" y="13" width="13" height="13" fill="#E53F2B"/></pattern>
<radialGradient id="glaze" cx=".4" cy=".35" r=".75"><stop offset="0"/><stop offset=".55"/><stop offset="1"/></radialGradient>
<linearGradient id="bun" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#F3B877"/><stop offset=".55" stop-color="#CF7C3C"/><stop offset="1" stop-color="#A45524"/></linearGradient>
<radialGradient id="cola" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#5A3420"/><stop offset="1" stop-color="#22120A"/></radialGradient>
<radialGradient id="sauce" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#F2B08E"/><stop offset="1" stop-color="#D9784F"/></radialGradient>
<radialGradient id="shade" cx=".5" cy=".45" r=".65"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>`;
const glazeStops = $$('#glaze stop', svg);
function setHeat(i) { HEATS[i].forEach((col, k) => glazeStops[k].setAttribute('stop-color', col)); }

/* the black basket and its paper */
mk('ellipse', { cx: 200, cy: 286, rx: 168, ry: 14, fill: 'rgba(0,0,0,.28)' }, svg);
mk('rect', { x: 36, y: 74, width: 328, height: 206, rx: 30, fill: '#140D0A' }, svg);
mk('rect', { x: 46, y: 82, width: 308, height: 190, rx: 24, fill: '#2A1E19', stroke: '#3D2C25', 'stroke-width': 2 }, svg);
const paper = mk('g', {}, mk('g', {}, svg));
paper.classList.add('a');
mk('rect', { x: 58, y: 90, width: 284, height: 174, rx: 6, fill: 'url(#chk)' }, paper);
mk('rect', { x: 58, y: 90, width: 284, height: 174, rx: 6, fill: 'url(#shade)' }, paper);
const flaps = [['58,128 24,70 104,90', '58 90'], ['296,90 376,66 342,132', '342 90'], ['58,222 22,284 106,264', '58 264'], ['342,218 380,282 294,264', '342 264']].map(([pts]) => {
  const g = mk('g', { class: 'a' }, svg); mk('polygon', { points: pts, fill: 'url(#chk)', stroke: 'rgba(0,0,0,.08)' }, g); return g;
});
const itemsG = mk('g', {}, svg);
const drinkG = mk('g', {}, svg);

function blob(cx, cy, rx, ry, n = 10, j = .16) {
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 - j / 2 + rnd() * j; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  let d = ''; pts.forEach((p, i) => { const q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (i ? 'Q' : `M${((pts[n - 1][0] + p[0]) / 2).toFixed(1)} ${((pts[n - 1][1] + p[1]) / 2).toFixed(1)}Q`) + `${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; });
  return d + 'Z';
}
function crumbs(g, cx, cy, rx, ry, n, col) { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()); mk('circle', { cx: cx + Math.cos(a) * rx * r, cy: cy + Math.sin(a) * ry * r, r: .8 + rnd() * 1.6, fill: col, opacity: .55 }, g); } }
function flakes(g, cx, cy, rx, ry) { const n = [0, 0, 2, 5, 9, 14][heat]; for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()); mk('rect', { x: cx + Math.cos(a) * rx * r, y: cy + Math.sin(a) * ry * r, width: 2.4, height: 1.4, rx: .6, fill: i % 3 ? '#3A0904' : '#F25A2A', transform: `rotate(${rnd() * 180} ${cx} ${cy})`, class: 'flake' }, g); } }
function chicken(g, cx, cy, rx, ry) {
  mk('path', { d: blob(cx, cy, rx, ry, 12, .22), fill: 'url(#glaze)', stroke: '#3A0E06', 'stroke-width': 1 }, g);
  crumbs(g, cx, cy, rx * .85, ry * .8, 14, '#3A0E06'); flakes(g, cx, cy, rx * .8, ry * .7);
  mk('ellipse', { cx: cx - rx * .3, cy: cy - ry * .35, rx: rx * .28, ry: ry * .16, fill: '#fff', opacity: .22 }, g);
}
function place(x, y, r = 0, s = 1) { const o = mk('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, itemsG); const g = mk('g', { class: 'a' }, o); return g; }
function slider(x, y, r) {
  const g = place(x, y, r);
  mk('ellipse', { cx: 4, cy: 16, rx: 58, ry: 30, fill: 'rgba(0,0,0,.3)' }, g);
  mk('ellipse', { cx: 0, cy: 12, rx: 50, ry: 27, fill: '#B5652B' }, g);
  chicken(g, 0, 12, 66, 33);
  const sl = mk('g', {}, g);
  mk('path', { d: blob(0, 5, 52, 25, 16, .16), fill: '#F4EEDC', stroke: '#E2D7BE' }, sl);
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()); mk('rect', { x: Math.cos(a) * 42 * rr, y: 2 + Math.sin(a) * 19 * rr, width: 6, height: 1.6, rx: .8, fill: ['#E58A3A', '#8E4B7A', '#9CBF4C'][i % 3], transform: `rotate(${rnd() * 180})` }, sl); }
  [[-26, 12], [22, 14]].forEach(([px, py]) => { mk('circle', { cx: px, cy: py, r: 8.5, fill: '#C9CB5E', stroke: '#8D9A2F', 'stroke-width': 1.4 }, g); mk('circle', { cx: px, cy: py, r: 4.5, fill: 'none', stroke: '#A8B045', 'stroke-width': 1 }, g); });
  mk('ellipse', { cx: -2, cy: -13, rx: 43, ry: 27, fill: 'url(#bun)', stroke: '#8E4A1E', 'stroke-width': 1 }, g);
  mk('ellipse', { cx: -15, cy: -24, rx: 14, ry: 6, fill: '#fff', opacity: .28 }, g);
  mk('path', { d: 'M-28 -8 Q-2 1 26 -10', fill: 'none', stroke: '#A45524', 'stroke-width': 1.2, opacity: .5 }, g);
  return g;
}
function nugget(x, y, r) { const g = place(x, y, r); mk('ellipse', { cx: 3, cy: 6, rx: 19, ry: 14, fill: 'rgba(0,0,0,.28)' }, g); chicken(g, 0, 0, 19 + rnd() * 4, 14 + rnd() * 3); return g; }
function pickle(x, y) { const g = place(x, y, rnd() * 60); mk('ellipse', { cx: 0, cy: 0, rx: 10, ry: 9, fill: '#C9CB5E', stroke: '#7E8A28', 'stroke-width': 1.4 }, g); mk('ellipse', { cx: 0, cy: 0, rx: 5.5, ry: 5, fill: 'none', stroke: '#A8B045' }, g); return g; }
function fry(x, y, r, len) {
  const g = place(x, y, r); let d = 'M-6.5 ' + (-len / 2);
  for (let k = -len / 2; k <= len / 2; k += 4) d += `L${(k / 4) % 2 ? -7.2 : -5.6} ${k}`;
  for (let k = len / 2; k >= -len / 2; k -= 4) d += `L${(k / 4) % 2 ? 7.2 : 5.6} ${k}`;
  mk('path', { d: d + 'Z', fill: '#F2C552', stroke: '#C98E2E', 'stroke-width': .9, 'stroke-linejoin': 'round' }, g);
  mk('line', { x1: -1.5, y1: -len / 2 + 4, x2: -1.5, y2: len / 2 - 4, stroke: '#FBE29A', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
  return g;
}
function sauceCup(x, y) { const g = place(x, y); mk('circle', { cx: 2, cy: 5, r: 25, fill: 'rgba(0,0,0,.28)' }, g); mk('circle', { r: 24, fill: '#EFE8E2', stroke: '#CFC6BF', 'stroke-width': 2 }, g); mk('circle', { r: 19, fill: 'url(#sauce)' }, g); mk('path', { d: 'M-12 -8 A15 15 0 0 1 6 -15', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .55 }, g); crumbs(g, 0, 0, 14, 14, 6, '#9B3A1C'); return g; }
function drink(x, y) {
  const o = mk('g', { transform: `translate(${x} ${y})` }, drinkG), g = mk('g', { class: 'a' }, o);
  mk('circle', { cx: 4, cy: 8, r: 36, fill: 'rgba(0,0,0,.3)' }, g); mk('circle', { r: 35, fill: 'url(#cola)', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 3 }, g);
  [[-12, -10, 20], [8, -14, -15], [10, 8, 35], [-10, 10, 5]].forEach(([ix, iy, ir]) => mk('rect', { x: ix - 8, y: iy - 8, width: 16, height: 16, rx: 4, fill: 'rgba(255,255,255,.28)', stroke: 'rgba(255,255,255,.45)', transform: `rotate(${ir} ${ix} ${iy})` }, g));
  mk('path', { d: 'M-20 -18 A28 28 0 0 1 14 -27', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, opacity: .6, 'stroke-linecap': 'round' }, g);
  return g;
}
function bowl(x, y) {
  const g = place(x, y);
  mk('ellipse', { cx: 5, cy: 10, rx: 100, ry: 78, fill: 'rgba(0,0,0,.3)' }, g); mk('ellipse', { rx: 98, ry: 76, fill: '#FFFFFF', stroke: '#E3DBD5', 'stroke-width': 4 }, g); mk('ellipse', { rx: 84, ry: 64, fill: '#EDE7DC' }, g);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + rnd(), rr = 24 + rnd() * 30, lx = Math.cos(a) * rr * 1.1, ly = Math.sin(a) * rr * .8, rot = a * 57 + 90; mk('ellipse', { cx: lx, cy: ly, rx: 28, ry: 12, fill: ['#7DB343', '#A9CF5C', '#5E9A33'][i % 3], stroke: '#4E7F28', transform: `rotate(${rot} ${lx} ${ly})` }, g); mk('line', { x1: lx - 20, y1: ly, x2: lx + 20, y2: ly, stroke: '#D9EBA8', 'stroke-width': 1.2, transform: `rotate(${rot} ${lx} ${ly})` }, g); }
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 48; chicken(g, Math.cos(a) * rr * 1.2, Math.sin(a) * rr * .85, 11 + rnd() * 3, 9 + rnd() * 2); }
  for (let i = 0; i < 6; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 50, cx = Math.cos(a) * rr * 1.2, cy = Math.sin(a) * rr * .8; mk('rect', { x: cx - 6, y: cy - 6, width: 12, height: 12, rx: 3, fill: '#D9A55A', stroke: '#A8742E', transform: `rotate(${rnd() * 90} ${cx} ${cy})` }, g); }
  for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 54, cx = Math.cos(a) * rr * 1.2, cy = Math.sin(a) * rr * .8; mk('rect', { x: cx, y: cy, width: 7, height: 2.4, fill: '#FBF7EC', transform: `rotate(${rnd() * 180} ${cx} ${cy})` }, g); }
  let d = 'M-60 -20'; for (let i = 0; i < 9; i++) d += `Q${-52 + i * 14} ${i % 2 ? 26 : -30} ${-46 + i * 14} ${i % 2 ? -14 : 14}`;
  mk('path', { d, fill: 'none', stroke: '#B8331C', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .9 }, g);
  return g;
}
function sweetCup(x, y, kind) {
  const g = place(x, y);
  mk('circle', { cx: 2, cy: 5, r: 25, fill: 'rgba(0,0,0,.28)' }, g);
  if (kind === 'Corn muffin') { mk('circle', { r: 24, fill: '#E9E1D3', stroke: '#C9BFAE', 'stroke-width': 2, 'stroke-dasharray': '3 2' }, g); mk('path', { d: blob(0, 0, 20, 20, 9, .12), fill: '#E7B347', stroke: '#B9852A' }, g); crumbs(g, 0, 0, 14, 14, 10, '#C98E2E'); mk('ellipse', { cx: -6, cy: -7, rx: 7, ry: 4, fill: '#fff', opacity: .3 }, g); }
  else { mk('circle', { r: 24, fill: '#F7F1E6', stroke: '#D8D0C6', 'stroke-width': 2 }, g); mk('circle', { r: 19, fill: '#F1DDA5' }, g); crumbs(g, 0, 0, 15, 15, 12, '#C9974E'); mk('circle', { cx: 4, cy: -3, r: 7, fill: '#E2B866', stroke: '#B98A3E' }, g); }
  return g;
}

/* the build */
let deal = 'slider-deal', heat = 3, sweet = '', built = false, packing = 0;
const A = (n, kf, o) => RM() ? null : n.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)' }, o));
const drop = (g, delay, h = 240) => A(g, [{ transform: `translateY(-${h}px) rotate(-8deg)`, opacity: 0 }, { offset: .5, transform: 'translateY(7px) rotate(2deg)', opacity: 1 }, { offset: .72, transform: 'translateY(-6px) rotate(-1deg)', opacity: 1 }, { transform: 'translateY(0px) rotate(0deg)', opacity: 1 }], { duration: 620, delay, easing: 'linear' });
function pack(first) {
  const run = ++packing; seed = 7 + heat * 3; setHeat(heat);
  const old = [...itemsG.children, ...drinkG.children];
  const out = RM() || !old.length ? 0 : 160;
  old.forEach(n => A(n, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: out }));
  setTimeout(() => {
    if (run !== packing) return;
    itemsG.textContent = ''; drinkG.textContent = '';
    let t = 0;
    if (first) {
      A(paper, [{ transform: 'scale(.12) rotate(-30deg)', opacity: 0 }, { offset: .6, transform: 'scale(1.04) rotate(2deg)', opacity: 1 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { duration: 560 });
      flaps.forEach((f, i) => A(f, [{ transform: 'scale(0)', opacity: 0 }, { offset: .7, transform: 'scale(1.12)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, delay: 300 + i * 70 }));
      t = 620;
    }
    const fries = (n, x0, x1, y0, y1) => { const lin = place((x0 + x1) / 2, (y0 + y1) / 2, 6); mk('rect', { x: -(x1 - x0) / 2 - 16, y: -(y1 - y0) / 2 - 18, width: x1 - x0 + 32, height: y1 - y0 + 36, rx: 8, fill: '#F7F3EE', stroke: '#DDD3CA' }, lin); A(lin, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 220, delay: t }); t += 120; for (let i = 0; i < n; i++) { const g = fry(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), -60 + rnd() * 120 + (i % 4 ? 0 : 90), 34 + rnd() * 20); A(g, [{ transform: `translate(${(rnd() - .5) * 50}px,-170px) rotate(${(rnd() - .5) * 540}deg)`, opacity: 0 }, { offset: .65, transform: 'translate(0px,5px) rotate(6deg)', opacity: 1 }, { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 }], { duration: 520, delay: t + i * 38, easing: 'cubic-bezier(.4,0,.6,1)' }); } t += n * 38 + 200; };
    if (deal === 'slider-deal') {
      drop(slider(140, 150, -6), t); drop(slider(170, 216, 5), t + 200); t += 520;
      fries(24, 262, 314, 116, 204);
      drop(sauceCup(300, 236), t, 160); t += 260;
      drop(drink(352, 66), t, 120); t += 300;
    } else if (deal === 'boneless-meal') {
      [[104, 130], [150, 122], [196, 132], [96, 178], [142, 172], [190, 180], [118, 224], [168, 226]].forEach(([x, y], i) => drop(nugget(x, y, rnd() * 90), t + i * 70, 200));
      t += 8 * 70 + 260;
      [pickle(130, 150), pickle(176, 200)].forEach((g, i) => drop(g, t + i * 90, 120)); t += 260;
      fries(22, 262, 314, 116, 206);
      drop(sauceCup(296, 238), t, 160); t += 260;
      drop(drink(352, 66), t, 120); t += 300;
    } else {
      drop(bowl(200, 176), t, 260); t += 600;
    }
    if (sweet) { drop(sweetCup(deal === 'caesar' ? 330 : 88, deal === 'caesar' ? 246 : 250, sweet), t, 160); t += 260; }
    built = true;
  }, out);
}
function ticket() {
  const it = ITEMS[deal], price = it.price + (sweet ? 1 : 0), el = $('.t-price');
  $('.t-name').textContent = it.name.replace('Hot Chicken ', '');
  $('.t-heat').textContent = C.heat[heat][0] + ' heat' + (sweet ? ' + ' + sweet.toLowerCase() : '');
  const from = parseFloat(el.dataset.v || price), t0 = performance.now();
  el.dataset.v = price;
  const step = now => { const k = RM() ? 1 : Math.min(1, (now - t0) / 380); el.textContent = order.money(from + (price - from) * k); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function radio(group, btn) { $$('[role=radio]', group).forEach(b => b.setAttribute('aria-checked', b === btn)); }
$('.heatrow').innerHTML = C.heat.map((h, i) => `<button type="button" role="radio" data-i="${i}" aria-checked="${i === heat}"${h[1] ? ` title="${h[1]}"` : ''}>${h[0]}</button>`).join('');
$('.deals').addEventListener('click', e => { const b = e.target.closest('[data-deal]'); if (!b || b.dataset.deal === deal) return; deal = b.dataset.deal; radio($('.deals'), b); pack(false); ticket(); });
$('.heatrow').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; heat = +b.dataset.i; radio($('.heatrow'), b); pack(false); ticket(); if (heat === 5) UI.toast('Blazin. About 1,600,000 Scoville. Respect.'); });
$('.sweetrow').addEventListener('click', e => { const b = e.target.closest('[data-sweet]'); if (!b) return; sweet = b.dataset.sweet; radio($('.sweetrow'), b); pack(false); ticket(); });
let started = false;
function startBasket() { if (started) return; started = true; pack(true); ticket(); }
setTimeout(startBasket, 4500);

/* ---------- 3. the order and the hand-offs ---------- */
const order = Order.create({
  key: 'blazincoop', name: 'Blazin Coop', currency: C.currency, items: C.menu,
  channels: { ig: C.ig, url: C.toast },
  greeting: 'Hi Blazin Coop! Order from your website:',
  steps: [
    { id: 'where', title: 'Which Coop?', fields: [
      { name: 'loc', label: 'Pick up at', type: 'choice', options: C.locations.map(l => l.name), required: true },
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
      { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'when', title: 'When', fields: [
      { name: 'time', label: 'When', type: 'choice', options: ['As soon as it is ready', 'Later today'] },
      { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Send it', review: true }]
});
$('#addBasket').addEventListener('click', e => {
  const it = ITEMS[deal], opts = [{ group: 'Heat', label: C.heat[heat][0], price: 0 }];
  if (sweet) opts.push({ group: 'Sweet Deal', label: sweet, price: 1 });
  order.add(it, { qty: 1, opts }); order.fly(e.currentTarget, $('.nav [data-bag]'));
  UI.toast(it.name + ', ' + C.heat[heat][0] + ' heat, in your order');
  const s = svg.closest('.basket-wrap'); A(s, [{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 260, fill: 'none' });
});

/* locations: built before Order.ui so their Order buttons open the same bag */
$('#locs').innerHTML = C.locations.map(l => `<article class="loc"><h3>${UI.esc(l.name)}</h3><address>${UI.esc(l.address)}</address><p>${UI.esc(l.note)}</p>
<div class="row"><button class="cta" type="button" data-bag data-loc="${UI.esc(l.name)}">Order for ${UI.esc(l.name)}</button><a class="cta ghost" href="${UI.esc(l.maps)}" target="_blank" rel="noopener">Directions</a></div></article>`).join('');
$$('[data-loc]').forEach(b => b.addEventListener('click', () => { order.set('loc', b.dataset.loc); }, true));

Order.ui(order, {
  primary: C.toast ? 'url' : 'ig',
  labels: { ig: 'Copy it and DM them on Instagram', url: 'Copy it and open Toast' },
  note: C.toast ? '' : 'Demo: your order is copied as a message for their Instagram DMs. To pay online, use the Toast link in their bio.'
});

/* ---------- 4. lunch specials board (menu.js) and the live lunch clock ---------- */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'Lunch specials',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.nav [data-bag]')); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});
Hours.live(s => {
  const msg = s.open ? 'Lunch specials are on now, till 4 PM' : /tomorrow/.test(s.text) ? 'Lunch specials are back tomorrow at 11 AM' : 'Lunch specials start at 11 AM';
  $$('[data-lunch]').forEach(el => el.textContent = msg);
  $('.lunchnow').classList.toggle('on', s.open);
  $('[data-lunch-big]').textContent = s.open ? 'On now till 4 PM' : '11 AM to 4 PM';
}, C.lunch, C.tz);

/* ---------- 5. the waiver: sign with a finger, it stamps and catches fire ---------- */
(() => {
  const cv = $('#sig'), ctx = cv.getContext('2d'), done = $('#sigDone'), paperEl = $('#paper');
  let ink = 0, last = null, down = false;
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineWidth = 2.6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#1D1612'; ink = 0; done.disabled = true; };
  fit(); addEventListener('resize', () => { if (!paperEl.classList.contains('signed')) fit(); });
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { if (paperEl.classList.contains('signed')) return; down = true; last = pt(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!down) return; const p = pt(e);
    ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.quadraticCurveTo(last[0], last[1], (last[0] + p[0]) / 2, (last[1] + p[1]) / 2); ctx.lineTo(p[0], p[1]); ctx.stroke();
    ink += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; if (ink > 60) done.disabled = false;
  });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { down = false; }));
  $('#sigClear').addEventListener('click', () => { if (paperEl.classList.contains('signed')) return; ctx.clearRect(0, 0, cv.width, cv.height); ink = 0; done.disabled = true; });
  done.addEventListener('click', () => {
    paperEl.classList.add('signed'); done.disabled = true;
    setTimeout(() => {
      paperEl.classList.add('lit');
      A(paperEl, [{ translate: '0 0' }, { translate: '4px -2px' }, { translate: '-4px 2px' }, { translate: '0 0' }], { duration: 240, fill: 'none' });
      if (!RM()) for (let i = 0; i < 18; i++) {
        const s = document.createElement('i'); s.className = 'ember'; s.style.left = (5 + Math.random() * 90) + '%'; paperEl.appendChild(s);
        s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 60}px,-${120 + Math.random() * 140}px) scale(.3)`, opacity: 0 }], { duration: 900 + Math.random() * 700, delay: Math.random() * 500, easing: 'ease-out' }).onfinish = () => s.remove();
      }
      $('#wvAfter').hidden = false;
    }, 380);
  });
  $('#wvDm').addEventListener('click', () => {
    Order.copy("I signed the waiver on your website. I'm coming for the Blazin' Tender Challenge.");
    UI.toast('Copied. Paste it in the DM.'); Order.open('https://ig.me/m/' + C.ig, true);
  });
})();

/* ---------- 6. catering: a prefilled DM ---------- */
$('#catform').addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.target), g = k => (f.get(k) || '').toString().trim();
  const msg = `Hi Blazin Coop! Catering request from your website:\nName: ${g('name')}\nDate: ${g('date')}\nPeople: ${g('count')}` + (g('where') ? `\nWhere: ${g('where')}` : '') + (g('note') ? `\nThinking: ${g('note')}` : '');
  UI.toast(Order.copy(msg) ? 'Copied. Paste it in the DM.' : 'Opening Instagram'); Order.open('https://ig.me/m/' + C.ig, true);
});

/* ---------- 7. page machinery ---------- */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
runIntro();
window.__site = { order, pack, state: () => ({ deal, heat, sweet, built }) };
