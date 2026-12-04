/* Zo's Good Burger. Concept: the page is a stack, because Zo's builds every burger tall
   (cheese sticks and onion rings on The Good Burger, fries inside the Lebanese, burger toppings on the fries). */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const money = v => '$' + Number(v).toFixed(2);

/* 1. the opening: the red disc lands like a bun, the Zo's script draws itself in white and fills, GOOD BURGER rises
   letter by letter along the arc, sesame seeds scatter, a shine crosses, then the bun splits and the logo drops into the header */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#FFFDF5', strokeWidth: 3.2 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .72, 380),
  handoff: { at: 1.78, dur: .55 },
  beats: [
    { type: 'pop', target: 'disc', at: 0, dur: .5, from: .2, over: 1.08 },
    { type: 'trace', target: 'mark', at: .18, dur: .78, stagger: .1 },
    { type: 'fill', target: 'mark', at: .82, dur: .34 },
    { type: 'rise', target: 'word', at: .98, dur: .4, stagger: .045, dy: 34 },
    { type: 'particles', from: 'disc', shape: 'seed', count: 22, color: ['#F6E7C1', '#FFFDF5', '#E8C98A'], at: 1.02, dur: .2, spread: 360, speed: 520, gravity: 900, size: 11, life: .8 },
    { type: 'sweep', at: 1.42, dur: .5 }
  ]
});

