/* Settdeni Beirut. The engine (window.Prime) gives the machinery; the day line, the choreography and the copy are this site's. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM();
const LOGO = /*PARTS*/;
const GOLD = '#B69655', WA = t => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t);

/* the traced logo, whole or in part, as plain inline SVG in the current colour */
function logoSvg(sel, label) {
  const ps = LOGO.parts.filter(p => !sel || sel.includes(p.id) || sel.includes(p.group));
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg viewBox="${b[0] - 4} ${b[1] - 4} ${b[2] - b[0] + 8} ${b[3] - b[1] + 8}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} focusable="false">${ps.map(p => `<path d="${p.d}" fill="currentColor"/>`).join('')}</svg>`;
}
$('#brand-word').innerHTML = logoSvg(['word', 'marks'], C.name);
$('#sun-mark').innerHTML = logoSvg(['mark']);
$('#closer-logo').innerHTML = logoSvg(null);

/* 1. the opening. The arch is drawn, the flower opens from its stem, then the name is written the way a calligrapher
      writes it: right to left, the body of each word first, the dots and marks after. BEIRUT rises, the poster's two
      gold hairlines run out from it, light crosses, and the parchment lifts as the logo settles into the page. */
function bloom(ctx, b) {
  const o = '50% 100%';
  ctx.animate(ctx.S.parts.flower.g, [{ opacity: 0, scale: .2, transformOrigin: o }, { opacity: 1, scale: 1.07, transformOrigin: o, offset: .7 }, { opacity: 1, scale: 1, transformOrigin: o }],
    { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.8,.3,1)' });
  return b.at + b.dur;
}
function write(ctx, b) {
  let t = b.at;
  [['sett', .28, 0], ['alef', .13, 1], ['ld', .22, 0], ['ni', .27, 0]].forEach(([id, d, down]) => {
    ctx.animate(ctx.S.parts[id].g, [{ clipPath: down ? 'inset(-6% -6% 106% -6%)' : 'inset(-6% -6% -6% 106%)' }, { clipPath: 'inset(-6% -6% -6% -6%)' }], { at: t, dur: d, ease: 'cubic-bezier(.45,0,.3,1)' });
    t += d * .8;
  });
  return t + .06;
}
function rules(ctx, b) {
  const NS = 'http://www.w3.org/2000/svg', y = 930;
  [[1215, 1490], [420, 145]].forEach(([x1, x2]) => {
    const l = document.createElementNS(NS, 'line'), c = document.createElementNS(NS, 'circle');
    Object.entries({ x1, y1: y, x2, y2: y, stroke: GOLD, 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': '1 1' }).forEach(([k, v]) => l.setAttribute(k, v));
    Object.entries({ cx: x2, cy: y, r: 9, fill: GOLD }).forEach(([k, v]) => c.setAttribute(k, v));
    [l, c].forEach(n => { ctx.S.fx.appendChild(n); ctx.temp(n); });
    ctx.animate(l, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .55 }, { strokeDashoffset: 0, opacity: 1, offset: .8 }, { strokeDashoffset: 0, opacity: 0 }], { at: b.at, dur: b.dur, ease: 'ease-out' });
    ctx.animate(c, [{ opacity: 0, scale: 0 }, { opacity: 0, scale: 0, offset: .45 }, { opacity: 1, scale: 1, offset: .6 }, { opacity: 1, scale: 1, offset: .8 }, { opacity: 0, scale: 1 }], { at: b.at, dur: b.dur, ease: 'linear' });
    c.style.transformBox = 'fill-box'; c.style.transformOrigin = '50% 50%';
  });
  return b.at + b.dur;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 6 },
  exit: 'lift',
  handoff: { at: 1.62, dur: .5 },
  beats: [
    { type: 'trace', target: 'arch', at: 0, dur: .46 },
    { type: 'fill', target: 'arch', at: .34, dur: .22 },
    { type: 'custom', at: .2, dur: .44, run: bloom },
    { type: 'particles', from: 'flower', shape: 'star', count: 7, color: [GOLD, '#e2c88c'], speed: 90, gravity: 0, spread: 360, size: 15, life: .7, at: .5, dur: .8, opacity: .9, seed: 11 },
    { type: 'custom', at: .46, run: write },
    { type: 'pop', target: 'marks', at: 1.0, stagger: .035, dur: .24, over: 1.35 },
    { type: 'rise', target: 'sub', at: 1.1, stagger: .04, dur: .3, dy: 70, order: 'x' },
    { type: 'custom', at: 1.2, dur: .46, run: rules },
    { type: 'sweep', at: 1.28, dur: .36 }
  ],
  onDone: () => requestAnimationFrame(() => { document.documentElement.classList.add('ready'); sync(); })
});

