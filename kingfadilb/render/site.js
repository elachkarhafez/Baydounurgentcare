/* King Fadi: the page is the King's map. A one-shop dream turned into six branches from Kfarchima to Zahle, and every
   order has to land at the right one, so the crown from their logo is your pin: put it on your town and the numbers,
   the call button, the WhatsApp and the bag all follow it. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const state = { id: C.branches[0].id, ready: false };
const money = v => '$' + (+v).toFixed(2);
const intl = p => '961' + p.replace(/\D/g, '');
const pretty = p => { const d = p.replace(/\D/g, ''); return d.slice(0, 2) + ' ' + d.slice(2, 5) + ' ' + d.slice(5); };
const byId = id => C.branches.find(b => b.id === id) || C.branches[0];
const CROWN = (LOGO.parts.find(p => p.id === 'crown') || {}).d || '';
const SVGNS = 'http://www.w3.org/2000/svg';

/* 1. the opening: KING rises letter by letter, FADI is stamped down under it and fries jump off the stamp, then the
   crown drops onto the I and settles like it's being put on, a few gold sparks, a light sweep, and the tile hands
   the logo to the hero */
const fry = (s, col, r) => {
  const n = document.createElementNS(SVGNS, 'rect');
  const w = s * .42, h = s * (1.8 + r() * 1.2);
  n.setAttribute('x', -w / 2); n.setAttribute('y', -h / 2); n.setAttribute('width', w); n.setAttribute('height', h);
  n.setAttribute('rx', w * .25); n.setAttribute('fill', col); n.setAttribute('transform', `rotate(${(r() * 180).toFixed(0)})`);
  return n;
};
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'King Fadi', glow: false, strokeWidth: 1.2 },
  exit: 'fade',
  handoff: { at: 1.68, dur: .5 },
  beats: [
    { type: 'rise', target: ['k', 'i', 'n', 'g'], at: 0, dur: .42, stagger: .07, dy: 46 },
    { type: 'pop', target: ['f', 'a', 'd', 'i2'], at: .36, dur: .3, stagger: .06, from: 1.7, over: .94, ease: 'cubic-bezier(.5,0,.6,1)' },
    { type: 'particles', from: [176, 250], shape: fry, count: 18, color: ['#FFCA05', '#FFD400', '#F0B400'], angle: -90, spread: 150, speed: 300, gravity: 620, size: 12, life: .85, at: .62, dur: .16, seed: 7 },
    { type: 'custom', at: .82, run: (c, b) => {
      const x = c.S.parts.crown; if (!x) return b.at;
      c.animate(x.g, [
        { opacity: 0, translate: '0px -120px', rotate: '-24deg' },
        { opacity: 1, translate: '0px 6px', rotate: '7deg', offset: .55 },
        { opacity: 1, translate: '0px -5px', rotate: '-3deg', offset: .78 },
        { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { at: b.at, dur: .62, ease: 'cubic-bezier(.3,.6,.3,1)' });
      return b.at + .62;
    } },
    { type: 'particles', from: 'crown', shape: 'star', count: 12, color: ['#FFCA05', '#FFFFFF'], spread: 360, speed: 150, gravity: 60, size: 7, life: .6, at: 1.16, dur: .12, seed: 3 },
    { type: 'sweep', at: 1.26, dur: .42 }
  ],
  onDone: () => { state.ready = true; }
});

