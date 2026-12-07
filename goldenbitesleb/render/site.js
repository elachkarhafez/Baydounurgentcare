/* Golden Bites: the page is Sebastian's griddle. Every reel he opens with "ana Sebastian, aande atyab crêpe, taao thallo",
   and every crêpe starts as batter on that round plate, so the one idea is building yours on the griddle. */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };
const money = n => '$' + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n)));
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: gold outlines draw, chocolate pours down with drips, molten gold fills left to right,
   drops fall off the drips, HANDCRAFTED DAILY ticks in, a warm shine crosses, then the logo glides into the nav */
const sign = $('#sign');
const masked = [];
const S = Sign.mount(sign, LOGO, { label: C.name, glow: false, strokeColor: '#F2C364', strokeWidth: 2.4, colors: { sub: '#F6D98F' } });
S.svg.querySelectorAll('linearGradient stop').forEach(s => s.setAttribute('stop-color', '#FFE7A8'));

function dripPath(x0, x1, H, n) {
  const w = (x1 - x0) / n; let d = `M${x0} ${-H}H${x1}V0`;
  for (let i = n - 1; i >= 0; i--) {
    const a = x0 + w * (i + 1), c = x0 + w * i, mid = (a + c) / 2, L = w * (.5 + ((i * 7 + 3) % 5) / 3.2), r = w * .2;
    d += `L${(mid + r).toFixed(1)} 0C${(mid + r).toFixed(1)} ${(L * .6).toFixed(1)} ${(mid + r * 1.15).toFixed(1)} ${L.toFixed(1)} ${mid.toFixed(1)} ${L.toFixed(1)}C${(mid - r * 1.15).toFixed(1)} ${L.toFixed(1)} ${(mid - r).toFixed(1)} ${(L * .6).toFixed(1)} ${(mid - r).toFixed(1)} 0L${c.toFixed(1)} 0`;
  }
  return d + 'Z';
}
const pour = (ctx, b) => {
  const [vx, vy, vw, vh] = ctx.vb, defs = ctx.svg.querySelector('defs'), id = ctx.S.id + 'pour', H = vh + 160;
  const m = mk('clipPath', { id }, defs);
  const p = mk('path', { d: dripPath(vx - 40, vx + vw + 40, H, 11) }, m);
  ctx.temp(m);
  ctx.pick(b.target).forEach(x => { x.lit.setAttribute('clip-path', `url(#${id})`); masked.push(x.lit); });
  const y0 = vy - 80, y1 = vy + vh + 20;
  ctx.animate(p, [{ transform: `translate(0px,${y0}px)` }, { transform: `translate(0px,${y1}px)` }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.55,.05,.45,1)' });
  return b.at + b.dur;
};
const molten = (ctx, b) => {
  const [vx, vy, vw, vh] = ctx.vb, defs = ctx.svg.querySelector('defs'), id = ctx.S.id + 'molt';
  const m = mk('clipPath', { id }, defs);
  const r = mk('rect', { x: vx - vw * 1.07, y: vy - 40, width: vw, height: vh + 80 }, m);
  ctx.temp(m);
  ctx.pick(b.target).forEach(x => { x.lit.setAttribute('clip-path', `url(#${id})`); masked.push(x.lit); });
  ctx.animate(r, [{ transform: 'translate(0px,0px)' }, { transform: `translate(${vw * 1.14}px,0px)` }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.45,.1,.3,1)' });
  // the molten edge: a hot gold band that rides the wipe, clipped to the logo
  const hg = mk('linearGradient', { id: id + 'h', x1: 0, x2: 1 }, defs);
  [[0, 0], [.5, .95], [1, 0]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': '#FFE9A8', 'stop-opacity': a }, hg));
  const clip = mk('g', { 'clip-path': `url(#${ctx.S.id}c)`, style: 'mix-blend-mode:screen' }, ctx.S.fx);
  const band = mk('rect', { x: vx - vw * .14, y: vy, width: vw * .14, height: vh, fill: `url(#${id}h)`, opacity: 0 }, clip);
  ctx.temp(clip); ctx.temp(hg);
  ctx.animate(band, [{ transform: 'translate(0px,0px)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { transform: `translate(${vw * 1.14}px,0px)`, opacity: 0 }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.45,.1,.3,1)' });
  return b.at + b.dur;
};
const fadeStroke = (ctx, b) => { ctx.pick(b.target).forEach(x => x.stroke && ctx.animate(x.stroke, [{ opacity: 1 }, { opacity: 0 }], { at: b.at, dur: b.dur })); return b.at + b.dur; };
const drop = (x, y, at) => ({ type: 'particles', shape: 'dot', from: [x, y], angle: 90, spread: 8, speed: 40, gravity: 900, count: 2, size: 9, life: .55, dur: .25, color: ['#682C09', '#DE9638'], at });

Sign.intro(sign, LOGO, {
  exit: 'fade',
  handoff: { at: 2.0, dur: .55 },
  beats: [
    { type: 'trace', target: ['choc', 'cream'], at: 0, dur: .85, stagger: .12 },
    { type: 'custom', target: 'choc', at: .38, dur: .8, run: pour },
    { type: 'custom', target: 'choc', at: .95, dur: .3, run: fadeStroke },
    { type: 'custom', target: ['body', 'cream'], at: .72, dur: .72, run: molten },
    { type: 'custom', target: 'cream', at: 1.1, dur: .3, run: fadeStroke },
    drop(87, 432, 1.02), drop(146, 462, 1.08), drop(214, 492, 1.12), drop(406, 497, 1.1), drop(532, 442, 1.05),
    { type: 'rise', target: 'sub', at: 1.22, dur: .4, stagger: .03, dy: 22 },
    { type: 'particles', shape: 'star', from: 'gold', count: 12, color: ['#FFE7A8', '#F2C364'], size: 10, speed: 160, gravity: 60, life: .8, at: 1.3, dur: .35 },
    { type: 'sweep', at: 1.5, dur: .6 }
  ],
  onDone: () => { masked.forEach(n => n.removeAttribute('clip-path')); masked.length = 0; }
});

/* 2. the bag and the hand-offs (WhatsApp ordering is switched on in their own ala.menu menu) */
const order = Order.create({
  key: 'goldenbitesleb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone, ig: C.ig },
  greeting: 'Hi Golden Bites! I would like to place an order:'
});
const bag = Order.ui(order, { labels: {} });
const openBag = () => { if (bag && bag.open) bag.open(); else { const b = $('.nav [data-bag]'); b && b.click(); } };

/* 3. the griddle builder */
const G = $('#griddle'), L = id => $('#L-' + id, G), state = {}, groups = C.build;
groups.forEach(g => state[g.id] = []);
let step = 0, poured = false, folded = false;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// lace on the batter
(() => { const r = rnd(11), lace = $('#lace', G); for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 112; mk('ellipse', { cx: (160 + Math.cos(a) * d).toFixed(1), cy: (160 + Math.sin(a) * d).toFixed(1), rx: (3 + r() * 9).toFixed(1), ry: (2 + r() * 5).toFixed(1), fill: i % 3 ? '#de9638' : '#c37524', opacity: (.18 + r() * .25).toFixed(2), transform: `rotate(${(r() * 180).toFixed(0)} ${(160 + Math.cos(a) * d).toFixed(1)} ${(160 + Math.sin(a) * d).toFixed(1)})` }, lace); } })();

function spots(seed, n, rMax = 96) { const r = rnd(seed), out = []; for (let i = 0; i < n; i++) { const a = r() * 6.283 + i * 2.4, d = 18 + Math.sqrt(r()) * (rMax - 18); out.push([160 + Math.cos(a) * d, 160 + Math.sin(a) * d, r()]); } return out; }
function pop(nodes) {
  if (RM()) return;
  nodes.forEach((n, i) => n.animate([{ opacity: 0, transform: 'translate(0px,-26px) scale(.4)' }, { opacity: 1, transform: 'translate(0px,0px) scale(1)' }], { duration: 420, delay: i * 28, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'backwards' }));
  nodes.forEach(n => { n.style.transformBox = 'fill-box'; n.style.transformOrigin = '50% 50%'; });
}
function draw(path, ms, delay = 0) { if (RM()) return; path.setAttribute('pathLength', 1); path.style.strokeDasharray = '1 1'; path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'backwards' }); }

const DRAW = {
  spread(name, col) {
    let d = ''; for (let t = 0; t <= 1.0001; t += .01) { const a = t * 6.283 * 3.4, r = 8 + t * 92; d += (t ? 'L' : 'M') + (160 + Math.cos(a) * r).toFixed(1) + ' ' + (160 + Math.sin(a) * r).toFixed(1); }
    const g = mk('g', {}), p = mk('path', { d, fill: 'none', stroke: col, 'stroke-width': 21, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .96 }, g);
    mk('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .14, transform: 'translate(-3 -4)' }, g);
    draw(p, 900); return g;
  },
  fruit(name, col, i) {
    const g = mk('g', {}), pts = spots(30 + i * 13, name === 'Mango' ? 8 : 6, 90);
    const nodes = pts.map(([x, y, r]) => {
      if (name === 'Banana') { const s = mk('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, g); mk('circle', { r: 11, fill: '#f7eab0', stroke: '#e3cf7e', 'stroke-width': 2 }, s); mk('circle', { r: 3.2, fill: 'none', stroke: '#c9b26a', 'stroke-width': 1.2, 'stroke-dasharray': '1.5 1.5' }, s); return s; }
      if (name === 'Strawberry') { const s = mk('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r * 360).toFixed(0)})` }, g); mk('path', { d: 'M0 -12C9 -12 13 -4 10 4C7 10 2 13 0 14C-2 13 -7 10 -10 4C-13 -4 -9 -12 0 -12Z', fill: '#d8343f' }, s); mk('path', { d: 'M0 -8C5 -8 7 -2 5 3C3 7 1 9 0 9C-1 9 -3 7 -5 3C-7 -2 -5 -8 0 -8Z', fill: '#f4a3a3', opacity: .7 }, s); return s; }
      if (name === 'Pineapple') { const s = mk('path', { d: 'M-11 8L0 -12L11 8Z', fill: '#f5c93a', stroke: '#d9a419', 'stroke-width': 1.5, 'stroke-linejoin': 'round', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r * 360).toFixed(0)})` }, g); return s; }
      return mk('rect', { x: -7, y: -7, width: 14, height: 14, rx: 3.5, fill: '#f39a1e', stroke: '#d97a0c', 'stroke-width': 1.2, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r * 90).toFixed(0)})` }, g);
    });
    pop(nodes); return g;
  },
  crunch(name, col, i) {
    const g = mk('g', {}), pts = spots(70 + i * 17, 30, 104), r = rnd(5 + i);
    const nodes = pts.map(([x, y, q]) => {
      const t = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(q * 360).toFixed(0)})`;
      if (name === 'Almond Flakes' || name === 'Pistachio Flakes') return mk('ellipse', { rx: 6, ry: 3, fill: col, stroke: 'rgba(0,0,0,.15)', 'stroke-width': .8, transform: t }, g);
      if (name === 'Vermicelles') return mk('rect', { x: -4, y: -1.2, width: 8, height: 2.4, rx: 1.2, fill: col, transform: t }, g);
      if (name === 'Feuillantine') return mk('path', { d: 'M-6 -2L5 -4L6 2L-4 4Z', fill: col, opacity: .95, transform: t }, g);
      if (name === 'Chocolate Chips') return mk('path', { d: 'M0 -5C2 -2 4 1 4 3C4 5 2 6 0 6C-2 6 -4 5 -4 3C-4 1 -2 -2 0 -5Z', fill: col, transform: t }, g);
      if (name === 'Oreo') return mk('path', { d: 'M-4 -3L3 -4L5 1L1 4L-4 2Z', fill: r() < .25 ? '#f3efe6' : col, transform: t }, g);
      return mk('path', { d: 'M-4 -3L2 -4L5 0L3 4L-3 3Z', fill: col, stroke: 'rgba(0,0,0,.2)', 'stroke-width': .8, transform: t }, g);
    });
    pop(nodes); return g;
  },
  drizzle(name, col, i) {
    const g = mk('g', {}), ang = -30 + (i * 47) % 90, rr = rnd(90 + i);
    let d = ''; for (let k = 0; k <= 9; k++) { const x = 52 + k * 24, y = (k % 2 ? 62 : 258) + (rr() - .5) * 26; d += (k ? 'Q' + (x - 12).toFixed(0) + ' ' + (k % 2 ? 150 : 170) + ' ' : 'M') + x.toFixed(0) + ' ' + y.toFixed(0) + ' '; }
    const p = mk('path', { d, fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: `rotate(${ang} 160 160)` }, g);
    mk('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .25, transform: `rotate(${ang} 160 160) translate(-1 -1.5)` }, g);
    draw(p, 800); return g;
  },
  choc(name, col, i) {
    const g = mk('g', {}), pts = spots(200 + i * 11, name.startsWith('Kinder') ? 2 : 5, 70), nodes = [];
    pts.forEach(([x, y, q]) => {
      const s = mk('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(q * 160 - 80).toFixed(0)})` }, g); nodes.push(s);
      if (name.startsWith('Kinder')) { mk('rect', { x: -34, y: -8, width: 68, height: 16, rx: 5, fill: '#5a2d12' }, s); mk('rect', { x: -32, y: -2, width: 64, height: 7, rx: 3, fill: '#f3ead8' }, s); }
      else if (name === "Reese's") { mk('circle', { r: 11, fill: '#6b3511', stroke: '#e2761b', 'stroke-width': 2.5, 'stroke-dasharray': '3 2' }, s); mk('circle', { r: 6, fill: '#c2843f' }, s); }
      else if (name === 'Dark Belgian chocolate') { mk('path', { d: 'M-9 -5L8 -8L10 4L-6 7Z', fill: '#2a1206', stroke: '#4a2311', 'stroke-width': 1 }, s); }
      else { const c = name === 'Milka' ? '#8a5530' : '#4e2610'; mk('rect', { x: -10, y: -10, width: 20, height: 20, rx: 2.5, fill: c }, s); mk('path', { d: 'M0 -10V10M-10 0H10', stroke: 'rgba(0,0,0,.3)', 'stroke-width': 1.4 }, s); }
    });
    pop(nodes); return g;
  }
};

