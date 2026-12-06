/* Beirut Bowls. The engine (window.Prime) gives machinery; the ring, the choreography and the copy are this site's own. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const usd = v => '$' + (Math.round(v * 100) / 100).toString();
const short = n => n.replace(/ Bowl$/, '');

/* 1. the opening, on their sage: the rim line is drawn, BEIRUT drops into the bowl letter by letter, the two arcs close over it
   like a lid, "THE WORLD IN A BOWL" travels round the arc into place (the world turning), the bowl rocks once as it lands,
   pomegranate seeds fall in, a shine, then the curtain lifts and the logo flies to the top-left. */
const sign = $('#sign');
const CX = 199, CY = 195;   // centre of the logo's circle (from the arc bboxes in parts.json)
Sign.intro(sign, LOGO, {
  mount: { label: 'Beirut Bowls, the world in a bowl', glow: false },
  exit: 'lift',
  handoff: { at: 1.7, dur: .45 },
  beats: [
    { type: 'trace', target: 'bar', at: 0, dur: .3 },
    { type: 'fill', target: 'bar', at: .2, dur: .2 },
    { type: 'rise', target: 'beirut', at: .18, dur: .42, stagger: .06, dy: -46, ease: 'cubic-bezier(.3,1.35,.5,1)' },
    { type: 'trace', target: 'arcs', at: .45, dur: .55, stagger: .08 },
    { type: 'fill', target: 'arcs', at: .92, dur: .3 },
    { type: 'custom', at: .68, run(ctx, b) {            // the tagline orbits into place along the arc
      const L = ctx.pick('line'), swing = 1.15, dur = .55, st = .03;
      L.forEach((x, k) => {
        const bx = (x.p.bbox[0] + x.p.bbox[2]) / 2, by = (x.p.bbox[1] + x.p.bbox[3]) / 2, r = Math.hypot(bx - CX, by - CY), a = Math.atan2(by - CY, bx - CX);
        const kf = [0, .25, .5, .75, 1].map(t => { const e = 1 - Math.pow(1 - t, 3), ang = a - swing * (1 - e);
          return { opacity: t === 0 ? 0 : 1, translate: `${(CX + r * Math.cos(ang) - bx).toFixed(2)}px ${(CY + r * Math.sin(ang) - by).toFixed(2)}px`, rotate: `${((ang - a) * 57.3).toFixed(1)}deg`, offset: t }; });
        ctx.animate(x.g, kf, { at: b.at + k * st, dur, ease: 'linear' });
      });
      return b.at + (L.length - 1) * st + dur;
    } },
    { type: 'custom', at: .98, dur: .6, run(ctx, b) {     // the bowl rocks once as it lands
      ctx.animate(ctx.svg, [{ rotate: '0deg' }, { rotate: '-4.5deg', offset: .25 }, { rotate: '3deg', offset: .55 }, { rotate: '-1.2deg', offset: .8 }, { rotate: '0deg' }], { at: b.at, dur: b.dur, ease: 'ease-in-out' });
    } },
    { type: 'pop', target: 'tag', at: 1.0, dur: .4, from: .2 },
    { type: 'particles', shape: 'seed', count: 18, color: ['#760003', '#B01224', '#E53827'], from: 'line', angle: 90, spread: 36, speed: 46, gravity: 360, size: 6.5, life: .52, dur: .24, at: 1.0 },
    { type: 'sweep', at: 1.25, dur: .45 }
  ]
});

