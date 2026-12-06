/* Darsine. The engine (window.Prime) gives machinery; the table, the choreography and the copy are this site's. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = v => v == null ? '' : '$' + (Number.isInteger(v) ? v : v.toFixed(2));
const plats = C.menu.filter(i => i.cat === 'plat');
const SEATS = ['Regular', 'For 3 people', 'For 4 to 5 people'];
const state = { p: 0, seat: 0, touched: false, ready: false };   // declared before Sign.intro: onDone can fire at once

/* 2. the order: branch, how, when, name. WhatsApp goes to the number their own menu page lists; calls follow the branch. */
const chan = { whatsapp: C.branches[0].whatsapp, tel: C.branches[0].phone };
const branchOf = n => C.branches.find(b => b.name === n);
const order = Order.create({
  key: 'darsinelb', name: C.name, currency: C.currency, items: C.menu, channels: chan,
  steps: [
    { id: 'where', title: 'Which kitchen?', fields: [
      { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true, error: 'Kaslik or Zalka?', msg: false },
      { name: 'mode', label: 'How', type: 'choice', options: ['Dine in', 'Pick up', 'Delivery'], required: true, error: 'Dine in, pick up or delivery?', msg: false },
      { name: 'day', label: 'When', type: 'choice', options: ['Today', 'Tomorrow (pre-order)'], required: true, error: 'Today or tomorrow?', msg: false },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address', msg: false }] },
    { id: 'details', title: 'Your name', fields: [
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name', msg: false },
      { name: 'time', label: 'Time (optional)', type: 'time', msg: false },
      { name: 'note', label: 'Anything to add or leave out', type: 'textarea', msg: false }] },
    { id: 'review', title: 'Check it and send', review: true }],
  format: o => {
    const v = o.values, out = [`Hi Darsine${v.branch ? ' ' + v.branch : ''}! Order from your website:`];
    if (!o.lines.length) out.push('(Nothing picked yet, what is the plat du jour?)');
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}${l.opts.length ? ', ' + l.opts.map(x => x.label).join(', ') : ''}: ${money(l.total)}`));
    if (o.subtotal) out.push('Total by the menu: ' + money(o.subtotal) + ' plus 11% VAT');
    if (v.day) out.push('For: ' + v.day + (v.time ? ' at ' + v.time : ''));
    if (v.mode) out.push(v.mode === 'Delivery' ? 'Delivery to: ' + (v.address || '') : v.mode);
    if (v.name) out.push('Name: ' + v.name);
    if (v.note) out.push('Note: ' + v.note);
    return out.join('\n');
  }
});
order.money = money;
const syncBranch = () => { const b = branchOf(order.values.branch) || C.branches[0]; chan.tel = b.phone; };
syncBranch(); order.on('field', d => { if (d.name === 'branch') syncBranch(); });
Order.ui(order, {
  bagTitle: 'Your order', empty: 'Nothing yet. Pick a plate and how many are eating.', primary: 'wa', channels: ['wa', 'tel'],
  labels: { wa: 'Send it on WhatsApp', tel: 'Call the branch instead' },
  note: 'Nothing is sent until you press send in WhatsApp. Darsine confirms the total and the time.'
});
$$('[data-vat]').forEach(el => el.textContent = C.vat);

/* 3. the table: one plate on the stack, fanned into 3 or 5 when more people are eating */
const stack = $('#stack'), thumbs = $('#thumbs');
const FAN = [[], [[-14, 4, -7], [14, 4, 7]], [[-11, 3, -6], [11, 3, 6], [-21, 7, -12], [21, 7, 12]]];
stack.innerHTML = '<img class="ghost" alt=""><img class="ghost" alt=""><img class="ghost" alt=""><img class="ghost" alt=""><img class="front" alt="">';
const layers = $$('img', stack), front = layers[4], ghosts = layers.slice(0, 4).reverse();   // ghosts[0] sits closest
thumbs.innerHTML = plats.map((p, i) => `<button type="button" aria-pressed="${i === 0}" aria-label="${esc(p.name)}"><img src="${p.photo}" alt="" width="46" height="46"></button>`).join('');
const seatBtns = $$('[data-seat]');
const priceOf = (p, s) => p.price + (p.options ? p.options[0].choices[s][1] : 0);
const hasFamily = p => !!p.options;
let shown = null;

function paint(animDir) {
  const p = plats[state.p];
  if (!hasFamily(p) && state.seat) state.seat = 0;
  if (shown !== p.id) {
    const swap = () => { front.src = p.big; front.alt = p.name + ', Darsine plat du jour'; ghosts.forEach(g => g.src = p.big); };
    if (animDir && !RM && front.src) {
      front.animate([{ transform: 'translateX(0) rotate(0)', opacity: 1 }, { transform: `translateX(${-animDir * 60}%) rotate(${-animDir * 8}deg)`, opacity: 0 }], { duration: 220, easing: 'ease-in' })
        .onfinish = () => { swap(); front.animate([{ transform: `translateX(${animDir * 40}%) rotate(${animDir * 6}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.3,.4,1)' }); };
    } else swap();
    shown = p.id;
    $('#pname').textContent = p.name;
    $$('button', thumbs).forEach((b, i) => b.setAttribute('aria-pressed', i === state.p));
    const t = thumbs.children[state.p];
    if (t && state.ready) thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + t.offsetWidth / 2, behavior: RM ? 'auto' : 'smooth' });
  }
  const fan = FAN[state.seat];
  ghosts.forEach((g, i) => {
    const f = fan[i];
    g.style.opacity = f ? 1 : 0;
    g.style.transform = f ? `translate(${f[0]}px,${f[1]}px) rotate(${f[2]}deg) scale(.94)` : 'none';
  });
  seatBtns.forEach((b, i) => { b.setAttribute('aria-pressed', i === state.seat); b.disabled = i > 0 && !hasFamily(p); });
  const v = priceOf(p, state.seat);
  countTo($('#price'), v);
  $('#what').textContent = hasFamily(p) ? `${p.name}, ${['for one', 'for 3 people', 'for 4 to 5 people'][state.seat]}` : `${p.name}, comes as a single plate`;
}
let ctr = null;
function countTo(el, v) {
  const from = parseFloat((el.textContent || '').replace('$', '')) || v;
  cancelAnimationFrame(ctr);
  if (RM || from === v) { el.textContent = money(v); return; }
  const t0 = performance.now(), d = 420;
  const tick = t => { const k = Math.min(1, (t - t0) / d), x = from + (v - from) * (1 - Math.pow(1 - k, 3)); el.textContent = k < 1 ? '$' + Math.round(x) : money(v); if (k < 1) ctr = requestAnimationFrame(tick); };
  ctr = requestAnimationFrame(tick);
}
const go = (d, user) => { if (user) state.touched = true; state.p = (state.p + d + plats.length) % plats.length; paint(d); };
$('.nudge.prev').addEventListener('click', () => go(-1, true));
$('.nudge.next').addEventListener('click', () => go(1, true));
thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = [...thumbs.children].indexOf(b); state.touched = true; const d = i > state.p ? 1 : -1; if (i !== state.p) { state.p = i; paint(d); } });
seatBtns.forEach(b => b.addEventListener('click', () => { state.touched = true; state.seat = +b.dataset.seat; paint(); }));
$$('[data-seat-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); state.touched = true;
  if (!hasFamily(plats[state.p])) { state.p = 0; }
  state.seat = +a.dataset.seatGo; paint(1);
  $('#table').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));