/* 2. the bag: the branch the crown sits on gets the WhatsApp and the call */
const channels = { whatsapp: intl(C.branches[0].phones[0]), tel: '+' + intl(C.branches[0].phones[0]) };
const STEPS = [
  { id: 'details', title: 'Which branch?', fields: [
    { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true },
    { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
    { name: 'how', label: 'How', type: 'choice', options: ['Pickup', 'Delivery'], required: true },
    { name: 'address', label: 'Delivery address', type: 'textarea', showIf: { how: 'Delivery' }, required: true, autocomplete: 'street-address' }] },
  { id: 'note', title: 'Anything else', fields: [
    { name: 'note', label: 'Note (extra garlic, no pickles, spicy)', msgLabel: 'Note', type: 'textarea' }] },
  { id: 'review', title: 'Send it', review: true }];
const order = Order.create({
  key: 'kingfadilb', name: C.name, currency: C.currency, items: C.xmas.concat(C.menu), channels, steps: STEPS,
  greeting: 'Hi King Fadi! Order from your website:'
});
order.set('branch', C.branches[0].name);
Order.ui(order, { channels: ['wa', 'tel'], labels: { wa: 'Send on WhatsApp', tel: 'Call the branch instead' } });
const bagBtn = () => (matchMedia('(min-width:900px)').matches ? $('.nav [data-bag]') : $('.bar [data-bag]'));
const added = (item, o, btn) => {
  order.add(item, o); order.fly(btn, bagBtn());
  const t = tickets();
  UI.toast((o.qty || 1) + ' x ' + item.name + ' for ' + byId(state.id).name + (t ? ', ' + t + (t > 1 ? ' tickets' : ' ticket') + ' so far' : ''));
};

/* 3. the map: drawn from the real coordinates (store data and their map links), the crown is the pin */
const X = lng => (lng - 35.44) * 830, Y = lat => (34.0 - lat) * 1000;
const P = pts => pts.map(([lng, lat], i) => (i ? 'L' : 'M') + X(lng).toFixed(1) + ' ' + Y(lat).toFixed(1)).join('');
const COAST = [[35.47, 33.77], [35.478, 33.8], [35.483, 33.825], [35.476, 33.85], [35.478, 33.875], [35.468, 33.895], [35.49, 33.903],
  [35.515, 33.906], [35.54, 33.903], [35.558, 33.903], [35.575, 33.912], [35.587, 33.92], [35.592, 33.94], [35.603, 33.957], [35.618, 33.972],
  [35.626, 33.985], [35.64, 34.0]];
const ROAD = [[35.537, 33.856], [35.58, 33.836], [35.62, 33.816], [35.7, 33.81], [35.77, 33.812], [35.85, 33.818], [35.902, 33.846]];
const PEAKS = [[35.75, 33.835], [35.762, 33.872], [35.775, 33.905], [35.79, 33.94], [35.8, 33.975], [35.725, 33.93], [35.74, 33.97]];
const map = $('#map');
map.innerHTML = `
  <defs><pattern id="waves" width="14" height="8" patternUnits="userSpaceOnUse"><path d="M0 5q3.5-3 7 0t7 0" fill="none" stroke="#2a2a2a" stroke-width="1.2"/></pattern></defs>
  <rect width="432" height="230" fill="#0b0b0b"/>
  <path d="${P(COAST)}L${X(35.44)} 0L0 0L0 230L${X(35.47).toFixed(1)} 230Z" fill="url(#waves)"/>
  <path d="${P(COAST)}" fill="none" stroke="#FFD400" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M${X(35.845)} 0L432 0L432 230L${X(35.86)} 230Z" fill="#161309"/>
  ${PEAKS.map(([lng, lat]) => `<path d="M${(X(lng) - 9).toFixed(1)} ${(Y(lat) + 6).toFixed(1)}l9-13l9 13z" fill="none" stroke="#5a5a5a" stroke-width="1.4" stroke-linejoin="round"/>`).join('')}
  <path class="road" d="${P(ROAD)}" fill="none" stroke="#6b6b6b" stroke-width="1.6" stroke-dasharray="5 5"/>
  <text class="lab dim" x="${X(35.45)}" y="30">Sea</text>
  <text class="lab dim" x="${X(35.505)}" y="${Y(33.884)}">Beirut</text>
  <text class="lab dim" x="${X(35.67)}" y="${Y(33.785)}">over the mountain</text>
  <text class="lab dim" x="${X(35.87)}" y="30">Bekaa</text>
  <g id="pins"></g>
  <g id="crownpin" aria-hidden="true"><g class="cp-in"><path d="${CROWN}" transform="scale(.5) translate(-125.75 -59.75)" fill="#FFCA05" stroke="#000" stroke-width="3"/></g></g>`;
$('#pins', map).innerHTML = C.branches.map(b => {
  const x = X(b.lng), y = Y(b.lat), lx = b.lx, tx = lx < 0 ? x - 10 : lx > 0 ? x + 10 : x, ty = lx === 0 ? y + 22 : y + 5;
  return `<g class="pin" data-id="${b.id}" role="radio" tabindex="-1" aria-label="${esc(b.name)}" aria-checked="false">
    <circle class="hit" cx="${x}" cy="${y}" r="17"/><circle class="ring" cx="${x}" cy="${y}" r="10"/><circle class="dot" cx="${x}" cy="${y}" r="5.5"/>
    <text class="lab" x="${tx}" y="${ty}" text-anchor="${lx < 0 ? 'end' : lx > 0 ? 'start' : 'middle'}">${esc(b.short || b.name)}</text></g>`;
}).join('');
$$('[data-crown]').forEach(p => p.setAttribute('d', CROWN));

const towns = $('.towns');
towns.innerHTML = C.branches.map(b => `<button type="button" class="town" role="radio" aria-checked="false" data-id="${b.id}">${esc(b.name)}</button>`).join('');
const card = $('.realm .card'), cpin = $('#crownpin', map), cin = $('.cp-in', map);

function select(id, how = {}) {
  const b = byId(id), first = !state.shown;
  state.id = b.id; state.shown = true;
  const x = X(b.lng), y = Y(b.lat);
  cpin.style.transform = `translate(${x.toFixed(1)}px, ${(y - 9).toFixed(1)}px)`;
  if (!first && cin.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cin.animate([{ translate: '0px -26px', rotate: '-14deg' }, { translate: '0px 3px', rotate: '5deg', offset: .7 }, { translate: '0px 0px', rotate: '0deg' }],
      { duration: 620, easing: 'cubic-bezier(.3,.6,.3,1)' });
  }
  $$('.pin', map).forEach(g => { const on = g.dataset.id === b.id; g.setAttribute('aria-checked', on); g.classList.toggle('sel', on); g.tabIndex = on ? 0 : -1; });
  $$('.town', towns).forEach(t => { const on = t.dataset.id === b.id; t.setAttribute('aria-checked', on); t.tabIndex = on ? 0 : -1; });
  const tel = '+' + intl(b.phones[0]), wa = 'https://wa.me/' + intl(b.phones[0]) + '?text=' + encodeURIComponent('Hi King Fadi ' + b.name + '!');
  card.innerHTML = `<p class="kick">Your branch</p><h3>${esc(b.name)}</h3>
    <p class="addr">${b.addr ? esc(b.addr) : 'Street address: tap Directions'}${b.note ? `<br><b>${esc(b.note)}</b>` : ''}</p>
    <p class="nums">${b.phones.map(p => `<a href="tel:+${intl(p)}">${pretty(p)}</a>`).join('<span aria-hidden="true">/</span>')}</p>
    <p class="hrs">Opening hours: <i>not listed yet, call the branch</i></p>
    <div class="acts"><a class="cta" href="${tel}">Call ${esc(b.short || b.name)}</a><a class="cta ghost" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="cta ghost" href="${esc(b.maps)}" target="_blank" rel="noopener">Directions</a></div>`;
  if (!first) card.animate && card.animate([{ opacity: .3, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'ease-out' });
  channels.whatsapp = intl(b.phones[0]); channels.tel = tel;
  if (!how.fromOrder && order.values.branch !== b.name) order.set('branch', b.name);
  $$('[data-call]').forEach(a => { a.href = tel; a.textContent = 'Call ' + (b.short || b.name); });
  $$('[data-wa]').forEach(a => { a.href = wa; });
  $$('[data-bname]').forEach(s => { s.textContent = b.name; });
  if (how.focus) (how.focus === 'pin' ? $(`.pin[data-id="${b.id}"]`, map) : $(`.town[data-id="${b.id}"]`, towns)).focus();
}
map.addEventListener('click', e => { const g = e.target.closest('.pin'); if (g) select(g.dataset.id); });
towns.addEventListener('click', e => { const t = e.target.closest('.town'); if (t) select(t.dataset.id); });
const arrows = (e, kind) => {
  const i = C.branches.findIndex(b => b.id === state.id), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.pin'); if (g) { e.preventDefault(); select(g.dataset.id); } return; }
  if (!d) return; e.preventDefault();
  select(C.branches[(i + d + C.branches.length) % C.branches.length].id, { focus: kind });
};
map.addEventListener('keydown', e => arrows(e, 'pin'));
towns.addEventListener('keydown', e => arrows(e, 'town'));
order.on('field', d => { if (d.name === 'branch') { const b = C.branches.find(x => x.name === order.values.branch); if (b && b.id !== state.id) select(b.id, { fromOrder: true }); } });
select(state.id);

/* closest branch: the visitor's location stays on their phone, it only picks the nearest pin */
const near = $('.near');
if (!navigator.geolocation) near.hidden = true;
near.addEventListener('click', () => {
  near.disabled = true; near.textContent = 'Looking...';
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude: la, longitude: lo } = pos.coords, r = Math.PI / 180;
    const dist = b => { const a = Math.sin((b.lat - la) * r / 2) ** 2 + Math.cos(la * r) * Math.cos(b.lat * r) * Math.sin((b.lng - lo) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(a)); };
    const best = C.branches.slice().sort((a, b) => dist(a) - dist(b))[0];
    select(best.id); near.disabled = false; near.textContent = 'Closest to you: ' + best.name + ' (about ' + Math.max(1, Math.round(dist(best))) + ' km)';
  }, () => { near.disabled = false; near.textContent = 'Could not get your location. Pick a town above.'; }, { timeout: 9000, maximumAge: 600000 });
});

