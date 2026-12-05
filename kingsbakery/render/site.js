/* Kings Bakery. Engine: window.Prime. The concept, the opening and the Manouwich line are this site's own. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const BROWN = '#3E2710';

/* 1. the opening: the marquee ring draws, the bulbs chase on, the yellow pours in, the script writes itself,
   the crown drops and bounces, the ribbon unfurls, flour dust and oven sparks, a shine, then it flies into the hero. */
const sign = $('#sign');
const drop = (ids, at) => ({ type: 'custom', at, run(c) {
  c.pick(ids).forEach(x => c.animate(x.g, [
    { translate: '0px -150px', opacity: 0 }, { translate: '0px 0px', opacity: 1, offset: .5 }, { translate: '0px -26px', offset: .68 },
    { translate: '0px 0px', offset: .82 }, { translate: '0px -7px', offset: .91 }, { translate: '0px 0px', opacity: 1 }], { at, dur: .62, ease: 'cubic-bezier(.4,0,.6,1)' }));
  return at + .62;
} });
const unfurl = (ids, at) => ({ type: 'custom', at, run(c) {
  c.pick(ids).forEach(x => c.animate(x.g, [{ scale: '0 .4', opacity: 0 }, { scale: '1.06 1', opacity: 1, offset: .7 }, { scale: '1 1', opacity: 1 }], { at, dur: .45, ease: 'cubic-bezier(.2,.8,.3,1)' }));
  return at + .45;
} });
Sign.intro(sign, LOGO, {
  mount: { label: 'Kings Bakery sign', hot: false, glowColors: { ring: '#ff5a2a', bulbs: '#fffbb0', crown: '#ff6a2a', dome: 'transparent', word: 'transparent', ribbon: 'transparent', tag: 'transparent' }, strokeWidth: 2.4 },
  exit: 'split',
  handoff: { at: 1.86, dur: .46 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .5 },
    { type: 'fill', target: 'ring', at: .34, dur: .3 },
    { type: 'ignite', target: 'bulbs', at: .3, order: 'x', stagger: .011, dur: .3 },
    { type: 'trace', target: 'dome', at: .2, dur: .35, stagger: .02 },
    { type: 'fill', target: 'dome', at: .45, dur: .35, stagger: .02 },
    { type: 'trace', target: 'word', at: .62, dur: .56, order: 'x', stagger: .1 },
    { type: 'fill', target: 'word', at: 1.04, dur: .28, order: 'x', stagger: .06 },
    { type: 'particles', from: 'word', shape: 'dot', count: 26, color: ['#fffdf4', '#f4ead0', '#ffffff'], at: .8, dur: .5, angle: -90, spread: 200, speed: 70, gravity: 30, life: 1.1, opacity: .9 },
    drop('crown', 1.12),
    { type: 'ignite', target: 'crown', at: 1.12, dur: .12 },
    { type: 'particles', from: 'crown', shape: 'spark', count: 16, color: ['#ffb400', '#ff6a1a', '#fff3a0'], at: 1.42, dur: .2, angle: -90, spread: 220, life: .7 },
    unfurl('ribbon', 1.3),
    { type: 'rise', target: 'tag', at: 1.46, dy: 18, stagger: .018, dur: .32 },
    { type: 'stutter', target: 'bulbs', at: 1.62, order: 'random', stagger: .01, dur: .25 },
    { type: 'sweep', at: 1.5, dur: .42 }
  ],
  onDone: () => {
    const live = Sign.live(sign, { toggle: true, flicker: true, flickerParts: 'bulbs', label: 'Kings Bakery sign, tap to switch it off and on' });
    sign.addEventListener('sign', e => { const n = $('.tapnote'); if (n) n.textContent = e.detail.on ? 'Tap the sign' : 'Lights out. Tap again'; });
    return live;
  }
});