/* 2. Beirut time. ?at=HH:MM,sun lets QA look at another hour. */
function beirut() {
  const p = {}, q = /[?&]at=(\d{1,2}):(\d{2})(?:,(\w{3}))?/.exec(location.search);
  new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date()).forEach(x => p[x.type] = x.value);
  const h = q ? +q[1] : +p.hour % 24, m = q ? +q[2] : +p.minute, wd = (q && q[3] ? q[3] : p.weekday).toLowerCase().slice(0, 3);
  const hh = h + m / 60, day = hh < 2 ? hh + 24 : hh;            // the service day runs 8 AM to 2 AM
  return { h, m, wd, day, open: day >= 8, iso: `${p.year}-${p.month}-${p.day}`, label: Hours.fmt(h * 60 + m), forced: !!q };
}
function current(B) {
  if (!B.open) return 0;
  if (B.wd === 'sun' && B.h >= 8 && B.h < 17) return C.sittings.findIndex(s => s.sunday);
  const i = C.sittings.findIndex(s => !s.sunday && B.day >= s.from && B.day < s.to);
  return i < 0 ? 0 : i;
}

/* 3. the day: four sittings on one line */
const sits = $('#sits'), stops = $('#stops'), dayEl = $('.day');
sits.innerHTML = C.sittings.map((s, i) => `<article class="sit" id="sit-${s.id}" data-i="${i}">
  <div class="media"><video muted playsinline loop preload="none" poster="media/p-${s.clip}.jpg" data-src="media/clips/${s.clip}.mp4" aria-label="${esc(s.alt)}"></video><span class="tag" hidden></span></div>
  <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
  ${s.wa ? `<a class="link" href="${WA(s.wa)}" target="_blank" rel="noopener">${esc(s.cta)}</a>` : `<button class="link" type="button" data-reserve="${s.id}">${esc(s.cta)}</button>`}
</article>`).join('');
stops.innerHTML = C.sittings.map((s, i) => `<button type="button" role="tab" aria-selected="false" aria-controls="sit-${s.id}" data-i="${i}">${esc(s.short)}</button>`).join('');
const cards = $$('.sit', sits), tabs = $$('button', stops);
const isRail = () => sits.scrollWidth > sits.clientWidth + 4;
let active = -1, started = false;

/* videos only run while they are wanted (the active sitting, or a room clip) and on screen */
const vids = $$('video[data-src]'), saver = !!(navigator.connection && navigator.connection.saveData);
function sync() {
  started = true;
  vids.forEach(v => {
    const want = v._vis && (v.hasAttribute('data-auto') || v.closest('.sit.on')) && !RM && !saver && !document.hidden;
    if (want) { if (!v.src) v.src = v.dataset.src; const p = v.play(); p && p.catch(() => { }); } else if (!v.paused) v.pause();
  });
}
const vio = new IntersectionObserver(es => { es.forEach(e => e.target._vis = e.isIntersecting); if (started) sync(); }, { threshold: .35 });
vids.forEach(v => vio.observe(v));
document.addEventListener('visibilitychange', () => started && sync());

