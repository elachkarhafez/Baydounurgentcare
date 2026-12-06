/* Cuisine d'Amour: the neon sign on the wall, the glass case, the pink counter. Engine: window.Prime. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const usd = v => '$' + (Number.isInteger(v) ? v : v.toFixed(2));
const ico = k => `<svg aria-hidden="true"><use href="#i-${k}"/></svg>`;

/* 1. the opening: their wall neon is switched on. The glass tube is bent into the two lines, the dots are pressed in,
   "Cuisine" catches, "d'Amour" catches after it with a buzz, hearts float up off the A, a shine, then it flies to the wall. */
const sign = $('#sign');
const heart = (s, col) => {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('fill', col);
  p.setAttribute('d', `M0 ${s * .9}C${-s * 1.5} ${-s * .2} ${-s * .7} ${-s * 1.2} 0 ${-s * .4}C${s * .7} ${-s * 1.2} ${s * 1.5} ${-s * .2} 0 ${s * .9}Z`);
  return p;
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, colors: { top: '#FFDCE6', dots: '#FFDCE6', bottom: '#FFDCE6' }, glowColors: { top: '#FF6FA8', dots: '#FF6FA8', bottom: '#FF6FA8' }, hotColor: '#fff', strokeColor: '#FFC2D4' },
  exit: 'fade',
  handoff: { at: 1.6, dur: .5 },
  beats: [
    { type: 'trace', target: 'top', at: 0, dur: .6 },
    { type: 'trace', target: 'bottom', at: .22, dur: .6, stagger: .08 },
    { type: 'pop', target: 'dots', at: .52, dur: .28, stagger: .09, from: 0, over: 1.5 },
    { type: 'ignite', target: ['top', 'dot1', 'dot2'], at: .68, dur: .35 },
    { type: 'ignite', target: ['bottom', 'apos'], at: .95, dur: .4, stagger: .06 },
    { type: 'stutter', target: 'amour', at: 1.32, dur: .2 },
    { type: 'particles', from: 'amour', shape: heart, count: 9, color: ['#FFDCE6', '#fff', '#FF9CC0'], at: .98, dur: .28, angle: -90, spread: 90, speed: 1300, gravity: -300, size: 130, life: .6 },
    { type: 'sweep', at: 1.18, dur: .45 }
  ],
  onDone: () => Sign.live(sign, { flickerParts: 'amour', every: 6, label: "Cuisine d'Amour neon sign. Tap to switch it off and on" })
});

/* 2. the box: picks from the case go to the shop's WhatsApp as one message */
const order = Order.create({
  key: 'cuisinedamourlb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone },
  steps: [
    { id: 'details', title: 'Who is it for', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
      { name: 'mode', label: 'How do you want it', type: 'choice', options: ['Pick up in Jbeil', 'Delivery'], required: true },
      { name: 'address', label: 'Where to? The shop will confirm delivery to your area', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
      { name: 'when', label: 'For when', placeholder: 'Today at 5, Saturday morning' },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Review and send', review: true }],
  format(o) {
    const v = o.values, out = [`Hi ${C.name}! I'd like to order:`];
    if (!o.lines.length) out.push('(nothing picked yet)');
    o.lines.forEach(l => out.push(`- ${l.qty} x ${l.name}: ${usd(l.total)}`));
    if (o.lines.length) out.push('Menu total: ' + usd(o.subtotal));
    if (v.name) out.push('Name: ' + v.name);
    if (v.mode) out.push(v.mode + (v.mode === 'Delivery' && v.address ? ' to: ' + v.address : ''));
    if (v.when) out.push('For: ' + v.when);
    if (v.note) out.push('Note: ' + v.note);
    return out.join('\n');
  }
});
Order.ui(order, { bagTitle: 'Your box', empty: 'Your box is empty. Tap a plus in the case.', primary: 'wa', labels: { wa: 'Send on WhatsApp', tel: 'Call the shop instead' } });
const qtyOf = id => order.lines.filter(l => l.id === id).reduce((a, l) => a + l.qty, 0);

/* 3. the case: one section of the menu on the shelves at a time, each item on its own price card */
const tabs = $('#tabs'), shelf = $('#shelf'), slip = $('.slip');
let cur = C.cats[0][0];
const card = (it, i) => `<div class="tent" style="--i:${i}"><b>${UI.esc(it.cat === "cakes" ? it.name.replace(/^Whole /, "") : it.name)}</b><div><i>${usd(it.price)}</i>` +
  `<button class="plus" type="button" data-add="${it.id}" aria-label="Add ${UI.esc(it.name)} to your box">+</button></div></div>`;
function stock(cat) {
  cur = cat;
  $$('button', tabs).forEach(b => { const on = b.dataset.cat === cat; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  shelf.innerHTML = C.menu.filter(m => m.cat === cat).map(card).join('');
  paint();
}
function paint() {
  $$('[data-add]').forEach(b => { const n = qtyOf(b.dataset.add); b.textContent = n || '+'; b.classList.toggle('has', n > 0); });
  const n = order.count;
  $('#slip-t').textContent = n ? `${n} ${n === 1 ? 'item' : 'items'}, ${usd(order.subtotal)}` : 'Empty for now. Tap a plus in the case.';
  $('#slip-b').textContent = n ? 'Send the order' : 'Open the box';
}
tabs.innerHTML = C.cats.map(([k, t]) => `<button type="button" role="tab" data-cat="${k}">${ico(k === 'extras' ? 'birthday' : k)}${t}</button>`).join('');
tabs.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) stock(b.dataset.cat); });
tabs.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const B = $$('button', tabs), i = B.findIndex(b => b.dataset.cat === cur), n = B[(i + (e.key === 'ArrowRight' ? 1 : B.length - 1)) % B.length];
  e.preventDefault(); stock(n.dataset.cat); n.focus(); n.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});
