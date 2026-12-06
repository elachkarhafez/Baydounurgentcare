/* Lord of the Wings. The page is their sauce wall read off the logo: the wing's three feathers (yellow, orange, red)
   are the heat gauge for the 17 sauces on their menu, because every order of wings starts with "which sauce?". */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const byId = Object.fromEntries(LOGO.parts.map(p => [p.id, p]));
const HEAT = ['No chili', 'Mild kick', 'Hot', 'Insanely fiery'];
let heroGo = () => {};   // declared before the intro: on a second visit onDone fires straight away

/* the sauces join the menu: every tossed item asks for its sauce (and dip) in the sheet too */
const sauceNames = C.sauces.slice().sort((a, b) => a.name.localeCompare(b.name)).map(s => [s.name + (s.heat ? ' ' + '🌶'.repeat(s.heat) : ''), 0]);
C.menu.forEach(it => {
  if (!it.sauce) return;
  const o = [{ name: it.sauce === 2 ? 'Your two sauces' : 'Your sauce', multi: it.sauce === 2, choices: sauceNames }];
  if (it.dip) o.push({ name: 'Dip on the side', choices: C.dips.map(d => [d, 0]) });
  it.options = o.concat(it.options || []);
});

/* 1. the opening: the feathers burn in from the yellow tips out to the red, embers lift, the name rises */
const sign = $('#sign');
const VB = LOGO.viewBox, U = VB[2];
const midY = VB[1] + VB[3] * .72;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#E22726' },
  exit: 'lift',
  handoff: { at: 1.62, dur: .45 },
  beats: [
    { type: 'trace', target: ['red', 'orange', 'yellow'], at: 0, dur: .6, stagger: .04 },
    { type: 'fill', target: 'yellow', at: .35, dur: .25 },
    { type: 'fill', target: 'orange', at: .5, dur: .25 },
    { type: 'fill', target: 'red', at: .65, dur: .3 },
    { type: 'pop', target: 'hi', at: .7, dur: .3, stagger: .015, order: 'center' },
    { type: 'particles', shape: 'spark', from: [VB[0] + U * .12, midY], angle: -100, spread: 50, count: 16, color: ['#FFCE07', '#F05423', '#E22726'], at: .55, dur: .5, life: .8, size: U * .022, speed: U * .22, gravity: -U * .05 },
    { type: 'particles', shape: 'spark', from: [VB[0] + U * .88, midY], angle: -80, spread: 50, count: 16, color: ['#FFCE07', '#F05423', '#E22726'], at: .55, dur: .5, life: .8, size: U * .022, speed: U * .22, gravity: -U * .05 },
    { type: 'rise', target: 'lord', at: .68, dur: .35, stagger: .06, dy: VB[3] * .25 },
    { type: 'rise', target: ['ofthe', 'regmark'], at: .86, dur: .3, stagger: .04, dy: VB[3] * .2 },
    { type: 'rise', target: 'wings', at: .96, dur: .35, stagger: .06, dy: VB[3] * .25 },
    { type: 'sweep', at: 1.24, dur: .38 }
  ],
  onDone: () => heroGo()
});

/* 2. the bag and the hand-offs (WhatsApp and a call to the bio number) */
const order = Order.create({
  key: 'lordofthewingslb', name: C.name, currency: C.currency, items: C.menu,
  greeting: 'Hi Lord of the Wings! Order from your website:',
  channels: { whatsapp: C.whatsapp, tel: C.phone }
});
Order.ui(order, { primary: 'wa' });
const money = order.money || (n => '$' + (+n).toFixed(n % 1 ? 1 : 0));

/* 3. the hero photos: their own baskets, swapped slowly */
const heroImgs = $$('.hero-photo img'), heroCaps = ['Traditional wings, never breaded', 'Tenders, 100% white meat'];
heroGo = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || heroImgs.length < 2) return;
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    heroImgs[i].classList.remove('on'); i = (i + 1) % heroImgs.length; heroImgs[i].classList.add('on');
    $('#hero-cap').textContent = heroCaps[i];
  }, 4200);
};

/* 4. the heat gauge, drawn from the logo's own wings */
const gauge = $('#gauge');
const svg = document.createElementNS(NS, 'svg');
const wingIds = ['redL', 'orangeL', 'yellowL', 'redR', 'orangeR', 'yellowR', ...LOGO.parts.filter(p => p.group === 'hi').map(p => p.id)];
const bx = wingIds.map(id => byId[id].bbox);
const x0 = Math.min(...bx.map(b => b[0])), y0 = Math.min(...bx.map(b => b[1])), x1 = Math.max(...bx.map(b => b[2])), y1 = Math.max(...bx.map(b => b[3]));
svg.setAttribute('viewBox', `${x0 - 20} ${y0 - 20} ${x1 - x0 + 40} ${y1 - y0 + 40}`);
svg.setAttribute('aria-hidden', 'true'); svg.classList.add('wings');
wingIds.forEach(id => {
  const p = byId[id], el = document.createElementNS(NS, 'path');
  el.setAttribute('d', p.d); el.setAttribute('class', 'f-' + p.group); el.style.setProperty('--c', p.fill);
  svg.appendChild(el);
});
gauge.prepend(svg);

