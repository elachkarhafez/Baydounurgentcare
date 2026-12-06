/* Chez Beyrouth. The page is their bio line, Dine • Chill • Celebrate, set in the three panes of the arched window
   in their logo: pick a pane and the green room under it, the photo rail and the menu all turn to that mood. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const ROOMS = ['dine', 'chill', 'celebrate'];
const state = { room: 'dine', cat: null, ready: false };
const money = p => '$' + (p % 1 ? p.toFixed(2) : p);
const byName = n => C.menu.find(i => i.n === n);
const img = (i, cls = '') => i && i.w ? `<img${cls ? ` class="${cls}"` : ''} src="media/menu/${i.id}.webp" alt="${esc(i.n)} at Chez Beyrouth" width="${i.w}" height="${i.h}" loading="lazy">` : `<span class="noimg" aria-hidden="true"></span>`;
const anim = (el, kf, o) => UI.RM() || !el.animate ? null : el.animate(kf, Object.assign({ duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }, o));

/* 1. the opening: the dome draws in coral, the lattice crosses it, warm lights drift up like their terrace strings,
   Chez is written by hand, BEYROUTH rises letter by letter, the welcome line follows, a light sweep, then the window
   splits open and the logo settles into the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#3B4B30', strokeWidth: 2.2 },
  exit: 'split',
  handoff: { at: 1.66, dur: .48 },
  beats: [
    { type: 'trace', target: 'dome', at: 0, dur: .5 },
    { type: 'fill', target: 'dome', at: .38, dur: .3 },
    { type: 'trace', target: 'lat', at: .2, dur: .45, stagger: .1 },
    { type: 'fill', target: 'lat', at: .58, dur: .25 },
    { type: 'particles', from: 'dome', shape: 'dot', count: 18, color: ['#E0CC88', '#E46F60', '#F1EEE7'], angle: -90, spread: 150, speed: 140, gravity: -20, size: 6, life: 1, at: .55, dur: .5, seed: 7 },
    { type: 'trace', target: 'chez', at: .66, dur: .5 },
    { type: 'fill', target: 'chez', at: 1.06, dur: .25 },
    { type: 'rise', target: 'word', at: .86, dur: .4, stagger: .05, dy: 46 },
    { type: 'rise', target: 'tag', at: 1.22, dur: .3, stagger: .018, dy: 16 },
    { type: 'sweep', at: 1.42, dur: .36 }
  ],
  onDone: () => { state.ready = true; }
});

/* 2. the three panes */
const room = $('#room'), body = $('#room-body'), arches = $$('.arch');
function key() {  // the coral bar on top of the room slides under the picked pane
  const a = $(`.arch[data-room="${state.room}"] .arch-ph`), r = room.getBoundingClientRect(), b = a.getBoundingClientRect();
  room.style.setProperty('--kx', (b.left - r.left) + 'px'); room.style.setProperty('--kw', b.width + 'px');
}
function feature(R) {
  const f = R.feature; if (!f) return '';
  return `<div class="offer"><img src="${f.img}" alt="${esc(f.alt)}" width="720" height="960" loading="lazy"><div>
    <small>${esc(f.tag)}</small><h3>${esc(f.title)}</h3><p class="price">${esc(f.price)}</p><p>${esc(f.note)}</p></div></div>`;
}
function paintRoom(k, animate) {
  const R = C.rooms[k];
  state.room = k;
  arches.forEach(a => { const on = a.dataset.room === k; a.setAttribute('aria-selected', on); a.tabIndex = on ? 0 : -1; });
  room.setAttribute('aria-labelledby', 'tab-' + k); room.dataset.room = k;
  const picks = R.picks.map(byName).filter(Boolean);
  body.innerHTML = `<div class="room-top"><div class="room-head"><p class="say">${esc(R.say)}</p><p class="room-text">${esc(R.text)}</p></div>${feature(R)}</div>
    <p class="rail-t">${esc(R.railTitle)}</p>
    <div class="rail" id="rail">${picks.map(i => `<button class="card" type="button" data-item="${i.id}" data-cat="${i.c}">${img(i)}<b>${esc(i.n)}</b><span>${money(i.p)}</span></button>`).join('')}</div>
    <div class="dots" id="rail-dots"></div>
    <p class="room-cta"><a class="btn btn-cream" href="#menu-sec" data-go-menu="${k}">${esc(R.go)}</a><a class="btn btn-ghost" href="${C.bookUrl}" target="_blank" rel="noopener">Book a table</a></p>`;
  UI.rail($('#rail'), $('#rail-dots'));
  key();
  if (animate) {
    anim(body.querySelector('.say'), [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 460 });
    anim(body.querySelector('.room-text'), [{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { delay: 70 });
    const off = body.querySelector('.offer'); off && anim(off, [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { delay: 120 });
    $$('.card', body).forEach((c, i) => anim(c, [{ opacity: 0, translate: '26px 0' }, { opacity: 1, translate: '0 0' }], { delay: 160 + i * 55, duration: 480 }));
    anim(room, [{ backgroundColor: '#3B4B30' }, { backgroundColor: '#0C4822' }], { duration: 500, fill: 'none' });
  }
}
arches.forEach((a, i) => {
  a.addEventListener('click', () => { if (state.room !== a.dataset.room) { paintRoom(a.dataset.room, true); paintMenu(a.dataset.room, null, false); } });
  a.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); const n = arches[(i + d + 3) % 3]; n.focus(); n.click();
  });
});
addEventListener('resize', key);

