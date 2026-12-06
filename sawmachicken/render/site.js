/* Sawma Chicken. The page is their teal-tiled grill room: the menu card's ironwork arch around real clips, the menu
   itself as their arched card, and the order written on their own logo-print wrap paper, then rolled and sent. */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RMo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* reveals: content shows by default; motion is switched on only here, and anything already on screen is shown at once */
(() => {
  const els = $$('.rv');
  if (RMo || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('rvon');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => io.observe(el));
  const sweep = () => els.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * 1.02) el.classList.add('in'); });
  addEventListener('scroll', sweep, { passive: true }); addEventListener('resize', sweep);
  setTimeout(sweep, 50);
})();

/* 1. the opening: the tile ring draws in over a charcoal glow, the leaves unfurl, copper buds pop, a flame licks up
   from under the badge, the Arabic writes in right to left, SAWMA CHICKEN rises, SINCE 1990 ticks in, then a shine
   and the badge drops onto the arch as the teal curtain splits. */
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const flame = (s, col) => mk('path', { fill: col, d: `M0 ${-s * 1.7}C${s * .5} ${-s * 1} ${s * .9} ${-s * .2} ${s * .55} ${s * .5}C${s * .3} ${s * .95} ${-s * .3} ${s * .95} ${-s * .55} ${s * .5}C${-s * .9} ${-s * .2} ${-s * .2} ${-s * .6} 0 ${-s * 1.7}Z` });
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Sawma Chicken, since 1990', glow: false, strokeWidth: 4 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .74, 380),
  handoff: { at: 2.1, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const defs = c.svg.querySelector('defs'), id = c.S.id + 'em';
      const g = mk('radialGradient', { id, cx: '50%', cy: '60%', r: '50%' });
      [['0', '#E3933D', '.85'], ['.45', '#C8662E', '.35'], ['1', '#C8662E', '0']].forEach(([o, col, a]) => g.appendChild(mk('stop', { offset: o, 'stop-color': col, 'stop-opacity': a })));
      defs.appendChild(g); c.temp(g);
      const glow = mk('circle', { cx: 500, cy: 560, r: 640, fill: `url(#${id})`, opacity: 0 });
      c.svg.insertBefore(glow, defs.nextSibling); c.temp(glow);
      c.animate(glow, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.05)', offset: .35 }, { opacity: .55, transform: 'scale(.95)', offset: .6 }, { opacity: .9, transform: 'scale(1)', offset: .8 }, { opacity: 0, transform: 'scale(1.1)' }], { at: 0, dur: 2.2, ease: 'ease-in-out' });
      glow.style.transformOrigin = '500px 560px';
      return 2.2;
    } },
    { type: 'trace', target: 'ring', at: 0, dur: .55, stagger: .08 },
    { type: 'fill', target: 'ring', at: .42, stagger: .05 },
    { type: 'trace', target: 'leaf', at: .12, dur: .45, stagger: .014 },
    { type: 'fill', target: 'leaf', at: .45, dur: .35, stagger: .012 },
    { type: 'pop', target: 'bud', at: .62, dur: .45, stagger: .025, over: 1.3 },
    { type: 'pop', target: 'hl', at: .8, dur: .3, stagger: .02 },
    { type: 'pop', target: 'berry', at: .7, dur: .35, stagger: .015, order: 'random' },
    { type: 'particles', shape: flame, from: [430, 990], count: 10, color: ['#E3933D', '#C8662E', '#F6C177'], angle: -100, spread: 40, speed: 420, gravity: -260, size: 44, life: .85, at: .25, dur: .6, seed: 5 },
    { type: 'particles', shape: flame, from: [500, 1000], count: 12, color: ['#F6C177', '#E3933D', '#C8662E'], angle: -90, spread: 30, speed: 480, gravity: -300, size: 52, life: .9, at: .3, dur: .6, seed: 7 },
    { type: 'particles', shape: flame, from: [570, 990], count: 10, color: ['#C8662E', '#E3933D', '#F6C177'], angle: -80, spread: 40, speed: 420, gravity: -260, size: 44, life: .85, at: .35, dur: .6, seed: 11 },
    { type: 'particles', shape: 'spark', from: [500, 980], count: 18, color: ['#F6C177', '#E3933D'], angle: -90, spread: 90, speed: 520, gravity: 300, size: 12, life: .8, at: .45, dur: .9, seed: 9 },
    { type: 'trace', target: 'ar', at: .72, dur: .55, stagger: .16 },
    { type: 'fill', target: 'ar', at: 1.12, dur: .4, stagger: .1 },
    { type: 'rise', target: 'name', at: 1.38, dur: .45, stagger: .03, dy: 40 },
    { type: 'pop', target: 'since', at: 1.66, dur: .3, stagger: .04, from: .4, over: 1.25 },
    { type: 'sweep', at: 1.82, dur: .5 }
  ]
});