// swipe the plate
let sx = null;
stack.addEventListener('pointerdown', e => { sx = e.clientX; });
stack.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 36) go(dx < 0 ? 1 : -1, true); });
stack.addEventListener('pointercancel', () => sx = null);
$('#add').addEventListener('click', e => {
  const p = plats[state.p], ch = p.options ? p.options[0].choices[state.seat] : null;
  order.add(p, { qty: 1, opts: ch ? [{ group: 'Portion size', label: ch[0], price: ch[1] }] : [] });
  order.fly(front, $('.top [data-bag]'));
  UI.toast(p.name + (state.seat ? ', ' + SEATS[state.seat].toLowerCase() : '') + ' is in your order');
  state.touched = true;
});
paint();

// after the intro: the other plates slide onto the table once, then the stack turns slowly until someone touches it
function startTable() {
  if (!RM) $$('button', thumbs).forEach((b, i) => b.animate([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: b.getAttribute('aria-pressed') === 'true' ? 1 : .6 }], { duration: 420, delay: 60 * Math.min(i, 8), easing: 'cubic-bezier(.2,1,.3,1)', fill: 'backwards' }));
  if (RM) return;
  let seen = true;
  new IntersectionObserver(es => es.forEach(x => seen = x.isIntersecting), { threshold: .5 }).observe(stack);
  const demo = [[1, 0], [0, 1], [0, 2], [1, 0], [0, 0]]; let k = 0;
  const iv = setInterval(() => {
    if (state.touched || document.hidden) { if (state.touched) clearInterval(iv); return; }
    if (!seen || $('html').classList.contains('pr-modal')) return;
    const [dp, s] = demo[k++ % demo.length];
    if (dp) state.p = (state.p + 1) % plats.length;
    state.seat = hasFamily(plats[state.p]) ? s : 0; paint(dp ? 1 : 0);
  }, 2600);
}

