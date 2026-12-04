/* Platinum Grill & Coffee Bar. One idea: the staff badge. Pick where you work and every price on the card drops 10%,
   and the text order says to check the badge at pickup. Hand-offs: text and call to 313-406-4533. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* 1. the opening: the flame draws in bronze and catches, steam lifts off it, PLATINUM rises letter by letter,
   the foil rules draw out, GRILL & COFFEE BAR settles, a platinum shine crosses, then it sets onto the card. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#8a6f5a', strokeWidth: 7 },
  exit: 'lift',
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .75, stagger: .12, ease: 'cubic-bezier(.6,0,.3,1)' },
    { type: 'fill', target: 'mark', at: .62, stagger: .1 },
    { type: 'particles', from: 'mark', shape: 'steam', count: 9, color: ['#b89f88', '#8a6f5a', '#e4d9cf'], angle: -90, spread: 26, speed: 120, size: 26, life: 1.3, dur: .9, at: .7 },
    { type: 'rise', target: 'word', at: .78, stagger: .06, dy: 70 },
    { type: 'trace', target: 'rules', at: 1.25, dur: .35, order: 'center' },
    { type: 'fill', target: 'rules', at: 1.45 },
    { type: 'rise', target: 'sub', at: 1.35, stagger: .025, dy: 30 },
    { type: 'sweep', at: 1.75 }
  ]
});

/* 2. the staff badge */
const KEY = 'pg-staff';
let staff = '';
try { staff = localStorage.getItem(KEY) || ''; } catch (e) { }
if (!C.staff.includes(staff)) staff = '';
const off = v => Math.round(v * 90) / 100;

/* 3. the bag: pickup only, the staff choice rides along in the text */
const STEPS = [
  { id: 'details', title: 'Your details', fields: [
    { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
    { name: 'staff', label: 'Staff discount', type: 'choice', options: ['None'].concat(C.staff), msg: false }] },
  { id: 'when', title: 'Pickup', fields: [
    { name: 'time', label: 'Pickup', type: 'choice', options: ['As soon as it is ready', 'Later today'], required: true },
    { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true, placeholder: '12:30' },
    { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'No onions, extra garlic sauce, protein for the shawarma bowl' }] },
  { id: 'review', title: 'Review and send', review: true }];
const order = Order.create({
  key: 'platinumgrill', name: C.name, currency: C.currency, items: C.menu, steps: STEPS,
  channels: { sms: C.phone, tel: C.phone },
  format: o => {
    const out = ['Hi Platinum Grill! Pickup order from your website:'];
    if (!o.lines.length) out.push('(Nothing picked yet. What do you recommend?)');
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}${l.opts.length ? ' (' + l.opts.map(x => x.label).join(', ') + ')' : ''}: ${o.money(l.total)}`));
    const s = o.values.staff && o.values.staff !== 'None' ? o.values.staff : '';
    if (o.subtotal) {
      out.push(`Subtotal: ${o.money(o.subtotal)} before tax`);
      if (s) out.push(`Staff 10% off (${s}): ${o.money(off(o.subtotal))}. I'll show my badge at pickup.`);
    }
    const v = o.values;
    if (v.name) out.push('Name: ' + v.name);
    if (v.time) out.push('Pickup: ' + (v.time === 'Later today' && v.later ? 'today at ' + v.later : v.time.toLowerCase()));
    if (v.note) out.push('Note: ' + v.note);
    return out.join('\n');
  }
});
Order.ui(order, { primary: 'sms', labels: { sms: 'Send it as a text', tel: 'Call it in instead' } });

/* 4. the menu, priced for whoever is looking */
const list = $('#menu');
Menu.create(list, {
  items: C.menu, cats: C.cats.map(c => [c[0], c[1]]), money: order.money, label: 'Menu sections', addLabel: 'Add to order',
  onAdd: (item, o, btn) => {
    order.add(item, o);
    order.fly(btn, $(matchMedia('(min-width:900px)').matches ? '.nav [data-bag]' : '.bar [data-bag]'));
    UI.toast(o.qty + ' x ' + item.name + ' added');
  }
});
const byId = {};
C.menu.forEach(i => byId[i.id] = i);
function price() {
  $$('.pr-item', list).forEach(b => {
    const it = byId[b.dataset.id], p = $('.pr-item-p', b);
    if (!it || !p) return;
    p.innerHTML = staff ? `<s>${order.money(it.price)}</s>${order.money(off(it.price))}` : order.money(it.price);
    b.setAttribute('aria-label', `${it.name}, ${staff ? 'staff price ' + order.money(off(it.price)) : order.money(it.price)}. Add to order`);
  });
}
function art() {
  const t = $('[aria-selected=true]', list), c = t && C.cats.find(x => x[0] === t.dataset.cat);
  if (!c) return;
  const img = $('[data-cat-art]');
  if (!img.src.endsWith(c[2] + '.svg')) img.src = 'media/art/' + c[2] + '.svg';
  $('[data-cat-note]').textContent = c[3] || c[1];
}
new MutationObserver(() => { price(); art(); }).observe($('.pr-items', list), { childList: true });
price(); art();

function setStaff(v, user) {
  staff = v;
  try { localStorage.setItem(KEY, v); } catch (e) { }
  if ((order.values.staff || 'None') !== (v || 'None')) order.set('staff', v || 'None');
  $$('.where input').forEach(r => r.checked = r.value === v);
  $('.badge-sec').classList.toggle('badge-on', !!v);
  $('[data-badge-name]').textContent = v ? 'Staff' : 'Visitor';
  $('[data-badge-role]').textContent = v || 'Full price, still worth it';
  $('[data-staff-note]').textContent = v ? 'Showing your 10% staff price.' : '';
  price();
  if (user) UI.toast(v ? 'Staff prices on. Bring your badge at pickup.' : 'Showing regular prices.');
}
$$('.where input').forEach(r => r.addEventListener('change', () => setStaff(r.value, true)));
order.on('field', d => {
  if (d.name !== 'staff') return;
  const v = order.values.staff === 'None' ? '' : order.values.staff || '';
  if (v !== staff) setStaff(v, false);
});
setStaff(staff, false);

/* staff price in the bag and on the item sheet */
let busy = false;
new MutationObserver(() => {
  if (busy) return; busy = true;
  const sum = $('.pr-bag .pr-sum');
  if (sum && staff && order.subtotal && !$('.pg-staff', sum.parentNode)) sum.insertAdjacentHTML('afterend', `<p class="pr-sum pg-staff"><span>Your staff price, badge at pickup</span><b>${order.money(off(order.subtotal))}</b></p>`);
  const ip = $('.pr-item-sheet .pr-item-price');
  if (ip && staff && !ip.dataset.staff) { ip.dataset.staff = 1; const it = C.menu.find(i => i.name === $('.pr-item-sheet h3').textContent); if (it) ip.insertAdjacentHTML('beforeend', ` <span class="pg-staff">Staff ${order.money(off(it.price))}</span>`); }
  busy = false;
}).observe(document.body, { childList: true, subtree: true });

/* 5. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
