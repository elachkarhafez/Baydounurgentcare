/* X&Doughs: the page is their donut advent calendar. Opening, the lid's doors, the 24 flavors, the December drops,
   the box you fill yourself, the menu, the coast of branches and the WhatsApp hand-off to the branch you pick. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const BR = C.branches, PHONE = n => '961' + n, fmt = n => n.replace(/^(\d{2})(\d{3})(\d{3})$/, '$1 $2 $3');

/* today in Beirut: which calendar door is today's */
const beirut = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
const TODAY = beirut[1] === 12 && beirut[2] <= 24 ? beirut[2] : 0;
$('[data-today]').textContent = TODAY ? 'Today is door ' + TODAY + ': ' + C.calendar[TODAY - 1].toLowerCase() : beirut[1] === 12 ? 'Christmas at X&Doughs' : 'Preorders open for December';

/* 1. the opening: glaze pours over DOUGHS, the donut rolls in under the bar, sprinkles burst, a sugar shine sweeps */
const glaze = {
  type: 'custom', at: .72, run(ctx) {
    const S = ctx.S, defs = S.svg.querySelector('defs'), clip = mk('clipPath', { id: S.id + 'gz' }, defs);
    ['D', 'O', 'U', 'G', 'H', 'S'].forEach(p => mk('use', { href: '#' + S.id + '-' + p }, clip));
    const g = mk('g', { 'clip-path': 'url(#' + S.id + 'gz)' }), inner = mk('g', {}, g);
    let d = 'M312 -440H975V-6';
    [[938, 74], [890, 42], [842, 98], [790, 58], [736, 112], [684, 46], [628, 88], [572, 62], [518, 104], [464, 52], [410, 84], [358, 60]]
      .forEach(([x, L]) => { d += `L${x + 12} -6C${x + 12} ${L} ${x - 12} ${L} ${x - 12} -6`; });
    mk('path', { d: d + 'L312 -6Z', fill: '#F79FC9' }, inner);
    [[350, 30], [470, 26], [580, 34], [690, 28], [800, 30], [905, 26]].forEach(([x, y]) => mk('rect', { x, y, width: 20, height: 7, rx: 3.5, fill: '#fff', opacity: .8, transform: `rotate(-28 ${x} ${y})` }, inner));
    S.svg.insertBefore(g, S.fx); ctx.temp(g); ctx.temp(clip);
    ctx.animate(inner, [{ translate: '0px -140px' }, { translate: '0px 104px', offset: .7 }, { translate: '0px 92px' }], { at: .72, dur: .62, ease: 'cubic-bezier(.3,.9,.4,1)' });
    ctx.animate(g, [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { at: .72, dur: 1.15, ease: 'ease-in' });
    return 1.87;
  }
};
const barGrow = { type: 'custom', at: .9, run(ctx) { ctx.pick('bar').forEach(x => ctx.animate(x.g, [{ transformOrigin: '0% 50%', scale: '0 1', opacity: 0 }, { transformOrigin: '0% 50%', scale: '.05 1', opacity: 1, offset: .08 }, { transformOrigin: '0% 50%', scale: '1 1', opacity: 1 }], { at: .9, dur: .4, ease: 'cubic-bezier(.6,0,.2,1)' })); return 1.3; } };
const roll = {
  type: 'custom', at: 1.08, run(ctx) {
    ctx.pick(['rim', 'icing']).forEach(x => ctx.animate(x.g, [{ opacity: 0, translate: '320px 0px', rotate: '600deg' }, { opacity: 1, offset: .15 }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { at: 1.08, dur: .72, ease: 'cubic-bezier(.25,.8,.3,1.08)' }));
    return 1.8;
  }
};
const sprinkle = (s, col, r) => mk('rect', { x: -s, y: -s * .28, width: s * 2, height: s * .56, rx: s * .28, fill: col, transform: `rotate(${(r() * 180).toFixed(0)})` });
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#C3478F' },
  exit: 'lift',
  handoff: { at: 2.05, dur: .5 },
  stageWidth: Math.min(innerWidth * .86, 620),
  beats: [
    { type: 'pop', target: 'X', at: 0, dur: .45, over: 1.2 },
    { type: 'pop', target: 'amp', at: .12, dur: .5, over: 1.28 },
    { type: 'trace', target: 'word', at: .1, dur: .45, stagger: .05, order: 'x' },
    { type: 'rise', target: 'word', at: .2, dur: .45, stagger: .06, order: 'x', dy: 70 },
    { type: 'fill', target: 'word', at: .42, dur: .3, stagger: .05, order: 'x' },
    glaze, barGrow, roll,
    { type: 'pop', target: ['sp1', 'sp2'], at: 1.7, dur: .35 },
    { type: 'particles', from: 'donut', shape: sprinkle, count: 30, color: ['#C3478F', '#F79FC9', '#672F76', '#D01424'], at: 1.62, dur: .2, spread: 220, size: 11 },
    { type: 'rise', target: 'sub', at: 1.55, dur: .4, stagger: .012, order: 'x', dy: 26 },
    { type: 'sweep', at: 1.82, dur: .5 }
  ],
  onDone: () => setTimeout(startHero, 0)
});

