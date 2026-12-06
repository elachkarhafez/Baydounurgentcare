/* SUPERBOWL, Mar Mikhael. The page is their line: the four numbered steps on their menu ("Walk with us on the line and
   build your item") are sheets of tray paper you walk along, every line on them ticks, and the ticket keeps the price. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const L = C.line, G = L.groups;
const usd = v => '$' + (+v).toFixed(2);
const icon = (k, cls) => `<svg${cls ? ` class="${cls}"` : ''} aria-hidden="true" focusable="false"><use href="#i-${k}"/></svg>`;
const TAG = { s: 'Specialty', h: 'Spicy', v: 'Vegan', b: 'Bowl only' };
const tags = t => [...(t || '')].map(k => icon(k)).join('');
const tagText = t => [...(t || '')].map(k => TAG[k]).join(', ');

/* ---------- their tray paper: the liner printed with the logo, drawn from the traced parts ---------- */
(function liner() {
  const [vx, vy, vw, vh] = LOGO.viewBox;
  const art = red => LOGO.parts.map(p => `<path d="${p.d}" fill="${p.group === 'super' || p.group === 'bowl' ? '#fff' : red}"/>`).join('');
  const tile = (red, op) => 'url("data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="260" height="260" viewBox="0 0 260 260"><defs><g id="l" opacity="${op}"><svg x="-37" y="-32" width="74" height="64" viewBox="${vx} ${vy} ${vw} ${vh}">${art(red)}</svg></g></defs>` +
    `<use xlink:href="#l" transform="translate(62 58) rotate(-8)"/><use xlink:href="#l" transform="translate(196 190) rotate(172)"/><use xlink:href="#l" transform="translate(190 52) rotate(96) scale(.62)"/><use xlink:href="#l" transform="translate(62 196) rotate(-84) scale(.62)"/></svg>`) + '")';
  const s = document.documentElement.style;
  s.setProperty('--liner', tile('#B01E29', .06));
  s.setProperty('--liner-soft', tile('#B01E29', .05));
})();

/* ---------- 1. the opening: the chip is drawn and filled, its corner snaps back on, the sticker slaps down,
   SUPER then BOWL drop onto it letter by letter while bits of chip fly, shine, and the logo goes to its corner ---------- */
