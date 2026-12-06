/* Yu-Za. The page is an RSVP card: every Yu-Za post signs off "RSVP 71 418 848" and the bio says reservation is a must.
   You read what comes off each station, then answer with your seats, day and time inside their own brush circle. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const part = id => LOGO.parts.find(p => p.id === id);
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* ---------- their brush circle: both arcs sit on one circle (fitted to the traced logo), so a stroke along it can paint them on ---------- */
const EN = { cx: 1582.5, cy: 1419.8, r: 1191, w: 226, top: [203, 330], bot: [23, 149] };
const arcD = ([a0, a1]) => {
  const pt = a => (EN.cx + EN.r * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (EN.cy + EN.r * Math.sin(a * Math.PI / 180)).toFixed(1);
  return `M${pt(a0)}A${EN.r} ${EN.r} 0 0 1 ${pt(a1)}`;
};
let maskN = 0;
function brushMask(svg, target, d, width, cls) {
  const id = 'yzb' + (++maskN), [x, y, w, h] = LOGO.viewBox;
  const defs = svg.querySelector('defs') || svg.insertBefore(mk('defs', {}), svg.firstChild);
  const m = mk('mask', { id, maskUnits: 'userSpaceOnUse', x: x - 300, y: y - 300, width: w + 600, height: h + 600 }, defs);
  const p = mk('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': width, pathLength: 1, 'stroke-dasharray': '1 1', class: cls || '' }, m);
  target.setAttribute('mask', `url(#${id})`);
  return p;
}