/* 2. the lid: 24 doors over the reel swing open in a wave from today's door, then the clip plays whole */
const LAYOUT = [9, 3, 17, 22, 5, 12, 20, 1, 14, 7, 24, 16, 11, 19, 4, 23, 8, 15, 2, 13, 21, 6, 18, 10];
const flaps = $('.flaps'), heroV = $('.hero-v');
flaps.innerHTML = LAYOUT.map(n => `<span class="flap" data-n="${n}">${n}</span>`).join('');
let heroStarted = false;
function startHero() {
  if (heroStarted) return; heroStarted = true;
  playWhenSeen(heroV, .25);
  if (RM()) { flaps.classList.add('gone'); return; }
  const fs = $$('.flap', flaps), start = Math.max(0, LAYOUT.indexOf(TODAY || 1)), sc = start % 6, sr = Math.floor(start / 6);
  let last = 0;
  fs.forEach((f, i) => {
    const dist = Math.hypot(i % 6 - sc, Math.floor(i / 6) - sr), delay = 60 + dist * 70;
    last = Math.max(last, delay);
    f.animate([{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-112deg)', opacity: 1, offset: .82 }, { transform: 'rotateY(-120deg)', opacity: 0 }],
      { duration: 560, delay, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  });
  setTimeout(() => flaps.classList.add('gone'), last + 700);
}

/* videos play only while they are on screen */
function playWhenSeen(v, th = .55) {
  if (!v) return;
  if (RM()) return;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => { }); } else v.pause();
  }), { threshold: th }).observe(v);
}
$$('.drop video, .ev video').forEach(v => playWhenSeen(v));