function total() { return 5 + groups.reduce((s, g) => s + state[g.id].reduce((t, n) => t + g.choices.find(c => c[0] === n)[1], 0), 0); }
function lines() { return groups.filter(g => state[g.id].length).map(g => g.name + ': ' + state[g.id].join(', ')); }
function paintTotals() {
  $('#total').textContent = money(total());
  $('#recipe').innerHTML = ['Crêpe $5'].concat(groups.flatMap(g => state[g.id].map(n => n + ' +' + money(g.choices.find(c => c[0] === n)[1])))).map(t => `<li>${UI.esc(t)}</li>`).join('');
  $$('.step', $('#steps')).forEach((b, i) => { b.querySelector('.n').textContent = state[groups[i].id].length || ''; });
}
function toggle(gid, name) {
  if (folded) unfold();
  const g = groups.find(x => x.id === gid), col = g.choices.find(c => c[0] === name)[2], arr = state[gid], layer = L(gid === 'choc' ? 'choc' : gid);
  const i = arr.indexOf(name);
  if (i >= 0) { arr.splice(i, 1); const n = layer.querySelector(`[data-n="${CSS.escape(name)}"]`); if (n) n.remove(); }
  else {
    if (g.one) { arr.splice(0); layer.textContent = ''; }
    arr.push(name);
    const node = DRAW[gid](name, col, g.choices.findIndex(c => c[0] === name)); node.dataset.n = name; layer.appendChild(node);
  }
  paintChips(); paintTotals();
}
function paintSteps() {
  $('#steps').innerHTML = groups.map((g, i) => `<button class="step" role="tab" type="button" aria-selected="${i === step}" data-i="${i}">${i + 1}. ${g.name}<span class="n"></span></button>`).join('');
  $$('.step', $('#steps')).forEach(b => b.addEventListener('click', () => { step = +b.dataset.i; paintSteps(); paintChips(); paintTotals(); }));
}
function paintChips() {
  const g = groups[step];
  $('#hint').textContent = g.hint + (g.one ? '' : '. Tap again to take it off.');
  $('#chips').innerHTML = g.choices.map(([n, p, c]) => `<button class="chip" type="button" style="--c:${c}" aria-pressed="${state[g.id].includes(n)}" data-n="${UI.esc(n)}"><i></i>${UI.esc(n)} <small>+${money(p)}</small></button>`).join('');
  $$('.chip', $('#chips')).forEach(b => b.addEventListener('click', () => toggle(g.id, b.dataset.n)));
}
paintSteps(); paintChips(); paintTotals();

