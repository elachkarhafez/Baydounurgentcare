/* Coucou: the page is their pink star placemat, and the week is a row of little doors you open (coucou = peekaboo). */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const STAR = '<svg viewBox="0 0 10 18" aria-hidden="true"><path fill="currentColor" d="M5 0c.4 5.6 1.4 8.1 5 9-3.6.9-4.6 3.4-5 9-.4-5.6-1.4-8.1-5-9 3.6-.9 4.6-3.4 5-9z"/></svg>';
const state = { day: null, seen: false };

/* Beirut weekday */
const todayKey = (() => {
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'short' }).format(new Date()).toLowerCase().slice(0, 3);
  return KEYS.includes(wd) ? wd : 'tue';
})();

/* 1. the opening: their sparkle pops in first, the top COU draws and fills, the second COU peeks up from below it
   ("coucou!"), the little sparks inside the Cs blink on with a puff of stars, a light sweeps, and the logo lands in the seal */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#fff', strokeWidth: 6 },
  exit: 'lift',
  handoff: { at: 1.58, dur: .5 },
  beats: [
    { type: 'pop', target: 'star', at: 0, dur: .42, from: 0, over: 1.35 },
    { type: 'particles', from: 'star', shape: 'star', count: 14, color: ['#fff', '#d8b0b6', '#fdf0f0'], spread: 360, speed: 380, gravity: 0, size: 34, life: .6, at: .12, dur: .1, seed: 3 },
    { type: 'trace', target: 'row1', at: .18, dur: .55, stagger: .08 },
    { type: 'fill', target: 'row1', at: .62, stagger: .06, dur: .25 },
    { type: 'rise', target: 'row2', at: .82, dur: .42, stagger: .08, dy: 150 },
    { type: 'pop', target: 'sparks', at: 1.2, dur: .3, stagger: .08, from: 0, over: 1.8 },
    { type: 'particles', from: 'sparks', shape: 'star', count: 8, color: ['#fff', '#d8b0b6'], spread: 360, speed: 260, gravity: 0, size: 16, life: .45, at: 1.24, dur: .1, seed: 9 },
    { type: 'sweep', at: 1.22, dur: .36 }
  ],
  onDone: () => { state.introDone = true; maybeOpenToday(); }
});

/* 2. the week: seven arched doors; today's opens by itself when you reach it */
const doors = $('.doors'), panel = $('#day-panel');
doors.innerHTML = KEYS.map(k => {
  const d = C.days[k], closed = !C.hours[k];
  return `<button class="door${k === todayKey ? ' is-today' : ''}${closed ? ' is-closed' : ''}" type="button" role="tab" id="door-${k}" data-day="${k}" aria-selected="false" aria-controls="day-panel" aria-label="${d.name}${k === todayKey ? ', today' : ''}${closed ? ', closed' : ''}">
    <span class="inside" aria-hidden="true">${STAR}${closed ? 'closed' : 'coucou'}</span>
    <span class="leaf" aria-hidden="true">${STAR}<b>${d.name.slice(0, 3)}</b><i></i></span></button>`;
}).join('');

const telBtn = (label, cls = '') => `<a class="btn ${cls}" href="tel:${C.phone}">${esc(label)}</a>`;
const extras = {
  book: () => telBtn('Reserve on ' + C.phoneLabel) + `<a class="btn ghost" href="${C.booking}" target="_blank" rel="noopener">Book on Dinesty</a>`,
  dclub: () => `<a class="btn ghost" href="#kids">More on the playground</a>`,
  nuit: () => `<a class="btn ghost" href="https://www.instagram.com/coucou.lanuit/" target="_blank" rel="noopener">See @coucou.lanuit</a>`
};
function show(k, focus) {
  const d = C.days[k];
  state.day = k;
  $$('.door', doors).forEach(b => {
    const on = b.dataset.day === k;
    b.classList.toggle('is-ajar', on);
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  const when = k === todayKey ? 'Today, ' + d.name : d.name;
  const hrs = C.hours[k] ? '8 AM to midnight' : 'Closed';
  if (!C.hours[k]) {
    panel.className = 'panel closed';
    panel.innerHTML = `${STAR}<div><p class="day">${esc(when)}</p><h3>${esc(d.title)}</h3>${d.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
  } else {
    panel.className = 'panel' + (d.poster ? ' poster' : '');
    const cta = d.extra && extras[d.extra] ? extras[d.extra]() : telBtn('Book a table: ' + C.phoneLabel);
    panel.innerHTML = `<figure class="pic"><img src="media/${d.photo}.jpg" alt="${esc(d.alt)}" width="${d.w}" height="${d.h}"></figure>
      <div><p class="day">${esc(when)} · ${hrs}</p><h3>${esc(d.title)}</h3>${d.lines.map(l => `<p>${esc(l)}</p>`).join('')}<p class="ctas">${cta}</p></div>`;
  }
  panel.setAttribute('aria-labelledby', 'door-' + k);
  panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
}
doors.addEventListener('click', e => { const b = e.target.closest('.door'); if (b) show(b.dataset.day); });
doors.addEventListener('keydown', e => {
  const i = KEYS.indexOf(state.day), step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (step) { e.preventDefault(); show(KEYS[(i + step + 7) % 7], true); }
});
/* today's text is there from the start; the door itself swings open once the week is on screen */
show(todayKey);
$(`#door-${todayKey}`).classList.remove('is-ajar');
function maybeOpenToday() {
  if (!state.seen || !state.introDone || state.opened) return;
  state.opened = true;
  setTimeout(() => { if (state.day === todayKey) $(`#door-${todayKey}`).classList.add('is-ajar'); }, 250);
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { state.seen = true; io.disconnect(); maybeOpenToday(); } }, { threshold: .35 });
  io.observe(doors);
} else { state.seen = true; }
setTimeout(() => { state.introDone = true; maybeOpenToday(); }, 3200);

/* 3. the menu, from coucoulb.com */
const tabs = $('.tabs'), list = $('#menu-items');
tabs.innerHTML = C.cats.map(([id, label], i) => `<button class="tab" type="button" role="tab" data-cat="${id}" aria-selected="${i === 0}">${esc(label)}</button>`).join('');
function menu(cat) {
  $$('.tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.cat === cat));
  let sub = null, html = '';
  C.menu.filter(r => r[0] === cat).forEach(([, s, name, price, desc, photo]) => {
    if (s && s !== sub) { sub = s; html += `<h3>${esc(s)}</h3>`; }
    html += `<div class="item${photo ? '' : ' np'}">${photo ? `<img src="media/menu/${photo}.jpg" alt="" width="160" height="160" loading="lazy">` : ''}<div><p class="nm">${esc(name)}</p>${desc ? `<p class="ds">${esc(desc)}</p>` : ''}</div><p class="pr">${esc(price)}</p></div>`;
  });
  list.innerHTML = html;
}
tabs.addEventListener('click', e => {
  const t = e.target.closest('.tab'); if (!t) return;
  menu(t.dataset.cat);
  t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: UI.RM() ? 'auto' : 'smooth' });
});
menu(C.cats[0][0]);

/* 4. open now, Beirut time */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');

/* 5. page machinery; in-page links scroll smoothly in JS (not CSS) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
});
UI.rail($('#tart-rail'), $('#tart-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
