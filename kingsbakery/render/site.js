/* Kings Bakery v2. Engine: window.Prime. The opening, MACRODŌ and the motion are this site's own. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM;
const LOGO = /*PARTS*/;
const H = document.documentElement, M = window.MACRO;
const MAC = 'MACRODŌ, price to confirm';

/* 1. the opening: the marquee ring draws, the bulbs chase on, the yellow pours in, the script writes itself,
   the crown drops and bounces, the ribbon unfurls, flour dust and oven sparks, a shine, then it flies into the hero. */
const sign = $('#sign');
let signOn = false, chasing = false;
// the marquee bulbs run a light round the ring, in order of their angle
function chase() {
  const S = sign.__sign; if (!S || chasing || RM() || !signOn) return;
  const b = S.pick('bulbs'), cx = 241, cy = 230;
  const ang = x => Math.atan2((x.p.bbox[1] + x.p.bbox[3]) / 2 - cy, (x.p.bbox[0] + x.p.bbox[2]) / 2 - cx);
  chasing = true;
  b.slice().sort((p, q) => ang(p) - ang(q)).forEach((x, k) => x.lit.animate([{ opacity: 1 }, { opacity: .12 }, { opacity: 1 }], { duration: 300, delay: k * 24, easing: 'ease-in-out' }));
  setTimeout(() => { chasing = false; }, b.length * 24 + 320);
}
const drop = (ids, at) => ({ type: 'custom', at, run(c) {
  c.pick(ids).forEach(x => c.animate(x.g, [
    { translate: '0px -150px', opacity: 0 }, { translate: '0px 0px', opacity: 1, offset: .5 }, { translate: '0px -26px', offset: .68 },
    { translate: '0px 0px', offset: .82 }, { translate: '0px -7px', offset: .91 }, { translate: '0px 0px', opacity: 1 }], { at, dur: .62, ease: 'cubic-bezier(.4,0,.6,1)' }));
  return at + .62;
} });
const unfurl = (ids, at) => ({ type: 'custom', at, run(c) {
  c.pick(ids).forEach(x => c.animate(x.g, [{ scale: '0 .4', opacity: 0 }, { scale: '1.06 1', opacity: 1, offset: .7 }, { scale: '1 1', opacity: 1 }], { at, dur: .45, ease: 'cubic-bezier(.2,.8,.3,1)' }));
  return at + .45;
} });
Sign.intro(sign, LOGO, {
  mount: { label: 'Kings Bakery sign', hot: false, glowColors: { ring: '#ff5a2a', bulbs: '#fffbb0', crown: '#ff6a2a', dome: 'transparent', word: 'transparent', ribbon: 'transparent', tag: 'transparent' }, strokeWidth: 2.4 },
  exit: 'split',
  handoff: { at: 1.86, dur: .46 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .5 },
    { type: 'fill', target: 'ring', at: .34, dur: .3 },
    { type: 'ignite', target: 'bulbs', at: .3, order: 'x', stagger: .011, dur: .3 },
    { type: 'trace', target: 'dome', at: .2, dur: .35, stagger: .02 },
    { type: 'fill', target: 'dome', at: .45, dur: .35, stagger: .02 },
    { type: 'trace', target: 'word', at: .62, dur: .56, order: 'x', stagger: .1 },
    { type: 'fill', target: 'word', at: 1.04, dur: .28, order: 'x', stagger: .06 },
    { type: 'particles', from: 'word', shape: 'dot', count: 26, color: ['#fffdf4', '#f4ead0', '#ffffff'], at: .8, dur: .5, angle: -90, spread: 200, speed: 70, gravity: 30, life: 1.1, opacity: .9 },
    drop('crown', 1.12),
    { type: 'ignite', target: 'crown', at: 1.12, dur: .12 },
    { type: 'particles', from: 'crown', shape: 'spark', count: 16, color: ['#ffb400', '#ff6a1a', '#fff3a0'], at: 1.42, dur: .2, angle: -90, spread: 220, life: .7 },
    unfurl('ribbon', 1.3),
    { type: 'rise', target: 'tag', at: 1.46, dy: 18, stagger: .018, dur: .32 },
    { type: 'stutter', target: 'bulbs', at: 1.62, order: 'random', stagger: .01, dur: .25 },
    { type: 'sweep', at: 1.5, dur: .42 }
  ],
  onDone: () => {
    const live = Sign.live(sign, { toggle: true, flicker: true, flickerParts: 'bulbs', label: 'Kings Bakery sign, tap to switch it off and on' });
    signOn = true;
    sign.addEventListener('sign', e => { signOn = e.detail.on; if (signOn) setTimeout(chase, 450); });
    if (matchMedia('(hover:hover)').matches) sign.addEventListener('pointerenter', chase);
    setInterval(() => { if (signOn && !document.hidden && sign.getBoundingClientRect().bottom > 0 && sign.getBoundingClientRect().top < innerHeight) chase(); }, 8000);
    setTimeout(chase, 600);
    return live;
  }
});

