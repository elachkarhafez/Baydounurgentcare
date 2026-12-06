/* Mon Petit Sablé. The page counts back from your day, because everything they bake is made to order 3 to 4 days ahead
   (their bio: "Place your order 3-4 D in advance"). Pick the day, see the date to message them by, add what you want
   from their Christmas posts, and it goes to their WhatsApp written out. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;

/* ---------- state first: onDone fires straight away on a second visit ---------- */
const picked = new Set();
let day = null;           // the chosen day, as a UTC midnight timestamp
let stackTimer = 0, stackOn = false;
const DAY = 864e5;

/* ---------- the scallop: the edge of their avatar and of every sablé they cut ---------- */
function scallop(R, N, cx = 0, cy = 0) {
  const s = Math.sin(Math.PI / N), r0 = R / (1 + s), br = r0 * s;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const a = i / N * 2 * Math.PI - Math.PI / 2, x = (cx + r0 * Math.cos(a)).toFixed(2), y = (cy + r0 * Math.sin(a)).toFixed(2);
    d += i ? `A${br.toFixed(2)} ${br.toFixed(2)} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
  }
  return d + 'Z';
}
$$('[data-scallop]').forEach(p => { const [R, N] = p.dataset.scallop.split(',').map(Number); p.setAttribute('d', scallop(R, N)); });

/* ---------- dates, in Beirut time ---------- */
const parts = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
const TODAY = Date.UTC(parts[0], parts[1] - 1, parts[2]);
const fmt = (t, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'UTC' }, o)).format(new Date(t));
const short = t => fmt(t, { weekday: 'short', day: 'numeric', month: 'short' });           // Thu 24 Dec
const long = t => fmt(t, { weekday: 'long', day: 'numeric', month: 'long' });             // Thursday 24 December
const dow = t => new Date(t).getUTCDay();
const nextDate = (m, d) => { let t = Date.UTC(parts[0], m - 1, d); if (t < TODAY) t = Date.UTC(parts[0] + 1, m - 1, d); return t; };
const SPAN = 42;

/* quick picks: the days people order for in December, plus the next Saturday you can still make */
let sat = TODAY + C.lead.best * DAY; while (dow(sat) !== 6) sat += DAY;
const QUICK = [
  ['Christmas Eve', nextDate(12, 24)],
  ['Christmas Day', nextDate(12, 25)],
  ["New Year's Eve", nextDate(12, 31)],
  ['Saturday', sat]
].filter(q => q[1] - TODAY < SPAN * DAY).sort((a, b) => a[1] - b[1]);
$('#quick').innerHTML = QUICK.map(([l, t]) => `<button type="button" data-t="${t}" aria-pressed="false"><span>${esc(l)}</span><b>${short(t)}</b></button>`).join('');

/* the strip: six weeks from today */
const strip = $('#strip'), pad = (dow(TODAY) + 6) % 7;
strip.innerHTML = '<i class="pad"></i>'.repeat(pad) + Array.from({ length: SPAN }, (_, i) => {
  const t = TODAY + i * DAY, soon = i < C.lead.least;
  return `<button type="button" role="option" data-t="${t}" aria-selected="false" class="${i === 0 ? 'today' : ''}${soon ? ' soon' : ''}"
    aria-label="${long(t)}${i === 0 ? ', today' : ''}${soon ? ', less than ' + C.lead.least + ' days away' : ''}"><span>${fmt(t, { weekday: 'short' })}</span><b>${fmt(t, { day: 'numeric' })}</b><small>${fmt(t, { month: 'short' })}</small></button>`;
}).join('');
const dayBtns = $$('button', strip);

function plan() {
  const n = Math.round((day - TODAY) / DAY), by = day - C.lead.best * DAY, last = day - C.lead.least * DAY;
  $('#by').textContent = by < TODAY ? 'Today' : short(by);
  $('#last').textContent = last < TODAY ? 'Today' : short(last);
  $('#due').textContent = short(day);
  let v;
  if (n > C.lead.best) v = `You have time. Message us by <b>${long(by)}</b> and we'll have it ready for ${long(day)}.`;
  else if (n === C.lead.best) v = `Message us <b>today</b> and it's ready for ${long(day)}.`;
  else if (n === C.lead.least) v = `Today is <b>the last day</b> to order for ${long(day)}. Message us now.`;
  else if (n > 0) v = `${long(day)} is only ${n === 1 ? 'a day' : n + ' days'} away. We need 3 to 4 days, but message us and ask.`;
  else v = `For today, message us and ask. We need 3 to 4 days for most orders.`;
  $('#verdict').innerHTML = v;
  // where today sits on the way: before the message-by day, the last day, then your day
  const p = n >= C.lead.best ? 0 : n === C.lead.least ? 50 : Math.min(100, 50 + (C.lead.least - n) / C.lead.least * 50);
  $('#fill').style.width = p + '%';
  const ck = $('#cookie'); ck.style.left = p + '%'; ck.style.rotate = (p * 3.6) + 'deg';
  dayBtns.forEach(b => {
    const t = +b.dataset.t;
    b.setAttribute('aria-selected', t === day ? 'true' : 'false');
    b.classList.toggle('by', t === by && by >= TODAY);
    b.classList.toggle('last', t === last && last >= TODAY);
  });
  $$('#quick button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === day ? 'true' : 'false'));
}
function pickDay(t, scroll) {
  day = t; plan(); links();
  if (scroll) {
    const t2 = Math.max(TODAY, t - C.lead.best * DAY), b = dayBtns.find(x => +x.dataset.t === t2);
    if (b && strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({ left: Math.max(0, strip.scrollLeft + b.getBoundingClientRect().left - strip.getBoundingClientRect().left - 16), behavior: RM() || scroll === 'init' ? 'auto' : 'smooth' });
  }
}
strip.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickDay(+b.dataset.t, false); });
strip.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault(); const t = Math.min(TODAY + (SPAN - 1) * DAY, Math.max(TODAY, day + (e.key === 'ArrowRight' ? DAY : -DAY))); pickDay(t, true);
});
$('#quick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickDay(+b.dataset.t, true); });

/* ---------- what you want: chips and the cards in the rail are the same list ---------- */
const label = b => b.name === 'Bûche de Noël' ? 'Bûche, ' + b.sub : b.name;
$('#chips').innerHTML = C.bakes.map(b => `<button type="button" data-id="${b.id}" aria-pressed="false">${esc(label(b))}</button>`).join('');
$('#rail').innerHTML = C.bakes.map(b => `<article class="card">
  <img src="${b.img}" alt="${esc(b.alt)}" width="600" height="600" loading="lazy" style="object-position:${b.pos}">
  <div class="txt"><h3>${esc(b.name)}<small>${esc(b.sub)}</small></h3><p>${esc(b.line)}</p>
  <button type="button" data-id="${b.id}" aria-pressed="false">Add to my message</button></div></article>`).join('');
UI.rail($('#rail'), $('#raildots'));
function toggle(id) {
  const on = !picked.has(id); on ? picked.add(id) : picked.delete(id);
  $$(`[data-id="${id}"]`).forEach(b => b.setAttribute('aria-pressed', on ? 'true' : 'false'));
  $$(`.card [data-id="${id}"]`).forEach(b => b.textContent = on ? 'In your message' : 'Add to my message');
  links();
  return on;
}
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggle(b.dataset.id); });
$('#rail').addEventListener('click', e => {
  const b = e.target.closest('button[data-id]'); if (!b) return;
  const it = C.bakes.find(x => x.id === b.dataset.id);
  UI.toast(toggle(b.dataset.id) ? label(it) + ' is in your message' : label(it) + ' is out of your message');
});