/* 2. the bag, handed off to the store the customer picks */
const ch = { url: C.stores.dearborn.order, tel: C.stores.dearborn.phone };
const STORE_OPTS = ['Dearborn, Greenfield Rd.', 'Canton, Ford Rd.'];
const storeKey = v => (v || '').startsWith('Canton') ? 'canton' : 'dearborn';
const order = Order.create({
  key: 'kingsbakery', name: C.name, currency: C.currency, items: C.menu, channels: ch,
  greeting: 'Hi Kings Bakery! Order from your website:',
  steps: [
    { id: 'where', title: 'Which Kings', fields: [
      { name: 'store', label: 'Store', type: 'choice', options: STORE_OPTS, required: true },
      { name: 'mode', label: 'How', type: 'choice', options: ['Pickup', 'Delivery'], required: true },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
const setStore = () => { const s = C.stores[storeKey(order.values.store)]; ch.url = s.order; ch.tel = s.phone; };
setStore();
order.on('field', e => { if (e.detail.name === 'store') setStore(); });
Order.ui(order, { primary: 'url', channels: ['url', 'tel'], labels: { url: 'Copy it and open Kings online ordering', tel: 'Call the store instead' }, note: 'Kings takes orders on their own online ordering page. We copy your order so you can paste it in.' });
const bagBtn = $('.nav [data-bag]');

/* 3. the menu board */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'Kings menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 4. both stores, open now in Detroit time */
const stores = $('#stores');
stores.innerHTML = Object.entries(C.stores).map(([k, s]) => `<article class="store" aria-labelledby="st-${k}">
  <h3 id="st-${k}">${s.name}</h3>
  <address>${s.street}<br>${s.city}</address>
  <p class="now" data-now="${k}"><i></i><span>checking hours</span></p>
  <ul>${Hours.week(s.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('')}</ul>
  <div class="acts"><a class="cta" href="${s.order}" target="_blank" rel="noopener">Order online</a><a class="cta ghost" href="tel:${s.phone}">${s.phoneLabel}</a><a class="cta ghost" href="${s.maps}" target="_blank" rel="noopener">Directions</a></div>
</article>`).join('');
Object.entries(C.stores).forEach(([k, s]) => Hours.live(st => {
  $$(`[data-now="${k}"]`).forEach(el => { el.classList.toggle('is-open', st.open); $('span', el).textContent = st.text; });
  $$(`[data-open="${k}"]`).forEach(el => { el.textContent = st.open ? st.text.replace(/^Open now /, 'open ') : st.text.replace(/^Closed now, /, 'closed, '); const a = el.closest('a'); a.classList.toggle('is-open', st.open); a.classList.toggle('is-soon', !!st.soon); });
}, s.hours, C.tz, C.holidays));

/* call or directions sheet */
$('#cs-body').innerHTML = Object.values(C.stores).map(s => `<div class="cs-store"><b>${s.name}</b><p>${s.street} ${s.city}</p><div class="acts"><a class="cta" href="tel:${s.phone}">Call ${s.phoneLabel}</a><a class="cta ghost" href="${s.maps}" target="_blank" rel="noopener">Directions</a></div></div>`).join('');
const cs = UI.sheet($('#callsheet'));
$$('[data-callsheet]').forEach(b => b.addEventListener('click', () => cs.open(b)));

/* 5. the Manouwich line: dough ball -> pressed out -> topped -> brick oven -> blistered -> rolled */
const S = $('#stage'), cue = $('#cue');
const el = (tag, a = {}, par) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (par) par.appendChild(n); return n; };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const anim = (n, kf, o) => RM() ? (n.animate ? n.animate(kf, Object.assign({ fill: 'both' }, o, { duration: 1, delay: 0 })) : null) : n.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)' }, o));
const wait = ms => new Promise(r => setTimeout(r, RM() ? 0 : ms));
const say = t => { cue.textContent = t; };

// the scene: wall, oven, peel
S.innerHTML = `<defs>
  <radialGradient id="fire" cx="50%" cy="80%" r="70%"><stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffb400"/><stop offset=".7" stop-color="#e8431a"/><stop offset="1" stop-color="#3a0f04"/></radialGradient>
  <pattern id="brick" width="26" height="14" patternUnits="userSpaceOnUse"><rect width="26" height="14" fill="#b4462b"/><path d="M0 .7H26M0 7.7H26M6 1V7M19 8V14" stroke="#7a2a17" stroke-width="1.4"/></pattern>
  <clipPath id="mouth"><path d="M318 205V140a37 37 0 0 1 74 0V205Z"/></clipPath>
</defs>
<rect width="400" height="250" fill="#F4E27C"/>
<path d="M0 22H400" stroke="#E42620" stroke-width="5" stroke-dasharray="40 6 12 6"/>
<g id="oven"><path d="M300 250V96Q300 30 355 26Q410 24 410 96V250Z" fill="url(#brick)" stroke="${BROWN}" stroke-width="3"/>
  <path d="M318 205V140a37 37 0 0 1 74 0V205Z" fill="#1c0b04" stroke="${BROWN}" stroke-width="3"/>
  <g clip-path="url(#mouth)"><ellipse id="glow" cx="355" cy="205" rx="40" ry="44" fill="url(#fire)" opacity=".85"/>
  <g id="flames" fill="#ffb400" stroke="#e8431a" stroke-width="1.5"><path class="fl" d="M330 206q4-22 10-26q-1 12 6 18q2-16 10-24q2 14 8 22q4-10 10-14q-1 12 4 24Z"/></g></g>
  <path d="M296 207H404" stroke="${BROWN}" stroke-width="4" stroke-linecap="round"/></g>
<g id="peel"><rect x="-10" y="170" width="40" height="15" rx="4" fill="#c88f4a" stroke="${BROWN}" stroke-width="3"/>
  <rect x="18" y="128" width="276" height="102" rx="26" fill="#d9a35b" stroke="${BROWN}" stroke-width="3"/>
  <path d="M40 150H250M60 172H280M36 196H230M80 214H270" stroke="#b9823f" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>
<g id="fx"></g>
<g transform="translate(156 180)"><g id="bread" class="tp">
  <g id="dough" class="tp"><ellipse rx="122" ry="44" fill="#f6ead0" stroke="${BROWN}" stroke-width="3" vector-effect="non-scaling-stroke"/>
    <ellipse rx="110" ry="37" fill="none" stroke="#e8cf9e" stroke-width="3" vector-effect="non-scaling-stroke"/></g>
  <g id="shade"><ellipse cx="-10" cy="-10" rx="10" ry="5" fill="#fff" opacity=".8"/></g>
  <g id="tops"></g>
  <g id="blist" opacity="0"></g>
</g></g>
<g id="roll" opacity="0"></g>`;
const bread = $('#bread', S), dough = $('#dough', S), tops = $('#tops', S), blist = $('#blist', S), fx = $('#fx', S), roll = $('#roll', S), glow = $('#glow', S);
for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); el('ellipse', { cx: (Math.cos(a) * r * 104).toFixed(1), cy: (Math.sin(a) * r * 34).toFixed(1), rx: (2 + rnd() * 4).toFixed(1), ry: (1.2 + rnd() * 2).toFixed(1), fill: rnd() < .5 ? '#5b3517' : '#8a5524', opacity: (.55 + rnd() * .35).toFixed(2) }, blist); }
if (!RM()) $('.fl', S).animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.25) skewX(4deg)' }, { transform: 'scaleY(.9)' }, { transform: 'scaleY(1.15) skewX(-3deg)' }], { duration: 700, iterations: Infinity, direction: 'alternate' });
$('.fl', S).style.transformBox = 'fill-box'; $('.fl', S).style.transformOrigin = '50% 100%';