const sign = $('#sign');
const crumb = (s, col, r) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = s * (.8 + r() * .5), b = s * (.7 + r() * .4);
  n.setAttribute('d', `M0 ${-a}L${b} ${a * .7}L${-b * .9} ${a * .55}Z`);
  n.setAttribute('fill', col); n.setAttribute('stroke', col); n.setAttribute('stroke-width', s * .35); n.setAttribute('stroke-linejoin', 'round');
  return n;
};
Sign.intro(sign, LOGO, {
  mount: { label: 'SUPERBOWL', glow: false, strokeColor: '#fff', strokeWidth: 15 },
  exit: 'fade',
  handoff: { at: 1.7, dur: .46 },
  beats: [
    { type: 'trace', target: 'chip', at: 0, dur: .62 },
    { type: 'fill', target: 'chip', at: .44, dur: .28 },
    { type: 'custom', at: .5, run(ctx, b) { // the corner of the chip snaps back on
      ctx.pick('slice1').forEach(x => ctx.animate(x.g, [
        { opacity: 0, translate: '190px -230px', rotate: '34deg' },
        { opacity: 1, translate: '170px -200px', rotate: '30deg', offset: .2 },
        { opacity: 1, translate: '-12px 14px', rotate: '-4deg', offset: .78 },
        { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { at: b.at, dur: .42, ease: 'cubic-bezier(.55,0,.35,1)' }));
      return b.at + .42;
    } },
    { type: 'pop', target: 'sticker', at: .8, dur: .34, from: .55, over: 1.07 },
    { type: 'custom', at: .98, run(ctx, b) { // the chip takes the hit
      ctx.pick('chip').forEach(x => ctx.animate(x.g, [{ scale: '1' }, { scale: '.965' }, { scale: '1.012' }, { scale: '1' }], { at: b.at, dur: .3, ease: 'ease-out' }));
      return b.at + .3;
    } },
    { type: 'particles', from: [1700, 1500], shape: crumb, count: 11, color: ['#FFFFFF', '#F7F5F1'], at: .98, dur: .08, angle: -90, spread: 330, speed: 1500, gravity: 2600, size: 44, life: .8, seed: 11 },
    { type: 'rise', target: 'super', at: .96, dur: .34, stagger: .045, dy: -260, order: 'x' },
    { type: 'rise', target: 'bowl', at: 1.14, dur: .34, stagger: .05, dy: -260, order: 'x' },
    { type: 'particles', from: [1650, 2050], shape: crumb, count: 7, color: ['#FFFFFF'], at: 1.4, dur: .1, angle: -90, spread: 200, speed: 1100, gravity: 2600, size: 36, life: .7, seed: 23 },
    { type: 'sweep', at: 1.36, dur: .4 }
  ]
});

/* ---------- 2. the order: every item that can be ordered, the bag, and the hand-off to WhatsApp ---------- */
const sizeOpts = form => ({ name: 'Size', choices: L.sizes.filter(s => !s.only || s.only === form).map(s => [s.name, s.price]) });
const items = L.forms.map(f => ({ id: 'byo-' + f.id, name: 'Build your own ' + f.name.toLowerCase(), price: f.price, cat: '_' }));
C.premade.forEach(p => ['burrito', 'bowl'].forEach(form => {
  if (p[form] == null) return;
  const fixed = form === 'burrito' && p.burritoOnly, options = [];
  if (fixed) options.push({ name: 'Size', choices: [[p.burritoOnly, 0]] }); else options.push(sizeOpts(form));
  if (p.swap) options.push({ name: 'Protein', choices: p.swap });
  if (form === 'burrito') options.push({ name: 'Want more crunch', multi: true, choices: [[L.crust.name, L.crust.price]] });
  items.push({ id: p.id + '-' + form, name: p.name + ' ' + form, price: p[form], cat: '_', desc: p.desc + (fixed && p.burritoNote ? ' ' + p.burritoNote : ''),
    photo: form === 'burrito' ? p.photo : '', alt: p.alt, options });
}));
C.fresh.filter(f => !f.open).forEach(f => items.push({ id: f.id, name: f.name, price: f.price, cat: '_', desc: f.desc || f.say, photo: f.photo, alt: f.alt, options: f.options }));
C.menu.forEach(m => items.push(m));

const order = Order.create({
  key: 'superbowllb', name: C.name, currency: C.currency, items,
  channels: { whatsapp: C.whatsapp, tel: C.phone, url: C.orderUrl },
  steps: [
    { id: 'details', title: 'Who is it for', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name', error: 'Tell us your name.' },
      { name: 'mode', label: 'How do you want it', type: 'choice', options: ['Delivery', 'Pickup', 'Dine in'], required: true, error: 'Pick delivery, pickup or dine in.' },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address', placeholder: 'Street, building, floor', error: 'Add the delivery address.' },
      { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'No onions, sauce on the side...' }] },
    { id: 'review', title: 'Send it', review: true }],
  format(o) {
    const out = ['Hi SUPERBOWL! Order from your website:'];
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}${l.opts.length ? ': ' + l.opts.map(x => x.label).join(', ') : ''} = ${usd(l.total)}`));
    if (!o.lines.length) out.push('(Nothing picked yet. What do you recommend?)');
    else out.push(`Menu total: ${usd(o.subtotal)}, before the 10% off for ordering direct`);
    o.steps.forEach(s => (s.fields || []).forEach(f => { const v = String(o.values[f.name] == null ? '' : o.values[f.name]).trim(); if (v && o.shown(f)) out.push(f.label.replace('How do you want it', 'How').replace('Your name', 'Name').replace('Anything else', 'Note') + ': ' + v); }));
    return out.join('\n');
  }
});
Order.ui(order, {
  primary: 'wa', channels: ['wa', 'url', 'tel'],
  labels: { wa: 'Send on WhatsApp', url: 'Copy it and open ' + C.orderLabel, tel: 'Call ' + C.phoneLabel },
  bagTitle: 'My order', empty: 'Nothing here yet. Walk the line or take a pre-made.',
  note: 'Nothing is sent until you press send in WhatsApp. SUPERBOWL confirms your total there, with the 10% off for ordering direct.'
});
const bagBtn = () => innerWidth < 900 ? $('.bar [data-bag]') : ($('.stick').classList.contains('on') ? $('.stick [data-bag]') : $('.top [data-bag]'));
const added = (name, from) => { order.fly(from, bagBtn()); UI.toast(name + ' is in your order'); };

/* ---------- 3. starters, dips and drinks (and the sheet every other item opens in) ---------- */
const menu = Menu.create($('#menu'), {
  items, cats: C.cats, money: order.money, addLabel: 'Add to my order', label: 'Starters, dips and drinks',
  onAdd: (item, o, btn) => { order.add(item, o); added(o.qty + ' x ' + item.name, btn); }
});

/* ---------- 4. on the menu right now ---------- */
$('#frail').innerHTML = C.fresh.map(f => `<article class="card"><img src="${esc(f.photo)}" alt="${esc(f.alt)}" width="800" height="600" loading="lazy">
<div class="card-b"><h3>${esc(f.name)}</h3><p>${esc(f.say)}</p>
<div class="card-f"><span class="price">${f.from ? '<small>from</small> ' : ''}${usd(f.price)}</span><button type="button" class="btn small" data-open="${esc(f.open || f.id)}" aria-label="Add ${esc(f.name)} to my order">Add this</button></div></div></article>`).join('');
UI.rail($('#frail'), $('#fdots'));

/* ---------- 5. the line ---------- */
const st = { form: 'burrito', size: 'regular', crust: false, pick: {} };
Object.keys(G).forEach(k => st.pick[k] = []);
const formOf = () => L.forms.find(f => f.id === st.form), sizeOf = () => L.sizes.find(s => s.id === st.size);
const blocked = it => st.form === 'burrito' && (it.t || '').includes('b');
const up = p => p ? ` <span class="up">+${usd(p)}</span>` : '';

function chip(g, i) {
  const it = G[g].items[i], on = st.pick[g].includes(i), one = G[g].max === 1, off = blocked(it);
  const d = [...(it.t || '')].map(k => ` data-${k}`).join('');
  return `<button type="button" class="chip" role="${one ? 'radio' : 'checkbox'}" aria-checked="${on}"${off ? ' aria-disabled="true"' : ''} data-g="${g}" data-i="${i}"${d}` +
    ` aria-label="${esc(it.name)}${it.price ? ', plus ' + usd(it.price) : ''}${it.t ? ', ' + tagText(it.t) : ''}">${icon('ok', 'ok')}${esc(it.name)}${tags(it.t)}${up(it.price)}</button>`;
}
function group(g) {
  const o = G[g], note = o.items.map(it => it.note ? `${it.name}: ${it.note}.` : '').filter(Boolean).join(' ');
  const rule = o.rule ? ` <small>(${esc(o.rule)})</small>` : '';
  return `<div class="grp" data-grp="${g}">${o.n ? `<h3${o.rep ? ' class="rep"' : ''}>${esc(o.n + ' ' + o.title)}${o.sub ? '' : rule}</h3>` : ''}${o.sub ? `<h4>${esc(o.sub)}${rule}</h4>` : ''}` +
    `<div class="chips" role="${o.max === 1 ? 'radiogroup' : 'group'}" aria-label="${esc(o.sub || o.title)}">${o.items.map((_, i) => chip(g, i)).join('')}</div>${note ? `<p class="note">${esc(note)}</p>` : ''}</div>`;
}
function formStop() {
  return `<div class="grp" data-grp="form"><h3>1- Build Your Own</h3><div class="forms" role="radiogroup" aria-label="Burrito or bowl">` +
    L.forms.map(f => `<button type="button" class="form" role="radio" aria-checked="${st.form === f.id}" data-form="${f.id}">${icon(f.id === 'bowl' ? 'b' : 'w')}<b>${esc(f.name)}</b><span>${usd(f.price)}</span></button>`).join('') + `</div></div>` +
    `<div class="grp"><h4>Size</h4><div class="chips" role="radiogroup" aria-label="Size">` +
    L.sizes.map(s => { const off = s.only && s.only !== st.form; return `<button type="button" class="chip" role="radio" aria-checked="${st.size === s.id}"${off ? ' aria-disabled="true"' : ''} data-size="${s.id}">${icon('ok', 'ok')}${esc(s.name)}${up(s.price)}</button>`; }).join('') +
    `<button type="button" class="chip" role="checkbox" aria-checked="${st.crust}"${st.form !== 'burrito' ? ' aria-disabled="true"' : ''} data-crust>${icon('ok', 'ok')}${esc(L.crust.name)}${up(L.crust.price)}</button></div>` +
    `<p class="note">Tank size and the cheese crust are for burritos.</p></div>`;
}
const stopsEl = $('#stops');
stopsEl.innerHTML = L.stops.map((s, k) => `<article class="stop" data-stop="${k}">${s.groups.map(g => g === 'form' ? formStop() : group(g)).join('')}` +
  (k < L.stops.length - 1 ? `<button type="button" class="next" data-go="${k + 1}">Next: ${esc(L.stops[k + 1].name)}${icon('go')}</button>` : '') + `</article>`).join('');
const rail = UI.rail(stopsEl, $('#sdots'));
const stopOf = g => L.stops.findIndex(s => s.groups.includes(g));
const walk = k => { if (innerWidth < 900) rail.go(k); else $(`[data-stop="${k}"]`, stopsEl).scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); };

function price() {
  let p = formOf().price + sizeOf().price + (st.crust ? L.crust.price : 0);
  Object.keys(G).forEach(g => st.pick[g].forEach(i => p += G[g].items[i].price || 0));
  return p;
}
function opts() {
  const o = [];
  if (st.size !== 'regular') o.push({ group: 'Size', label: sizeOf().name, price: sizeOf().price });
  if (st.crust) o.push({ group: 'Crust', label: L.crust.name, price: L.crust.price });
  Object.keys(G).forEach(g => st.pick[g].forEach(i => { const it = G[g].items[i]; o.push({ group: g, label: (g === 'extra' ? 'Extra ' + it.name.toLowerCase() + ' (120g)' : it.name), price: it.price || 0 }); }));
  return o;
}
const ticket = $('#ticket');
let lastPrice = null;
function paintTicket() {
  const f = formOf(), need = Object.keys(G).filter(g => G[g].need && !st.pick[g].length), p = price();
  const parts = [];
  if (st.size !== 'regular') parts.push(sizeOf().name);
  if (st.crust) parts.push(L.crust.name);
  Object.keys(G).forEach(g => { const n = st.pick[g].map(i => (g === 'extra' ? 'extra ' : '') + G[g].items[i].name); if (n.length) parts.push(n.join(', ')); });
  ticket.innerHTML = `<div class="t-top">${icon(f.id === 'bowl' ? 'b' : 'w')}<h3>Your ${esc(f.name.toLowerCase())}</h3><span class="t-price${lastPrice != null && lastPrice !== p ? ' bump' : ''}">${usd(p)}</span></div>` +
    `<p class="t-list">${parts.length ? parts.map(esc).join(' <b>+</b> ') : 'Nothing on it yet. Start with your protein.'}</p>` +
    (need.length ? `<p class="t-need">Still to pick: ${need.map(g => `<button type="button" data-jump="${g}">${esc(G[g].title.toLowerCase())}</button>`).join(' and ')}</p>` : '') +
    `<div class="t-act"><button type="button" class="btn" id="addline"${need.length ? ' aria-disabled="true"' : ''}>Add to my order</button><button type="button" class="reset" id="resetline">Start over</button></div>` +
    `<p class="t-fine">Menu prices in US dollars. Order direct and it's 10% off.</p>`;
  lastPrice = p;
}
function repaint(g) {
  if (g === 'form' || g == null) $('[data-stop="0"]', stopsEl).innerHTML = formStop() + $('[data-stop="0"] .next', stopsEl).outerHTML;
  Object.keys(G).forEach(k => { if (g == null || g === k || g === 'form') $$(`.chip[data-g="${k}"]`, stopsEl).forEach(c => { const it = G[k].items[+c.dataset.i]; c.setAttribute('aria-checked', st.pick[k].includes(+c.dataset.i)); blocked(it) ? c.setAttribute('aria-disabled', 'true') : c.removeAttribute('aria-disabled'); }); });
  paintTicket();
}
const pop = el => { if (!el || RM()) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
function setForm(id) {
  if (st.form === id) return;
  st.form = id;
  const gone = [];
  if (id === 'burrito') Object.keys(G).forEach(g => { st.pick[g] = st.pick[g].filter(i => { const b = (G[g].items[i].t || '').includes('b'); if (b) gone.push(G[g].items[i].name); return !b; }); });
  if (!L.sizes.find(s => s.id === st.size && (!s.only || s.only === id))) st.size = 'regular';
  if (id !== 'burrito') st.crust = false;
  repaint('form');
  if (gone.length) UI.toast(gone.join(' and ') + (gone.length > 1 ? ' are' : ' is') + ' bowl only, so we took ' + (gone.length > 1 ? 'them' : 'it') + ' off');
}
stopsEl.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) return walk(+go.dataset.go);
  const f = e.target.closest('[data-form]'); if (f) { setForm(f.dataset.form); return pop($(`[data-form="${st.form}"]`, stopsEl)); }
  const c = e.target.closest('.chip'); if (!c) return;
  if (c.getAttribute('aria-disabled') === 'true') {
    return UI.toast(c.dataset.g ? G[c.dataset.g].items[+c.dataset.i].name + ' is bowl only. Switch to a bowl to add it.' : 'That one is for burritos.');
  }
  if (c.dataset.size) { st.size = c.dataset.size; repaint('form'); return pop($(`[data-size="${st.size}"]`, stopsEl)); }
  if ('crust' in c.dataset) { st.crust = !st.crust; repaint('form'); return pop($('[data-crust]', stopsEl)); }
  const g = c.dataset.g, i = +c.dataset.i, o = G[g], cur = st.pick[g];
  if (cur.includes(i)) st.pick[g] = o.max === 1 && o.need ? cur : cur.filter(x => x !== i);
  else if (o.max === 1) st.pick[g] = [i];
  else if (o.max && cur.length >= o.max) return UI.toast(`${o.sub || o.title}: ${o.rule}. Take one off first.`);
  else st.pick[g] = cur.concat(i).sort((a, b) => a - b);
  repaint(g); pop(c);
});
ticket.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]'); if (j) return walk(stopOf(j.dataset.jump));
  if (e.target.closest('#resetline')) { st.form = 'burrito'; st.size = 'regular'; st.crust = false; Object.keys(G).forEach(k => st.pick[k] = []); lastPrice = null; repaint(); return walk(0); }
  const a = e.target.closest('#addline'); if (!a) return;
  const need = Object.keys(G).filter(g => G[g].need && !st.pick[g].length);
  if (need.length) { UI.toast('Pick your ' + need.map(g => G[g].title.toLowerCase()).join(' and ') + ' first'); return walk(stopOf(need[0])); }
  order.add('byo-' + st.form, { opts: opts() });
  added('Your ' + formOf().name.toLowerCase(), a);
});
$$('.legend button').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true', line = $('#line');
  $$('.legend button').forEach(x => x.setAttribute('aria-pressed', x === b && on));
  if (!on) return line.removeAttribute('data-show');
  line.dataset.show = b.dataset.key;
  const first = $(`.chip[data-${b.dataset.key}]`, stopsEl);
  if (first && innerWidth < 900) rail.go(+first.closest('.stop').dataset.stop);
}));
paintTicket();