/* ---------- the hand-off: WhatsApp with the day and the list written out ---------- */
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
function links() {
  const list = C.bakes.filter(b => picked.has(b.id)).map(b => '- ' + label(b));
  const when = day ? long(day) : '';
  const msg = `Hi ${C.name}! I'd like to order for ${when || 'a day'}.` +
    (list.length ? `\n${list.join('\n')}` : ' What do you have?') + `\nCould you send me the prices? Thank you!`;
  $$('[data-wa]').forEach(a => { a.href = wa(msg); a.target = '_blank'; a.rel = 'noopener'; });
  $('#send').href = wa(msg);
  $('#send').textContent = list.length ? `Send my order for ${short(day)}` : 'Send it on WhatsApp';
  $('#evwa').href = wa(`Hi ${C.name}! I have an event${when ? ' on ' + when : ''} and I'd like to ask about an order.`);
}
const first = QUICK.find(q => q[0] === 'Christmas Eve' && q[1] - TODAY >= C.lead.best * DAY) || QUICK.find(q => q[1] - TODAY >= C.lead.best * DAY);
pickDay(first ? first[1] : TODAY + C.lead.best * DAY, 'init');

/* ---------- the hero: a little pile of their own prints, tap for the next ---------- */
const stack = $('#stack'), n = C.hero.length;
stack.innerHTML = C.hero.map((h, i) => `<img src="${h.img}" alt="${esc(h.alt)}" width="600" height="800" data-p="${i}">`).join('');
$('#stackdots').innerHTML = C.hero.map(() => '<b></b>').join('');
const shots = $$('img', stack);
let cur = 0;
function paintStack() {
  shots.forEach((im, i) => { im.dataset.p = (i - cur + n) % n; im.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); });
  $('#stackcap').textContent = C.hero[cur].cap;
  $$('#stackdots b').forEach((b, i) => b.classList.toggle('on', i === cur));
}
function nextShot() {
  const out = shots[cur]; cur = (cur + 1) % n;
  if (!RM()) { out.classList.add('away'); setTimeout(() => out.classList.remove('away'), 700); }
  paintStack();
}
paintStack();
stack.addEventListener('click', () => { nextShot(); auto(); });
function auto() {
  clearInterval(stackTimer);
  if (RM() || !stackOn) return;
  stackTimer = setInterval(() => { if (!document.hidden && heroSeen) nextShot(); }, 3800);
}
let heroSeen = true;
if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => heroSeen = e.isIntersecting)).observe(stack);