/* MACRODŌ on any regular size item (their menu page): a Dough choice on Manouwich, manaeesh and pizza */
C.menu.forEach(i => { if (['mw', 'man', 'pizza'].includes(i.cat)) (i.options = i.options || []).push({ name: 'Dough', choices: [['Traditional', 0], [MAC, 0]] }); });

/* 2. the bag, handed off to the store the customer picks */
const ch = { url: C.stores.dearborn.order, tel: C.stores.dearborn.phone };
const STORE_OPTS = ['Dearborn, Greenfield Rd.', 'Canton, Ford Rd.'];
const storeKey = v => (v || '').startsWith('Canton') ? 'canton' : 'dearborn';
const order = Order.create({
  key: 'kingsbakery', name: C.name, currency: C.currency, items: C.menu, channels: ch,
  greeting: 'Hi Kings Bakery! Order from your website:',
  steps: [
    { id: 'where', title: 'Which Kings', fields: [
      { name: 'store', label: 'Store', type: 'choice', options: STORE_OPTS, required: true },
      { name: 'mode', label: 'How', type: 'choice', options: ['Pickup', 'Delivery'], required: true },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
const setStore = () => { const s = C.stores[storeKey(order.values.store)]; ch.url = s.order; ch.tel = s.phone; };
setStore();
order.on('field', e => { const d = e && e.detail ? e.detail : e; if (d && d.name === 'store') setStore(); });
Order.ui(order, { primary: 'url', channels: ['url', 'tel'], labels: { url: 'Copy it and open Kings online ordering', tel: 'Call the store instead' }, note: 'Kings takes orders on their own online ordering page. We copy your order so you can paste it in.' });
const bagBtn = $('.nav [data-bag]');

/* 3. the menu board */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'Kings menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 4. both stores, open now in Detroit time */
const stores = $('#stores');
stores.innerHTML = Object.entries(C.stores).map(([k, s]) => `<article class="store" aria-labelledby="st-${k}">
  <h3 id="st-${k}">${s.name}</h3>
  <address>${s.street}<br>${s.city}</address>
  <p class="now" data-now="${k}"><i></i><span>checking hours</span></p>
  <ul>${Hours.week(s.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('')}</ul>
  <div class="acts"><a class="cta" href="${s.order}" target="_blank" rel="noopener">Order online</a><a class="cta ghost" href="tel:${s.phone}">${s.phoneLabel}</a><a class="cta ghost" href="${s.maps}" target="_blank" rel="noopener">Directions</a></div>
</article>`).join('');
Object.entries(C.stores).forEach(([k, s]) => Hours.live(st => {
  $$(`[data-now="${k}"]`).forEach(el => { el.classList.toggle('is-open', st.open); $('span', el).textContent = st.text; });
  $$(`[data-open="${k}"]`).forEach(el => { el.textContent = st.open ? st.text.replace(/^Open now /, 'open ') : st.text.replace(/^Closed now, /, 'closed, '); const a = el.closest('a'); a.classList.toggle('is-open', st.open); a.classList.toggle('is-soon', !!st.soon); });
}, s.hours, C.tz, C.holidays));

/* call or directions sheet */
$('#cs-body').innerHTML = Object.values(C.stores).map(s => `<div class="cs-store"><b>${s.name}</b><p>${s.street} ${s.city}</p><div class="acts"><a class="cta" href="tel:${s.phone}">Call ${s.phoneLabel}</a><a class="cta ghost" href="${s.maps}" target="_blank" rel="noopener">Directions</a></div></div>`).join('');
const cs = UI.sheet($('#callsheet'));
$$('[data-callsheet]').forEach(b => b.addEventListener('click', () => cs.open(b)));

/* 5. motion helpers: counters, intro-aware start, sliding indicators */
const afterIntro = fn => {
  if (!H.classList.contains('pr-intro')) return fn();
  const mo = new MutationObserver(() => { if (!H.classList.contains('pr-intro')) { mo.disconnect(); fn(); } });
  mo.observe(H, { attributes: true, attributeFilter: ['class'] });
};
const fmtN = (v, d, suf) => (d ? v.toFixed(d) : Math.round(v)) + (suf || '');
function tween(el, from, to, ms, suf) {
  const d = to % 1 ? 1 : 0;
  if (RM() || !ms) { el.textContent = fmtN(to, d, suf); return; }
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = fmtN(from + (to - from) * e, d, suf); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const seen = (el, fn, th = .5) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: th }); io.observe(el); };
$$('[data-count]').forEach(el => {
  const to = +el.dataset.count, suf = el.dataset.suf || '';
  if (!RM()) el.textContent = fmtN(0, 0, suf);
  seen(el, () => afterIntro(() => tween(el, 0, to, 1100, suf)), .6);
});
function slide(seg) {
  const ind = $('.seg-ind, .tab-ind', seg), on = $('[aria-selected=true]', seg);
  if (!ind || !on) return;
  ind.style.width = on.offsetWidth + 'px';
  ind.style.transform = `translateX(${on.offsetLeft}px)`;
}
addEventListener('resize', () => $$('.seg, #menu .pr-tabs').forEach(slide));

/* 6. MACRODŌ: traditional vs MACRODŌ */
const cmp = $('.cmp'), seg = $('.seg', cmp), hyd = $('#hyd'), r1 = $('.r-1', cmp), r2 = $('.r-2', cmp);
const BARS = [['Protein', 25], ['Fiber', 10], ['Total carbs', 13], ['Net carbs', 2]];
$('#cmp-bars').innerHTML = BARS.map(([n, v], i) => `<li><span>${n}</span><i><em style="--w:${(v / 30).toFixed(3)}"></em></i><b data-v="${v}">${v}g</b></li>`).join('');
let dough = 'macro', hydNow = 0, cmpLive = false;
function setDough(d, first) {
  dough = d;
  $$('button', seg).forEach(b => b.setAttribute('aria-selected', b.dataset.dough === d));
  slide(seg);
  if (!cmpLive) return;
  const mac = d === 'macro', to = mac ? 160 : 60;
  tween(hyd, hydNow, to, first ? 1100 : 700, '%'); hydNow = to;
  r1.style.strokeDashoffset = mac ? 0 : 40;
  r2.style.strokeDashoffset = mac ? 40 : 100; r2.style.opacity = mac ? 1 : 0;
  cmp.classList.toggle('trad', !mac);
  $('#cmp-name').textContent = mac ? 'MACRODŌ' : 'Traditional';
  $('#cmp-line').textContent = mac ? 'Formulated at 160% hydration with added fiber. Grams per 4 oz serving:' : 'Our traditional dough runs at 60% hydration. Kings haven\'t published its macros, so there is nothing to compare here yet.';
  $$('#cmp-bars b').forEach(b => { if (mac) tween(b, 0, +b.dataset.v, 900, 'g'); else b.textContent = 'n/a'; });
  const body = $('.cmp-body', cmp); body.classList.remove('swap'); void body.offsetWidth; if (!first) body.classList.add('swap');
}
seg.addEventListener('click', e => { const b = e.target.closest('[data-dough]'); if (b && b.dataset.dough !== dough) setDough(b.dataset.dough); });
seg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const d = dough === 'macro' ? 'trad' : 'macro'; setDough(d); $(`[data-dough="${d}"]`, seg).focus(); } });
slide(seg);
cmp.classList.add('trad');
seen(cmp, () => { cmpLive = true; cmp.classList.remove('trad'); setDough('macro', true); }, .45);