/* 3. the bag, with a branch step that decides which WhatsApp number the order goes to */
const ch = { whatsapp: '', tel: '' };
const withPhone = BR.filter(b => b.phone);
const order = Order.create({
  key: 'xanddoughs', name: C.name, currency: C.currency, items: C.menu.concat(C.boxes, C.drops), channels: ch,
  greeting: "Hi X&Doughs! I'd like to order from your website:",
  signoff: 'Prices are from the online menu, please confirm the total.',
  steps: [
    { id: 'details', title: 'Your details', fields: [
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
      { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'branch', title: 'Branch and pickup', fields: [
      { name: 'branch', label: 'Branch', type: 'choice', options: withPhone.map(b => b.name), required: true, error: 'Pick the branch to send it to.' },
      { name: 'mode', label: 'Pickup or delivery', type: 'choice', options: ['Pickup', 'Delivery'], required: true },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
      { name: 'day', label: 'When', type: 'choice', options: ['Today', 'Tomorrow', 'Another day'] },
      { name: 'date', label: 'Which day', type: 'date', showIf: { day: 'Another day' }, required: true },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
const setBranch = name => { const b = BR.find(x => x.name === name); ch.whatsapp = b && b.phone ? PHONE(b.phone) : ''; ch.tel = b && b.phone ? '+' + PHONE(b.phone) : ''; };
order.on('field', d => { if (d.name === 'branch') setBranch(order.values.branch); });
setBranch(order.values.branch);
const bag = Order.ui(order, { channels: ['wa', 'tel'], primary: 'wa', labels: { wa: 'Send on WhatsApp', tel: 'Call the branch instead' }, note: 'Nothing is sent until you press send in WhatsApp. The branch confirms the total.' });
const bagTarget = () => matchMedia('(max-width: 899px)').matches ? $('.bar [data-bag]') : $('.nav [data-bag]');
const catalog = {}; C.menu.concat(C.boxes, C.drops).forEach(i => catalog[i.id] = i);
$$('[data-add]').forEach(b => b.addEventListener('click', () => {
  const it = catalog[b.dataset.add]; order.add(it); order.fly(b, bagTarget());
  UI.toast(it.name + ' is in your order');
}));

/* WhatsApp lines that don't go through the bag */
const wa = (num, text) => 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
$$('[data-cal-wa]').forEach(a => a.href = wa(C.calendarLine, "Hi X&Doughs! I'd like to preorder the donut advent calendar.\nPickup day:\nBranch:\nName:"));
$$('[data-event-wa]').forEach(a => a.href = wa(C.calendarLine, "Hi X&Doughs! I'm asking about a live station or pop-up for an event.\nDate:\nPlace:\nHow many people:"));

/* 4. the 24 doors */
const donutSvg = k => {
  const cols = [['#C3478F', '#672F76', '#D01424'], ['#672F76', '#F79FC9', '#fff'], ['#D01424', '#fff', '#672F76']][k % 3];
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#E9B27A"/><path d="M20 5.5c7.6 0 13.6 5.4 14.4 12.6.3 2.6-1.6 2.4-2.3 4.7-.6 2-2.4 1.2-3.3 3-1 2-3 3.4-5.2 2.9-1.7-.4-2.4 1.6-4.4 1.2-2.4-.5-3.2-2.3-5.4-2.5-2.3-.2-3.1-2.1-3.9-3.9C5 20.8 5.7 17.4 6.6 15 8.8 9.4 14 5.5 20 5.5z" fill="#F79FC9"/><circle cx="20" cy="20" r="5.2" fill="#FDEEF5" stroke="#E9B27A" stroke-width="2"/>` +
    [[12, 12, 30], [26, 10, -20], [30, 18, 60], [11, 21, -40], [24, 27, 10], [15, 27, 70]].map(([x, y, r], i) => `<rect x="${x}" y="${y}" width="5" height="1.8" rx=".9" fill="${cols[i % 3]}" transform="rotate(${r} ${x + 2.5} ${y + .9})"/>`).join('') + '</svg>';
};
const ALSO = { 11: 'min-churros-mini', 13: 'min-brigadeiro-mini', 16: 'don-black-forest' };
const grid = $('.cal-grid');
grid.innerHTML = C.calendar.map((f, i) => `<button type="button" class="door${i + 1 === TODAY ? ' today' : ''}" role="listitem" data-n="${i + 1}" aria-label="Door ${i + 1}${i + 1 === TODAY ? ', today' : ''}. Tap to see the flavor"><span class="in">${donutSvg(i)}<b class="nn">${i + 1}</b></span><span class="fr">${i + 1}</span></button>`).join('');
const peek = $('.peek');
function showDoor(n, pop) {
  const f = C.calendar[n - 1], also = ALSO[n] && catalog[ALSO[n]];
  $('.peek-n', peek).textContent = n;
  $('.peek-t', peek).textContent = f;
  $('.peek-s', peek).textContent = n === TODAY ? "That's today's door" : also ? 'Also on the menu: ' + also.name + ', ' + order.money(also.price) : 'Door ' + n + ' of 24';
  $$('.door', grid).forEach(d => d.classList.toggle('sel', +d.dataset.n === n));
  if (pop && !RM()) { peek.classList.remove('pop'); void peek.offsetWidth; peek.classList.add('pop'); }
}
grid.addEventListener('click', e => {
  const d = e.target.closest('.door'); if (!d) return;
  const n = +d.dataset.n, was = d.classList.contains('open');
  if (was && d.classList.contains('sel')) d.classList.remove('open'); else d.classList.add('open');
  d.setAttribute('aria-label', 'Door ' + n + (d.classList.contains('open') ? ': ' + C.calendar[n - 1] : '. Tap to see the flavor'));
  showDoor(n, true);
});
showDoor(TODAY || 1);
if (!TODAY) { $('.peek-t', peek).textContent = 'Tap a door'; $('.peek-s', peek).textContent = '24 flavors, one a day'; }
const calList = $('.cal-list');
calList.innerHTML = C.calendar.map((f, i) => `<li${i + 1 === TODAY ? ' class="is-today"' : ''}><b>${i + 1}</b>${esc(f)}</li>`).join('');
const openAll = $('[data-openall]');
openAll.addEventListener('click', () => {
  const ds = $$('.door', grid), shut = ds.some(d => !d.classList.contains('open'));
  ds.forEach((d, i) => setTimeout(() => {
    d.classList.toggle('open', shut);
    d.setAttribute('aria-label', 'Door ' + d.dataset.n + (shut ? ': ' + C.calendar[i] : '. Tap to see the flavor'));
  }, RM() ? 0 : i * 45));
  openAll.textContent = shut ? 'Close them again' : 'Open all 24';
  calList.hidden = !shut;
  if (shut && !RM()) $$('li', calList).forEach((li, i) => li.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 300, delay: 200 + i * 35, fill: 'backwards' }));
  if (shut) showDoor(24, true);
});

/* 5. December drops rail */
UI.rail($('#dropRail'), $('#dropDots'));

/* 6. fill a box */
const bx = { size: 6, kind: 'premium', slots: [] };
const crate = $('.crate'), cin = $('.crate-in'), flv = $('.flv'), hint = $('[data-hint]'), addBtn = $('[data-boxadd]');
const flavorsOf = k => k === 'regular' ? C.menu.filter(i => i.classic) : C.menu.filter(i => i.cat === (k === 'minis' ? 'minis' : 'donuts'));
const short = n => n.replace(/\s*Mini$/i, '');
const HINTS = { regular: 'Regular boxes take the $3 classics.', premium: 'Any donut on the menu. Mix as you like.', minis: 'Premium minis. Mix as you like.' };
const boxItem = () => C.boxes.find(b => b.size === bx.size && b.kind === bx.kind);
function paintPick() {
  $$('[data-size]', $('.bx-pick')).forEach(b => b.setAttribute('aria-checked', +b.dataset.size === bx.size));
  $$('[data-kind]').forEach(b => b.setAttribute('aria-checked', b.dataset.kind === bx.kind));
  const it = boxItem();
  $('.bx-name').textContent = it.name; $('.bx-price').textContent = order.money(it.price);
}
function paintSlots() {
  crate.dataset.size = bx.size;
  cin.innerHTML = Array.from({ length: bx.size }, (_, i) => {
    const it = catalog[bx.slots[i]];
    return it ? `<button type="button" class="slot full" role="listitem" data-slot="${i}" aria-label="${esc(short(it.name))}, tap to take it out"><img src="${esc(it.photo || '')}" alt=""></button>`
      : `<span class="slot" role="listitem" data-slot="${i}" aria-label="Empty spot">${i + 1}</span>`;
  }).join('');
  paintCount();
}
function paintCount() {
  const n = bx.slots.filter(Boolean).length;
  $('.bx-count').textContent = n + ' of ' + bx.size;
  addBtn.disabled = n < bx.size;
  if (n === bx.size) { hint.textContent = 'Box is full. Tap the lid to open it again.'; if (!crate.classList.contains('closed')) setTimeout(closeLid, RM() ? 0 : 380); }
  else { crate.classList.remove('closed'); hint.textContent = n ? (bx.size - n) + ' more to go. Tap a donut in the box to take it out.' : HINTS[bx.kind]; }
}
function paintFlavors() {
  flv.innerHTML = flavorsOf(bx.kind).map(i => `<button type="button" class="tile" role="listitem" data-f="${esc(i.id)}" aria-label="Add ${esc(short(i.name))}">${i.photo ? `<img src="${esc(i.photo)}" alt="" width="84" height="63" loading="lazy">` : ''}<span>${esc(short(i.name))}</span></button>`).join('');
  flv.scrollLeft = 0; flv.scrollTop = 0;
}
function burst(el, n = 22) {
  if (RM()) return;
  const r = el.getBoundingClientRect(), cols = ['#C3478F', '#F79FC9', '#672F76', '#D01424', '#fff'];
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 70 + Math.random() * 120, x = r.left + r.width / 2, y = r.top + r.height * .35;
    p.className = 'puff'; p.style.cssText = `left:${x}px;top:${y}px;width:${10 + Math.random() * 6}px;height:4px;border-radius:3px;background:${cols[k % 5]};box-shadow:0 0 0 .5px rgba(103,47,118,.15)`;
    document.body.appendChild(p);
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v, rot = Math.random() * 720 - 360;
    p.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot / 2}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${dx * 1.3}px,${dy + 140}px) rotate(${rot}deg)`, opacity: 0 }],
      { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => p.remove();
  }
}
function closeLid() { if (bx.slots.filter(Boolean).length < bx.size) return; crate.classList.add('closed'); setTimeout(() => burst(crate), RM() ? 0 : 520); }
function land(slotEl) { if (!RM()) slotEl.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.1,.92)', offset: .55 }, { transform: 'scale(.97,1.03)', offset: .8 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
function drop(id, from) {
  const i = bx.slots.findIndex((s, k) => !s && k < bx.size), idx = i < 0 && bx.slots.length < bx.size ? bx.slots.length : i;
  if (idx < 0 || idx >= bx.size) {
    hint.textContent = 'This box is full. Tap a donut in it to swap it out.';
    if (!RM()) crate.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '-3px 0' }, { translate: '0 0' }], { duration: 320 });
    return;
  }
  bx.slots[idx] = id;
  const target = $(`[data-slot="${idx}"]`, cin), img = from && $('img', from), it = catalog[id];
  const place = () => { const n = $(`[data-slot="${idx}"]`, cin); if (!n || bx.slots[idx] !== id) return; n.outerHTML = `<button type="button" class="slot full" role="listitem" data-slot="${idx}" aria-label="${esc(short(it.name))}, tap to take it out"><img src="${esc(it.photo || '')}" alt=""></button>`; land($(`[data-slot="${idx}"]`, cin)); paintCount(); };
  if (RM() || !img || !target) return place();
  const a = img.getBoundingClientRect(), b = target.getBoundingClientRect(), fl = document.createElement('img');
  fl.src = img.currentSrc || img.src; fl.className = 'flyer'; fl.alt = '';
  fl.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  document.body.appendChild(fl);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = b.width / a.width, h = Math.min(180, 60 + Math.abs(dy) * .25);
  fl.animate([0, .25, .5, .75, 1].map(t => ({ transform: `translate(${dx * t}px,${dy * t - 4 * h * t * (1 - t)}px) scale(${1 + (s - 1) * t}) rotate(${(1 - t) * -25}deg)` })), { duration: 520, easing: 'cubic-bezier(.45,.05,.4,1)' }).onfinish = () => { fl.remove(); place(); };
}
$('.bx-pick').addEventListener('click', e => {
  const s = e.target.closest('[data-size]'), k = e.target.closest('[data-kind]');
  if (s) { bx.size = +s.dataset.size; bx.slots = bx.slots.slice(0, bx.size); }
  if (k && k.dataset.kind !== bx.kind) {
    bx.kind = k.dataset.kind; const ok = new Set(flavorsOf(bx.kind).map(i => i.id));
    const before = bx.slots.filter(Boolean).length; bx.slots = bx.slots.filter(id => ok.has(id));
    paintFlavors(); if (before && bx.slots.length < before) UI.toast('Took out the flavors that don’t fit this box');
  }
  if (s || k) { paintPick(); paintSlots(); }
});
flv.addEventListener('click', e => { const t = e.target.closest('[data-f]'); if (t) drop(t.dataset.f, t); });
cin.addEventListener('click', e => {
  const s = e.target.closest('.slot.full'); if (!s) return;
  const i = +s.dataset.slot;
  const out = () => { bx.slots[i] = null; paintSlots(); };
  RM() ? out() : s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px) scale(1.15)', opacity: .9, offset: .4 }, { transform: 'translateY(30px) scale(.4)', opacity: 0 }], { duration: 300, easing: 'ease-in' }).onfinish = out;
});
$('.crate-lid').addEventListener('click', () => { crate.classList.remove('closed'); hint.textContent = 'Lid open. Tap a donut to swap it, or add the box.'; });
$('[data-fill]').addEventListener('click', () => {
  const pool = flavorsOf(bx.kind), tiles = $$('.tile', flv);
  let k = 0;
  for (let i = 0; i < bx.size; i++) {
    if (bx.slots[i]) continue;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const tile = tiles.find(t => t.dataset.f === pick.id);
    setTimeout(() => drop(pick.id, tile && isOnScreen(tile) ? tile : null), RM() ? 0 : k++ * 110);
  }
});
const isOnScreen = el => { const r = el.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
$('[data-empty]').addEventListener('click', () => { bx.slots = []; paintSlots(); });
addBtn.addEventListener('click', () => {
  const it = boxItem(), names = bx.slots.filter(Boolean).map(id => short(catalog[id].name));
  const counts = {}; names.forEach(n => counts[n] = (counts[n] || 0) + 1);
  order.add(it, { note: 'flavors: ' + Object.entries(counts).map(([n, c]) => c > 1 ? c + 'x ' + n : n).join(', ') });
  order.fly(crate, bagTarget(), { size: 60 });
  UI.toast(it.name + ' is in your order');
  bx.slots = []; setTimeout(() => { paintSlots(); bag.open(0, addBtn); }, RM() ? 0 : 650);
});
paintPick(); paintSlots(); paintFlavors();

/* 7. the menu */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'Menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagTarget()); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});
const menuEl = $('#menu'), more = document.createElement('button');
more.type = 'button'; more.className = 'btn btn-ghost menu-more';
menuEl.after(more);
const paintMore = () => {
  const n = $$('.pr-item', menuEl).length, all = menuEl.classList.contains('all');
  more.hidden = n <= 8; more.textContent = all ? 'Show fewer' : 'Show all ' + n;
};
more.addEventListener('click', () => { const was = menuEl.classList.contains('all'); menuEl.classList.toggle('all'); paintMore(); if (was) menuEl.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); });
$('.pr-tabs', menuEl).addEventListener('click', e => { if (e.target.closest('[role=tab]')) { menuEl.classList.remove('all'); paintMore(); } });
paintMore();

/* 8. branches down the coast */
const IC = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>'
};
const coast = $('[data-coast]');
coast.innerHTML = BR.map((b, i) => {
  const q = encodeURIComponent('X&Doughs ' + b.name + ' Lebanon'), d = `style="--d:${(i * .12 + .2).toFixed(2)}s"`;
  return `<li class="br"><span class="pin" ${d}></span><div class="br-txt" ${d}><b>${esc(b.name)}</b><small>${b.phone ? fmt(b.phone) : 'Number not listed yet'}${b.note ? ' · ' + esc(b.note) : ''}</small></div><div class="ic" ${d}>` +
    (b.phone ? `<a class="ico wa" href="${wa(PHONE(b.phone), 'Hi X&Doughs ' + b.name + '! ')}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(b.name)}">${IC.wa}</a><a class="ico" href="tel:+${PHONE(b.phone)}" aria-label="Call ${esc(b.name)}">${IC.tel}</a>` : '') +
    `<a class="ico" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener" aria-label="Map for ${esc(b.name)}">${IC.map}</a></div></li>`;
}).join('');
if (RM() || !('IntersectionObserver' in window)) coast.classList.add('in');
else { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { coast.classList.add('in'); io.disconnect(); } }, { threshold: .2 }); io.observe(coast); }

/* 9. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