/* ---------- 1. the opening: a pink scalloped disc is pressed like a cutter, the script writes itself on it in pen order,
   icing sugar sifts down, a shine, and the script settles into the hero ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 7, strokeColor: '#3A1B1C' },
  exit: 'fade',
  handoff: { at: 1.62, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(ctx) {
      const [vx, vy, vw, vh] = ctx.vb, cx = vx + vw / 2, cy = vy + vh / 2, R = vw * .56;
      const NSv = 'http://www.w3.org/2000/svg', g = document.createElementNS(NSv, 'g');
      g.innerHTML = `<filter id="mpsblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${(R * .07).toFixed(1)}"/></filter><path d="${scallop(R, 30, cx, cy)}" fill="#FFE2E4"/>
        <ellipse cx="${cx - R * .38}" cy="${cy - R * .1}" rx="${R * .36}" ry="${R * .2}" fill="#F6B4B3" opacity=".45" filter="url(#mpsblur)"/>
        <ellipse cx="${cx + R * .5}" cy="${cy + R * .02}" rx="${R * .4}" ry="${R * .17}" fill="#F6B4B3" opacity=".4" filter="url(#mpsblur)"/>`;
      g.style.transformBox = 'view-box'; g.style.transformOrigin = `${cx - vx}px ${cy - vy}px`;
      ctx.svg.insertBefore(g, ctx.svg.querySelector('.pr-part')); ctx.temp(g);
      ctx.animate(g, [{ opacity: 0, scale: .55, rotate: '-14deg' }, { opacity: 1, scale: 1.05, rotate: '2deg', offset: .65 }, { opacity: 1, scale: 1, rotate: '0deg' }], { at: 0, dur: .5, ease: 'cubic-bezier(.2,.8,.3,1)' });
      ctx.animate(g, [{ opacity: 1 }, { opacity: 0 }], { at: 1.66, dur: .3, ease: 'ease-in' });
      return 0.5;
    } },
    { type: 'trace', target: '*', at: .18, dur: .48, stagger: .16 },
    { type: 'fill', target: '*', at: .52, stagger: .14 },
    { type: 'particles', from: 'petit', shape: 'dot', count: 26, color: ['#ffffff', '#ffffff', '#F6B4B3'], angle: 90, spread: 70, speed: 150, gravity: 260, size: 9, life: .9, at: 1.08, dur: .3, opacity: .95 },
    { type: 'sweep', at: 1.3, dur: .5 }
  ],
  onDone: () => { stackOn = true; auto(); }
});

/* ---------- page machinery ---------- */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
