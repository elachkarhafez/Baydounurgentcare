/* Uyu Coffee. The page is a matcha/coffee switch because most of their flavors come both ways (banana pudding, cookie
   butter, pumpkin, einspänner, plain) and the rest are matcha-only or coffee-only. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';

/* small inline SVGs cut from their traced logo: the nav mark, the nav word and the print on the drawn cup */
function svgOf(groups, cls) {
  const ps = LOGO.parts.filter(p => groups.includes(p.group));
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg class="${cls}" viewBox="${b[0]} ${b[1]} ${b[2] - b[0]} ${b[3] - b[1]}" aria-hidden="true" fill="currentColor">${ps.map(p => `<path d="${p.d}"/>`).join('')}</svg>`;
}
const brand = $('.brand');
brand.innerHTML = svgOf(['steam', 'mark'], 'bm') + svgOf(['word'], 'bw');
$('.cup .print').innerHTML = LOGO.parts.filter(p => p.group === 'mark' || p.group === 'steam').map(p => `<path d="${p.d}"/>`).join('');
$('.cup .print').setAttribute('transform', 'translate(78 176) scale(.062)');

/* 1. the opening: their cup and croissant draw in their own line weight, fill, the steam curls up, the wordmark rises
   letter by letter, croissant flakes fall, a shine crosses, then the logo lifts into the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Uyu Coffee, brewed for joyful moments', glow: false, strokeWidth: 14, colors: { '*': '#1148B5' } },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'trace', target: 'cup', at: 0, dur: .7 },
    { type: 'trace', target: 'croissant', at: .12, dur: .7 },
    { type: 'fill', target: 'mark', at: .62, stagger: .08 },
    { type: 'trace', target: 'steam', at: .6, dur: .45, stagger: .12 },
    { type: 'fill', target: 'steam', at: .95, stagger: .1 },
    { type: 'particles', from: 'steam', shape: 'steam', count: 9, color: ['#CDDFF3', '#8DA7D5'], angle: -90, spread: 26, at: .95, dur: .8, opacity: .8 },
    { type: 'particles', from: 'croissant', shape: 'crumb', count: 14, color: ['#1148B5', '#8DA7D5', '#CDDFF3'], angle: 90, spread: 70, gravity: 1, at: .78, dur: .35 },
    { type: 'rise', target: 'word', at: .85, stagger: .055, dy: 140 },
    { type: 'rise', target: 'tag', at: 1.3, stagger: .014, dy: 50 },
    { type: 'sweep', at: 1.55 }
  ],
  onDone: () => Sign.live(sign, { toggle: true, flicker: false, pointerGlow: false, label: 'Uyu Coffee logo. Tap to switch between line art and filled' })
});

/* 2. the drinks: flip flavors become real menu items, then the rest of the menu */
const SIDE = { m: 'matcha', c: 'coffee' };
const flipItems = C.flavors.flatMap(f => ['m', 'c'].filter(s => f[s]).map(s => ({ id: `f-${f.k}-${s}`, name: f[s][0], price: f[s][1], desc: f[s][2] || '', cat: SIDE[s] })));
const items = flipItems.concat(C.menu);

const order = Order.create({
  key: 'uyucoffee', name: C.name, currency: C.currency, items,
  channels: { tel: C.phone, url: C.orderUrl },
  greeting: 'Uyu Coffee pickup order:',
  steps: [
    { id: 'details', title: 'Pickup details', fields: [
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
      { name: 'time', label: 'When', type: 'choice', options: ['As soon as it is ready', 'Later today'] },
      { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true },
      { name: 'note', label: 'Milk, sweetness, anything else', type: 'textarea' }] },
    { id: 'review', title: 'Send it to Uyu', review: true }]
});
const bag = Order.ui(order, {
  open: '[data-bag-none]', channels: ['url', 'tel'], primary: 'url',
  labels: { url: 'Copy the list and open Toast', tel: 'Call it in: (734) 228-6215' },
  empty: 'Nothing in here yet. Add a drink from the switch or the menu.',
  note: 'Toast is where you pay. Your list is copied, so you can match it there or read it to us on the phone.'
});
/* Order buttons: with something in the bag they open it, with nothing they go straight to Toast */
$$('[data-order]').forEach(a => { a.href = C.orderUrl; });
$$('[data-bag], [data-bag-or]').forEach(b => b.addEventListener('click', e => {
  if (order.count || b.matches('[data-bag]')) { e.preventDefault(); if (order.count) bag.open(0, b); else window.open(C.orderUrl, '_blank', 'noopener'); }
}));
const navBag = $('.nav [data-bag]');
const added = (item, qty, btn) => { order.fly(btn, navBag); UI.toast(`${qty} x ${item.name} in your order`); };

Menu.create($('#menu'), {
  items, cats: C.cats, money: order.money, addLabel: 'Add to order',
  onAdd: (item, o, btn) => { order.add(item, o); added(item, o.qty, btn); }
});

/* 3. the switch */
const flip = $('#flip'), cupSvg = $('.cup'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOP = { m: '#647511', c: '#946547' };
let side = 'm', cur = 'banana';
const fl = k => C.flavors.find(f => f.k === k);
function chips() {
  const both = C.flavors.filter(f => f.m && f.c), one = C.flavors.filter(f => f[side] && !f[side === 'm' ? 'c' : 'm']);
  const html = L => L.map(f => `<button type="button" class="chip" role="option" data-k="${f.k}" aria-selected="${f.k === cur}" style="--c:${f.base}"><i></i>${UI.esc(f.name)}</button>`).join('');
  $('[data-group=both]').innerHTML = html(both);
  $('[data-group=one]').innerHTML = html(one);
  $('[data-only]').textContent = side === 'm' ? 'Only as a matcha' : 'Only as a coffee';
}
function pour() {
  if (RM) return;
  const st = $('.stream', cupSvg), top = [$('.l-top', cupSvg), $('.l-swirl', cupSvg)];
  st.setAttribute('height', 150);
  st.animate([{ transform: 'scaleY(0)', transformOrigin: 'top', opacity: 1 }, { transform: 'scaleY(1)', transformOrigin: 'top', opacity: 1, offset: .45 }, { transform: 'translateY(120px) scaleY(.2)', transformOrigin: 'top', opacity: 0 }],
    { duration: 700, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
  top.forEach((n, i) => n.animate([{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }],
    { duration: 650, delay: 180 + i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
}
function show(doPour) {
  const f = fl(cur), d = f[side], other = side === 'm' ? 'c' : 'm';
  flip.dataset.side = side;
  $$('.switch [role=radio]').forEach(b => b.setAttribute('aria-checked', b.dataset.side === side));
  $$('.chip').forEach(c => c.setAttribute('aria-selected', c.dataset.k === cur));
  cupSvg.style.setProperty('--top', f.k === 'tux' ? '#4A3328' : TOP[side]);
  cupSvg.style.setProperty('--base', f.base);
  cupSvg.classList.toggle('foam', !!f.foam);
  const card = $('.drink'), add = $('[data-add]'), ob = $('[data-other]');
  card.classList.toggle('none', !d);
  if (d) {
    $('.d-name').textContent = d[0]; $('.d-desc').textContent = d[2] || (f[other] ? `Also comes as ${side === 'm' ? 'a coffee' : 'a matcha'}.` : '');
    $('.d-price').textContent = order.money(d[1]); add.hidden = false;
  } else {
    $('.d-name').textContent = `${f.name} only comes as ${other === 'm' ? 'a matcha' : 'a coffee'}`;
    $('.d-desc').textContent = 'Flip back to get it.'; $('.d-price').textContent = ''; add.hidden = true;
  }
  ob.hidden = !f[other];
  if (f[other]) ob.textContent = `${d ? 'Make it' : 'Flip to'} ${other === 'm' ? 'matcha' : 'coffee'}, ${order.money(f[other][1])}`;
  if (doPour) pour();
}
function setSide(s) { if (s === side) return; side = s; chips(); show(true); }
$('.switch').addEventListener('click', e => { const b = e.target.closest('[data-side]'); if (b) setSide(b.dataset.side); });
$('.switch').addEventListener('keydown', e => { if (/Arrow/.test(e.key)) { e.preventDefault(); setSide(side === 'm' ? 'c' : 'm'); $(`.switch [data-side=${side}]`).focus(); } });
$('.pick').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c && c.dataset.k !== cur) { cur = c.dataset.k; show(true); } });
$('[data-other]').addEventListener('click', () => setSide(side === 'm' ? 'c' : 'm'));
$('[data-add]').addEventListener('click', e => {
  const it = items.find(i => i.id === `f-${cur}-${side}`); if (!it) return;
  order.add(it, { qty: 1 }); added(it, 1, e.currentTarget);
});
chips(); show(false);
/* the switch teaches itself once: when it first comes into view it flips to coffee and back */
if (!RM) new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting || document.documentElement.classList.contains('pr-intro')) return;
  io.disconnect();
  setTimeout(() => { if (side === 'm') { setSide('c'); setTimeout(() => setSide('m'), 1300); } }, 500);
}, { threshold: .6 }).observe(flip);

/* 4. open now, in their timezone */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });

/* 5. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.rail($('#rail'), $('#dots'));
UI.reveal();