/* 4. the rest of the kitchen */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money, label: 'The rest of the menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.top [data-bag]')); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 5. Christmas for ten */
$('#xrail').innerHTML = C.xmas.map(m => `<article class="xcard"><h3>Christmas menu ${m.n}</h3><dl>` +
  `<dt>Salad</dt><dd>${m.salad.map(esc).join('<br>')}</dd><dt>Appetizers</dt><dd>${m.apps.map(esc).join('<br>')}</dd><dt>Main</dt><dd>${m.main.map(esc).join('<br>')}</dd></dl>` +
  `<a class="cta" data-wa="Hi Darsine, I'd like to book Christmas menu ${m.n} for ${C.xmasGuests} guests ($${C.xmasPrice}). The date is:" href="#visit">Book menu ${m.n}</a></article>`).join('');
UI.rail($('#xrail'), $('#xdots'));
$('#own').innerHTML = Object.entries(C.custom).map(([k, v]) => `<div><h4>${esc(k)}</h4><p>${v.map(esc).join(', ')}</p></div>`).join('');
const waLink = t => 'https://wa.me/' + C.branches[0].whatsapp + '?text=' + encodeURIComponent(t);
$$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* 6. the two kitchens */
$('#branches').innerHTML = C.branches.map(b => `<div class="branch"><h3>${esc(b.name)}</h3><p>${esc(b.label)}${b.where ? ', ' + esc(b.where) : ''}</p>` +
  `<div class="acts"><a class="cta" href="tel:${b.phone}">Call ${esc(b.name)}</a>${b.maps ? `<a class="cta ghost" href="${b.maps}" target="_blank" rel="noopener">Map</a>` : ''}</div></div>`).join('');
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text + '.'; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');

/* 7. page machinery: smooth in-page jumps in JS only */
$$('a[href^="#"]:not([data-seat-go])').forEach(a => a.addEventListener('click', e => {
  if (a.hasAttribute('data-wa')) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href'));
  if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();

/* 8. the opening (last, so everything onDone touches exists): the wordmark writes itself, the three dots drop onto it like plates set on a table, then a light
   sweep and the hand-off into the top bar. About 2.3 s. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#1E1F1D', strokeWidth: 2.2 },
  exit: 'lift',
  handoff: { at: 1.55, dur: .45 },
  beats: [
    { type: 'rise', target: 'word', at: 0, stagger: .05, order: 'x', dy: 60 },
    { type: 'trace', target: 'word', at: 0, dur: .7, stagger: .06, order: 'x' },
    { type: 'fill', target: 'word', at: .5, stagger: .05, order: 'x' },
    { type: 'rise', target: 'dots', at: .85, stagger: .1, dy: -160 },
    { type: 'particles', from: 'dots', shape: 'dot', count: 12, color: ['#CB6116', '#9F213B', '#A29274'], at: 1.05, dur: .25, spread: 140, speed: 70, gravity: 120, size: 4, life: .45 },
    { type: 'sweep', at: 1.15 }
  ],
  onDone: () => { state.ready = true; startTable(); }
});