/* 3. the menu, split the same three ways */
const chips = $('#chips'), rows = $('#rows'), offerBox = $('#menu-offer'), pills = $$('.pills button');
function paintMenu(k, cat, animate) {
  const cats = C.cats.filter(c => c[2] === k);
  state.cat = cat && cats.some(c => c[0] === cat) ? cat : cats[0][0];
  pills.forEach(p => p.setAttribute('aria-pressed', p.dataset.room === k));
  chips.innerHTML = cats.map(([id, label]) => `<button type="button" role="tab" data-cat="${id}" aria-selected="${id === state.cat}" aria-controls="rows">${esc(label)}</button>`).join('');
  const set = C.rooms.celebrate.offer;
  offerBox.innerHTML = state.cat === 'leb' ? `<p class="set"><b>${esc(set.title)}, ${esc(set.price)}</b><span>${esc(set.note)}</span></p>` : '';
  const list = C.menu.filter(i => i.c === state.cat);
  rows.innerHTML = list.map(i => `<li><button class="row" type="button" data-item="${i.id}" data-cat="${i.c}">${img(i)}<span><b>${esc(i.n)}</b>${i.d ? `<small>${esc(i.d)}</small>` : ''}</span><span class="p">${money(i.p)}</span></button></li>`).join('');
  if (animate !== false) $$('.row', rows).slice(0, 8).forEach((r, i) => anim(r, [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { delay: i * 35, duration: 340 }));
  const on = chips.querySelector('[aria-selected="true"]'); on && chips.scrollTo({ left: on.offsetLeft - 16, behavior: 'auto' });
}
pills.forEach(p => p.addEventListener('click', () => { paintMenu(p.dataset.room); if (state.room !== p.dataset.room) paintRoom(p.dataset.room, false); }));
chips.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) paintMenu(state.room, b.dataset.cat); });

/* 4. one dish, up close */
const sheetEl = $('#item-sheet'), sh = UI.sheet(sheetEl);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-item]'); if (!b) return;
  const i = C.menu.find(x => x.id == b.dataset.item && x.c === b.dataset.cat) || C.menu.find(x => x.id == b.dataset.item);
  $('#is-h').textContent = i.n;
  $('#is-body').innerHTML = `${i.w ? `<img src="media/menu/${i.id}.webp" alt="${esc(i.n)} at Chez Beyrouth" width="${i.w}" height="${i.h}">` : ''}
    <p class="p">${money(i.p)}</p>${i.d ? `<p>${esc(i.d)}</p>` : ''}
    <a class="btn" href="${C.bookUrl}" target="_blank" rel="noopener">Book a table</a>`;
  sh.open(b);
});

/* 5. links into the page scroll smoothly (done here, not in CSS) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = $(a.getAttribute('href') === '#top' ? 'body' : a.getAttribute('href')); if (!t) return;
  if (a.dataset.goMenu) paintMenu(a.dataset.goMenu);
  e.preventDefault();
  const y = a.getAttribute('href') === '#top' ? 0 : t.getBoundingClientRect().top + scrollY - ($('.nav').offsetHeight || 0);
  scrollTo({ top: y, behavior: UI.RM() ? 'auto' : 'smooth' });
});

/* 6. open now, in Beirut time, and the page bits */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
paintRoom('dine', false);
paintMenu('dine', null, false);
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
