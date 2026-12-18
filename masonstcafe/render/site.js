/* Mason St. Cafe. The storefront at night: the sign lights up, the windows glow with what's on the counter,
   and each window opens onto that part of the menu. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const money = n => '$' + (n % 1 ? n.toFixed(2) : n);
const img = k => 'media/p/' + k + '.webp';
const items = C.menu.map(([cat, name, price, desc, fav]) => ({ cat, name, price, desc: desc || '', fav: !!fav }));
const catName = Object.fromEntries(C.cats.map(([id, n]) => [id, n]));

$$('[data-maps]').forEach(a => a.href = C.maps);

/* ---------- the windows ---------- */
const street = $('.street'), front = $('#front'), win = $('#windows');
win.innerHTML = C.windows.map((w, i) => `<div role="listitem"><button type="button" class="pane" data-win="${i}" aria-label="Look in the ${esc(w.label)} window">
  ${w.id === 'coffee' ? '<span class="steam" aria-hidden="true"><span style="--d:0s;--x:-6px"></span><span style="--d:1.1s;--x:5px"></span><span style="--d:2.1s;--x:-2px"></span></span>' : ''}
  <span class="glass">${w.photos.map(([k, alt], j) => `<img src="${img(k)}" alt="${j ? '' : esc(alt)}" width="640" height="960" ${j ? 'loading="lazy"' : ''} class="${j ? '' : 'on'}" decoding="async">`).join('')}</span>
  <span class="lbl">${esc(w.label)}<i aria-hidden="true">›</i></span></button></div>`).join('');
const panes = $$('.pane', win);
$('.lights').innerHTML = Array.from({ length: 13 }, (_, i) => `<b style="left:${(i + .5) / 13 * 100}%;--d:${(i * .37 % 2).toFixed(2)}s"></b>`).join('');

/* photos inside each window take turns, staggered, only while the street is on screen */
let onScreen = true, step = 0;
new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(street);
if (!RM()) setInterval(() => {
  if (!onScreen || document.hidden || front.classList.contains('zoom')) return;
  const p = panes[step++ % panes.length], ims = $$('img', p);
  if (ims.length < 2) return;
  const k = ims.findIndex(x => x.classList.contains('on'));
  ims[k].classList.remove('on'); ims[(k + 1) % ims.length].classList.add('on');
}, 1700);

/* show the trick once: the windows light up in turn, like someone walking past them */
function walkPast() {
  if (RM()) return;
  panes.forEach((p, i) => setTimeout(() => { p.classList.add('hint'); setTimeout(() => p.classList.remove('hint'), 650); }, 350 + i * 420));
}

/* ---------- the opening: their backlit sign switching on ---------- */
const signEl = $('#sign');
let live = null, state = Hours.openNow(C.hours, C.tz, C.holidays);
Sign.intro(signEl, LOGO, {
  key: 'pr:masonstcafe',
  mount: { label: C.name, colors: { mason: '#f6dfae', street: '#f6dfae', script: '#f6dfae' }, glowColors: { mason: '#e8a95a', street: '#e8a95a', script: '#e8a95a' }, hotColor: '#fff4dc', strokeColor: '#e8c689' },
  exit: 'split',
  handoff: { at: 2.0, dur: .5 },
  beats: [
    { type: 'trace', target: 'mason', at: 0, dur: .6, stagger: .07, order: 'x' },
    { type: 'ignite', target: 'mason', at: .55, stagger: .08, order: 'x' },
    { type: 'fill', target: 'mason', at: .6, stagger: .06, order: 'x' },
    { type: 'rise', target: 'street', at: .95, stagger: .08 },
    { type: 'ignite', target: 'street', at: 1.05 },
    { type: 'trace', target: 'script', at: .95, dur: .75 },
    { type: 'fill', target: 'script', at: 1.55 },
    { type: 'ignite', target: 'script', at: 1.5 },
    { type: 'stutter', target: 'o', at: 1.75 },
    { type: 'particles', from: 'script', shape: 'steam', count: 14, color: ['#f3e4d2', '#e8c689'], angle: -90, spread: 34, speed: .6, life: 1.4, dur: .8, at: 1.15, opacity: .7 },
    { type: 'sweep', at: 1.7 }
  ],
  onDone: () => {
    live = Sign.live(signEl, { flicker: true, flickerParts: 'mason', label: 'Mason St. Cafe sign. Tap to switch it off and on' });
    applyHours();
    walkPast();
  }
});

/* open or closed right now, in Dearborn: the sign and the window lights follow the real hours */
function applyHours() {
  $$('[data-open-now]').forEach(el => { el.textContent = state.text; });
  $$('.openpill, .now').forEach(el => el.classList.toggle('is-open', state.open));
  street.classList.toggle('closed', !state.open);
  if (live) live.set(state.open);
}
Hours.live(s => { state = s; applyHours(); }, C.hours, C.tz, C.holidays);
signEl.addEventListener('sign', e => street.classList.toggle('closed', !e.detail.on));