const lim = C.menu.find(m => m.cat === 'limited');
$('#limited').innerHTML = `${ico('limited')}<div><small>Limited time</small><b>${UI.esc(lim.name)}</b></div><i>${usd(lim.price)}</i>` +
  `<button class="plus" type="button" data-add="${lim.id}" aria-label="Add ${UI.esc(lim.name)} to your box">+</button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const it = C.menu.find(m => m.id === b.dataset.add);
  order.add(it); order.fly(b, $(innerWidth < 700 ? '.bar [data-bag]' : '.nav [data-bag]'));
  UI.toast(it.name + ' is in your box');
  slip.classList.remove('bump'); void slip.offsetWidth; slip.classList.add('bump');
});
order.on('change', paint);
stock(cur);

/* 4. the window on the wall: their latest posts, one after the other */
const frames = $('#frames'), dots = $('#s-dots');
frames.innerHTML = C.slides.map((s, i) => `<img src="${s.img}" width="720" height="720" alt="${UI.esc(s.alt)}"${i ? ' decoding="async"' : ' class="on" fetchpriority="high"'}>`).join('');
dots.innerHTML = C.slides.map(s => `<button type="button" aria-label="Show ${UI.esc(s.name)}"></button>`).join('');
let si = 0, timer;
function show(i) {
  si = (i + C.slides.length) % C.slides.length;
  $$('img', frames).forEach((im, j) => im.classList.toggle('on', j === si));
  $$('button', dots).forEach((b, j) => { b.classList.toggle('on', j === si); b.setAttribute('aria-current', j === si); });
  $('#s-name').textContent = C.slides[si].name; $('#s-line').textContent = C.slides[si].line;
}
const play = () => { clearInterval(timer); if (!RM) timer = setInterval(() => { const n = $$('img', frames)[(si + 1) % C.slides.length]; if (!document.hidden && n.complete && n.naturalWidth) show(si + 1); }, 3800); };
dots.addEventListener('click', e => { const i = $$('button', dots).indexOf(e.target.closest('button')); if (i >= 0) { show(i); play(); } });
show(0); play();

/* 5. hand-offs */
const hello = encodeURIComponent(`Hi ${C.name}!`);
$$('[data-wa-shop]').forEach(a => { a.href = `https://wa.me/${C.whatsapp}?text=${hello}`; a.target = '_blank'; a.rel = 'noopener'; });
$('#cake-wa').href = `https://wa.me/${C.cakesWa}?text=` + encodeURIComponent("Hi! I'd like to book a cake.\nOccasion: \nDate: \nHow many people: \nThe idea: ");

/* 6. page machinery */
UI.rail($('#cake-rail'), $('#cake-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