// toppings, drawn in their logo's outlined style. Each returns one element at 0,0.
const P = {
  zaatar: () => { const g = el('g'); for (let i = 0; i < 5; i++) el('circle', { cx: rnd() * 8 - 4, cy: rnd() * 4 - 2, r: 1.3 + rnd(), fill: rnd() < .5 ? '#55642a' : '#7d6a32' }, g); return g; },
  cheese: () => el('path', { d: 'M-8 -2q2-6 8-5q7 0 8 5q1 6-6 7q-9 1-10-7Z', fill: '#fff4c2', stroke: '#d9b84e', 'stroke-width': 1.2 }),
  chicken: () => el('rect', { x: -9, y: -3, width: 18, height: 6, rx: 3, fill: '#e3a646', stroke: BROWN, 'stroke-width': 1.3 }),
  beef: () => el('rect', { x: -9, y: -3, width: 18, height: 6, rx: 3, fill: '#7a3c1c', stroke: BROWN, 'stroke-width': 1.3 }),
  pickle: () => el('ellipse', { rx: 5.5, ry: 3, fill: '#93b03c', stroke: '#4b6a18', 'stroke-width': 1.2 }),
  tomato: () => { const g = el('g'); el('circle', { r: 5.5, fill: '#e8432f', stroke: '#8f1d10', 'stroke-width': 1.2 }, g); el('path', { d: 'M-3 0h6M0 -3v6', stroke: '#ffb3a3', 'stroke-width': 1 }, g); return g; },
  parsley: () => el('path', { d: 'M0 -3q3 0 3 3q0 3-3 3q-3 0-3-3q0-3 3-3Z', fill: '#3d8f2c' }),
  cucumber: () => { const g = el('g'); el('circle', { r: 5, fill: '#bfe08a', stroke: '#3f6e1c', 'stroke-width': 1.6 }, g); el('circle', { r: 1.6, fill: '#e9f6cf' }, g); return g; },
  falafel: () => { const g = el('g'); el('circle', { r: 6.5, fill: '#8a5a2b', stroke: BROWN, 'stroke-width': 1.3 }, g); el('circle', { cx: -2, cy: -2, r: 1.2, fill: '#5a8a2b' }, g); return g; },
  soujouk: () => { const g = el('g'); el('circle', { r: 6, fill: '#a8341f', stroke: '#5a1a0e', 'stroke-width': 1.3 }, g); el('circle', { cx: 2, cy: -1, r: 1.2, fill: '#f2c6a0' }, g); return g; },
  kafta: () => el('rect', { x: -10, y: -3.5, width: 20, height: 7, rx: 3.5, fill: '#6e3b1e', stroke: BROWN, 'stroke-width': 1.3 }),
  makanek: () => el('circle', { r: 4, fill: '#7d3b22', stroke: BROWN, 'stroke-width': 1.2 }),
  turkey: () => el('path', { d: 'M-8 0q0-6 8-6q8 0 8 6q0 5-8 5q-8 0-8-5Z', fill: '#f2c6b4', stroke: '#b98676', 'stroke-width': 1.2 }),
  pastrami: () => el('path', { d: 'M-8 0q0-6 8-6q8 0 8 6q0 5-8 5q-8 0-8-5Z', fill: '#a83c3a', stroke: '#5e1d1b', 'stroke-width': 1.2 }),
  bacon: () => el('path', { d: 'M-11 0q3-4 6 0t6 0t6 0t4 0v4q-2-3-4 0t-6 0t-6 0t-6 0Z', fill: '#b4442c', stroke: '#6b2112', 'stroke-width': 1.1 }),
  corn: () => el('circle', { r: 2.6, fill: '#f6c21c', stroke: '#b88a0a', 'stroke-width': .9 }),
  potato: () => el('rect', { x: -3.5, y: -3.5, width: 7, height: 7, rx: 1.5, fill: '#f0a43a', stroke: '#9c5a16', 'stroke-width': 1.1 }),
  flake: () => el('rect', { x: -1.5, y: -.7, width: 3, height: 1.4, fill: '#c81e0f' }),
  egg: () => { const g = el('g'); el('path', { d: 'M-13 0q0-9 12-9q14 0 14 8q0 9-14 9q-12 0-12-8Z', fill: '#fffdf6', stroke: '#d8cdb0', 'stroke-width': 1.2 }, g); el('circle', { r: 4.5, fill: '#ffb800', stroke: '#c98a00', 'stroke-width': 1 }, g); return g; },
  buffalo: () => el('path', { d: 'M-7 -4q6-3 12 0q3 5-1 8q-7 2-11-2q-2-3 0-6Z', fill: '#e8641e', stroke: '#8a2e08', 'stroke-width': 1.2 }),
  cheetos: () => el('path', { d: 'M-8 2q-1-6 5-6q4 0 6 3q3-2 5 0q2 3-2 5q-6 3-14-2Z', fill: '#ff3b1f', stroke: '#9e140a', 'stroke-width': 1.1 }),
  fries: () => el('rect', { x: -1.8, y: -9, width: 3.6, height: 18, rx: 1, fill: '#f8cf4a', stroke: '#b38518', 'stroke-width': 1 }),
  lebneh: () => el('path', { d: 'M-6 0q0-5 6-5q6 0 6 5q0 4-6 4q-6 0-6-4Z', fill: '#ffffff', stroke: '#ddd3bd', 'stroke-width': 1.1 })
};
const SAUCE = { garlic: '#fffdf2', tahini: '#efe0bf', ranch: '#ffffff', mayo: '#fffbea' };
const R = { // what we draw for each, by board number (illustration only)
  0: [['zaatar', 34], ['tomato', 5], ['cucumber', 5], ['parsley', 8]],
  1: [['cheese', 9], ['beef', 13], ['tomato', 5], ['parsley', 6], ['~tahini']],
  2: [['cheese', 9], ['chicken', 13], ['pickle', 7], ['~garlic']],
  3: [['falafel', 8], ['tomato', 5], ['pickle', 5], ['parsley', 8], ['~tahini']],
  4: [['cheese', 9], ['turkey', 9], ['tomato', 5], ['~mayo']],
  5: [['cheese', 9], ['turkey', 7], ['bacon', 6], ['~mayo']],
  6: [['cheese', 9], ['turkey', 6], ['pastrami', 6], ['~mayo']],
  7: [['cheese', 9], ['chicken', 11], ['bacon', 5], ['~ranch']],
  8: [['cheese', 9], ['pastrami', 10], ['pickle', 6]],
  9: [['cheese', 9], ['chicken', 8], ['beef', 8], ['pickle', 6], ['~garlic']],
  10: [['cheese', 9], ['soujouk', 11], ['tomato', 4]],
  11: [['cheese', 9], ['pastrami', 10], ['tomato', 4]],
  12: [['cheese', 9], ['turkey', 6], ['beef', 7], ['corn', 22], ['tomato', 5], ['parsley', 8], ['~mayo']],
  13: [['cheese', 9], ['kafta', 8], ['tomato', 5], ['parsley', 7]],
  14: [['cheese', 9], ['makanek', 15], ['tomato', 4]],
  15: [['potato', 16], ['flake', 12], ['~garlic']],
  16: [['cheese', 9], ['egg', 2], ['bacon', 5]],
  17: [['cheese', 9], ['buffalo', 11], ['bacon', 5], ['~ranch']]
};
const EXTRA = { fries: ['fries', 8], cheetos: ['cheetos', 9], egg: ['egg', 1], cheese: ['cheese', 9], lebneh: ['lebneh', 6] };
const spot = () => { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * .92; return [Math.cos(a) * r * 100, Math.sin(a) * r * 32]; };
function scatter(layer, kind, n, t0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = spot(), w = el('g', { class: 'tp' }, layer), inner = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd() * 360).toFixed(0)}) scale(1.3 .8)` }, w);
    inner.appendChild(P[kind]()); out.push(w);
    anim(w, [{ transform: 'translate(0px,-80px)', opacity: 0 }, { transform: 'translate(0px,3px)', opacity: 1, offset: .75 }, { transform: 'translate(0px,0px)', opacity: 1 }], { duration: 380, delay: t0 + rnd() * 420 });
  }
  return out;
}
function sauce(layer, color, t0) {
  let d = 'M-92 -4';
  for (let i = 0; i < 8; i++) { const x = -92 + (i + 1) * 22, cy = i % 2 ? -30 : 26; d += ` Q${x - 11} ${cy} ${x} ${(i % 2 ? 4 : -4) + (rnd() * 6 - 3).toFixed(1) * 1}`; }
  el('path', { d, fill: 'none', stroke: BROWN, 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .25 }, layer);
  const p = el('path', { d, fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1 }, layer);
  anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 650, delay: t0 });
}
function puff(x, y, n, col, spread) {
  if (RM()) return;
  for (let i = 0; i < n; i++) {
    const c = el('circle', { cx: x, cy: y, r: 2 + rnd() * 3, fill: col[i % col.length] }, fx), a = rnd() * 6.283, d = spread * (.5 + rnd() * .5);
    c.animate([{ transform: 'translate(0,0)', opacity: .95 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .5 - 18}px)`, opacity: 0 }], { duration: 700 + rnd() * 400, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).onfinish = () => c.remove();
  }
}