function pourBatter() {
  if (poured) return; poured = true;
  const bg = $('#batterG', G), sp = $('#spreader', G);
  if (RM()) { if (!state.spread.length) toggle('spread', 'Nutella'); return; }
  bg.style.transformOrigin = '160px 160px';
  bg.animate([{ transform: 'scale(.06)', opacity: .9 }, { transform: 'scale(.55)', offset: .35 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' });
  sp.style.transformOrigin = '160px 160px';
  sp.animate([{ opacity: 0, transform: 'rotate(0deg) scaleX(.2)' }, { opacity: .95, offset: .15 }, { opacity: .95, offset: .85 }, { opacity: 0, transform: 'rotate(560deg) scaleX(1)' }], { duration: 1300, easing: 'cubic-bezier(.3,.1,.3,1)' });
  setTimeout(() => { if (!state.spread.length) toggle('spread', 'Nutella'); }, 1250);
  setTimeout(() => { if (step === 0) { step = 1; paintSteps(); paintChips(); paintTotals(); } $$('.chip', $('#chips')).slice(0, 2).forEach(c => c.classList.add('nudge')); }, 2300);
}
new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { pourBatter(); io.disconnect(); } }), { threshold: .45 }).observe(G);

const flap = $('#flap', G), crepe = $('#crepe', G), clipRect = mk('rect', { x: 0, y: 0, width: 320, height: 320 }, mk('clipPath', { id: 'foldClip' }, G.querySelector('defs')));
$('#batterG', G).setAttribute('clip-path', 'url(#foldClip)'); $('#layers', G).parentNode.insertBefore(mk('g', { id: 'layersWrap', 'clip-path': 'url(#foldClip)' }), $('#layers', G)); $('#layersWrap', G).appendChild($('#layers', G));
function message() {
  return ['Hi Golden Bites! I built a crêpe on your website:', 'Custom Crêpe ($5)'].concat(lines().map(l => '- ' + l), ['Total on your menu: ' + money(total()), '', 'Name:', 'Pickup at OOTB or delivery (address):']).join('\n');
}
function fold() {
  if (!state.spread.length) { step = 0; paintSteps(); paintChips(); paintTotals(); $$('.chip', $('#chips')).forEach(c => c.classList.add('nudge')); UI.toast('Pick a spread first'); return; }
  folded = true;
  const fin = () => {
    $('#sendline').textContent = 'Custom Crêpe with ' + lines().join(' · ') + '. ' + money(total()) + ' on our menu.';
    $('#sendwa').href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(message());
    const box = $('#sendbox'); box.hidden = false;
    box.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'nearest' });
  };
  clipRect.setAttribute('y', -160);
  flap.setAttribute('opacity', 1);
  if (RM()) { flap.style.transform = 'scaleY(-1)'; fin(); return; }
  flap.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-1)' }], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  crepe.animate([{ transform: 'none' }, { transform: 'translate(0px,40px) rotate(-6deg)' }], { duration: 500, delay: 650, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'forwards' });
  setTimeout(fin, 1050);
}
function unfold() {
  folded = false; clipRect.setAttribute('y', 0); flap.setAttribute('opacity', 0); flap.style.transform = '';
  flap.getAnimations().forEach(a => a.cancel()); crepe.getAnimations().forEach(a => a.cancel()); $('#sendbox').hidden = true;
}
$('#fold').addEventListener('click', fold);
$('#reset').addEventListener('click', () => { unfold(); groups.forEach(g => { state[g.id] = []; L(g.id).textContent = ''; }); step = 0; paintSteps(); paintChips(); paintTotals(); });
const CUSTOM = C.menu.find(m => m.id === 'custom');
$('#sendbag').addEventListener('click', () => {
  order.add(CUSTOM, { qty: 1, opts: groups.flatMap(g => state[g.id].map(n => ({ group: g.name, label: n, price: g.choices.find(c => c[0] === n)[1] }))) });
  UI.toast('Your crêpe is in your order'); openBag();
});

