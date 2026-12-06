/* Furn Beaino: the page is their December advent building. Each lit window is one of the Christmases they posted
   (Dec 1 1975 to Dec 5 1983), and each opens onto that reel's scene and the item from it on their real menu. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM();
const LOGO = /*PARTS*/;
const ORDER = 'https://order.furnbeaino.com/';

/* real menu, Lebanon prices in USD, from order.furnbeaino.com (weevi API behind the order page) */
const MENU = /*MENU*/;
const CATS = [['manakish', 'Manakish'], ['wraps', 'Wraps'], ['deals', 'Value meals'], ['pizza', 'Pizza'], ['salads', 'Salads'], ['sides', 'On the side'], ['desserts', 'Desserts'], ['drinks', 'Drinks']];
const byId = id => MENU.items.find(i => i.id === id);
const money = n => '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
const catUrl = c => ORDER + MENU.catUrl[c];

/* 1. the opening: an oven door glows and drops open, steam rises, the four lines slide out like trays,
   the wordmark rises letter by letter, the red tittle drops onto the i, a shine crosses, then it flies to the nav */
const sign = $('#sign');
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
Sign.intro(sign, LOGO, {
  mount: { label: 'Furn Beaino', glow: false, strokeWidth: 1.6 },
  exit: 'lift',
  handoff: { at: 1.98, dur: .5 },
  stageWidth: Math.min(innerWidth * .8, 460),
  beats: [
    { type: 'custom', at: 0, run(c) {
      // the oven: drawn behind the logo, centred on the four lines
      const svg = c.svg, first = svg.querySelector('.pr-part');
      const g = mk('g', {}), cx = 202, cy = 100;
      svg.insertBefore(g, first); c.temp(g);
      const grad = mk('radialGradient', { id: 'fbGlow' }, svg.querySelector('defs'));
      [[0, '#FFE58A', 1], [.55, '#F2782B', .9], [1, '#A61C20', 0]].forEach(([o, col, a]) => mk('stop', { offset: o, 'stop-color': col, 'stop-opacity': a }, grad));
      c.temp(grad);
      const halo = mk('circle', { cx, cy, r: 120, fill: 'url(#fbGlow)', opacity: 0 }, g);
      const body = mk('rect', { x: cx - 78, y: cy - 62, width: 156, height: 124, rx: 22, fill: '#7E1417', stroke: '#250C06', 'stroke-width': 2 }, g);
      const mouth = mk('rect', { x: cx - 66, y: cy - 50, width: 132, height: 100, rx: 12, fill: '#3A0D0B' }, g);
      const fire = mk('rect', { x: cx - 66, y: cy - 50, width: 132, height: 100, rx: 12, fill: 'url(#fbGlow)', opacity: 0 }, g);
      const door = mk('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, g);
      mk('rect', { x: cx - 70, y: cy - 54, width: 140, height: 108, rx: 14, fill: '#A61C20', stroke: '#250C06', 'stroke-width': 2 }, door);
      const win = mk('rect', { x: cx - 50, y: cy - 38, width: 100, height: 56, rx: 8, fill: '#3A0D0B', stroke: '#250C06', 'stroke-width': 1.5 }, door);
      mk('rect', { x: cx - 40, y: cy + 30, width: 80, height: 9, rx: 4.5, fill: '#FAE9D8', stroke: '#250C06', 'stroke-width': 1 }, door);
      c.animate(g, [{ opacity: 0, transform: 'translateY(6px) scale(.9)' }, { opacity: 1, transform: 'none' }], { at: 0, dur: .3 });
      c.animate(win, [{ fill: '#3A0D0B' }, { fill: '#F2782B' }, { fill: '#FFD27A' }], { at: .1, dur: .45, ease: 'ease-in' });
      c.animate(halo, [{ opacity: 0 }, { opacity: .9 }, { opacity: .55 }], { at: .25, dur: .9 });
      c.animate(door, [{ transform: 'perspective(160px) rotateX(0deg)' }, { transform: 'perspective(160px) rotateX(-84deg)' }], { at: .5, dur: .42, ease: 'cubic-bezier(.5,0,.3,1.2)' });
      c.animate(fire, [{ opacity: 0 }, { opacity: 1 }], { at: .55, dur: .3 });
      // the oven folds away as the trays come out
      c.animate(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.92)' }], { at: 1.02, dur: .38, ease: 'ease-in' });
      c.animate(body, [{ transform: 'none' }, { transform: 'scale(1.04)' }], { at: .5, dur: .2 });
      return 1.8;
    } },
    { type: 'particles', from: [202, 66], shape: 'steam', count: 16, color: ['#ffffff', '#FFE7CF'], at: .6, dur: .8, opacity: .8, size: 12, speed: 60, spread: 70 },
    { type: 'custom', at: .8, run(c) {
      // the four lines slide out of the oven like trays, one after another
      c.pick('mark').forEach((x, k) => c.animate(x.g, [{ transform: 'translateX(150px) scaleX(.3)', opacity: 0 }, { transform: 'translateX(-5px) scaleX(1.03)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { at: .82 + k * .09, dur: .5, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return 1.5;
    } },
    { type: 'rise', target: ['fu', 'r', 'n1'], at: 1.12, stagger: .05, dy: 18 },
    { type: 'rise', target: ['b', 'e', 'a', 'i', 'n2', 'o'], at: 1.27, stagger: .055, dy: 22 },
    { type: 'custom', at: 1.6, run(c) {
      const d = c.S.parts.dot.g;
      c.animate(d, [{ transform: 'translateY(-44px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: .55 }, { transform: 'translateY(-7px)', offset: .75 }, { transform: 'none', opacity: 1 }], { at: 1.6, dur: .42, ease: 'ease-in' });
      return 2.02;
    } },
    { type: 'particles', from: 'dot', shape: 'crumb', count: 8, color: ['#D5A07D', '#A61C20'], at: 1.84, dur: .05, size: 2.4, speed: 60 },
    { type: 'sweep', at: 1.7, dur: .5 }
  ]
});

/* 2. string lights in the hero */
(() => {
  const g = $('.lights .bulbs'), path = $('.lights path');
  if (!g || !path.getTotalLength) return;
  const L = path.getTotalLength(), n = 16;
  for (let i = 1; i < n; i++) {
    const p = path.getPointAtLength(L * i / n);
    const c = mk('circle', { cx: p.x.toFixed(1), cy: (p.y + 4).toFixed(1), r: 3.4 }, g);
    c.style.setProperty('--dl', (i % 4) * .55 + 's');
  }
})();

/* 3. the hero reel only plays while it's on screen */
const herov = $('#herov');
if (RM) { herov.removeAttribute('autoplay'); herov.pause(); }
else new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? herov.play().catch(() => { }) : herov.pause()), { threshold: .2 }).observe(herov);

/* 4. the advent building */
const STORIES = {
  1: { date: 'Dec 1, 1975', line: 'The simplest moments make the sweetest memories', cap: 'An old radio, a bottle of fresh yogurt, and Grandpa’s favorite lahm bi ajin. Our Christmas story begins with the simple pleasures of 1975.', items: ['lahm-baajin', 'homemade-yogurt'], cat: 'manakish', clip: 'y1975', post: 'DgZnBF8tIvP' },
  2: { date: 'Dec 2, 1977', line: 'Good food and old friends never go out of style', cap: 'A game of tawle, freshly baked manakish, and conversations that lasted all morning. Christmas was warmer in the company of old friends.', items: ['zaatar', 'cheese'], cat: 'manakish', clip: 'y1977', post: 'DgcCuzitOmI' },
  3: { date: 'Dec 3, 1979', line: 'Grandma always made Christmas feel a little warmer', cap: 'Gathered around Grandma, listening to her stories and sharing our favorite bites. Those were the Christmas moments we wished would never end.', items: ['manakish-fiesta'], cat: 'deals', clip: 'y1979', post: 'DgelN8LNgfj' },
  4: { date: 'Dec 4, 1981', line: 'A little warmth in the middle of an ordinary day', cap: 'Amid the busy streets of Beirut, a warm mankousheh and a cup of tea made even the coldest December mornings a little brighter.', items: ['zaatar-cheese'], pick: 'Our pick for a cold morning', cat: 'manakish', clip: 'y1981', post: 'DghQzoWxFNG' },
  5: { date: 'Dec 5, 1983', line: 'The best Christmas gifts were the moments we shared', cap: 'Matching pjs, presents under the tree, and a cheese mankousheh to share.', items: ['cheese'], cat: 'manakish', clip: 'y1983', post: 'Dgj0uqwx1al' }
};
const YEARS = { 1: 1975, 2: 1977, 3: 1979, 4: 1981, 5: 1983 };
const grid = $('#grid');
grid.innerHTML = Array.from({ length: 25 }, (_, k) => {
  const n = k + 1, lit = !!STORIES[n];
  return `<div role="listitem"><button type="button" class="win${lit ? ' lit' : ''}" data-n="${n}" aria-label="${lit ? 'Window ' + n + ', ' + STORIES[n].date + '. Open it' : 'Window ' + n + ', still shut'}">
    <svg class="gar" viewBox="0 0 220 70" aria-hidden="true"><use href="#garland"/></svg>
    <span class="frame"><span class="glass"></span><span class="sh l"></span><span class="sh r"></span><span class="num">${n}</span>${lit ? `<span class="wy">${YEARS[n]}</span>` : ''}</span>
    <span class="sill"></span></button></div>`;
}).join('');
// roof tiles and awning stripes, drawn once
(() => {
  const t = $('.roof .tiles'); let d = '';
  for (let y = 18; y <= 46; y += 14) for (let x = 14 - (y % 28 ? 10 : 0); x < 400; x += 20) d += `M${x} ${y} q10 -10 20 0 `;
  mk('path', { d }, t);
  const s = $('.awning .stripes');
  for (let x = 0, k = 0; x < 400; x += 20, k++) mk('rect', { x, y: 0, width: 20, height: 30, fill: k % 2 ? '#fff' : '#CE1B16' }, s);
})();

const sheetEl = $('#storysheet'), sheet = UI.sheet(sheetEl, { focus: '#st-next', onClose: () => { $('#st-v').pause(); } });
let current = 0;
function fill(n) {
  const s = STORIES[n]; current = n;
  $('#st-date').textContent = s.date;
  $('#st-line').textContent = s.line;
  $('#st-cap').textContent = s.cap;
  const v = $('#st-v');
  v.poster = 'media/v/' + s.clip + '.webp';
  v.src = 'media/v/' + s.clip + '.mp4';
  v.setAttribute('aria-label', 'Scene from their ' + s.date + ' reel');
  if (!RM) v.play().catch(() => { });
  $('#st-items').innerHTML = (s.pick ? `<p class="small">${s.pick}</p>` : '') + s.items.map(byId).filter(Boolean).map(it =>
    `<a class="st-item" href="${catUrl(it.cat)}" target="_blank" rel="noopener">${it.photo ? `<img src="${it.photo}" alt="" width="72" height="54">` : '<span></span>'}<span><b>${UI.esc(it.name)}</b><small>${UI.esc(it.desc.split('.')[0])}</small></span><span class="pr">${money(it.price)}</span></a>`).join('');
  const first = byId(s.items[0]);
  $('#st-order').href = catUrl(s.cat);
  $('#st-order').textContent = first ? 'Order the ' + first.name.toLowerCase() : 'Order online';
  $('#st-ig').href = 'https://www.instagram.com/p/' + s.post + '/';
  const next = STORIES[n + 1] ? n + 1 : 1;
  $('#st-next').textContent = 'Open window ' + next;
  $('#st-next').dataset.n = next;
}
function openWin(btn, auto) {
  const n = +btn.dataset.n;
  if (!STORIES[n]) {
    btn.classList.remove('shut'); void btn.offsetWidth; btn.classList.add('shut');
    UI.toast('Window ' + n + ' is still shut. It opens on @furnbeaino.');
    return;
  }
  const was = btn.classList.contains('open');
  btn.classList.add('open');
  if (auto) return;
  fill(n);
  setTimeout(() => sheet.open(btn), was || RM ? 0 : 520);
}
grid.addEventListener('click', e => { const b = e.target.closest('.win'); if (b) openWin(b); });
$('#st-next').addEventListener('click', () => {
  const n = +$('#st-next').dataset.n, b = $(`.win[data-n="${n}"]`);
  b.classList.add('open'); fill(n);
});
// the building teaches itself: when it comes into view, window 1 swings open on its own
const facade = $('.facade');
new IntersectionObserver((es, io) => es.forEach(e => {
  if (!e.isIntersecting) return; io.disconnect();
  const w1 = $('.win[data-n="1"]');
  setTimeout(() => openWin(w1, true), RM ? 0 : 700);
}), { threshold: .45 }).observe(facade);

/* 5. four lines grow when they come into view */
const pill = $('#pillars');
$$('#pillars li').forEach((li, k) => li.style.setProperty('--d', k * .14 + 's'));
new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { pill.classList.add('in'); io.disconnect(); } }), { threshold: .4 }).observe(pill);

/* 6. years rail */
UI.rail($('#years'), $('#years-dots'));

/* 7. menu tabs and rail */
const tabs = $('#tabs'), mrail = $('#mrail');
tabs.innerHTML = CATS.map(([id, label], k) => `<button class="tab" role="tab" type="button" data-cat="${id}" aria-selected="${k === 0}">${label}</button>`).join('');
let railCtl;
function showCat(cat) {
  $$('.tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.cat === cat));
  const items = MENU.items.filter(i => i.cat === cat), url = catUrl(cat);
  if (cat === 'drinks') {
    mrail.innerHTML = `<div class="mrows">${items.map(i => `<a class="mrow" href="${url}" target="_blank" rel="noopener"><span>${UI.esc(i.name)}</span><b>${money(i.price)}</b></a>`).join('')}</div>`;
  } else {
    mrail.innerHTML = items.map((i, k) => `<a class="mcard" href="${url}" target="_blank" rel="noopener" style="--d:${Math.min(k, 4) * .06}s">
      <img src="${i.photo}" alt="${UI.esc(i.name)} from Furn Beaino" width="480" height="360" loading="lazy">
      <span class="mt"><h3>${UI.esc(i.name)}</h3><p>${UI.esc(i.desc)}</p><span class="pr">${money(i.price)}</span></span></a>`).join('');
  }
  mrail.scrollLeft = 0;
  railCtl = UI.rail(mrail, $('#mrail-dots'));
  const label = CATS.find(c => c[0] === cat)[1];
  $('#menu-go').href = url;
  $('#menu-go').textContent = 'Order ' + label.toLowerCase();
}
tabs.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) showCat(t.dataset.cat); });
tabs.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const all = $$('.tab', tabs), i = all.indexOf(document.activeElement), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
  all[j].focus(); showCat(all[j].dataset.cat);
});
showCat('manakish');

/* 8. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
// fallback so nothing stays hidden if an observer misses (fast flings, tall blocks)
const sweepReveal = () => $$('[data-reveal]:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .98) el.classList.add('in'); });
addEventListener('scroll', () => requestAnimationFrame(sweepReveal), { passive: true });
setTimeout(sweepReveal, 1200);
