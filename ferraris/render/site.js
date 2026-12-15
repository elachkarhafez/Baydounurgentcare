/* Ferrari's Pizzeria: the page is their slice case. Engine = window.Prime; the case, the pies and the opening are this site's own. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* 1. the opening: the green swoosh sweeps, the red script writes, the PIZZERIA banner unfurls, basil pops, NY STYLE PIZZERIA rises */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#452B1E' },
  exit: 'split',
  handoff: { at: 2.05, dur: .5 },
  beats: [
    { type: 'pop', target: 'plate', at: 0, dur: .45, from: .85, stagger: 0 },
    { type: 'trace', target: 'swoosh', at: .1, dur: .55 },
    { type: 'fill', target: 'swoosh', at: .5, dur: .3 },
    { type: 'trace', target: 'script', at: .35, dur: .4, order: 'x', stagger: .035 },
    { type: 'fill', target: 'script', at: .7, dur: .25, order: 'x', stagger: .03 },
    { type: 'fill', target: 'shade', at: .9, dur: .3, stagger: 0 },
    { type: 'custom', at: 1.0, dur: .45, run(ctx, b) {
        ctx.pick('banner').forEach(x => ctx.animate(x.g, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1.06)', opacity: 1, offset: .7 }, { transform: 'scaleX(1)', opacity: 1 }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,1.2,.5,1)' }));
        return b.at + b.dur;
      } },
    { type: 'pop', target: 'leaves', at: 1.2, dur: .35, order: 'random', stagger: .025, from: 0, over: 1.25 },
    { type: 'particles', from: 'leaves', shape: 'petal', count: 14, color: ['#207127', '#3E8E46', '#265525'], at: 1.3, spread: 160, speed: 1.1, size: 7, life: .9 },
    { type: 'particles', from: 'script', shape: 'dot', count: 12, color: ['#F6EBD6', '#fff'], at: .9, angle: -90, spread: 120, size: 3, life: .8, gravity: .4 },
    { type: 'rise', target: 'tag', at: 1.45, dur: .35, stagger: .03, order: 'x' },
    { type: 'sweep', at: 1.7 }
  ],
  onDone: () => {}
});