/* ---------- 1. the opening: one brush gesture paints the circle, the kanji are stamped, YU-ZA rises, the dash is swiped in, embers drift up ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Yu-Za by Mitsu-Ya', glow: false, stroke: false },
  exit: 'split',                              // the two halves slide apart like their slatted doors
  handoff: { at: 1.7, dur: .46 },
  beats: [
    { type: 'custom', at: .05, run(ctx, b) {  // clockwise: over the top left to right, then back along the bottom
      [['arcTop', EN.top, 0, .5], ['arcBot', EN.bot, .32, .52]].forEach(([id, ang, wait, dur]) => {
        const p = brushMask(ctx.svg, ctx.S.parts[id].g, arcD(ang), EN.w);
        ctx.animate(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: b.at + wait, dur, ease: 'cubic-bezier(.55,0,.2,1)' });
      });
      return b.at + .84;
    } },
    { type: 'custom', at: .5, run(ctx, b) {   // the two kanji land like a seal being pressed
      ctx.pick('kanji').forEach((x, k) => ctx.animate(x.g, [
        { opacity: 0, scale: 1.7 }, { opacity: 1, scale: .93, offset: .62 }, { opacity: 1, scale: 1 }], { at: b.at + k * .13, dur: .3, ease: 'cubic-bezier(.3,0,.3,1)' }));
      return b.at + .43;
    } },
    { type: 'rise', target: ['Y', 'U', 'Z', 'A'], at: .8, dur: .5, stagger: .075, dy: 170 },
    { type: 'custom', at: 1.2, run(ctx, b) {  // the brushed dash between YU and ZA is swiped in last
      const x = ctx.S.parts.dash, [x0, y0, x1, y1] = x.p.bbox, my = (y0 + y1) / 2;
      const p = brushMask(ctx.svg, x.g, `M${x0 - 20} ${my}L${x1 + 20} ${my}`, (y1 - y0) + 60);
      ctx.animate(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: b.at, dur: .24, ease: 'cubic-bezier(.4,0,.1,1)' });
      return b.at + .24;
    } },
    { type: 'rise', target: 'sub', at: 1.3, dur: .32, stagger: .022, dy: 46 },
    { type: 'particles', from: 'arcBot', shape: 'dot', count: 26, color: ['#F9A44D', '#DB6425', '#C81E2D'], at: .5, dur: 1.15, angle: -90, spread: 34, speed: 600, gravity: -260, size: 26, life: 1.1, opacity: .9, seed: 5 },
    { type: 'sweep', at: 1.34, dur: .42 }
  ]
});

/* ---------- 2. small copies of the traced logo: the nav wordmark and the brush dash used as a marker ---------- */
function logoSVG(ids, fill) {
  const ps = ids.map(part), b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg viewBox="${b[0]} ${b[1]} ${b[2] - b[0]} ${b[3] - b[1]}" width="${Math.round(b[2] - b[0])}" height="${Math.round(b[3] - b[1])}" aria-hidden="true" focusable="false">${ps.map(p => `<path d="${p.d}" fill="${fill || p.fill}"/>`).join('')}</svg>`;
}
$('.brand').innerHTML = logoSVG(['Y', 'U', 'dash', 'Z', 'A'], 'currentColor');
const DASH = logoSVG(['dash'], '#C81E2D');

/* ---------- 3. the menu: their sections as tabs, every dish and price from their own menu ---------- */
const money = v => '$' + (Number.isInteger(v) ? v : v.toFixed(2));
const tabsEl = $('#tabs'), panel = $('#panel');
tabsEl.innerHTML = C.menu.map((t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-id="${t.id}">${esc(t.label)}</button>`).join('');
function showTab(id, focus) {
  const t = C.menu.find(x => x.id === id) || C.menu[0];
  $$('button', tabsEl).forEach(b => {
    const on = b.dataset.id === t.id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    if (on) { if (focus) b.focus({ preventScroll: true }); tabsEl.scrollTo({ left: b.offsetLeft - tabsEl.offsetLeft - 16, behavior: RM() ? 'auto' : 'smooth' }); }
  });
  panel.setAttribute('aria-labelledby', 'tab-' + t.id);
  panel.classList.toggle('one', t.groups.length === 1);
  panel.innerHTML = (t.note ? `<p class="tab-note">${esc(t.note)}</p>` : '') + t.groups.map(g => `
    <div class="group">
      <h3>${DASH}<span>${esc(g.title)}</span>${g.unit ? `<small>${esc(g.unit)}</small>` : ''}</h3>
      <ul class="rows${g.compact ? ' two' : ''}">${g.items.map(([n, p, d]) => `<li><b>${esc(n)}</b><span class="p">${money(p)}</span>${d ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ul>
    </div>`).join('');
}
showTab(C.menu[0].id);
tabsEl.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) showTab(b.dataset.id); });
tabsEl.addEventListener('keydown', e => {
  const L = $$('button', tabsEl), i = L.indexOf(document.activeElement); if (i < 0) return;
  const j = e.key === 'ArrowRight' ? (i + 1) % L.length : e.key === 'ArrowLeft' ? (i - 1 + L.length) % L.length : e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : -1;
  if (j >= 0) { e.preventDefault(); showTab(L[j].dataset.id, true); }
});
$$('[data-tab]').forEach(a => a.addEventListener('click', () => showTab(a.dataset.tab)));
$('#menu-link').href = C.menuUrl;

/* ---------- 4. the reply: seats, day and time inside their circle, sent to the RSVP number ---------- */
const KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function beirutNow() {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: C.tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value);
  return { y: +p.year, mo: +p.month, d: +p.day, m: (+p.hour % 24) * 60 + +p.minute };
}
const toMin = t => (([h, m]) => +h * 60 + +m)(t.split(':'));
const NOW = beirutNow(), S0 = toMin(C.slots[0]), S1 = toMin(C.slots[1]);
const DAYS = [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
  const dt = new Date(Date.UTC(NOW.y, NOW.mo - 1, NOW.d + i)), wd = dt.getUTCDay();
  const open = !!C.hours[KEYS[wd]] && !(i === 0 && NOW.m > S1 - 30);
  return { i, open, closedDay: !C.hours[KEYS[wd]], top: i === 0 ? 'Today' : WD[wd].slice(0, 3), main: dt.getUTCDate() + ' ' + MO[dt.getUTCMonth()].slice(0, 3), long: WD[wd] + ' ' + dt.getUTCDate() + ' ' + MO[dt.getUTCMonth()] };
});
const TIMES = []; for (let m = S0; m <= S1; m += 30) TIMES.push(m);
const st = { guests: 2, day: null, time: null, name: '' };
const enso = $('#enso'), sum = $('#sum'), daysEl = $('#days'), timesEl = $('#times'), gOut = $('#g-out'), wa = $('#send-wa');

enso.insertAdjacentHTML('afterbegin', `<svg viewBox="${LOGO.viewBox.join(' ')}" aria-hidden="true" focusable="false">
  <path d="${part('arcTop').d}" fill="#C81E2D"/>
  <path class="ghost" d="${part('arcBot').d}" fill="#C81E2D"/>
  <g class="arc-b"><path d="${part('arcBot').d}" fill="#C81E2D"/></g>
  <path d="${part('yu').d}" fill="currentColor"/><path d="${part('za').d}" fill="currentColor"/></svg>`);
brushMask($('svg', enso), $('.arc-b', enso), arcD(EN.bot), EN.w, 'brush');   // the bottom arc is painted on when the reply is complete

daysEl.innerHTML = DAYS.map(d => `<button type="button" class="chip day" role="radio" aria-checked="false" data-i="${d.i}"${d.open ? '' : ' disabled'} aria-label="${esc(d.long)}${d.open ? '' : d.closedDay ? ', closed' : ', too late for today'}"><small>${d.closedDay ? 'Closed' : esc(d.top)}</small>${esc(d.main)}</button>`).join('');
timesEl.innerHTML = TIMES.map(m => `<button type="button" class="chip" role="radio" aria-checked="false" data-m="${m}">${Hours.fmt(m).replace(/^(\d+) /, '$1:00 ')}</button>`).join('');
const fmtTime = m => Hours.fmt(m).replace(/^(\d+) /, '$1:00 ');

function message() {
  const d = DAYS[st.day];
  return ['Hello Yu-Za, I would like to reserve a table.', 'Guests: ' + st.guests, 'Day: ' + d.long, 'Time: ' + fmtTime(st.time), st.name ? 'Name: ' + st.name : ''].filter(Boolean).join('\n');
}
function paint() {
  gOut.textContent = st.guests;
  $('#g-minus').disabled = st.guests <= 1; $('#g-plus').disabled = st.guests >= C.maxGuests;
  $$('.chip', daysEl).forEach(b => b.setAttribute('aria-checked', +b.dataset.i === st.day));
  $$('.chip', timesEl).forEach(b => {
    const m = +b.dataset.m; b.disabled = st.day === 0 && m < NOW.m + 30;
    if (b.disabled && st.time === m) st.time = null;
    b.setAttribute('aria-checked', m === st.time);
  });
  const ready = st.day != null && st.time != null, who = 'Table for ' + st.guests;
  sum.innerHTML = ready ? `<b>${who}</b>${esc(DAYS[st.day].long)} at ${fmtTime(st.time)}`
    : `<b>${who}</b>${st.day != null ? esc(DAYS[st.day].long) + ', pick a time' : st.time != null ? fmtTime(st.time) + ', pick a day' : 'Pick a day and a time'}`;
  enso.classList.toggle('ready', ready);
  wa.href = ready ? 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(message()) : '#rsvp';
  if (ready) wa.target = '_blank'; else wa.removeAttribute('target');
}
$('#g-minus').addEventListener('click', () => { st.guests = Math.max(1, st.guests - 1); paint(); });
$('#g-plus').addEventListener('click', () => { st.guests = Math.min(C.maxGuests, st.guests + 1); paint(); });
daysEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b && !b.disabled) { st.day = +b.dataset.i; paint(); } });
timesEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b && !b.disabled) { st.time = +b.dataset.m; paint(); } });
$('#who').addEventListener('input', e => { st.name = e.target.value.trim().slice(0, 40); paint(); });
$('#reply').addEventListener('submit', e => e.preventDefault());
wa.addEventListener('click', e => {
  if (st.day != null && st.time != null) return;
  e.preventDefault();
  const miss = st.day == null ? daysEl : timesEl;
  UI.toast(st.day == null ? 'Pick a day first' : 'Pick a time first');
  miss.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' });
  const f = $('.chip:not([disabled])', miss); if (f) f.focus({ preventScroll: true });
});
paint();
// start the time row near the evening, where most tables are asked for
requestAnimationFrame(() => { const e = $('[data-m="1140"]', timesEl); if (e && timesEl.scrollWidth > timesEl.clientWidth) timesEl.scrollLeft = e.offsetLeft - timesEl.offsetLeft - 16; });

/* ---------- 5. open now in Beirut time, hours, links ---------- */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.closest('.status').classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
// the week, with days that share the same hours folded into one line
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).reduce((a, d) => {
  const last = a[a.length - 1];
  if (last && last.text === d.text) { last.to = d.day; last.today = last.today || d.today; } else a.push({ from: d.day, to: d.day, text: d.text, today: d.today });
  return a;
}, []).map(g => `<li${g.today ? ' aria-current="date"' : ''}><span>${g.from === g.to ? g.from : g.from + ' to ' + g.to}</span><span>${g.text}</span></li>`).join('');
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-phone]').forEach(el => { el.textContent = C.phoneLabel; });
$$('[data-phone-intl]').forEach(el => { el.textContent = '+961 ' + C.phoneLabel; });
$$('[data-address]').forEach(el => { el.textContent = C.address; });
$('#maps').href = C.maps;
$('#ig').href = 'https://www.instagram.com/' + C.ig + '/';

/* ---------- 6. page machinery ---------- */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#reply, #closer, footer');
UI.reveal();
// links inside the page glide to their section (plain jumps under reduced motion)
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  const t = a.getAttribute('href').length > 1 && document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
});