/* 4. Christmas combos and the Vespa draw (every $15 is one ticket, until December 24, Beirut time) */
$('#xrail').innerHTML = C.xmas.map(x => `<article class="xcard" data-reveal>
  <img src="${x.photo}" alt="${esc(x.alt)}" width="720" height="900" loading="lazy">
  <div class="xrow"><h3>${esc(x.name)}</h3><b>${money(x.price)}</b></div>
  <button type="button" class="cta add" data-x="${x.id}">Add to order</button></article>`).join('');
$('#xrail').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) added(C.xmas.find(x => x.id === b.dataset.x), { qty: 1 }, b); });
const today = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz }).format(new Date());
const drawOn = today <= C.drawEnds;
const tickets = () => (drawOn ? Math.floor(order.subtotal / 15) : 0);
if (!drawOn) $('[data-draw]').hidden = true;
const paintTickets = () => {
  const t = tickets(), s = order.subtotal;
  $('[data-tickets]').textContent = s ? `Your order so far: ${money(s)}, that's ${t} ticket${t === 1 ? '' : 's'}.` + (t ? '' : ` ${money(15 - s % 15)} more for your first.`) : '';
};
order.on('change', paintTickets); paintTickets();

/* 5. the menu */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'King Fadi menu', addLabel: 'Add to order',
  onAdd: (item, o, btn) => added(item, o, btn)
});

/* 6. hero reel: their own photos, one after another, only while on screen */
const reel = $('.reel'), shots = $$('img', reel), chip = $('.chip', reel), CAPS = ['Boxes for the table', 'Shawarma bel markouk', 'Fries and a spoon of dip'];
let ri = 0, rt = null;
const step = () => { shots[ri].classList.remove('on'); ri = (ri + 1) % shots.length; shots[ri].classList.add('on'); chip.textContent = CAPS[ri]; };
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  new IntersectionObserver(([en]) => { clearInterval(rt); if (en.isIntersecting) rt = setInterval(step, 3400); }).observe(reel);
}

/* 7. page machinery */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}));
UI.rail($('#xrail'), $('#xdots'));
UI.rail($('#frail'), $('#fdots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