/* ---------- 6. the pre-made selection: burrito and bowl prices side by side, like the menu prints them ---------- */
$('#pmlist').innerHTML = C.premade.map(p => `<article class="pm"><div class="pm-t"><h3>${esc(p.name)}${tags(p.t)}${p.t ? `<span hidden>${esc(tagText(p.t))}</span>` : ''}</h3>
<p>${esc(p.desc)}</p>${p.swap ? `<p class="swaps">${p.swap.filter(s => s[1]).map(s => esc(s[0]) + ' +' + usd(s[1])).join(' · ')}</p>` : ''}${p.burritoNote ? `<p>${esc(p.burritoNote)}</p>` : ''}</div>
<div class="pm-buy">${['burrito', 'bowl'].map(f => p[f] == null ? '' : `<button type="button" data-open="${p.id}-${f}" aria-label="Add the ${esc(p.name)} ${f}, ${usd(p[f])}"><span>${f === 'burrito' ? 'Burrito' : 'Bowl'}</span><b>${usd(p[f])}</b></button>`).join('')}</div></article>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) menu.open(b.dataset.open, b); });

/* ---------- 7. facts on the page, from CONFIG ---------- */
$$('[data-from]').forEach(el => el.textContent = usd(L.forms.find(f => f.id === el.dataset.from).price));
$$('[data-large]').forEach(el => el.textContent = usd(L.sizes.find(s => s.id === 'large').price));
$$('[data-address]').forEach(el => el.textContent = C.address);
$$('[data-wa]').forEach(a => a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Hi SUPERBOWL!'));
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-toters]').forEach(a => a.href = C.toters);
$$('[data-order-url]').forEach(a => a.href = C.orderUrl);
$$('[data-menu-pdf]').forEach(a => a.href = C.menuPdf);
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text.replace('Open now', 'Taking orders now').replace('Closed now, opens', 'Orders open'); el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* ---------- 8. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
const stick = $('.stick'), cover = $('.cover');
new IntersectionObserver(es => stick.classList.toggle('on', !es[0].isIntersecting && es[0].boundingClientRect.top < 0), { rootMargin: '-80px 0px 0px 0px' }).observe(cover);