/* 2. the order (bag) and its hand-offs: text, Instagram DM, call */
const steps = [
  { id: 'details', title: 'Who is it for?', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Your phone', type: 'tel', autocomplete: 'tel' }] },
  { id: 'when', title: 'Pickup or delivery', fields: [
    { name: 'mode', label: 'How', type: 'choice', options: ['Pickup in Sin el Fil', 'Delivery'], required: true },
    { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
    { name: 'note', label: 'Anything else (extra garlic?)', type: 'textarea', msgLabel: 'Note' }] },
  { id: 'review', title: 'Your message', review: true }];
const order = Order.create({
  key: 'sawmachicken', name: C.name, currency: C.currency, items: C.menu, steps,
  channels: { sms: C.phone, tel: C.phone, ig: C.ig },
  format: o => {
    const out = ['Hi Sawma! Order from your website:'];
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}${l.opts.length ? ' (' + l.opts.map(x => x.label).join(', ') + ')' : ''}: ${l.total == null ? 'price to confirm' : o.money(l.total)}`));
    if (!o.lines.length) out.push('(Nothing picked yet. What do you recommend?)');
    if (o.subtotal) out.push(`Total: ${o.money(o.subtotal)}${o.unpriced ? ' plus the new items' : ''}`);
    o.steps.forEach(s => (s.fields || []).forEach(f => { const v = String(o.values[f.name] || '').trim(); if (v && o.shown(f)) out.push((f.msgLabel || f.label) + ': ' + v); }));
    return out.join('\n');
  }
});
const sheet = Order.ui(order, { open: '.nav [data-bag], .bar [data-bag]', primary: 'sms', channels: ['sms', 'ig', 'tel'], bagTitle: 'Your wrap', empty: 'Your wrap is empty. Add something from the menu.',
  labels: { sms: 'Send it as a text', ig: 'Copy it and DM us on Instagram', tel: 'Call 70 287 118 instead' } });

/* 3. the menu card: tabs, rows, sizes; + puts it on the wrap paper */
const items = C.menu, byId = Object.fromEntries(items.map(i => [i.id, i]));
const sizeOf = {};
const priceOf = i => i.price == null ? null : i.price + (i.sizes ? i.sizes.find(s => s[0] === (sizeOf[i.id] || i.sizes[0][0]))[1] : 0);
let tab = C.cats[0][0];
$('#tabs').innerHTML = C.cats.map(([k, t]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="rows" aria-selected="${k === tab}" data-tab="${k}"${k === 'new' ? ' class="new"' : ''}>${t}</button>`).join('');
function rows(anim) {
  const R = $('#rows');
  R.setAttribute('aria-labelledby', 'tab-' + tab);
  R.innerHTML = items.filter(i => i.cat === tab).map((i, n) => `<li class="row" style="--i:${n}" data-id="${i.id}">
    <span class="row-n">${UI.esc(i.name)}</span>${i.desc ? `<span class="row-d">${UI.esc(i.desc)}</span>` : ''}
    <span class="row-p">${i.price == null ? 'New, price to confirm' : order.money(priceOf(i))}</span>
    <span class="row-r">${i.sizes ? `<span class="seg" role="group" aria-label="${UI.esc(i.name)} size">${i.sizes.map(([s]) => `<button type="button" data-size="${s}" aria-pressed="${(sizeOf[i.id] || i.sizes[0][0]) === s}">${s}</button>`).join('')}</span>` : ''}
    <button class="add" type="button" aria-label="Add ${UI.esc(i.name)}">+</button></span></li>`).join('');
  R.classList.remove('swap'); if (anim && !RMo) { void R.offsetWidth; R.classList.add('swap'); }
}
rows(false);
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b || b.dataset.tab === tab) return;
  tab = b.dataset.tab; $$('#tabs [data-tab]').forEach(x => x.setAttribute('aria-selected', x === b)); rows(true);
});
function addItem(id, from) {
  const i = byId[id], s = i.sizes ? (sizeOf[id] || i.sizes[0][0]) : null;
  const opts = s ? [{ group: 'Size', label: s, price: i.sizes.find(z => z[0] === s)[1] }] : [];
  order.add(i, { opts });
  if (from) order.fly(from, $('#paper h3'));
  UI.toast((s ? s + ' ' : '') + i.name + ' is on your wrap');
}
$('#rows').addEventListener('click', e => {
  const row = e.target.closest('.row'); if (!row) return;
  const id = row.dataset.id, sz = e.target.closest('[data-size]');
  if (sz) { sizeOf[id] = sz.dataset.size; $$('[data-size]', row).forEach(x => x.setAttribute('aria-pressed', x === sz)); $('.row-p', row).textContent = order.money(priceOf(byId[id])); return; }
  if (e.target.closest('.add')) { addItem(id, e.target.closest('.add')); row.classList.remove('fresh'); void row.offsetWidth; row.classList.add('fresh'); }
});

