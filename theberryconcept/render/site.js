/* The Berry Concept. Concept: the page is their ring mould, because every Berry Circle starts as chocolate poured into a ring,
   then gets pressed with fruit and finished with gold leaf by hand. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* nav mark: just the monogram and its strawberry, cut from the traced logo */
(() => {
  const keep = ['mark', 'berry', 'coat', 'drizzle', 'leaves'], ps = LOGO.parts.filter(p => keep.includes(p.group));
  const x0 = Math.min(...ps.map(p => p.bbox[0])), y0 = Math.min(...ps.map(p => p.bbox[1])), x1 = Math.max(...ps.map(p => p.bbox[2])), y1 = Math.max(...ps.map(p => p.bbox[3]));
  const svg = el('svg', { viewBox: `${x0 - 6} ${y0 - 6} ${x1 - x0 + 12} ${y1 - y0 + 12}`, 'aria-hidden': 'true' });
  ps.forEach(p => el('path', { d: p.d, fill: p.fill, 'fill-rule': 'evenodd' }, svg));
  $('.brand-mark').appendChild(svg);
})();

/* 1. the opening: the ring draws, the BC fills, the strawberry gets dipped (chocolate climbs, a drip runs, white drizzle
   draws on), gold flecks fall, the letters rise, the bow ties, a light crosses, and the logo settles onto the seal */
const goldLeaf = (s, col, r) => {
  const n = 6 + Math.floor(r() * 3), pts = [];
  for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r() * .5, d = s * (.45 + r() * .55); pts.push((Math.cos(a) * d).toFixed(1) + ',' + (Math.sin(a) * d * .8).toFixed(1)); }
  return el('polygon', { points: pts.join(' '), fill: col });
};
const [vx, vy, vw, vh] = LOGO.viewBox, sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: vw * .004 },
  exit: 'lift',
  handoff: { at: 1.85, dur: .55 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .65 },
    { type: 'trace', target: 'mark', at: .08, dur: .7, stagger: .12 },
    { type: 'fill', target: ['ring', 'mark'], at: .6, dur: .4 },
    { type: 'pop', target: 'berry', at: .45, dur: .4, from: .6, over: 1.06 },
    { type: 'pop', target: 'leaves', at: .55, dur: .35, stagger: .04, from: 0, over: 1.25 },
    { type: 'rise', target: 'coat', at: .75, dur: .45, stagger: .05, dy: vh * .07, ease: 'cubic-bezier(.3,.8,.3,1)' },
    { type: 'custom', at: .98, run: (c, b) => { c.pick('drip').forEach(x => c.animate(x.g, [{ transformOrigin: '50% 0%', scale: '1 0' }, { transformOrigin: '50% 0%', scale: '1 1' }], { at: b.at, dur: .5, ease: 'cubic-bezier(.5,0,.3,1)' })); return b.at + .5; } },
    { type: 'trace', target: 'drizzle', at: 1.0, dur: .3, stagger: .06 },
    { type: 'fill', target: 'drizzle', at: 1.15, dur: .25, stagger: .06 },
    { type: 'particles', shape: goldLeaf, from: [vx + vw * .05, vy - vh * .05, vx + vw * .95, vy + vh * .25], angle: 90, spread: 40, speed: vh * .1, gravity: vh * .3, size: vw * .028, life: 1.25, count: 30, dur: .55, at: .8, color: ['#f7cd72', '#e2b65a', '#fbe3a3', '#ca9c66'] },
    { type: 'rise', target: 'word', at: 1.12, dur: .42, stagger: .028, dy: vh * .03 },
    { type: 'trace', target: 'rules', at: 1.4, dur: .4 },
    { type: 'fill', target: 'rules', at: 1.6, dur: .2 },
    { type: 'custom', at: 1.5, run: (c, b) => { c.pick('bow').forEach(x => c.animate(x.g, [{ opacity: 0, scale: .2, rotate: '-18deg' }, { opacity: 1, scale: 1.12, rotate: '6deg', offset: .65 }, { opacity: 1, scale: 1, rotate: '0deg' }], { at: b.at, dur: .45, ease: 'cubic-bezier(.3,1.4,.5,1)' })); return b.at + .45; } },
    { type: 'sweep', at: 1.62, dur: .5 }
  ]
});