// state
const ST = { dough: 'trad', fill: null, extras: new Set(), size: 'Regular', phase: 'ball', busy: false };
const item = () => ST.fill == null ? null : C.menu.find(i => i.id === 'mw' + ST.fill);
const isZ = () => ST.fill === 0;
const sizes = () => isZ() ? [['Regular', 0], ['Long', 1.5]] : [['Regular', 0], ['Long', 3], ['Combo, regular', 4], ['Combo, long', 7]];
const extras = () => isZ() ? [['cheese', 'Cheese'], ['lebneh', 'Lebneh'], ['cheetos', 'Hot Cheetos']] : [['fries', 'Fries inside'], ['cheetos', 'Hot Cheetos'], ['egg', 'Egg']];
const extraPrice = () => /long/i.test(ST.size) ? 3 : 2;

// ball -> pressed out
dough.style.transform = 'scale(.25,.6)';
async function stretch() {
  if (ST.phase !== 'ball') return;
  ST.phase = 'flat'; say('Pressed out by hand');
  anim(dough, [{ transform: 'scale(.25,.6)' }, { transform: 'scale(.6,.45)', offset: .35 }, { transform: 'scale(1.06,.95)', offset: .75 }, { transform: 'scale(1,1)' }], { duration: 700, easing: 'cubic-bezier(.3,.6,.3,1)' });
  anim($('#shade', S), [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
  puff(156, 180, 14, ['#ffffff', '#fbf5e6'], 120);
  await wait(720);
  dough.style.transform = 'none';
}
function clearTops() { tops.textContent = ''; }
async function dress() {
  await stretch();
  clearTops();
  if (ST.fill == null) return;
  let t = 0;
  R[ST.fill].forEach(([k, n]) => { if (k[0] === '~') { sauce(tops, SAUCE[k.slice(1)], t + 380); } else { scatter(tops, k, n, t); t += 110; } });
  ST.extras.forEach(x => { const [k, n] = EXTRA[x]; scatter(tops, k, n, t); t += 90; });
}
function resetBake() {
  if (ST.phase === 'rolled' || ST.phase === 'baked') {
    roll.getAnimations().forEach(a => a.cancel()); bread.getAnimations().forEach(a => a.cancel());
    roll.setAttribute('opacity', 0); blist.setAttribute('opacity', 0); $('ellipse', dough).setAttribute('fill', '#f6ead0');
    ST.phase = 'flat';
  }
  $('#add').disabled = true;
}

// the rolled Manouwich: a sleeve of their red and yellow around a grill-marked roll, the filling showing at the end
function drawRoll() {
  roll.textContent = '';
  const g = el('g', { transform: 'translate(156 176) rotate(-7)' }, roll), inner = el('g', { class: 'tp' }, g);
  el('ellipse', { cx: 0, cy: 36, rx: 120, ry: 9, fill: '#000', opacity: .12 }, inner);
  el('rect', { x: -112, y: -27, width: 214, height: 54, rx: 27, fill: '#ecc685', stroke: BROWN, 'stroke-width': 3 }, inner);
  for (let i = 0; i < 7; i++) el('path', { d: `M${-70 + i * 24} -25l-14 50`, stroke: '#a8702c', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .75 }, inner);
  const cols = (R[ST.fill] || []).filter(([k]) => k[0] !== '~').map(([k]) => ({ cheese: '#fff4c2', chicken: '#e3a646', beef: '#7a3c1c', tomato: '#e8432f', pickle: '#93b03c', parsley: '#3d8f2c', zaatar: '#55642a', cucumber: '#bfe08a', falafel: '#8a5a2b', soujouk: '#a8341f', kafta: '#6e3b1e', makanek: '#7d3b22', turkey: '#f2c6b4', pastrami: '#a83c3a', bacon: '#b4442c', corn: '#f6c21c', potato: '#f0a43a', flake: '#c81e0f', egg: '#ffb800', buffalo: '#e8641e' })[k]);
  el('ellipse', { cx: 102, cy: 0, rx: 15, ry: 27, fill: '#e2b56a', stroke: BROWN, 'stroke-width': 3 }, inner);
  cols.slice(0, 4).forEach((c, i) => el('ellipse', { cx: 102, cy: 0, rx: 11 - i * 2.4, ry: 21 - i * 4.6, fill: c, stroke: BROWN, 'stroke-width': .8 }, inner));
  el('path', { d: 'M-112 0a27 27 0 0 1 27-27h52v54h-52a27 27 0 0 1-27-27Z', fill: '#FDF60A', stroke: BROWN, 'stroke-width': 3 }, inner);
  el('path', { d: 'M-33 -27v54', stroke: '#E42620', 'stroke-width': 6 }, inner);
  el('path', { d: 'M-100 -14h52M-104 0h56M-100 14h52', stroke: '#E42620', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .9 }, inner);
  for (let i = 0; i < 3; i++) {
    const s = el('path', { d: `M${-20 + i * 34} -36q-8 -10 0 -20t0 -20`, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }, g);
    if (!RM()) s.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: .8, offset: .4 }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 1600, delay: 300 + i * 260, iterations: Infinity });
  }
  return inner;
}