function setActive(i, scroll) {
  if (i !== active) {
    active = i;
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); if (k === i && stops.scrollWidth > stops.clientWidth) stops.scrollTo({ left: t.offsetLeft - 40, behavior: RM ? 'auto' : 'smooth' }); });
    if (started) sync();
  }
  if (scroll && isRail()) sits.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: scroll === 'jump' || RM ? 'auto' : 'smooth' });
}
let raf = 0;
sits.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => {
  raf = 0; if (!isRail()) return;
  const a = cards[active], F = sits.getBoundingClientRect(), r = a && a.getBoundingClientRect();
  if (r && r.left >= F.left - 2 && r.right <= F.right + 2) return;   // the chosen card is still whole on screen (wide rails)
  let best = 0, bd = 1e9;
  if (sits.scrollLeft >= sits.scrollWidth - sits.clientWidth - 2) best = cards.length - 1;
  else cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft - cards[0].offsetLeft - sits.scrollLeft); if (d < bd) { bd = d; best = k; } });
  setActive(best);
}); }, { passive: true });
tabs.forEach((t, i) => t.addEventListener('click', () => setActive(i, true)));
cards.forEach((c, i) => {
  c.addEventListener('click', e => { if (!e.target.closest('.link')) setActive(i, isRail()); });
  c.addEventListener('pointerenter', e => e.pointerType === 'mouse' && !isRail() && setActive(i));
  c.addEventListener('focusin', () => !isRail() && setActive(i));
});

function tick(first) {
  const B = beirut(), now = current(B), H = document.documentElement;
  H.dataset.phase = !B.open || B.day >= 19 ? 'night' : B.day < 11 ? 'morning' : B.day < 16 ? 'day' : 'evening';
  dayEl.classList.toggle('closed', !B.open);
  dayEl.style.setProperty('--at', (B.open ? Math.min(100, (B.day - 8) / 18 * 100) : 0).toFixed(1) + '%');
  $('.line-sun b').textContent = B.open ? B.label : 'Opens 8 AM';
  $$('[data-beirut]').forEach(e => e.textContent = B.label + ' in Beirut.');
  cards.forEach((c, k) => { const t = $('.tag', c), s = C.sittings[k];
    t.hidden = k !== now; t.textContent = !B.open ? 'From 8 AM' : s.sunday ? 'Today' : 'Now in Beirut'; });
  $('#sun-today').hidden = !(B.wd === 'sun' && B.open && B.h >= 8);
  if (first) setActive(now, 'jump');
  return B;
}
requestAnimationFrame(() => requestAnimationFrame(() => { tick(true); setInterval(tick, 30000); }));

/* 4. open now, in their timezone */
function paintOpen(s) { $$('[data-open-now]').forEach(el => { el.textContent = s.text + '.'; (el.closest('.now') || el).classList.toggle('is-open', s.open); }); }
const forced = beirut().forced;
if (forced) { const B = beirut(); paintOpen({ open: B.open, text: B.open ? 'Open now until 2 AM' : 'Closed now, opens at 8 AM' }); }
else Hours.live(paintOpen, C.hours, C.tz);

/* 5. Sunday, set like their poster */
$('#sun-menu').innerHTML = C.sunday.menu.map(([h, rows]) => `<div class="course"><h3><span>${esc(h)}</span></h3>${rows.map(r => `<p>${r.map((x, k) => `<span class="it">${k ? '<i></i>' : ''}${esc(x)}</span>`).join(' ')}</p>`).join('')}</div>`).join('');
$('#sun-price').textContent = C.sunday.price; $('#sun-price-note').textContent = C.sunday.priceNote;
const phone = t => C.phones.find(p => p.tel === t), tel = p => `<a href="tel:${p.tel}">+961 ${esc(p.label)}</a>`;
$('#sun-rsvp').innerHTML = 'RSVP ' + C.sunday.rsvp.map(t => tel(phone(t))).join(' &middot; ');
$('#rsvp-list').innerHTML = C.phones.map(tel).join('<br>');
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phones[0].tel; a.setAttribute('aria-label', 'Call ' + C.phones[0].label); });
$('#maps').href = C.maps;
$$('#igl,#igf').forEach(a => a.href = 'https://www.instagram.com/' + C.ig + '/');