/* 4. the wrap paper: printed with their traced Arabic logo, lists the order live, rolls up and opens the send sheet */
(() => {
  const ar = LOGO.parts.filter(p => p.group === 'ar').map(p => `<path d="${p.d}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140" viewBox="0 0 1000 636"><g fill="#3B5F60" transform="rotate(-12 500 318) translate(110 30) scale(.62)">${ar}</g><g fill="#3B5F60" transform="rotate(-12 500 318) translate(-380 340) scale(.62)">${ar}</g><g fill="#3B5F60" transform="rotate(-12 500 318) translate(600 340) scale(.62)">${ar}</g></svg>`;
  $('#paper').style.setProperty('--print', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
})();
function paper() {
  const L = order.lines;
  $('#lines').innerHTML = L.length ? L.map(l => `<li><span>${UI.esc(l.name)}${l.opts.length ? `<small>${UI.esc(l.opts.map(x => x.label).join(', '))}</small>` : ''}</span>
    <span class="q"><button type="button" data-k="${UI.esc(l.key)}" data-d="-1" aria-label="One less ${UI.esc(l.name)}">&minus;</button><b aria-label="quantity">${l.qty}</b><button type="button" data-k="${UI.esc(l.key)}" data-d="1" aria-label="One more ${UI.esc(l.name)}">+</button></span>
    <span class="lp">${l.total == null ? 'to confirm' : order.money(l.total)}</span></li>`).join('')
    : '<li class="empty">Nothing on the paper yet. A medium chicken sandwich is where most people start. <button type="button" class="linkbtn" data-quick="sandwich">Add one</button></li>';
  $('#total').textContent = order.money(order.subtotal) + (order.unpriced ? ' +' : '');
  $('#wrapit').disabled = !L.length;
  $$('.pick').forEach(p => p.classList.toggle('on', L.some(l => l.id === p.dataset.pick)));
}
order.on('change', paper); paper();
$('#lines').addEventListener('click', e => {
  const q = e.target.closest('[data-k]'), qa = e.target.closest('[data-quick]');
  if (q) order.inc(q.dataset.k, +q.dataset.d);
  if (qa) addItem(qa.dataset.quick, qa);
});
$('#wrapit').addEventListener('click', e => {
  const P = $('#paper'), go = () => sheet.open(1, e.currentTarget);
  if (RMo) return go();
  P.classList.remove('unroll'); P.classList.add('rolling');
  setTimeout(() => { go(); P.classList.remove('rolling'); P.classList.add('unroll'); }, 700);
});

/* 5. meat or chicken: their reel's question, answered on the page */
$$('[data-pick]').forEach(b => b.addEventListener('click', () => {
  const id = b.dataset.pick, has = order.lines.find(l => l.id === id);
  if (has && b.classList.contains('pick')) { order.remove(has.key); UI.toast(byId[id].name + ' taken off'); return; }
  addItem(id, b.querySelector('img') || b);
}));

/* 6. the hero reel: captions follow the clip that is playing (glosses of their own captions and on-screen text) */
const CUTS = [[0, 'How I peel my fruit'], [2.2, 'Straight off the charcoal'], [4.4, 'Bread warming on the grill'], [6.6, 'Dipped in the garlic sauce'], [8.8, 'Half a farrouj, straight off the coals'], [11, 'Because one is never enough']];
const vid = $('#reel'), chip = $('#chip');
let cur = 0;
vid.addEventListener('timeupdate', () => {
  let k = 0; CUTS.forEach((c, i) => { if (vid.currentTime >= c[0] - .15) k = i; });
  if (k === cur) return; cur = k;
  chip.classList.add('swap'); setTimeout(() => { chip.textContent = CUTS[k][1]; chip.classList.remove('swap'); }, 250);
});
if (RMo) { vid.removeAttribute('autoplay'); vid.pause(); vid.controls = true; }
const vio = new IntersectionObserver(es => es.forEach(e => { if (RMo) return; e.isIntersecting ? vid.play().catch(() => { }) : vid.pause(); }));
vio.observe(vid);

/* 7. reels from their grid (covers are their own; the Arabic on them is glossed in English) */
const REELS = [
  ['DVt10SjjZ2P', 'Nice try… but not today.', 'Our most watched one.'],
  ['DgXz9O-pdsZ', 'لحمة أو دجاج؟', 'Meat or chicken? The new burgers, cut in half.'],
  ['DgF1P3WN1YW', 'POV: your friend takes a break mid-rush', 'From the on-screen Arabic. Staff skit.'],
  ['DgLNROetiw4', 'How I peel my fruit', 'Unwrapping a burger from our paper.'],
  ['Dd4UzHGNhdf', 'Mistakes happen.', 'Out on the terrace.'],
  ['DNjFXAeMVsb', 'No need to order… we already know.', 'At the window.'],
  ['DdotSz8t4s6', 'From 1990 till now, the taste is the same', 'The family story, in Arabic.'],
  ['DfAD4drOIV2', 'Weather is bad, this chicken is great', 'The full spread.']
];
$('#reelrail').innerHTML = REELS.map(([c, t, s]) => `<a class="reel" href="https://www.instagram.com/p/${c}/" target="_blank" rel="noopener"><span class="reel-img"><img src="media/r/${c}.webp" alt="" width="420" height="560" loading="lazy"></span><p><b${/[؀-ۿ]/.test(t) ? ' lang="ar" dir="rtl"' : ''}>${UI.esc(t)}</b><span>${UI.esc(s)}</span></p></a>`).join('');

/* 8. links and page machinery */
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-dm]').forEach(a => a.href = 'https://ig.me/m/' + C.ig);
$$('[data-tiktok]').forEach(a => a.href = C.tiktok);
$$('[data-menu]').forEach(a => a.href = C.menuPdf);
UI.rail($('#facts'), $('#facts-dots'));
UI.rail($('#reelrail'), $('#reel-dots'));
UI.bar($('.bar'), '#closer, footer');
(() => {
  const n = $('[data-count]'); if (RMo) return;
  const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(), to = +n.dataset.count;
    const step = t => { const p = Math.min(1, (t - t0) / 1100); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
  io.observe(n);
})();
