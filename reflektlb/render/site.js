/* Reflekt. The page is their calorie slip. They printed Burger El Mama as a till receipt billed in kcal with a "protein tax"
   (post DgPTwuwjp_U), and they add meals up in calories in their captions (buffalo burger 390 + skinny curls 120 = 510).
   So the menu rings up in calories first: tap a plus, the line prints on your slip, and the slip goes to WhatsApp. */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = Object.fromEntries(C.menu.map(i => [i.id, i]));

/* their traced wordmark as an inline svg (nav, slip header) */
function logoSvg() {
  const v = LOGO.viewBox;
  return `<svg viewBox="${v.join(' ')}" fill="currentColor" aria-hidden="true">${LOGO.parts.map(p => `<path d="${p.d}"/>`).join('')}</svg>`;
}
$('.brand').innerHTML = logoSvg();
$('#slip-logo').innerHTML = logoSvg();

/* state the opening's onDone needs (it fires synchronously on a second visit) */
const heroSlip = $('#hero-slip');
function printHero() {
  heroSlip.classList.add('print'); heroSlip.parentNode.classList.add('printed');
  if (RM) return;
  const n = $('[data-count]', heroSlip), to = +n.dataset.count, t0 = performance.now() + 760;
  n.textContent = '0';
  (function tick(t) { const k = Math.min(1, Math.max(0, (t - t0) / 650)); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(performance.now());
}

/* 1. the opening: the three tall letters of their wordmark (R, L, K) draw and fill, the short ones (E, F, E, t) pop in
   between them like keys on a till, a row of pink receipt dashes prints under the word, sesame seeds from their
   whole wheat buns fall, a shine crosses, then the logo lifts into the hero and the combo slip prints. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Reflekt', glow: false, strokeWidth: 9, colors: { '*': '#485126' } },
  exit: 'lift',
  handoff: { at: 1.56, dur: .45 },
  beats: [
    { type: 'trace', target: 'big', at: 0, dur: .6, stagger: .1 },
    { type: 'fill', target: 'big', at: .5, stagger: .1 },
    { type: 'pop', target: 'small', at: .42, stagger: .11, from: .2, over: 1.16 },
    { type: 'fill', target: 'small', at: .42, stagger: .11 },
    { type: 'custom', at: .95, run(ctx, b) {
      const [x, y, w, h] = ctx.vb, n = 15; let end = b.at;
      for (let i = 0; i < n; i++) {
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x + w * (.04 + i * .0625)); r.setAttribute('y', y + h + 34);
        r.setAttribute('width', w * .04); r.setAttribute('height', 13); r.setAttribute('rx', 4); r.setAttribute('fill', '#F487B0');
        ctx.S.fx.appendChild(r); ctx.temp(r);
        ctx.animate(r, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { at: b.at + i * .028, dur: .16 });
        end = b.at + i * .028 + .16;
      }
      return end;
    } },
    { type: 'particles', from: 'word', shape: 'seed', count: 16, color: ['#485126', '#F487B0', '#FAF8F4'], angle: 90, spread: 80, gravity: 1, size: 9, at: 1.0, dur: .4 },
    { type: 'sweep', at: 1.3 }
  ],
  onDone: () => { printHero(); Sign.live(sign, { toggle: false, flicker: false, pointerGlow: false }); }
});

/* 2. the order: kcal and protein ride along with every line */
const kc = n => n == null ? 'ask' : n + 'kcal';
const order = Order.create({
  key: 'reflektlb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone, url: C.orderUrl },
  steps: [
    { id: 'details', title: 'Where is it going', fields: [
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
      { name: 'mode', label: 'Order type', type: 'choice', options: ['Delivery', 'Pickup'], required: true },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Send it to Reflekt', review: true }],
  format: o => {
    const t = totals(), out = ['Hi Reflekt! My slip from your website:'];
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name} (${byId[l.id].k == null ? 'kcal not listed' : byId[l.id].k * l.qty + ' kcal'}): ${o.money(l.total)}`));
    if (!o.lines.length) out.push('(Nothing picked yet. What do you recommend?)');
    else out.push(`Total: ${t.k} kcal${t.kOpen ? '+' : ''}, ${t.p}g protein${t.pOpen ? '+' : ''}, ${o.money(o.subtotal)}${o.unpriced ? ' plus the items to price' : ''}`);
    const v = o.values || {};
    [['Name', v.name], ['Order type', v.mode], ['Address', v.mode === 'Delivery' ? v.address : ''], ['Note', v.note]].forEach(([k, x]) => { if (x) out.push(k + ': ' + x); });
    return out.join('\n');
  }
});
function totals() {
  const t = { k: 0, p: 0, kOpen: false, pOpen: false };
  order.lines.forEach(l => { const it = byId[l.id]; if (it.k == null) t.kOpen = true; else t.k += it.k * l.qty; if (it.p == null) t.pOpen = true; else t.p += it.p * l.qty; });
  return t;
}
const bag = Order.ui(order, {
  open: '[data-none]', channels: ['wa', 'tel', 'url'], primary: 'wa', bagTitle: 'Your slip',
  labels: { wa: 'Send on WhatsApp', tel: 'Call it in: ' + C.phoneLabel, url: 'Copy it and open reflektlb.com' },
  empty: 'Nothing on your slip yet. Tap a plus on the menu.',
  note: 'This is a demo page. Your slip opens in WhatsApp for you to send, and Reflekt confirms the price and delivery.'
});

/* 3. the menu, written the way their booklet writes it: name/ 250Kcal, the line, the macros, the price */
const tabs = $('#tabs'), rows = $('#rows');
let cat = C.cats[0][0];
tabs.innerHTML = C.cats.map(([k, n]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === cat}">${UI.esc(n)}</button>`).join('');
function qtyOf(id) { return order.lines.filter(l => l.id === id).reduce((a, l) => a + l.qty, 0); }
function drawRows(anim) {
  rows.innerHTML = C.menu.filter(i => i.cat === cat).map((i, n) => `<li class="row" style="--i:${n}">
    <div><h3>${UI.esc(i.name)}${i.k != null ? `<small>/ ${i.k}Kcal</small>` : ''}</h3>${i.desc ? `<p>${UI.esc(i.desc)}</p>` : ''}${i.m ? `<p class="mac">${UI.esc(i.m)}</p>` : i.p ? `<p class="mac">P: ${i.p}g</p>` : ''}</div>
    <div class="side"><span class="pr">${i.price == null ? 'Ask us' : order.money(i.price)}</span><button type="button" class="plus" data-add="${i.id}" aria-label="Add ${UI.esc(i.name)} to your slip">+<i>${qtyOf(i.id) || ''}</i></button></div></li>`).join('');
  if (anim && !RM) { rows.classList.remove('swap'); void rows.offsetWidth; rows.classList.add('swap'); }
}
function setCat(k, anim) {
  cat = k;
  $$('button', tabs).forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); if (on && anim) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' }); });
  drawRows(anim);
}
tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) setCat(b.dataset.k, true); });
drawRows(false);

/* 4. the slip */
const linesEl = $('#slip-lines');
let lastKey = '', shown = { k: 0 };
function countTo(els, to, fmt) {
  const from = shown.k, t0 = performance.now(); shown.k = to;
  if (RM || from === to) { els.forEach(e => e.textContent = fmt(to)); return; }
  (function tick(t) { const k = Math.min(1, (t - t0) / 420), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); els.forEach(e => e.textContent = fmt(v)); if (k < 1) requestAnimationFrame(tick); })(t0);
}
function drawSlip() {
  const L = order.lines, t = totals();
  linesEl.innerHTML = L.length ? L.map(l => `<p class="l-row${l.key === lastKey ? ' new' : ''}"><span>${l.qty} x ${UI.esc(l.name)}</span><b>${byId[l.id].k == null ? '' : byId[l.id].k * l.qty + 'kcal'}</b><button type="button" data-less="${UI.esc(l.key)}" aria-label="Remove one ${UI.esc(l.name)}">&minus;</button></p>`).join('')
    : '<p class="l-empty">NOTHING RUNG UP YET.<br>TAP A PLUS ON THE MENU.</p>';
  lastKey = '';
  countTo($$('[data-kcal]'), t.k, v => v + (t.kOpen ? '+' : '') + ($('.nav [data-kcal]') ? '' : '') + 'kcal');
  $$('.nav [data-kcal]').forEach(e => { e.textContent = t.k + ' kcal'; });
  $$('[data-protein]').forEach(e => { e.textContent = t.p + (t.pOpen && L.length ? 'G+' : 'G'); });
  $$('[data-pay]').forEach(e => { e.textContent = order.money(order.subtotal) + (order.unpriced ? '+' : ''); });
  $('#stamp').hidden = !L.length;
  $('[data-bar-label]').textContent = L.length ? 'Send my slip' : 'Start a slip';
  $('[data-kcal-bar]').textContent = L.length ? t.k + 'kcal' : '';
  $$('.plus').forEach(b => { $('i', b).textContent = qtyOf(b.dataset.add) || ''; });
}
function add(id, btn) {
  const it = byId[id]; if (!it) return;
  order.add(it, { qty: 1 });
  const l = order.lines.find(x => x.id === id); lastKey = l ? l.key : '';
  drawSlip();
  UI.toast(`${it.name.toUpperCase()}  ${it.k == null ? '' : '+' + it.k + 'kcal'}`);
  const pill = $('.nav .tillbtn b'); pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]');
  if (a) { add(a.dataset.add, a); return; }
  const m = e.target.closest('[data-less]');
  if (m) { order.inc(m.dataset.less, -1); drawSlip(); return; }
  if (e.target.closest('[data-combo]')) { add('buffalo'); add('curls'); UI.toast('BUFFALO BURGER + SKINNY CURLS  510kcal'); return; }
  const c = e.target.closest('[data-cat]');
  if (c) setCat(c.dataset.cat, true);
  if (e.target.closest('[data-send]')) { bag.open(order.count ? 1 : 0, e.target.closest('[data-send]')); return; }
  const s = e.target.closest('[data-slip]');
  if (s) {
    if (order.count && s.closest('.bar')) { bag.open(1, s); return; }
    $(order.count ? '#slip' : '#menu-sec').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }
});
order.on('change', drawSlip);
drawSlip();

/* smooth scrolling for in-page links only (no scroll-behavior on html) */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));

/* 5. open now on Beirut time, and the real channels */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-wa]').forEach(a => { a.href = 'https://wa.me/' + C.whatsapp; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.rail($('#rail'), $('#dots'));
UI.reveal();