const chilies = n => n ? Array.from({ length: n }, () => '<svg class="chili" aria-hidden="true"><use href="#chili"/></svg>').join('') : '<span class="none">0</span>';
const lv = [0, 1, 2, 3].map(h => C.sauces.filter(s => s.heat === h));
$('#levels').innerHTML = lv.map((l, h) => `<button type="button" role="tab" data-h="${h}" aria-selected="false"><span class="ch">${chilies(h)}</span><b>${HEAT[h]}</b><small>${l.length} sauce${l.length > 1 ? 's' : ''}</small></button>`).join('');

let heat = 0, sauce = null, tossItem = C.toss[0], dip = C.dips[0];
const items = Object.fromEntries(C.menu.map(m => [m.id, m]));
$('#toss-items').innerHTML = C.toss.map(id => `<button type="button" data-id="${id}" aria-pressed="false">${items[id].name}<small>${money(items[id].price)}</small></button>`).join('');
$('#toss-dips').innerHTML = '<span>Dip</span>' + C.dips.map(d => `<button type="button" data-dip="${d}" aria-pressed="false">${d}</button>`).join('');

function setHeat(h, keepSauce) {
  heat = h;
  gauge.dataset.heat = h;
  $$('#levels button').forEach(b => b.setAttribute('aria-selected', +b.dataset.h === h));
  $('#g-chilies').innerHTML = chilies(h);
  $('#g-name').textContent = HEAT[h];
  $('#g-count').textContent = lv[h].length + ' sauce' + (lv[h].length > 1 ? 's' : '');
  const box = $('#sauces');
  box.innerHTML = lv[h].map((s, i) => `<button type="button" class="sauce" data-s="${s.id}" aria-pressed="false" style="--i:${i}">` +
    `<img src="${s.photo}" alt="${s.name} in a Lord of the Wings sauce cup" width="420" height="420" loading="lazy">` +
    `<b>${s.name}</b><small>${s.desc}</small><em>Topped with ${s.top}</em></button>`).join('');
  box.scrollLeft = 0;
  if (!keepSauce || !lv[h].some(s => s.id === sauce)) pick(lv[h][0].id, false);
  else pick(sauce, false);
}
function pick(id, scroll) {
  sauce = id;
  const s = C.sauces.find(x => x.id === id);
  $$('#sauces .sauce').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === id));
  $('#toss-sauce').textContent = s.name;
  $('#toss-top').textContent = 'topped with ' + s.top;
  if (scroll) $('#toss').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
}
function setItem(id) {
  tossItem = id;
  $$('#toss-items button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $('#toss-what').textContent = items[id].name;
}
function setDip(d) {
  dip = d;
  $$('#toss-dips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.dip === d));
}
$('#levels').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setHeat(+b.dataset.h, false); });
$('#levels').addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const h = (heat + (e.key === 'ArrowRight' ? 1 : 3)) % 4; setHeat(h, false); $(`#levels [data-h="${h}"]`).focus();
});
$('#sauces').addEventListener('click', e => { const b = e.target.closest('.sauce'); if (b) pick(b.dataset.s, false); });
$('#toss-items').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setItem(b.dataset.id); });
$('#toss-dips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setDip(b.dataset.dip); });
$('#toss-add').addEventListener('click', e => {
  const it = items[tossItem], s = C.sauces.find(x => x.id === sauce);
  order.add(it, { qty: 1, opts: [{ group: 'Your sauce', label: s.name, price: 0 }, { group: 'Dip on the side', label: dip, price: 0 }] });
  order.fly(e.currentTarget, $('.nav [data-bag]'));
  UI.toast(it.name + ' in ' + s.name + ' is in your order');
});
setItem(tossItem); setDip(dip); setHeat(0);

/* 5. the menu */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money,
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.nav [data-bag]')); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 6. page machinery */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href'); if (t.length < 2 || a.hasAttribute('data-call')) return;
  const el = document.querySelector(t); if (!el) return;
  e.preventDefault(); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));
UI.rail($('#deal-rail'), $('#deal-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();

/* the nav logo waits until the big sign has scrolled away, so the top screen shows the logo once */
const signObs = new IntersectionObserver(([e]) => document.body.classList.toggle('at-top', e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' });
signObs.observe(sign);