/* 2. the box and the hand-off: everything goes to their Instagram DMs (the order is copied first) */
const sizeName = n => n + ' pieces';
const items = [];
C.products.forEach(p => p.sizes.forEach(([n, price]) => items.push({ id: p.id + '-' + n, name: p.name + ', ' + sizeName(n), price, cat: p.id })));
const order = Order.create({
  key: 'theberryconcept', name: C.name, currency: C.currency, items,
  channels: { ig: C.ig },
  greeting: "Hi! I'd like to order from your website:",
  signoff: 'Pickup in Dearborn, paying cash or Zelle.',
  steps: [
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone (optional)', type: 'tel', autocomplete: 'tel' }] },
    { id: 'pickup', title: 'Pickup in Dearborn', fields: [
      { name: 'day', label: 'Pickup day you want', type: 'date', required: true },
      { name: 'time', label: 'A time that works', placeholder: 'For example, after 5 pm' },
      { name: 'note', label: 'Occasion or notes', type: 'textarea', placeholder: 'Birthday, anniversary, an event...' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
Order.ui(order, { bagTitle: 'Your box', labels: { ig: 'Copy it and DM us on Instagram' } });
const navBox = () => $('.nav [data-bag]');
const addBox = (pid, n, choc, btn) => {
  const it = items.find(i => i.id === pid + '-' + n), label = C.chocolates.find(c => c[0] === choc)[1];
  order.add(it, { opts: [{ group: 'Chocolate', label, price: 0 }] });
  if (btn && !RM) order.fly(btn, navBox());
  UI.toast(`${it.name} in ${label.toLowerCase()} chocolate, added`);
};

/* 3. the circle maker */
const S = { choc: 'milk', fruit: 'ruby', size: 6, gold: 0 };
const svg = $('#circle'), cap = $('#stage-cap');
const defs = el('defs', {}, svg);
defs.innerHTML = `
  <radialGradient id="g-milk" cx="0" cy="0" r="128" gradientUnits="userSpaceOnUse"><stop offset=".5" stop-color="#3f200f"/><stop offset=".64" stop-color="#6b3a1f"/><stop offset=".78" stop-color="#7d4626"/><stop offset=".92" stop-color="#5a2f17"/><stop offset="1" stop-color="#3a1c0c"/></radialGradient>
  <radialGradient id="g-white" cx="0" cy="0" r="128" gradientUnits="userSpaceOnUse"><stop offset=".5" stop-color="#d9c4a2"/><stop offset=".64" stop-color="#f3e6cf"/><stop offset=".78" stop-color="#fbf3e4"/><stop offset=".92" stop-color="#eadbbf"/><stop offset="1" stop-color="#c9b18c"/></radialGradient>
  <radialGradient id="g-seed" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#ff8a95"/><stop offset=".35" stop-color="#d4303f"/><stop offset="1" stop-color="#7a0f1e"/></radialGradient>
  <radialGradient id="g-rasp" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ef6a77"/><stop offset=".5" stop-color="#c22a3a"/><stop offset="1" stop-color="#7d1222"/></radialGradient>
  <radialGradient id="g-blue" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#7d86b3"/><stop offset=".45" stop-color="#36406f"/><stop offset="1" stop-color="#171b36"/></radialGradient>
  <radialGradient id="g-black" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#6a4a73"/><stop offset=".5" stop-color="#2d1734"/><stop offset="1" stop-color="#12070f"/></radialGradient>
  <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7ad"/><stop offset=".4" stop-color="#f2c868"/><stop offset=".7" stop-color="#c9953b"/><stop offset="1" stop-color="#f8dc92"/></linearGradient>
  <linearGradient id="g-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="g-plate" cx="0" cy="0" r="150" gradientUnits="userSpaceOnUse"><stop offset=".8" stop-color="#fffaf3"/><stop offset="1" stop-color="#f1e2cf"/></radialGradient>
  <mask id="m-pour" maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320"><circle id="pour-c" r="96" fill="none" stroke="#fff" stroke-width="64" transform="rotate(-90)" /></mask>
  <clipPath id="c-ring"><path d="${ring(126, 66)}" clip-rule="evenodd"/></clipPath>
  <clipPath id="c-half"><path id="half-p"/></clipPath>`;
function circ(r) { return `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`; }
function ring(ro, ri) { return circ(ro) + circ(ri); }
// a wavy split for mixed chocolate, like the marbled halves in their photos
$('#half-p', defs).setAttribute('d', (() => { let d = 'M0 -170'; for (let k = 0; k <= 24; k++) { const t = k / 24, y = -170 + t * 340, x = Math.sin(t * 9) * 26 + Math.sin(t * 23) * 9; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } return d + 'L170 170L170 -170Z'; })());

el('ellipse', { cx: 4, cy: 12, rx: 150, ry: 146, fill: 'rgba(61,34,18,.14)', filter: 'none' }, svg);
el('circle', { r: 150, fill: 'url(#g-plate)', stroke: '#ca9c66', 'stroke-width': 1.5 }, svg);
el('circle', { r: 141, fill: 'none', stroke: 'rgba(202,156,102,.55)', 'stroke-width': .8 }, svg);
const turn = el('g', {}, svg);          // the plate turns under the pour
const mould = el('path', { d: ring(126, 66), fill: 'none', stroke: '#ca9c66', 'stroke-width': 1.2, 'stroke-dasharray': '4 5', 'fill-rule': 'evenodd' }, turn);
const chocG = el('g', { mask: 'url(#m-pour)' }, turn);
const fruitG = el('g', {}, turn), goldG = el('g', {}, turn);
const sheenG = el('g', { 'clip-path': 'url(#c-ring)' }, svg), sheen = el('rect', { x: -60, y: -190, width: 60, height: 380, fill: 'url(#g-sheen)', opacity: 0 }, sheenG);
const stream = el('path', { d: 'M-5 -162 L5 -162 L4.5 -100 Q0 -92 -4.5 -100 Z', fill: '#6b3a1f', opacity: 0 }, svg);
const pourC = $('#pour-c', defs), CIRC = 2 * Math.PI * 96;
pourC.setAttribute('stroke-dasharray', CIRC + ' ' + CIRC);

let gen = 0;
const anims = new Set();
const A = (node, kf, o) => { if (RM) { const last = kf[kf.length - 1]; for (const k in last) if (k !== 'offset') node.style[k] = last[k]; return Promise.resolve(); } const a = node.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.3,.7,.3,1)' }, o)); anims.add(a); return a.finished.then(() => anims.delete(a)).catch(() => {}); };
const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
const chocName = () => C.chocolates.find(c => c[0] === S.choc)[1];
const prod = () => C.products.find(p => p.id === S.fruit);
const setCap = t => { cap.textContent = t; };

function drawChoc() {
  chocG.innerHTML = '';
  if (S.choc === 'mixed') {
    el('path', { d: ring(126, 66), fill: 'url(#g-white)', 'fill-rule': 'evenodd' }, chocG);
    el('path', { d: ring(126, 66), fill: 'url(#g-milk)', 'fill-rule': 'evenodd', 'clip-path': 'url(#c-half)' }, chocG);
  } else el('path', { d: ring(126, 66), fill: `url(#g-${S.choc})`, 'fill-rule': 'evenodd' }, chocG);
  // poured edge and a soft gloss on the upper left
  el('circle', { r: 125, fill: 'none', stroke: 'rgba(30,12,4,.35)', 'stroke-width': 1.5 }, chocG);
  el('circle', { r: 67, fill: 'none', stroke: 'rgba(30,12,4,.35)', 'stroke-width': 1.5 }, chocG);
  el('path', { d: 'M-104 -40 A112 112 0 0 1 -30 -108', fill: 'none', stroke: 'rgba(255,255,255,.32)', 'stroke-width': 7, 'stroke-linecap': 'round' }, chocG);
  el('path', { d: 'M-62 -24 A66 66 0 0 1 -24 -62', fill: 'none', stroke: 'rgba(255,255,255,.18)', 'stroke-width': 3, 'stroke-linecap': 'round' }, chocG);
  stream.setAttribute('fill', S.choc === 'white' ? '#efe0c4' : '#6b3a1f');
}
async function pour(g) {
  drawChoc();
  setCap(`Pouring ${chocName().toLowerCase()} chocolate into the ring`);
  if (RM) { pourC.style.strokeDashoffset = 0; mould.style.opacity = 0; return; }
  pourC.style.strokeDashoffset = CIRC;
  A(stream, [{ opacity: 1, transform: 'scaleY(0)', transformOrigin: '0 -162px' }, { opacity: 1, transform: 'scaleY(1)', transformOrigin: '0 -162px' }], { duration: 260 });
  await wait(200); if (g !== gen) return;
  A(pourC, [{ strokeDashoffset: CIRC }, { strokeDashoffset: 0 }], { duration: 1300, easing: 'cubic-bezier(.45,.1,.4,1)' });
  A(turn, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 1300, easing: 'cubic-bezier(.45,.1,.4,1)' });
  A(mould, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 400 });
  await wait(1250); if (g !== gen) return;
  A(stream, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(60px)' }], { duration: 300, easing: 'ease-in' });
  await wait(250);
}

function seed(g, x, y, r, rot) {
  const s = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})` }, g);
  const inner = el('g', {}, s);
  el('path', { d: `M0 ${-r * 1.15}C${r * .95} ${-r * .9} ${r * 1.05} ${r * .7} 0 ${r * 1.05}C${-r * 1.05} ${r * .7} ${-r * .95} ${-r * .9} 0 ${-r * 1.15}Z`, fill: 'url(#g-seed)', stroke: 'rgba(80,5,15,.5)', 'stroke-width': .6 }, inner);
  el('ellipse', { cx: -r * .3, cy: -r * .4, rx: r * .28, ry: r * .18, fill: 'rgba(255,255,255,.75)' }, inner);
  return inner;
}
function berryPiece(g, kind, x, y, r, rot, rnd) {
  const s = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})` }, g), inner = el('g', {}, s);
  if (kind === 'blue') {
    el('circle', { r, fill: 'url(#g-blue)' }, inner);
    el('circle', { r: r * .92, fill: 'none', stroke: 'rgba(190,200,235,.25)', 'stroke-width': r * .25 }, inner);
    el('path', { d: [0, 1, 2, 3, 4].map(k => { const a = k / 5 * 6.283; return `M0 0L${(Math.cos(a) * r * .32).toFixed(1)} ${(Math.sin(a) * r * .32).toFixed(1)}`; }).join(''), stroke: '#0f1228', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, inner);
  } else if (kind === 'straw') {
    el('path', { d: `M0 ${r * 1.2}C${-r * 1.3} ${r * .2} ${-r * 1.1} ${-r * 1.1} 0 ${-r * .8}C${r * 1.1} ${-r * 1.1} ${r * 1.3} ${r * .2} 0 ${r * 1.2}Z`, fill: '#c8283a' }, inner);
    el('path', { d: `M0 ${r * .9}C${-r * .8} ${r * .2} ${-r * .7} ${-r * .6} 0 ${-r * .45}C${r * .7} ${-r * .6} ${r * .8} ${r * .2} 0 ${r * .9}Z`, fill: '#f08a8f' }, inner);
    el('path', { d: `M0 ${r * .7}L0 ${-r * .3}`, stroke: '#fbd0cc', 'stroke-width': r * .18, 'stroke-linecap': 'round' }, inner);
    for (let k = 0; k < 7; k++) { const a = rnd() * 6.283, d = r * (.75 + rnd() * .25); el('ellipse', { cx: (Math.cos(a) * d * .9).toFixed(1), cy: (Math.sin(a) * d * .8 + r * .15).toFixed(1), rx: 1, ry: 1.6, fill: '#f6d57a' }, inner); }
  } else {
    const fill = kind === 'rasp' ? 'url(#g-rasp)' : 'url(#g-black)', dot = kind === 'rasp' ? 'rgba(255,190,200,.55)' : 'rgba(200,160,220,.35)';
    el('circle', { r, fill }, inner);
    const n = 9;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, d = r * .58; el('circle', { cx: (Math.cos(a) * d).toFixed(1), cy: (Math.sin(a) * d).toFixed(1), r: r * .34, fill, stroke: 'rgba(0,0,0,.15)', 'stroke-width': .5 }, inner); el('circle', { cx: (Math.cos(a) * d - r * .1).toFixed(1), cy: (Math.sin(a) * d - r * .12).toFixed(1), r: r * .09, fill: dot }, inner); }
    el('circle', { r: r * .3, fill, stroke: 'rgba(0,0,0,.15)', 'stroke-width': .5 }, inner);
  }
  return inner;
}
async function press(g) {
  fruitG.innerHTML = '';
  const r = rng(S.fruit === 'ruby' ? 11 : 23), nodes = [];
  setCap(S.fruit === 'ruby' ? 'Pressing in fresh pomegranate' : 'Pressing in strawberries and berries');
  if (S.fruit === 'ruby') {
    // seeds packed in clusters, with chocolate showing between them like the real ones
    for (let k = 0; k < 150; k++) {
      const a = k / 150 * 6.283 + (r() - .5) * .08, cl = Math.sin(a * 4 + 1) + Math.sin(a * 9) * .5 > -.7, d = 74 + ((k * 7) % 5) / 4 * 44 + (r() - .5) * 8;
      if (!cl && r() < .75) continue;
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      nodes.push(seed(fruitG, x, y, 6.6 + r() * 2.4, a * 57 + 90 + (r() - .5) * 70));
    }
  } else {
    const plan = ['rasp', 'blue', 'straw', 'black', 'rasp', 'blue', 'rasp', 'straw', 'blue', 'black', 'rasp', 'blue', 'straw', 'rasp'];
    plan.forEach((kind, k) => {
      const a = k / plan.length * 6.283 + (r() - .5) * .18, d = 96 + (r() - .5) * 14, x = Math.cos(a) * d, y = Math.sin(a) * d;
      const rad = kind === 'blue' ? 14 + r() * 2 : kind === 'straw' ? 19 : 19 + r() * 3;
      nodes.push(berryPiece(fruitG, kind, x, y, rad, a * 57 + 90, r));
    });
  }
  if (RM) return;
  nodes.forEach(n => n.style.opacity = 0);
  const order = nodes.map((n, k) => k).sort(() => r() - .5);
  order.forEach((k, j) => A(nodes[k], [{ opacity: 0, transform: 'translate(0,-46px) scale(1.5)' }, { opacity: 1, transform: 'translate(0,2px) scale(.94)', offset: .75 }, { opacity: 1, transform: 'translate(0,0) scale(1)' }], { duration: 420, delay: j * (S.fruit === 'ruby' ? 8 : 55), easing: 'cubic-bezier(.3,.6,.4,1)' }));
  await wait(order.length * (S.fruit === 'ruby' ? 8 : 55) + 420);
}
function flake(r) {
  const n = 9 + Math.floor(r() * 4), s = 13 + r() * 10, pts = [];
  for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r() * .4, d = s * (k % 2 ? .6 + r() * .25 : .85 + r() * .3); pts.push((Math.cos(a) * d).toFixed(1) + ',' + (Math.sin(a) * d * .85).toFixed(1)); }
  return pts.join(' ');
}
let goldSeed = 7;
async function gild(g, count) {
  const r = rng(goldSeed += 13), nodes = [];
  setCap('Laying the gold leaf by hand');
  for (let k = 0; k < count; k++) {
    const a = (S.gold + k) * 2.39996 + r() * .4, d = 78 + r() * 42, x = Math.cos(a) * d, y = Math.sin(a) * d;
    const o = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r() * 360).toFixed(0)})` }, goldG), inner = el('g', {}, o);
    el('polygon', { points: flake(r), fill: 'url(#g-gold)', stroke: 'rgba(160,110,30,.45)', 'stroke-width': .5 }, inner);
    el('path', { d: `M${-4 - r() * 4} ${-2 + r() * 4}L${3 + r() * 4} ${-1 + r() * 3}`, stroke: 'rgba(255,250,225,.8)', 'stroke-width': .8 }, inner);
    nodes.push(inner);
  }
  S.gold += count;
  if (RM) return;
  nodes.forEach((n, k) => { n.style.opacity = 0; A(n, [{ opacity: 0, transform: 'translate(-24px,-110px) rotate(-120deg) scale(1.4)' }, { opacity: 1, transform: 'translate(14px,-50px) rotate(-40deg) scale(1.2)', offset: .45 }, { opacity: 1, transform: 'translate(-6px,-12px) rotate(20deg) scale(1.05)', offset: .8 }, { opacity: 1, transform: 'translate(0,0) rotate(0) scale(1)' }], { duration: 900, delay: k * 90, easing: 'cubic-bezier(.35,.2,.4,1)' }); });
  await wait(count * 90 + 900);
}
async function shine() {
  if (RM) return;
  A(sheen, [{ opacity: 0, transform: 'rotate(20deg) translateX(-140px)' }, { opacity: 1, transform: 'rotate(20deg) translateX(-60px)', offset: .2 }, { opacity: 1, transform: 'rotate(20deg) translateX(140px)', offset: .8 }, { opacity: 0, transform: 'rotate(20deg) translateX(220px)' }], { duration: 900, easing: 'ease-in-out' });
  await wait(900);
}
const doneCap = () => setCap(`${prod().name.replace(/s$/, '')} in ${chocName().toLowerCase()} chocolate`);
async function build(from) {
  const g = ++gen;
  anims.forEach(a => a.cancel()); anims.clear();
  if (from === 'choc') { fruitG.innerHTML = ''; goldG.innerHTML = ''; S.gold = 0; await pour(g); if (g !== gen) return; }
  if (from !== 'gold') { fruitG.innerHTML = ''; goldG.innerHTML = ''; S.gold = 0; await press(g); if (g !== gen) return; await wait(120); }
  await gild(g, from === 'gold' ? 3 : 6); if (g !== gen) return;
  await shine(); if (g !== gen) return;
  doneCap();
}

// chips
const swatch = k => `<span class="sw sw-${k}" aria-hidden="true"></span>`;
const chocWrap = $('[data-pick="choc"]'), fruitWrap = $('[data-pick="fruit"]');
chocWrap.innerHTML = C.chocolates.map(([k, l]) => `<button type="button" class="chip" data-choc="${k}" aria-pressed="${k === S.choc}">${swatch(k)}${UI.esc(l)}</button>`).join('');
fruitWrap.innerHTML = C.products.map(p => `<button type="button" class="chip" data-fruit="${p.id}" aria-pressed="${p.id === S.fruit}">${swatch(p.id)}${p.id === 'ruby' ? 'Ruby pomegranate' : 'Signature berries'}</button>`).join('');
$('#gold-btn').insertAdjacentHTML('afterbegin', swatch('gold'));
const sync = () => {
  $$('[data-choc]').forEach(b => b.setAttribute(b.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed', b.dataset.choc === S.choc));
  $$('[data-fruit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fruit === S.fruit));
  $$('#make-sizes .size').forEach(b => b.setAttribute('aria-checked', +b.dataset.n === S.size));
};
let started = false;
document.addEventListener('click', e => {
  const c = e.target.closest('[data-choc]'), f = e.target.closest('[data-fruit]');
  if (c) { const ch = S.choc !== c.dataset.choc; S.choc = c.dataset.choc; sync(); if (c.closest('.picks') && (ch || !started)) { started = true; build('choc'); } }
  if (f && S.fruit !== f.dataset.fruit) { S.fruit = f.dataset.fruit; sync(); started = true; build(pourC.style.strokeDashoffset === '0' || pourC.style.strokeDashoffset === '0px' ? 'fruit' : 'choc'); }
});
$('#gold-btn').addEventListener('click', () => { if (!started) { started = true; build('choc'); return; } if (S.gold < 24) build('gold'); else UI.toast("That's plenty of gold"); });
$('#make-sizes').innerHTML = prod().sizes.map(([n, p]) => `<button type="button" class="size" role="radio" data-n="${n}" aria-checked="${n === S.size}"><span>${n} pieces</span><b>${order.money(p).replace('.00', '')}</b></button>`).join('');
$('#make-sizes').addEventListener('click', e => { const b = e.target.closest('.size'); if (b) { S.size = +b.dataset.n; sync(); } });
$('#make-add').addEventListener('click', e => addBox(S.fruit, S.size, S.choc, e.currentTarget));

// first view: it makes a milk chocolate pomegranate circle on its own, so the idea is obvious before anyone taps
drawChoc(); pourC.style.strokeDashoffset = CIRC; setCap('Watch, then make your own');
new IntersectionObserver((en, io) => { if (en[0].isIntersecting && !started) { started = true; io.disconnect(); setTimeout(() => build('choc'), RM ? 0 : 350); } }, { threshold: .55 }).observe(svg);

/* 4. the menu, as on their card */
$('#menu-choc').innerHTML = C.chocolates.map(([k, l]) => `<button type="button" class="chip" role="radio" data-choc="${k}" aria-checked="${k === S.choc}">${swatch(k)}${UI.esc(l)} chocolate</button>`).join('');
$('#menu-list').innerHTML = C.products.map(p => `<div class="prod"><h3>${UI.esc(p.name)}</h3><p>${UI.esc(p.desc)}</p><div class="rows">${p.sizes.map(([n, pr]) => `<button type="button" class="row" data-add="${p.id}" data-n="${n}" aria-label="Add ${n} ${UI.esc(p.name)}, ${order.money(pr)}"><span>${n} Pieces</span><b>${order.money(pr).replace('.00', '')}</b></button>`).join('')}</div></div>`).join('');
$('#menu-list').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) addBox(b.dataset.add, +b.dataset.n, S.choc, b); });
const viewer = $('#menu-card');
$('#menu-card-open').addEventListener('click', () => viewer.showModal ? viewer.showModal() : window.open('media/photos/menu-card.webp'));
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

/* 5. page machinery */
UI.rail($('#rail'), $('#rail-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
// the hero film only plays while it's on screen
const vid = $('.hero-vid');
if (RM) { vid.removeAttribute('autoplay'); vid.pause(); }
else new IntersectionObserver(en => en.forEach(x => x.isIntersecting ? vid.play().catch(() => {}) : vid.pause())).observe(vid);

// studio badge: in the footer on phones, between the first screen and the footer on desktop
(() => {
  const b = $('.studio'), f = $('footer');
  if (matchMedia('(max-width: 760px)').matches) { f.appendChild(b); b.classList.add('eb-foot'); return; }
  b.classList.add('eb-anim');
  const s = () => b.classList.toggle('eb-hide', scrollY < innerHeight * .6 || scrollY + innerHeight > document.documentElement.scrollHeight - 140);
  s(); addEventListener('scroll', s, { passive: true });
})();