/* ---------- step inside: the window opens onto that part of the menu ---------- */
const inside = $('#inside');
const sheet = UI.sheet(inside, { focus: '.pr-x', onClose: () => front.classList.remove('zoom') });
const rowsHTML = (list, d0 = 0) => list.map((it, i) => `<div class="row" style="--d:${(d0 + i * .035).toFixed(3)}s"><div class="top"><span class="nm">${esc(it.name)}${it.fav ? ' <span class="star" title="Café favorite">★</span>' : ''}</span><span class="pr">${money(it.price)}</span></div>${it.desc ? `<p class="ds">${esc(it.desc)}</p>` : ''}</div>`).join('');
function openWindow(i, btn) {
  const w = C.windows[i];
  $('#inside-h').textContent = w.label;
  $('#insiderail').innerHTML = w.photos.map(([k, alt]) => `<figure><img src="${img(k)}" alt="${esc(alt)}" width="640" height="960"></figure>`).join('');
  $('#insidelist').innerHTML = w.cats.map(c => `<div class="grp"><h3>${esc(catName[c])}</h3>${rowsHTML(items.filter(x => x.cat === c), .1)}</div>`).join('');
  inside.scrollTop = 0;
  if (RM()) { sheet.open(btn); return; }
  const f = front.getBoundingClientRect(), r = btn.getBoundingClientRect(), s = 2.3;
  const dx = r.left + r.width / 2 - (f.left + f.width / 2), dy = r.top + r.height / 2 - (f.top + f.height / 2);
  front.style.setProperty('--s', s); front.style.setProperty('--tx', (-dx * s) + 'px'); front.style.setProperty('--ty', (-dy * s) + 'px');
  front.classList.add('zoom');
  setTimeout(() => sheet.open(btn), 380);
}
panes.forEach(p => p.addEventListener('click', () => openWindow(+p.dataset.win, p)));
$$('#inside [data-close][href]').forEach(a => a.addEventListener('click', () => setTimeout(() => $('#menu').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }), 60)));

/* ---------- the menu board ---------- */
let side = 'food', cat = 'bagels';
function drawChips() {
  const cs = C.cats.filter(c => c[2] === side);
  $('#chips').innerHTML = cs.map(([id, n]) => `<button type="button" aria-pressed="${id === cat}" data-cat="${id}">${esc(n)}</button>`).join('');
}
function drawMenu() {
  $('#menulist').innerHTML = `<div class="grp"><h3>${esc(catName[cat])}</h3>${rowsHTML(items.filter(x => x.cat === cat))}</div>`;
}
$$('[data-side]').forEach(b => b.addEventListener('click', () => {
  side = b.dataset.side; cat = C.cats.find(c => c[2] === side)[0];
  $$('[data-side]').forEach(x => x.setAttribute('aria-selected', x === b));
  drawChips(); drawMenu();
}));
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  cat = b.dataset.cat; drawChips(); drawMenu();
});
drawChips(); drawMenu();

/* ---------- poster hours + visit ---------- */
const H12 = t => { let [h, m] = t.split(':').map(Number); const ap = h < 12 ? ' AM' : ' PM'; h = h % 12 || 12; return h + (m ? ':' + String(m).padStart(2, '0') : '') + ap; };
const todayKey = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: C.tz }).format(new Date()).toLowerCase().slice(0, 3);
const groups = [['Mon–Thu', ['mon', 'tue', 'wed', 'thu']], ['Fri', ['fri']], ['Sat', ['sat']], ['Sun', ['sun']]];
$('#phours').innerHTML = groups.map(([l, ks]) => { const h = C.hours[ks[0]]; return `<li${ks.includes(todayKey) ? ' aria-current="date"' : ''}><span>${l}</span><span>${H12(h[0]).replace(' ', '')}–${H12(h[1]).replace(' ', '')}</span></li>`; }).join('');
$('#week').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('');

/* ---------- off the counter ---------- */
const CARDS = [
  ['combo', 'The lunch combo', 'A pressed sandwich and an iced latte. Our favorite way to do lunch.', 'Pressed sandwich and an iced latte in a Mason St. cup'],
  ['trio', 'House specials', 'Tiramisu, matcha and cinnamon, all $7.50.', 'Three house special drinks from above'],
  ['tiracup', 'Tiramisu Latte', 'Cocoa on top, in the Mason St. cup.', 'Tiramisu Latte in a Mason St. cup'],
  ['bec', 'B.E.C. Bagel', 'Soft scrambled eggs, bacon, sharp cheddar, chipotle aioli.', 'B.E.C. bagel sandwich'],
  ['lox', 'Lox Bagel', 'Smoked salmon, onion and chive cream cheese, fresh dill.', 'Open-faced lox bagel halves'],
  ['burrito', 'Early Bird Burrito', 'Eggs, turkey bacon, crispy potato, hot honey harissa aioli.', 'Breakfast burrito cut in half'],
  ['strawm', 'Strawberry Matcha', 'One of our house specials.', 'Strawberry Matcha drinks'],
  ['stack', 'Baked fresh daily', 'Grab a Baker’s Dozen with two cups of cream cheese.', 'A stack of sesame bagels']
];
$('#rail').innerHTML = CARDS.map(([k, t, p, alt]) => `<figure class="card"><div class="ph"><img src="${img(k)}" alt="${esc(alt)}" loading="lazy" width="640" height="960"></div><p><b>${esc(t)}</b>${esc(p)}</p></figure>`).join('');
UI.rail($('#rail'), $('#dots'));

/* ---------- torn paper edges, drawn once per piece ---------- */
$$('.torn').forEach((el, n) => {
  let s = 1234 + n * 77; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pts = [], N = 34, j = a => (r() * a).toFixed(1);
  for (let i = 0; i <= N; i++) pts.push(`${(i / N * 100).toFixed(2)}% ${j(7)}px`);
  for (let i = 1; i < 22; i++) pts.push(`calc(100% - ${j(6)}px) ${(i / 22 * 100).toFixed(2)}%`);
  for (let i = N; i >= 0; i--) pts.push(`${(i / N * 100).toFixed(2)}% calc(100% - ${j(8)}px)`);
  for (let i = 21; i > 0; i--) pts.push(`${j(6)}px ${(i / 22 * 100).toFixed(2)}%`);
  el.style.clipPath = `polygon(${pts.join(',')})`;
});

UI.bar($('.bar'), '#closer, footer');
UI.reveal();