/* 2. the stack builder */
const BUILDS = [
  { id: 'good', name: 'The Good Burger', price: 11, img: 'good-burger', layers: ['Pretzel bun', 'Good Burger Sauce', 'Onion rings', 'Cheese sticks', 'American cheese', 'Beef patty', 'Pretzel bun'] },
  { id: 'philly', name: 'Phat Philly Steak Burger', short: 'Phat Philly', price: 15, img: 'phat-philly', layers: ['Sesame bun', 'Honey Dijonaise', 'Onion straws', 'Philly steak', 'Grilled peppers and onions', 'Cheddar and white American', 'Smashed beef', 'Sesame bun'] },
  { id: 'truffle', name: 'Mushroom Truffle Burger', short: 'Mushroom Truffle', price: 12, img: 'mushroom-truffle', layers: ['Sesame bun', 'House truffle aioli', 'Onion straws', 'Sautéed mushrooms', 'Swiss', 'Two smashed patties', 'Sesame bun'] },
  { id: 'lebanese', name: 'Lebanese Burger', short: 'Lebanese', price: 10, img: 'lebanese', layers: ['Sesame bun', 'Coleslaw', 'Fries', 'Ketchup', 'American cheese', 'Beef patty', 'Sesame bun'] },
  { id: 'bbq', name: 'BBQ Burger', short: 'BBQ', price: 11, img: 'bbq-burger', layers: ['Brioche', 'Sweet BBQ sauce and mayo', 'Onion rings', 'Turkey bacon', 'Swiss', 'Beef patty', 'Brioche'] },
  { id: 'southwest', name: 'Southwest Burger', short: 'Southwest', price: 10, img: 'southwest', layers: ['Brioche', 'Hot sauce, ketchup and mayo', 'Fried jalapeño', 'Pepper jack', 'Beef patty', 'Brioche'] },
  { id: 'caesar', name: 'Chicken Caesar Burger', short: 'Chicken Caesar', price: 11.99, img: 'caesar-burger', layers: ['Brioche', 'Parmesan and croutons', 'Romaine in house Caesar', 'Hand-battered chicken breast', 'Brioche'] },
  { id: 'ftc', name: 'Food Truck Chicken Sandwich', short: 'Food Truck Chicken', price: 12, img: 'food-truck-chicken', layers: ['Brioche', 'Good Burger Sauce', 'Pickles', 'Coleslaw', 'Fried chicken breast', 'Brioche'] }
];
const kind = (l, i, n) => i === 0 ? 'bun' : i === n - 1 ? 'bun base' : /sauce|aioli|dijonaise|ketchup|mayo|caesar/i.test(l) ? 'sauce' : /patt|beef|steak|chicken|bacon/i.test(l) ? 'meat' : '';
const pick = $('#b-pick'), img = $('#b-img'), stack = $('#b-stack');
pick.innerHTML = BUILDS.map((b, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-b="${b.id}">${esc(b.short || b.name)}</button>`).join('');
BUILDS.forEach(b => { const p = new Image(); p.decoding = 'async'; setTimeout(() => p.src = 'media/menu/' + b.img + '.webp', 2500); });
function show(id, first) {
  const b = BUILDS.find(x => x.id === id), n = b.layers.length;
  $$('button', pick).forEach(x => x.setAttribute('aria-selected', x.dataset.b === id));
  $('#b-name').textContent = b.name; $('#b-price').textContent = money(b.price);
  // build from the bottom bun up, like the grill line does
  stack.innerHTML = b.layers.map((l, i) => `<li class="${kind(l, i, n)}" style="--w:${i === 0 || i === n - 1 ? 100 : 92 - (i % 2) * 6}%;--dl:${first ? 0 : ((n - 1 - i) * .055).toFixed(3)}s">${esc(l)}</li>`).join('');
  if (first) return;
  img.classList.add('swap');
  setTimeout(() => { img.src = 'media/menu/' + b.img + '.webp'; img.alt = b.name; img.onload = () => img.classList.remove('swap'); }, 160);
}
pick.addEventListener('click', e => { const t = e.target.closest('button'); if (t) show(t.dataset.b); });
pick.addEventListener('keydown', e => {
  if (!/Arrow(Left|Right)/.test(e.key)) return;
  const L = $$('button', pick), i = L.indexOf(document.activeElement), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length;
  L[j].focus(); L[j].click();
});
show('good', true);

/* 3. rails: limited time + Stack'd fries */
const G = n => C.menu.find(g => g.name === n).items;
const card = (it, ph) => `<article class="card"><img src="media/menu/${ph}.webp" alt="${esc(it[0])}" width="900" height="673" loading="lazy"><div><h3>${esc(it[0])} <b>${money(it[1])}</b></h3><p>${esc(it[2])}</p></div></article>`;
$('#lto-rail').innerHTML = G('Limited time').map((it, i) => card(it, ['caesar-wrap', 'caesar-burger', 'phat-philly', 'phat-fries'][i])).join('');
$('#fries-rail').innerHTML = G("Stack'd fries").map((it, i) => card(it, ['big-3-fries', 'ez-chzy-fries', 'truffle-fries', 'cbr-fries'][i])).join('');
UI.rail($('#lto-rail'), $('#lto-dots')); UI.rail($('#fries-rail'), $('#fries-dots'));

/* 4. the whole menu: tabs + compact rows */
const PH = { 'Chicken Caesar Wrap Pro Max': 'caesar-wrap', 'Chicken Caesar Burger': 'caesar-burger', 'Phat Philly Steak Burger': 'phat-philly', 'Phat Fries': 'phat-fries',
  'The Good Burger': 'good-burger', 'BBQ Burger': 'bbq-burger', 'Mushroom Truffle Burger': 'mushroom-truffle', 'Lebanese Burger': 'lebanese', 'Southwest Burger': 'southwest',
  'Sliders': 'sliders', 'Food Truck Chicken Sandwich': 'food-truck-chicken', 'Big 3 Fries': 'big-3-fries', 'Ez Chzy Fries': 'ez-chzy-fries', 'Truffle Fries': 'truffle-fries',
  'CBR Fries': 'cbr-fries', 'Cheese Sticks': 'cheese-sticks', 'Onion Rings': 'onion-rings', 'Side Fries': 'side-fries', 'Chicken Nuggets (10pc)': 'nuggets',
  'Kidz Burger Meal': 'kidz-meal', 'Espresso Brown Sugar': 'espresso-shake', 'White Choco Razz': 'razz-shake', 'Mango Cream Shake': 'mango-shake' };
const tabs = $('#m-tabs'), rows = $('#m-rows');
tabs.innerHTML = C.menu.map((g, i) => `<button type="button" role="tab" aria-selected="${i === 1}" data-g="${i}">${esc(g.name)}</button>`).join('');
function group(i) {
  $$('button', tabs).forEach(b => b.setAttribute('aria-selected', b.dataset.g == i));
  rows.innerHTML = C.menu[i].items.map((it, k) => `<li style="--dl:${(k * .03).toFixed(2)}s">${PH[it[0]] ? `<img class="ph" src="media/menu/${PH[it[0]]}.webp" alt="" width="56" height="42" loading="lazy">` : '<span class="ph none" aria-hidden="true"></span>'}<span><strong>${esc(it[0])}</strong>${it[2] ? `<small>${esc(it[2])}</small>` : ''}</span><span class="pr">${money(it[1])}</span></li>`).join('');
}
tabs.addEventListener('click', e => { const t = e.target.closest('button'); if (t) group(+t.dataset.g); });
group(1);

/* 5. stores, with open-now in Detroit time */
const slug = { 'West Dearborn': C.orderWD };
const maps = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("Zo's Good Burger " + a);
$('#s-list').innerHTML = C.locations.map((s, i) => `<li class="store"><div class="store-top"><h3>${esc(s.name)}</h3><span class="st" data-st="${i}"></span></div>
  <address>${esc(s.addr)}</address>
  <div class="store-acts"><a href="${slug[s.name] || C.order}" target="_blank" rel="noopener">Order here</a><a href="tel:+1${s.phone.replace(/\D/g, '')}">${esc(s.phone)}</a><a href="${maps(s.addr)}" target="_blank" rel="noopener">Directions</a></div></li>`).join('');
const paint = () => C.locations.forEach((s, i) => { const o = Hours.openNow(s.hours, C.tz), el = $(`[data-st="${i}"]`); el.textContent = o.text.replace(/^Open now until/, 'Open until'); el.classList.toggle('is-open', o.open); });
paint(); setInterval(paint, 60000);

/* 6. app link: put the right store first */
if (/android/i.test(navigator.userAgent)) $('#app-and').parentNode.prepend($('#app-and'));

UI.bar($('.bar'), '#closer, footer');
UI.reveal();