/* 2. the bag and the hand-offs: WhatsApp and a call are theirs (bio + menu page); the menu page takes orders too */
const order = Order.create({
  key: 'beirutbowlslb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone, url: C.orderUrl },
  greeting: 'Hi Beirut Bowls! I would like to order:',
  steps: [
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'when', title: 'Pickup or delivery', fields: [
      { name: 'mode', label: 'Pickup or delivery', type: 'choice', options: ['Pickup at Abraj Center', 'Delivery'], required: true, error: 'Choose pickup or delivery.' },
      { name: 'address', label: 'Area and address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address', error: 'Add your area and address.' },
      { name: 'note', label: 'Extras, things to leave out, a drink to make it a combo', msgLabel: 'Note', type: 'textarea' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
Order.ui(order, { labels: { url: 'Copy it and ' + C.orderLabel }, bagTitle: 'Your order', empty: 'Nothing here yet. Turn the ring and add a bowl.',
  note: 'Nothing is sent until you press send in WhatsApp. Delivery is charged by area and they confirm the total.' });
const menu = Menu.create($('#menu'), {
  items: C.menu, money: order.money, addLabel: 'Add to order',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, $('.bagbtn')); UI.toast(o.qty + ' x ' + item.name + ' added'); }
});
const byId = Object.fromEntries(C.menu.map(i => [i.id, i]));

/* 3. the world: a ring of their kitchens. Turn it and the bowl under it changes. */
const K = C.kitchens.map(([k, label]) => ({ k, label, items: C.menu.filter(i => i.cat === k) })).filter(x => x.items.length);
const N = K.length, STEP = 360 / N, ring = $('#ring'), world = $('#world');
ring.innerHTML = `<svg viewBox="0 0 560 560" aria-hidden="true"><defs><path id="rp" d="M280 34A246 246 0 1 1 279.99 34"/></defs>` +
  `<circle cx="280" cy="280" r="270"/><circle cx="280" cy="280" r="234"/>` +
  K.map((x, i) => `<text data-k="${i}"><textPath href="#rp" startOffset="${((i + .5) / N * 100).toFixed(3)}%" text-anchor="middle">${UI.esc(x.label)}</textPath></text>`).join('') +
  K.map((x, i) => { const a = (i / N) * 2 * Math.PI - Math.PI / 2; return `<ellipse class="seed" cx="${(280 + 252 * Math.cos(a)).toFixed(1)}" cy="${(280 + 252 * Math.sin(a)).toFixed(1)}" rx="5" ry="3" transform="rotate(${(i / N * 360 + 20).toFixed(0)} ${(280 + 252 * Math.cos(a)).toFixed(1)} ${(280 + 252 * Math.sin(a)).toFixed(1)})"/>`; }).join('') + `</svg>`;
const img = $('#shotImg'), rail = $('#rail');
let ki = Math.max(0, K.findIndex(x => x.k === 'lebanese')), turns = ki, cur = null, auto = null, touched = false;
const nums = { kcal: 0, protein: 0 };

function count(el, from, to) {
  if (RM || from === to) { el.textContent = to; return; }
  const t0 = performance.now(), d = 420;
  (function tick(t) { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(tick); })(t0);
}
function showBowl(it, dir = 0) {
  cur = it;
  $$('button', rail).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === it.id));
  const swap = () => {
    img.src = it.photo; img.alt = it.alt || it.name;
    if (!RM && dir !== null) img.animate([{ opacity: 0, translate: `${dir * 26}px 0`, rotate: `${dir * 7}deg`, scale: .94 }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const pre = new Image(); pre.onload = pre.onerror = swap; pre.src = it.photo;
  const flag = $('#flag'), tag = (it.tags || [])[0] || (it.cat === 'new' ? 'New' : '');
  flag.hidden = !tag; flag.textContent = tag;
  $('#bname').innerHTML = /Bowl$/.test(it.name) ? `${UI.esc(short(it.name))} <i>Bowl</i>` : UI.esc(it.name);
  $('#bdesc').textContent = it.desc || '';
  $('#stats').innerHTML =
    (it.kcal ? `<div><dt>Kcal</dt><dd data-n="kcal">${nums.kcal}</dd></div>` : `<div><dt>Kcal</dt><dd>&ndash;</dd></div>`) +
    (it.protein ? `<div><dt>Protein</dt><dd><span data-n="protein">${nums.protein}</span><small> g</small></dd></div>` : `<div><dt>Protein</dt><dd>&ndash;</dd></div>`) +
    `<div><dt>${it.large ? 'Regular / Large' : 'Price'}</dt><dd>${usd(it.price)}${it.large ? '<small> / ' + usd(it.large) + '</small>' : ''}</dd></div>`;
  ['kcal', 'protein'].forEach(n => { const el = $(`[data-n=${n}]`); if (el) count(el, nums[n], it[n]); nums[n] = it[n] || 0; });
  $('#addBtn').textContent = 'Add to order, ' + (it.large ? 'from ' : '') + usd(it.price);
}
function showKitchen(i, dir = 0, quiet) {
  ki = (i + N) % N;
  if (dir) turns += dir; else turns = ki + Math.round((turns - ki) / N) * N;
  ring.style.rotate = (-(turns + .5) * STEP) + 'deg';
  $$('text', ring).forEach(t => t.classList.toggle('on', +t.dataset.k === ki));
  const k = K[ki];
  $('#where').textContent = `${k.label === 'New' ? 'New on the menu' : k.label + ' kitchen'}, ${k.items.length} ${k.items.length === 1 ? 'bowl' : 'bowls'}`;
  rail.innerHTML = k.items.map(it => `<button type="button" data-id="${it.id}" aria-pressed="false"><img src="media/bowls/t/${it.id}.jpg" alt="" width="240" height="178" loading="lazy"><span>${UI.esc(short(it.name))}</span></button>`).join('');
  rail.scrollLeft = 0;
  showBowl(k.items[0], quiet ? null : (dir || 1));
}
const stopAuto = () => { touched = true; clearInterval(auto); auto = null; };
const turn = d => { stopAuto(); showKitchen(ki + d, d); };
$('#prevK').addEventListener('click', () => turn(-1));
$('#nextK').addEventListener('click', () => turn(1));
ring.addEventListener('click', e => { const t = e.target.closest('text'); if (!t) return; stopAuto(); let d = +t.dataset.k - ki; if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (d) showKitchen(+t.dataset.k, d); });
rail.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; stopAuto(); showBowl(byId[b.dataset.id], 0); });
$('#addBtn').addEventListener('click', e => { stopAuto(); menu.open(cur.id, e.currentTarget); });
world.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
{ // swipe the bowl sideways to turn the world
  const shot = $('#shot'); let x0 = null, y0 = 0;
  shot.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) turn(dx < 0 ? 1 : -1); });
  addEventListener('pointercancel', () => { x0 = null; });
  rail.addEventListener('pointerdown', stopAuto, { passive: true });
}
showKitchen(ki, 0, true);
/* it keeps turning on its own until someone touches it, and only while it is on screen */
function startAuto() { if (RM || touched || auto) return; auto = setInterval(() => { if (!document.hidden && onScreen) showKitchen(ki + 1, 1); }, 3400); }
let onScreen = true;
if ('IntersectionObserver' in window) new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }, { threshold: .35 }).observe(world);
const introDone = () => !document.documentElement.classList.contains('pr-intro');
(function wait() { introDone() ? setTimeout(startAuto, 900) : setTimeout(wait, 200); })();