async function bake() {
  if (ST.busy || ST.fill == null) { if (ST.fill == null) { say('Pick a filling first'); $('#fills button').focus(); } return; }
  ST.busy = true; $('#bake').disabled = true;
  resetBake();
  if (!tops.childNodes.length || ST.phase === 'ball') { await dress(); await wait(900); }
  say('Into the brick oven');
  anim(bread, [{ transform: 'translate(0px,0px) scale(1)' }, { transform: 'translate(199px,-2px) scale(.36)' }], { duration: 620, easing: 'cubic-bezier(.6,0,.4,1)' });
  await wait(560);
  anim(glow, [{ transform: 'scale(1)', opacity: .85 }, { transform: 'scale(1.35)', opacity: 1, offset: .3 }, { transform: 'scale(1.1)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: .85 }], { duration: 1100 });
  glow.style.transformBox = 'fill-box'; glow.style.transformOrigin = '50% 100%';
  puff(355, 150, 16, ['#ffb400', '#ff6a1a', '#fff3a0'], 60);
  await wait(500);
  blist.setAttribute('opacity', 1); $('ellipse', dough).setAttribute('fill', '#eccb8a');
  await wait(550);
  say('Out blistered');
  anim(bread, [{ transform: 'translate(199px,-2px) scale(.36)' }, { transform: 'translate(0px,0px) scale(1)' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.3,1)' });
  ST.phase = 'baked';
  await wait(820);
  say('Rolled up');
  const inner = drawRoll(); roll.setAttribute('opacity', 1);
  anim(bread, [{ transform: 'scale(1,1)', opacity: 1 }, { transform: 'scale(.86,.25)', opacity: 0 }], { duration: 380, easing: 'ease-in' });
  anim(inner, [{ transform: 'scale(.4,.2)', opacity: 0 }, { transform: 'scale(1.06,1.08)', opacity: 1, offset: .65 }, { transform: 'scale(1,1)', opacity: 1 }], { duration: 520, delay: 220 });
  ST.phase = 'rolled';
  await wait(700);
  say('Add it to your order');
  $('#add').disabled = false; $('#bake').disabled = false; $('#bake').textContent = 'Bake again'; ST.busy = false;
}

// panel
const fillBox = $('#fills');
fillBox.innerHTML = [0].concat([...Array(17)].map((_, i) => i + 1)).map(n => { const it = C.menu.find(i => i.id === 'mw' + n); return `<button type="button" role="radio" aria-checked="false" data-v="${n}">${n ? `<em>#${n}</em>` : ''}${it.short}</button>`; }).join('');
function paintChips() {
  $('#extras').innerHTML = extras().map(([k, l]) => `<button type="button" aria-pressed="${ST.extras.has(k)}" data-v="${k}">${l} +$${extraPrice()}</button>`).join('');
  $('#sizes').innerHTML = sizes().map(([l, p]) => { const off = ST.dough === 'macro' && /long/i.test(l); return `<button type="button" role="radio" aria-checked="${ST.size === l}" data-v="${l}"${off ? ' disabled title="MACRODŌ comes in regular size"' : ''}>${l}</button>`; }).join('');
}
function price() {
  const it = item(); if (!it) return null;
  return it.price + (sizes().find(s => s[0] === ST.size) || [0, 0])[1] + ST.extras.size * extraPrice();
}
function paintTicket() {
  const it = item(), p = price();
  $('#tk-name').textContent = it ? (it.no ? '#' + it.no + ' ' : '') + it.name : 'Pick a filling';
  $('#tk-price').textContent = p == null ? '' : order.money(p);
  let meta = '';
  if (it) {
    meta = ST.size + (ST.extras.size ? ', ' + [...ST.extras].map(x => extras().find(e => e[0] === x)[1].toLowerCase()).join(', ') : '');
    if (ST.dough === 'macro') meta += `. On MACRODŌ: ${it.macros[0]} cal, ${it.macros[1]}g protein, ${it.macros[2]}g net carbs before extras. MACRODŌ price: ask the store.`;
    else if (/Combo/.test(ST.size)) meta += '. Combo comes with fries and a soda can.';
  }
  $('#tk-meta').textContent = meta;
}
function paint() { paintChips(); paintTicket(); }
paint();

$('#panel').addEventListener('click', e => {
  const b = e.target.closest('.chips button'); if (!b || b.disabled || ST.busy) return;
  const grp = b.closest('.chips').dataset.group, v = b.dataset.v;
  if (grp === 'dough') {
    ST.dough = v; $$('[data-group=dough] button').forEach(x => x.setAttribute('aria-checked', x === b));
    if (v === 'macro' && /long/i.test(ST.size)) ST.size = /Combo/.test(ST.size) ? 'Combo, regular' : 'Regular';
    paint(); stretch();
  } else if (grp === 'fill') {
    const was = isZ(); ST.fill = +v; $$('#fills button').forEach(x => x.setAttribute('aria-checked', x === b));
    if (was !== isZ()) { ST.extras.clear(); if (!sizes().some(s => s[0] === ST.size)) ST.size = 'Regular'; }
    resetBake(); paint(); dress(); say('Topped. Now bake it');
    $('#bake').textContent = 'Bake it';
  } else if (grp === 'extra') {
    ST.extras.has(v) ? ST.extras.delete(v) : ST.extras.add(v);
    if (ST.fill != null) { resetBake(); dress(); }
    paint();
  } else if (grp === 'size') { ST.size = v; paint(); }
});
$('#bake').addEventListener('click', bake);
$('#add').addEventListener('click', e => {
  const it = item(); if (!it) return;
  const opts = [{ group: 'Size', label: ST.size, price: (sizes().find(s => s[0] === ST.size) || [0, 0])[1] }];
  if (ST.dough === 'macro') opts.push({ group: 'Dough', label: 'MACRODŌ (price to confirm)', price: 0 });
  ST.extras.forEach(x => opts.push({ group: 'Extra', label: extras().find(z => z[0] === x)[1], price: extraPrice() }));
  order.add(it, { opts }); order.fly(e.currentTarget, bagBtn); UI.toast(it.name + ' in your order');
});

// teach it in place: the first time the line scrolls into view, the ball gets pressed out by itself
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.disconnect(); setTimeout(async () => { await stretch(); say('Now pick a filling'); }, 500); } }), { threshold: .55 });
io.observe(S);

/* 6. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.rail(stores, $('#sdots'));
UI.rail($('#shop'), $('#pdots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