/* the label, from their nutrition panel */
const L = M.label, DV = M.dv;
$('#lb-rows').innerHTML = [
  ['<b>Total Fat</b> ' + L.fat + 'g', DV.fat + '%'], ['Saturated Fat ' + L.sat + 'g', DV.sat + '%', 'ind'], ['<i>Trans</i> Fat ' + L.trans + 'g', '', 'ind'],
  ['<b>Cholesterol</b> ' + L.chol + 'mg', DV.chol + '%'], ['<b>Sodium</b> ' + L.sodium + 'mg', DV.sodium + '%'], ['<b>Total Carbohydrate</b> ' + L.carbs + 'g', DV.carbs + '%'],
  ['Dietary Fiber ' + L.fiber + 'g', DV.fiber + '%', 'ind hl'], ['Total Sugars ' + L.sugars + 'g', '', 'ind'], ['Includes ' + L.added + 'g Added Sugars', '0%', 'ind'], ['<b>Protein</b> ' + L.protein + 'g', '', 'hl']
].map(([a, b, c], i) => `<li class="${c || ''}" style="--i:${i}"><span>${a}</span><b>${b}</b></li>`).join('');
$('#ingr').textContent = M.ingredients;

/* 7. the MACRODŌ menu: sort, expand, order on MACRODŌ */
const list = $('#mm-list'), tabs = $('#mm-tabs'), sorts = $('#mm-sort');
let grp = 'mw', sortBy = 'protein', openRow = null;
const KEY = { protein: [2, -1], net: [3, 1], cal: [1, 1] };
const rows = () => M.groups[grp].slice().sort((a, b) => { const [k, dir] = KEY[sortBy]; return (a[k] - b[k]) * dir || a[0].localeCompare(b[0]); });
const big = it => sortBy === 'protein' ? [it[2] + 'g', 'protein'] : sortBy === 'net' ? [it[3] + 'g', 'net carbs'] : [it[1], 'calories'];
function rowHTML(it, i) {
  const [name, cal, pro, net, fat, fib, id] = it, max = Math.max(...M.groups[grp].map(x => x[2])), [bn, bl] = big(it), sid = 'mm' + name.replace(/\W+/g, '');
  const item = id && C.menu.find(m => m.id === id);
  return `<li class="mm-row mm-enter" style="--i:${i}" data-name="${UI.esc(name)}">
    <button type="button" aria-expanded="false" aria-controls="${sid}"><span class="mm-n">${UI.esc(name)}</span><span class="mm-p"><b>${bn}</b><small>${bl}</small></span>
    <span class="mm-m">${cal} cal · ${pro}g protein · ${net}g net carbs</span><span class="mm-bar"><em style="--w:${(pro / max).toFixed(3)}"></em></span></button>
    <div class="mm-more" id="${sid}"><div><div class="mm-in"><ul class="bars">
      ${[['Protein', pro], ['Net carbs', net], ['Fat', fat], ['Fiber', fib]].map(([n, v]) => `<li><span>${n}</span><i><em style="--w:${(v / 100).toFixed(3)}"></em></i><b>${v}g</b></li>`).join('')}
    </ul>${item ? `<button type="button" class="cta" data-addmac="${id}">Add on MACRODŌ, ${order.money(item.price)}</button>` : `<a class="cta off" href="#visit">Ask for it at the counter</a>`}</div></div></div></li>`;
}
function render() { openRow = null; list.innerHTML = rows().map(rowHTML).join(''); }
function resort() {
  const before = new Map($$('.mm-row', list).map(r => [r.dataset.name, r.getBoundingClientRect().top]));
  const byName = new Map($$('.mm-row', list).map(r => [r.dataset.name, r]));
  rows().forEach((it, i) => {
    const r = byName.get(it[0]); if (!r) return;
    const [bn, bl] = big(it); $('.mm-p b', r).textContent = bn; $('.mm-p small', r).textContent = bl;
    r.classList.remove('mm-enter'); list.appendChild(r);
  });
  if (RM()) return;
  $$('.mm-row', list).forEach(r => { const dy = before.get(r.dataset.name) - r.getBoundingClientRect().top; if (Math.abs(dy) > 1) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
}
tabs.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === grp) return;
  grp = b.dataset.g; $$('[data-g]', tabs).forEach(x => x.setAttribute('aria-selected', x === b)); slide(tabs); render();
});
sorts.addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b || b.dataset.s === sortBy) return;
  sortBy = b.dataset.s; $$('[data-s]', sorts).forEach(x => x.setAttribute('aria-checked', x === b)); resort();
});
list.addEventListener('click', e => {
  const add = e.target.closest('[data-addmac]');
  if (add) {
    const it = C.menu.find(m => m.id === add.dataset.addmac);
    const size = (it.options.find(o => o.name === 'Size') || { choices: [['Regular', 0]] }).choices[0][0];
    order.add(it, { opts: [{ group: 'Size', label: size, price: 0 }, { group: 'Dough', label: MAC, price: 0 }] });
    order.fly(add, bagBtn); UI.toast(it.name + ' on MACRODŌ, in your order');
    add.textContent = 'Added. One more?';
    return;
  }
  const t = e.target.closest('.mm-row>button'); if (!t) return;
  const r = t.parentElement, open = !r.classList.contains('open');
  if (openRow && openRow !== r) { openRow.classList.remove('open'); $('button', openRow).setAttribute('aria-expanded', 'false'); }
  r.classList.toggle('open', open); t.setAttribute('aria-expanded', open); openRow = open ? r : null;
});
render(); slide(tabs);

