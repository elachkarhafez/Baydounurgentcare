/* Lala Chicken. The engine (window.Prime) is plumbing; the garlic opening, the coal clock, the polaroid stack and the copy are this site's. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };

/* state used by callbacks is declared before the intro (on a second visit onDone fires straight away) */
const byId = {}; C.menu.forEach(i => byId[i.id] = i);
const coals = C.menu.filter(i => i.cat === 'coals');
let deckTimer = null, deckReady = false, inView = true;

/* 1. the opening, on their menu-cover yellow: the two garlic bulbs draw themselves and fill white, charcoal embers and a little
      smoke come off them, LALA rises letter by letter, CHICKEN comes up in their red, est.1967 ticks in, one shine,
      then the curtain lifts as the logo drops into the hero. About 2.45 s. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Lala Chicken, est. 1967', glow: false, strokeColor: '#ffffff', strokeWidth: 3 },
  exit: 'lift', handoff: { at: 1.55, dur: .55 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .62, stagger: .06, order: 'list' },
    { type: 'fill', target: 'mark', at: .46 },
    { type: 'particles', from: 'bulbA', shape: 'spark', count: 14, color: ['#C71640', '#FF8A1F', '#ffffff'], angle: -90, spread: 70, speed: 1.1, size: 1.6, at: .55, dur: .35, life: .7, seed: 3 },
    { type: 'particles', from: 'mark', shape: 'steam', count: 7, color: ['#ffffff'], opacity: .35, angle: -90, at: .7, dur: .3, life: .8, seed: 9 },
    { type: 'rise', target: 'word', at: .6, stagger: .07, dy: 60 },
    { type: 'rise', target: 'sub', at: .86, stagger: .035, dy: 30 },
    { type: 'rise', target: 'est', at: 1.0, stagger: .03, dy: 14 },
    { type: 'sweep', at: 1.22, dur: .36 }
  ],
  onDone: () => { deckReady = true; startDeck(); }
});

/* 2. the order: their WhatsApp, sent to the branch the customer picks (the number follows the branch) */
const CH = { whatsapp: C.branches[0].wa, tel: C.branches[0].phone };
const order = Order.create({
  key: 'lalachicken', name: C.name, currency: C.currency, items: C.menu, channels: CH,
  greeting: 'Hi Lala Chicken! Order from your website:',
  steps: [
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'when', title: 'Which branch', fields: [
      { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true },
      { name: 'mode', label: 'How', type: 'choice', options: ['Pickup', 'Delivery', 'Eat in'], required: true },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
      { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'Extra garlic, no pickles...' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
const setBranch = name => { const b = C.branches.find(x => x.name === name); if (b) { CH.whatsapp = b.wa; CH.tel = b.phone; } };
setBranch(order.values.branch);
order.on('field', d => { if (d.name === 'branch') setBranch(order.values.branch); });
Order.ui(order, { bagTitle: 'Your order', primary: 'wa', labels: { wa: 'Send on WhatsApp', tel: 'Call the branch instead' } });
const bagBtn = $('.nav [data-bag]');
const added = (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast((o.qty || 1) + ' x ' + item.name + ' in your order'); };

/* 3. the polaroid stack from their menu pages: the top photo slides off and goes to the back */
const deck = $('#deck'), pols = $$('.pol', deck);
let order3 = pols.slice();
function layDeck() { order3.forEach((p, i) => { p.style.zIndex = String(order3.length - i); }); }
layDeck();
function nextPol() {
  const top = order3[0];
  if (UI.RM() || !top.animate) { order3.push(order3.shift()); layDeck(); return; }
  const a = top.animate([{ translate: '-50% -50%' }, { translate: '40% -62%', offset: .45 }, { translate: '-50% -50%' }], { duration: 760, easing: 'cubic-bezier(.45,0,.25,1)' });
  setTimeout(() => { order3.push(order3.shift()); layDeck(); }, 330);
  return a;
}
function startDeck() {
  if (!deckReady || UI.RM() || deckTimer) return;
  deckTimer = setInterval(() => { if (!document.hidden && inView) nextPol(); }, 3200);
}
if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(deck);
deck.addEventListener('click', () => { nextPol(); if (deckTimer) { clearInterval(deckTimer); deckTimer = null; startDeck(); } });

/* 4. the coal clock: their menu prints the minutes next to every chicken; the dial shows the one you pick */
const dial = $('#dial'), MAXM = 25, A0 = -135, SWEEP = 270, CX = 120, CY = 120, R = 92;
const pt = (deg, r) => { const a = (deg - 90) * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
const arcD = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
(function drawDial() {
  const defs = mk('defs', {}), g = mk('linearGradient', { id: 'heat', x1: '0', y1: '1', x2: '1', y2: '0' });
  [['0', '#FACE09'], ['.55', '#FF8A1F'], ['1', '#C71640']].forEach(([o, c]) => g.appendChild(mk('stop', { offset: o, 'stop-color': c })));
  defs.appendChild(g); dial.appendChild(defs);
  dial.appendChild(mk('path', { class: 'track', d: arcD(A0, A0 + SWEEP, R) }));
  dial.appendChild(mk('path', { class: 'heat', id: 'heatArc', d: arcD(A0, A0 + SWEEP, R), pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }));
  for (let m = 0; m <= MAXM; m++) {
    const a = A0 + SWEEP * m / MAXM, big = m % 5 === 0, [x0, y0] = pt(a, R - 14), [x1, y1] = pt(a, R - (big ? 24 : 19));
    dial.appendChild(mk('line', { class: 'tick' + (big ? ' big' : ''), x1: x0, y1: y0, x2: x1, y2: y1 }));
    if (big) { const [lx, ly] = pt(a, R + 18); const t = mk('text', { class: 'lab', x: lx, y: ly }); t.textContent = m; dial.appendChild(t); }
  }
  const hand = mk('g', { class: 'hand', id: 'hand' });
  const [hx, hy] = pt(0, R);
  hand.appendChild(mk('circle', { class: 'ember', id: 'ember', cx: hx, cy: hy, r: 13 }));
  hand.appendChild(mk('circle', { cx: hx, cy: hy, r: 8.5, fill: '#fff', stroke: '#100F0D', 'stroke-width': 2.5 }));
  dial.appendChild(hand);
  const n = mk('text', { class: 'num', id: 'dnum', x: CX, y: CY + 14 }); n.textContent = '0'; dial.appendChild(n);
  const u = mk('text', { class: 'unit', x: CX, y: CY + 36 }); u.textContent = 'minutes'; dial.appendChild(u);
})();
let shown = 0, raf = 0;
function setDial(item) {
  const m = item.min, arc = $('#heatArc'), hand = $('#hand'), num = $('#dnum');
  arc.style.strokeDashoffset = String(1 - m / MAXM);
  hand.style.rotate = (A0 + SWEEP * m / MAXM) + 'deg';
  $('#dial-name').textContent = item.name;
  $('#dial-line').textContent = m + ' minutes on the coals, ' + order.money(item.price);
  const from = shown, t0 = performance.now(), D = UI.RM() ? 0 : 900;
  cancelAnimationFrame(raf);
  const step = now => { const p = D ? Math.min(1, (now - t0) / D) : 1, e = 1 - Math.pow(1 - p, 3); num.textContent = Math.round(from + (m - from) * e); if (p < 1) raf = requestAnimationFrame(step); else shown = m; };
  raf = requestAnimationFrame(step);
  const em = $('#ember');
  if (em.animate && !UI.RM()) em.animate([{ opacity: 0, scale: .6 }, { opacity: .85, scale: 1.25, offset: .6 }, { opacity: .35, scale: 1 }], { duration: 1100, delay: 450, easing: 'ease-out', fill: 'forwards' });
  $$('.coal').forEach(li => li.classList.toggle('on', li.dataset.id === item.id));
}
$('#coal-list').innerHTML = coals.map(i => `<li class="coal" data-id="${esc(i.id)}">
  <button class="pick" type="button" data-pick="${esc(i.id)}" aria-label="${esc(i.name)}, ${i.min} minutes on the coals"><span class="mins">${i.min}<small>min</small></span><span class="t"><b>${esc(i.name)}</b><span>${esc(i.desc)}</span></span></button>
  <span class="add"><em>${esc(order.money(i.price))}</em><button type="button" data-add="${esc(i.id)}" aria-label="Add ${esc(i.name)} to your order">Add</button></span></li>`).join('');
$('#coal-list').addEventListener('click', e => {
  const p = e.target.closest('[data-pick]'), a = e.target.closest('[data-add]');
  if (p) setDial(byId[p.dataset.pick]);
  if (a) { const it = byId[a.dataset.add]; setDial(it); added(it, { qty: 1 }, a); }
});
/* the dial waits until you scroll to it, then sweeps to a whole chicken */
let dialStarted = false;
const startDial = () => { if (!dialStarted) { dialStarted = true; setDial(coals[0]); } };
if ('IntersectionObserver' in window && !UI.RM()) {
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { startDial(); io.disconnect(); } }, { threshold: .4 });
  io.observe(dial);
} else startDial();
function paintBagline() {
  const timed = order.lines.filter(l => byId[l.id] && byId[l.id].min);
  const el = $('#bagline');
  if (!timed.length) { el.textContent = ''; return; }
  const m = Math.max(...timed.map(l => byId[l.id].min));
  el.textContent = `In your order: the longest on the coals takes ${m} minutes.`;
}
order.on('change', paintBagline); paintBagline();

/* 5. garlic */
$('#toum-btns').innerHTML = C.menu.filter(i => i.cat === 'toum').map(i =>
  `<button class="tb" type="button" data-toum="${esc(i.id)}" aria-label="Add ${esc(i.name)} to your order, ${esc(order.money(i.price))}"><b>${esc(i.name)}</b><span>${esc(i.desc)}</span><em>${esc(order.money(i.price))} · Add</em></button>`).join('');
$('#toum-btns').addEventListener('click', e => {
  const b = e.target.closest('[data-toum]'); if (!b) return;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  added(byId[b.dataset.toum], { qty: 1 }, b);
});

/* 6. the rest of the menu */
Menu.create($('#menu'), {
  items: C.menu.filter(i => C.cats.some(c => c[0] === i.cat)), cats: C.cats, money: order.money, label: 'Lala Chicken menu', addLabel: 'Add to order',
  onAdd: (item, o, btn) => added(item, o, btn)
});

/* 7. deals: Thursday wings go to Kaslik, the Christmas kabse to their pre-order number */
UI.rail($('#deal-rail'), $('#deal-dots'));
$$('[data-deal]').forEach(a => {
  const kas = C.branches.find(b => b.id === 'kas');
  const txt = a.dataset.deal === 'wings'
    ? 'Hi Lala Chicken Kaslik! I saw the Thursday open grilled wings for $15 on your website. I would like to order:'
    : 'Hi Lala Chicken! I would like to pre-order the Christmas Edition Kabse (for 5 / for 10). Day and time:';
  a.href = 'https://wa.me/' + kas.wa + '?text=' + encodeURIComponent(txt);
  a.target = '_blank'; a.rel = 'noopener';
});

/* 8. open now, in Beirut time, and the three branches */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#branches').innerHTML = C.branches.map((b, i) => `<li class="br" data-reveal style="--d:${i * .06}s">
  <h3>${esc(b.name)}</h3><p>${esc(b.area)}</p><p class="num">${esc(b.label)}</p>
  <div class="acts"><a class="cta" href="https://wa.me/${esc(b.wa)}?text=${encodeURIComponent('Hi Lala Chicken ' + b.name + '! ')}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="cta ghost" href="tel:${esc(b.phone)}">Call</a><a class="cta ghost" href="${esc(b.maps)}" target="_blank" rel="noopener">Map</a></div></li>`).join('');

/* 9. page machinery; smooth scrolling for in-page links only (not on html, so the intro's scroll lock stays honest) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