/* 6. the reservation note: a few choices that write the WhatsApp message */
const FOR = ['Breakfast', 'Lunch', 'Dinner', 'Sunday open buffet', 'Private event'], WHERE = ['Outdoor', 'Indoor', 'Either'];
const R = { for: 'Dinner', where: 'Either', guests: 2, day: '', time: '20:30', name: '' };
const choice = (name, v) => `<label class="pr-choice"><input type="radio" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`;
$('#f-for').innerHTML = FOR.map(v => choice('for', v)).join(''); $('#f-where').innerHTML = WHERE.map(v => choice('where', v)).join('');
const times = []; for (let m = 8 * 60; m <= 25 * 60 + 30; m += 30) times.push([String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), Hours.fmt(m)]);
$('#f-time').innerHTML = times.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
const DEF = { Breakfast: '10:00', Lunch: '13:30', Dinner: '20:30', 'Sunday open buffet': '13:00', 'Private event': '20:00' };
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dayName = iso => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
function message() {
  const ev = R.for === 'Private event', L = [ev ? `Hello ${C.name}, I'd like to ask about a private event.` : `Hello ${C.name}, I'd like to reserve a table.`];
  if (!ev) L.push('For: ' + R.for);
  L.push('Guests: ' + R.guests, 'Day: ' + dayName(R.day), 'Time: ' + (times.find(t => t[0] === R.time) || ['', R.time])[1]);
  if (R.where !== 'Either') L.push('Seating: ' + R.where);
  if (R.name.trim()) L.push('Name: ' + R.name.trim());
  return L.join('\n');
}
function paintR() {
  $$('#rsv-form input[type=radio]').forEach(i => i.checked = R[i.name] === i.value);
  $('#g-n').textContent = R.guests; $('#f-day').value = R.day; $('#f-time').value = R.time;
  $('#rsv-msg').textContent = message(); $('#rsv-wa').href = WA(message());
}
const rsv = UI.sheet($('#rsv'));
function openR(preset, from) {
  const B = beirut();
  R.day = B.iso; $('#f-day').min = B.iso;
  R.for = B.open && B.day < 10.5 ? 'Breakfast' : B.open && B.day < 14.5 ? 'Lunch' : 'Dinner';
  if (preset === 'breakfast') R.for = 'Breakfast';
  if (preset === 'table') R.for = 'Dinner';
  if (preset === 'event') R.for = 'Private event';
  if (preset === 'outdoor') R.where = 'Outdoor';
  if (preset === 'indoor') R.where = 'Indoor';
  if (preset === 'sunday') { R.for = 'Sunday open buffet'; const k = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(B.wd); R.day = addDays(B.iso, k === 0 && B.h < 14 ? 0 : 7 - k); }
  R.time = DEF[R.for];
  if (R.for === 'Breakfast' && R.day === B.iso && B.h >= 10) R.day = addDays(B.iso, 1);
  paintR(); rsv.open(from);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-reserve],[data-event]'); if (!b) return;
  e.preventDefault(); openR(b.hasAttribute('data-event') ? 'event' : b.dataset.reserve, b);
});
$('#rsv-form').addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'for') { R.for = t.value; R.time = DEF[R.for]; } else if (t.name === 'where') R.where = t.value;
  else if (t.id === 'f-day') R.day = t.value || beirut().iso; else if (t.id === 'f-time') R.time = t.value; else if (t.id === 'f-name') R.name = t.value;
  paintR();
});
$('#rsv-form').addEventListener('submit', e => e.preventDefault());
$('#g-minus').addEventListener('click', () => { R.guests = Math.max(1, R.guests - 1); paintR(); });
$('#g-plus').addEventListener('click', () => { R.guests = Math.min(40, R.guests + 1); paintR(); });
$('#rsv-call').href = 'tel:' + C.phones[0].tel; $('#rsv-call').textContent = 'Call +961 ' + C.phones[0].label;

/* 7. page machinery */
[['#table-rail', '#table-dots'], ['#sun-rail', '#sun-dots'], ['#rooms-rail', '#rooms-dots'], ['#ev-rail', '#ev-dots']].forEach(([r, d]) => UI.rail($(r), $(d)));
const nav = $('.nav');
new IntersectionObserver(es => nav.classList.toggle('stuck', !es[0].isIntersecting && es[0].boundingClientRect.top < 0)).observe($('.mast'));
addEventListener('resize', () => active >= 0 && setActive(active, 'jump'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.hasAttribute('data-event')) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