/* 8. menu board: sliding tab indicator, rows stagger in, MACRODŌ means regular size */
const mtabs = $('#menu .pr-tabs'), mlist = $('#menu .pr-items');
mtabs.insertAdjacentHTML('afterbegin', '<span class="tab-ind" aria-hidden="true"></span>');
new MutationObserver(() => slide(mtabs)).observe(mtabs, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
new MutationObserver(() => $$('.pr-item', mlist).forEach((r, i) => { r.style.setProperty('--i', i); r.classList.remove('mm-enter'); void r.offsetWidth; r.classList.add('mm-enter'); })).observe(mlist, { childList: true });
requestAnimationFrame(() => slide(mtabs));
document.addEventListener('change', e => {
  const sh = e.target.closest('.pr-item-sheet'); if (!sh) return;
  const fs = $$('fieldset', sh), dg = fs.find(f => /Dough/.test($('legend', f).textContent)), sz = fs.find(f => /Size/.test($('legend', f).textContent));
  if (!dg || !sz) return;
  const mac = $$('input', dg)[1].checked;
  $$('label', sz).forEach(l => { const inp = $('input', l), long = /Long|Large/i.test(l.textContent); inp.disabled = mac && long; if (inp.disabled && inp.checked) { inp.checked = false; $('input', sz).checked = true; $('input', sz).dispatchEvent(new Event('change', { bubbles: true })); } });
});

/* 9. the bag count bumps whenever it changes */
order.on('change', () => requestAnimationFrame(() => $$('[data-bag-count]').forEach(b => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); })));

/* 10. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.rail(stores, $('#sdots'));
UI.rail($('#shop'), $('#pdots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
