/* This site's behaviour. The engine (window.Prime) gives machinery; the choreography, copy and the one idea are yours. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* 1. the opening: REPLACE these beats with a choreography that fits THIS business (see kit/prime/README.md, beat API).
   Ids and groups come from render/parts.json (look at render/preview.png). About 2 to 2.5 s in total. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name },
  beats: [
    { type: 'trace', target: '*', at: 0, dur: .8, stagger: .04 },
    { type: 'fill', target: '*', at: .7, stagger: .03 },
    { type: 'sweep', at: 1.4 }
  ],
  onDone: () => Sign.live(sign, { flicker: true })
});

/* 2. the bag and the hand-offs */
const order = Order.create({
  key: 'bighamzzz', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, sms: C.phone, tel: C.phone, ig: C.ig, email: C.email, url: C.orderUrl }
});
Order.ui(order, { labels: C.orderLabel ? { url: 'Copy it and ' + C.orderLabel } : {} });

/* 3. the menu */
if (C.menu.length) Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money,
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.nav [data-bag]')); UI.toast(o.qty + ' x ' + item.name + ' in your bag'); }
});

/* 4. open now, in their timezone */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');
$$('[data-call]').forEach(a => { if (C.phone) a.href = 'tel:' + C.phone; });

/* 5. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