/* 2. the case: every pie drawn from its real toppings (menu on ferrarispizzeria.com/plano-menu) */
const A = [22.75, 25.75, 34.75], B = [23.75, 26.75, 35.75], Cc = [26.25, 30.25, 37.50];
const PIES = [
  { id: 'cheese', name: 'Cheese', p: [16.99, 20.49, 31.99], t: [], desc: 'Our New York cheese pie. $4.05 a slice. Add toppings for $2.00, $2.25 or $2.50 by size.' },
  { id: 'stugots', name: 'Stugots', p: A, t: ['pep', 'sausage', 'beef', 'mush', 'onion', 'pepper', 'olive'], desc: 'Pepperoni, sausage, beef, mushroom, onion, peppers, black olives' },
  { id: 'combo', name: 'The Combo', p: A, t: ['pep', 'meatball', 'sausage', 'mush', 'pepper', 'onion'], desc: 'Pepperoni, sliced meatballs, link sausage, mushrooms, peppers, onions' },
  { id: 'meat', name: 'Meat Lovers', p: A, t: ['pep', 'sausage', 'beef', 'ham'], desc: 'Pepperoni, sausage, ground beef, Canadian bacon' },
  { id: 'grandma', name: 'Grandma Pie', p: [26.95], sq: 1, t: ['fmozz', 'basil'], desc: 'Square pie with pomodoro sauce, fresh mozzarella and fresh basil. One size.' },
  { id: 'margarita', name: 'Margarita', p: B, t: ['fmozz', 'basil'], desc: 'Pomodoro sauce or sliced tomato, fresh mozzarella and basil' },
  { id: 'white', name: 'White Pie', p: B, white: 1, t: ['ricotta', 'garlic'], desc: 'Made with ricotta. Ask for spinach, mushrooms and garlic, or artichoke and mushrooms.' },
  { id: 'buffalo', name: 'Buffalo Chicken', p: B, t: ['chicken', 'buff'], desc: 'Breaded chicken, mozzarella, buffalo sauce' },
  { id: 'veggie', name: 'Veggie', p: A, t: ['mush', 'spinach', 'pepper', 'onion', 'olive'], desc: 'Mushrooms, spinach, peppers, onions, black olives' },
  { id: 'hawaiian', name: 'Hawaiian', p: A, t: ['ham', 'pine', 'bacon'], desc: 'Ham, pineapple, bacon, mozzarella, parsley' },
  { id: 'stallion', name: 'Italian Stallion', p: Cc, t: ['salami', 'pep', 'sausage', 'prosc'], desc: 'Salami, pepperoni, link sausage, prosciutto, cappocola' },
  { id: 'bolognese', name: 'Bolognese', p: Cc, t: ['meatsauce', 'ricotta'], desc: 'Homemade meat sauce with ricotta and mozzarella' },
  { id: 'sicilian', name: 'Sicilian', p: [22.99], sq: 1, t: [], desc: 'Thick square pie, 8 slices. $2.25 a slice. One size.' }
];
const SIZES = ['Medium 14"', 'Large 18"', 'The House 22"'];
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const seedOf = id => [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483646 + 1;
const TOP = {
  pep: (x, y, r) => `<circle cx="${x}" cy="${y}" r="9" fill="#B8331B"/><circle cx="${x - 2}" cy="${y - 2}" r="3" fill="#D45535" opacity=".7"/>`,
  salami: (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#9E2E2B"/><circle cx="${x + 3}" cy="${y}" r="1.6" fill="#F0D3C4"/><circle cx="${x - 3}" cy="${y + 3}" r="1.3" fill="#F0D3C4"/>`,
  sausage: (x, y) => `<path d="M${x - 5} ${y - 3}q4 -5 9 -1q3 5 -2 8q-6 2 -7 -3z" fill="#7A4A2E"/>`,
  beef: (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="#6B3F27"/><circle cx="${x + 4}" cy="${y + 2}" r="2.4" fill="#6B3F27"/>`,
  meatball: (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#6E3B22"/><circle cx="${x - 2}" cy="${y - 2}" r="2.5" fill="#8E5634"/>`,
  ham: (x, y) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="#E58C86"/>`,
  bacon: (x, y, r, a) => `<path d="M${x - 9} ${y}q4 -5 9 0t9 0" stroke="#A5442C" stroke-width="4" fill="none" transform="rotate(${a} ${x} ${y})"/>`,
  prosc: (x, y, r, a) => `<path d="M${x - 9} ${y - 3}q9 -7 18 0q-9 9 -18 0z" fill="#D9867A" transform="rotate(${a} ${x} ${y})"/>`,
  mush: (x, y, r, a) => `<path d="M${x - 6} ${y}a6 5 0 0 1 12 0zM${x - 2} ${y}h4v5h-4z" fill="#CDB49A" stroke="#8A6E55" stroke-width=".8" transform="rotate(${a} ${x} ${y})"/>`,
  onion: (x, y, r, a) => `<path d="M${x - 7} ${y}a7 7 0 0 1 14 0" stroke="#EFE3EE" stroke-width="2" fill="none" transform="rotate(${a} ${x} ${y})"/>`,
  pepper: (x, y, r, a) => `<path d="M${x - 8} ${y}q8 -6 16 0" stroke="#2F8A3A" stroke-width="3" fill="none" transform="rotate(${a} ${x} ${y})"/>`,
  olive: (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#231A16" stroke-width="2.6"/>`,
  spinach: (x, y, r, a) => `<path d="M${x} ${y - 7}q7 5 0 14q-7 -9 0 -14z" fill="#2E6B2B" transform="rotate(${a} ${x} ${y})"/>`,
  basil: (x, y, r, a) => `<path d="M${x} ${y - 9}q9 7 0 18q-9 -11 0 -18z" fill="#1F7A2E" transform="rotate(${a} ${x} ${y})"/><path d="M${x} ${y - 7}v14" stroke="#3E9A4A" stroke-width=".8" transform="rotate(${a} ${x} ${y})"/>`,
  fmozz: (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#FBF6EA"/><circle cx="${x + 2}" cy="${y + 2}" r="9" fill="#F3E7CC" opacity=".6"/>`,
  ricotta: (x, y) => `<path d="M${x - 7} ${y}q-1 -7 6 -7q8 0 7 7q-2 6 -7 5q-6 1 -6 -5z" fill="#FFFDF6"/>`,
  garlic: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.6" fill="#E8C987"/>`,
  chicken: (x, y, r, a) => `<rect x="${x - 7}" y="${y - 5}" width="14" height="10" rx="4" fill="#C98A45" transform="rotate(${a} ${x} ${y})"/>`,
  pine: (x, y, r, a) => `<path d="M${x - 6} ${y - 4}l12 0l-3 8l-6 0z" fill="#F2C945" transform="rotate(${a} ${x} ${y})"/>`,
  buff: () => '', meatsauce: () => ''
};
function pieSVG(p, opt = {}) {
  const r = rnd(seedOf(p.id)), R = 100, sq = p.sq;
  const shape = (rr, fill, extra = '') => sq ? `<rect x="${-rr}" y="${-rr}" width="${rr * 2}" height="${rr * 2}" rx="${sq ? 8 : 0}" fill="${fill}" ${extra}/>` : `<circle r="${rr}" fill="${fill}" ${extra}/>`;
  let s = shape(R, '#C8853F') + shape(R - 3, '#E2A85C') + shape(R - 11, p.white ? '#F6EDD6' : (p.t.includes('meatsauce') ? '#8E3A1E' : '#C9381A'));
  // cheese pools, then toppings
  for (let i = 0; i < 22; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R - 24); s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${(10 + r() * 14).toFixed(1)}" fill="${p.white ? '#FFF8E6' : '#F3CD72'}" opacity="${(.75 + r() * .25).toFixed(2)}"/>`; }
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R - 24); s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${(2 + r() * 3).toFixed(1)}" fill="#E0A23B" opacity=".55"/>`; }
  if (p.t.includes('meatsauce')) for (let i = 0; i < 30; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R - 22); s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${(3 + r() * 4).toFixed(1)}" fill="#7A2E17"/>`; }
  const n = p.t.length ? Math.max(4, Math.round(30 / p.t.length)) : 0;
  p.t.forEach(k => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R - 26); s += TOP[k](+(Math.cos(a) * d).toFixed(1), +(Math.sin(a) * d).toFixed(1), R, Math.round(r() * 360)); } });
  if (p.t.includes('buff')) s += `<path d="M-60 -30q30 -20 60 0t60 0M-70 10q35 -20 70 0t65 0M-55 48q30 -18 55 0t55 0" stroke="#E0651E" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if (p.id === 'hawaiian') for (let i = 0; i < 14; i++) s += `<circle cx="${(r() * 140 - 70).toFixed(1)}" cy="${(r() * 140 - 70).toFixed(1)}" r="1.6" fill="#2F7A2B"/>`;
  // cut lines: 8 slices
  const cuts = sq ? `<path d="M0 -${R}V${R}M-${R} 0H${R}M-${R / 2} -${R}V${R}M${R / 2} -${R}V${R}" stroke="rgba(90,40,10,.28)" stroke-width="1.4"/>`
    : [0, 1, 2, 3].map(i => { const a = i * Math.PI / 4; return `<line x1="${(Math.cos(a) * R).toFixed(1)}" y1="${(Math.sin(a) * R).toFixed(1)}" x2="${(-Math.cos(a) * R).toFixed(1)}" y2="${(-Math.sin(a) * R).toFixed(1)}" stroke="rgba(90,40,10,.28)" stroke-width="1.4"/>`; }).join('');
  return s + cuts;
}
const shelf = $('#shelf');
shelf.innerHTML = PIES.map((p, i) => `<button type="button" class="pie" data-i="${i}" aria-pressed="false"><svg viewBox="-104 -104 208 208" aria-hidden="true">${pieSVG(p)}</svg><span>${p.name}</span></button>`).join('');
let size = 1, cur = 0;
const money = v => '$' + v.toFixed(2);
function show(i, lift) {
  cur = i; const p = PIES[i], pull = $('#pull');
  $$('.pie', shelf).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const base = pieSVG(p), uid = 'w' + i;
  const wedge = p.sq ? `<rect x="0" y="-104" width="52" height="104"/>` : `<path d="M0 0L104 0A104 104 0 0 0 73.5 -73.5Z"/>`;
  $('#pullpie').innerHTML = `<defs><clipPath id="${uid}">${wedge}</clipPath><mask id="${uid}m"><rect x="-110" y="-110" width="220" height="220" fill="#fff"/>${wedge.replace('/>', ' fill="#000"/>')}</mask></defs>` +
    `<g mask="url(#${uid}m)">${base}</g><g class="slice"><g clip-path="url(#${uid})" style="filter:drop-shadow(2px 4px 3px rgba(0,0,0,.3))">${base}</g></g>`;
  $('#pull-name').textContent = p.name;
  $('#pull-desc').textContent = p.desc;
  const sz = p.p.length === 1 ? 0 : size;
  $('#pull-price').textContent = money(p.p[sz]);
  $('#pull-size').textContent = p.p.length === 1 ? (p.id === 'sicilian' ? 'whole pie, 8 slices' : 'square pie') : SIZES[size];
  pull.classList.remove('lift'); void pull.offsetWidth;
  if (lift !== false) requestAnimationFrame(() => setTimeout(() => pull.classList.add('lift'), 60));
}
shelf.addEventListener('click', e => { const b = e.target.closest('.pie'); if (b) { show(+b.dataset.i); if (matchMedia('(max-width:759px)').matches) $('#pull').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
$$('.sizes button').forEach(b => b.addEventListener('click', () => {
  size = +b.dataset.size; $$('.sizes button').forEach(x => x.setAttribute('aria-checked', x === b)); show(cur);
}));
show(0, false);
// first time the case scrolls into view, the cheese slice lifts by itself
new IntersectionObserver((en, io) => { if (en[0].isIntersecting) { setTimeout(() => $('#pull').classList.add('lift'), 500); io.disconnect(); } }, { threshold: .5 }).observe($('#pull'));

/* 3. the ticket and the hand-offs (their own online ordering page, or a call) */
const pieItems = PIES.map(p => ({ id: 'pie-' + p.id, name: p.name + (p.sq ? '' : ' pie'), price: p.p[0], cat: 'pies',
  options: p.p.length > 1 ? [{ name: 'Size', choices: SIZES.map((s, k) => [s, +(p.p[k] - p.p[0]).toFixed(2)]) }] : [] }));
const order = Order.create({
  key: 'ferraris', name: C.name, currency: C.currency, items: C.menu.concat(pieItems),
  channels: { tel: C.phone, url: C.orderUrl },
  greeting: "Hi Ferrari's, here's my order:"
});
Order.ui(order, { channels: ['url', 'tel'], primary: 'url', bagTitle: 'Your ticket', empty: 'Nothing on your ticket yet. Pick a pie from the case.',
  labels: { url: 'Copy it and order online', tel: 'Call (972) 491-2777' }, note: 'Ordering online copies your ticket first. Nothing is sent until you place it.' });
$('#pull-add').addEventListener('click', e => {
  const p = PIES[cur], it = pieItems[cur], sz = p.p.length > 1 ? size : 0;
  order.add(it, { qty: 1, opts: p.p.length > 1 ? [{ group: 'Size', label: SIZES[sz], price: +(p.p[sz] - p.p[0]).toFixed(2) }] : [] });
  order.fly(e.currentTarget, $('.nav [data-bag]'));
  $('#pull').classList.remove('bump'); void $('#pull').offsetWidth; $('#pull').classList.add('bump');
  UI.toast(p.name + (p.p.length > 1 ? ', ' + SIZES[sz] : '') + ' is on your ticket');
});

/* 4. the rest of the menu */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money,
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.nav [data-bag]')); UI.toast(o.qty + ' x ' + item.name + ' on your ticket'); }
});

/* 5. hours, lunch status, links */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');
(function lunch() {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
  const g = k => f.find(x => x.type === k).value, day = g('weekday'), m = (+g('hour') % 24) * 60 + +g('minute');
  const weekday = ['Tue', 'Wed', 'Thu', 'Fri'].includes(day);
  $('#lunch-now').textContent = weekday && m >= 660 && m < 840 ? 'On right now.' : weekday && m < 660 ? 'Starts at 11 today.' : '';
})();
$('#dir').href = C.maps; $('#order-online').href = C.orderUrl;

/* 6. the hero reel: a caption that follows the cut */
const reel = $('#reel'), cap = $('#reel-cap'), ticks = $$('.ticks b');
const CUTS = [[0, 'Behind the counter'], [4.8, 'The case, all day'], [9.6, 'Fresh out the oven'], [14, 'Thank you, Plano']];
reel.addEventListener('timeupdate', () => {
  let k = 0; CUTS.forEach((c, i) => { if (reel.currentTime >= c[0]) k = i; });
  if (cap.textContent !== CUTS[k][1]) { cap.style.opacity = 0; setTimeout(() => { cap.textContent = CUTS[k][1]; cap.style.opacity = 1; }, 180); }
  ticks.forEach((t, i) => t.classList.toggle('on', i <= k));
});
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { reel.removeAttribute('autoplay'); reel.pause(); }

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.rail($('#deals'), $('#deal-dots'));
UI.rail($('#photos'), $('#photo-dots'));
UI.reveal();