/* 4. protein-packed, calorie counted: their menu's own numbers, sortable */
const counted = C.menu.filter(i => i.kcal && i.protein), maxP = Math.max(...counted.map(i => i.protein)), maxK = Math.max(...counted.map(i => i.kcal));
function rank(by) {
  const L = counted.slice().sort((a, b) => by === 'protein' ? b.protein - a.protein || a.kcal - b.kcal : a.kcal - b.kcal || b.protein - a.protein).slice(0, 6);
  $('#rank').innerHTML = L.map((it, i) => `<li><button type="button" data-id="${it.id}" style="--i:${i};--w:${Math.round(by === 'protein' ? it.protein / maxP * 100 : it.kcal / maxK * 100)}">` +
    `<img src="media/bowls/t/${it.id}.jpg" alt="" width="240" height="178" loading="lazy"><span><span class="n">${UI.esc(it.name)}</span><span class="m"><i></i></span></span>` +
    `<span class="v">${by === 'protein' ? it.protein + ' g' : it.kcal}<small>${by === 'protein' ? it.kcal + ' kcal' : it.protein + ' g protein'}</small></span></button></li>`).join('');
  $$('.sort button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === by));
}
$('.sort').addEventListener('click', e => { const b = e.target.closest('[data-sort]'); if (b) rank(b.dataset.sort); });
$('#rank').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) menu.open(b.dataset.id, b); });
rank('protein');

/* 5. cheesecake jars and drinks */
$('#jars').innerHTML = C.menu.filter(i => i.cat === 'desserts').map(it => `<button type="button" data-id="${it.id}"><img src="${it.photo}" alt="${UI.esc(it.name)} jar, photo from their menu" width="720" height="533" loading="lazy"><b>${UI.esc(it.name)}</b><span>${usd(it.price)}, add to order</span></button>`).join('');
$('#drinks').innerHTML = C.menu.filter(i => i.cat === 'drinks').map(it => `<li><button type="button" data-id="${it.id}" aria-label="Add ${UI.esc(it.name)}, ${usd(it.price)}"><span>${UI.esc(it.name)}</span><i>${usd(it.price)}</i></button></li>`).join('');
$$('#jars, #drinks').forEach(el => el.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) menu.open(b.dataset.id, b); }));

/* 6. open now (Beirut time), links */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$('#mapBtn').href = C.maps; $('#reelBtn').href = C.directionsReel;
document.addEventListener('click', e => {   // smooth scroll for in-page links only
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
});

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