/* 4. the menu: tabs + a sideways rail, drawn crêpes (no stand-in photos) */
function mini(it) {
  if (it.cat === 'drinks') return `<svg viewBox="0 0 200 100" aria-hidden="true"><rect x="80" y="14" width="40" height="76" rx="8" fill="${it.tone}"/><rect x="80" y="14" width="40" height="10" rx="4" fill="#ddd"/><rect x="88" y="40" width="24" height="26" rx="3" fill="#fff" opacity=".35"/></svg>`;
  const drz = it.cat === 'savory' ? `<path d="M70 58q10-14 20 0t20 0 20 0" stroke="${it.tone}" stroke-width="9" fill="none" stroke-linecap="round"/>` : `<path d="M58 48l16 18 14-22 14 24 14-22 14 22 12-16" stroke="${it.tone}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 200 100" aria-hidden="true"><ellipse cx="100" cy="88" rx="80" ry="8" fill="#000" opacity=".3"/><path d="M28 82Q100 -8 172 82Z" fill="#f2c364"/><path d="M28 82Q100 -8 172 82" fill="none" stroke="#de9638" stroke-width="4"/><circle cx="80" cy="50" r="5" fill="#de9638" opacity=".5"/><circle cx="125" cy="62" r="7" fill="#de9638" opacity=".45"/>${drz}</svg>`;
}
let mcat = C.cats[0][0];
const mrail = $('#mrail');
function paintMenu() {
  $('#mtabs').innerHTML = C.cats.map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === mcat}" data-k="${k}">${n}</button>`).join('');
  $$('#mtabs button').forEach(b => b.addEventListener('click', () => { mcat = b.dataset.k; paintMenu(); }));
  const items = C.menu.filter(m => m.cat === mcat), crepe = it => /Cr[eê]pe|Golden/.test(it.name) && it.cat !== 'build' && it.price > 5;
  mrail.innerHTML = items.map(it => `<article class="card">${mini(it)}<h3>${UI.esc(it.name)}</h3><p>${UI.esc(it.desc)}</p><div class="row"><span class="price">${crepe(it) ? `<s>${money(it.price)}</s>$5 in Dec` : money(it.price)}</span><button class="add" type="button" data-id="${it.id}">${it.id === 'custom' ? 'Build it' : 'Add'}</button></div></article>`).join('');
  $$('.add', mrail).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.id === 'custom') { $('#build').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }); return; }
    const it = C.menu.find(m => m.id === b.dataset.id); order.add(it, { qty: 1 }); order.fly(b, $('.nav [data-bag]')); UI.toast(it.name + ' is in your order');
  }));
  mrail.scrollLeft = 0; UI.rail(mrail, $('#mdots'));
}
paintMenu();
UI.rail($('#rrail'), $('#rdots'));

/* 5. open now, in Beirut time */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');

/* 6. videos play only on screen */
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !RM()) { const p = v.play(); p && p.catch(() => { }); } else v.pause(); }), { threshold: .2 });
$$('video').forEach(v => { if (RM()) v.removeAttribute('autoplay'); vio.observe(v); });

/* 7. page machinery. Reveals: anything at or above the fold is shown, so a jump-scroll never lands on empty boxes */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
const showPassed = () => { const h = innerHeight; $$('[data-reveal]:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < h) el.classList.add('in'); }); };
addEventListener('scroll', () => requestAnimationFrame(showPassed), { passive: true }); addEventListener('load', showPassed); showPassed();
