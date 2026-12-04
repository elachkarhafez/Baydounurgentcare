/* Demo Diner: proves every part of the engine. A real site keeps only what its concept needs. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* the opening, every beat type once (about 2.5 s):
   the ring spins in as it draws, then fills; the yolk pops and throws sparks; DEMO flickers on letter by letter;
   DINER rises; steam lifts off the plate; the O stutters; a shine crosses; the curtain splits as the sign lands. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glowColors: { word: '#FFB36B' } },
  exit: 'split',
  handoff: { at: 1.95, dur: .55 },
  beats: [
    { type: 'custom', at: 0, run: c => { c.animate(c.S.parts.ring.g, [{ rotate: '-140deg' }, { rotate: '0deg' }], { at: 0, dur: .8, ease: 'cubic-bezier(.2,.8,.2,1)' }); return .8; } },
    { type: 'trace', target: 'ring', at: 0, dur: .7 },
    { type: 'fill', target: 'ring', at: .55, dur: .3 },
    { type: 'pop', target: 'yolk', at: .62, dur: .45 },
    { type: 'particles', from: 'yolk', at: .72, shape: 'spark', count: 16, color: ['#FFC531', '#F26B1D', '#fff'], life: .6 },
    { type: 'ignite', target: 'word', at: .85, dur: .4, stagger: .08 },
    { type: 'rise', target: 'sub', at: 1.05, dur: .45, stagger: .06 },
    { type: 'particles', from: [75, 20], at: 1.0, dur: .6, shape: 'steam', count: 7, color: '#F6E7C8', opacity: .3, life: 1.1, spread: 30 },
    { type: 'stutter', target: 'O', at: 1.5, dur: .35 },
    { type: 'sweep', at: 1.6, dur: .5 }
  ],
  onDone: () => Sign.live(sign, { flickerParts: 'word' })
});
sign.addEventListener('sign', e => { const h = $('.hint'); if (h) h.textContent = e.detail.on ? 'Tap the sign' : 'Tap it back on'; });

/* the bag: every hand-off configured */
const order = Order.create({
  key: 'prime-demo', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, sms: C.phone, tel: C.phone, ig: C.ig, email: C.email, url: C.orderUrl },
  greeting: 'Hi Demo Diner! This is an order from your website:'
});
const bag = Order.ui(order, { labels: { url: 'Copy it and ' + C.orderLabel } });

/* the menu: tabs, rows, item sheet with options */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'Menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.nav [data-bag]')); UI.toast(o.qty + ' x ' + item.name + ' in your bag'); }
});

/* open now in Detroit time, and the week */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('');
$('#addr').textContent = C.address + ' (made up)';
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);

UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
window.__demo = { order, bag, Hours };
