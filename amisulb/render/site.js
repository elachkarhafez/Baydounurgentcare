/* Amisu. The engine (window.Prime) gives the machinery; the lid, the two-day count and the copy are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const WA = t => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t);

/* the traced logo, whole or in part, as plain inline SVG in the current colour */
function logoSvg(sel, label) {
  const ps = LOGO.parts.filter(p => !sel || sel.includes(p.id) || sel.includes(p.group));
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg viewBox="${b[0] - 4} ${b[1] - 4} ${b[2] - b[0] + 8} ${b[3] - b[1] + 8}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} focusable="false">${ps.map(p => `<path d="${p.d}" fill="currentColor"/>`).join('')}</svg>`;
}
$('#navlogo').innerHTML = logoSvg(['word'], C.name);
$('#footlogo').innerHTML = logoSvg(null, 'Amisu, made to be shared');

/* 1. the opening, on the cream of their lid. The hairline rule runs out from the middle, AMISU is drawn in its own thin
      line and filled while cocoa is dusted over it (the last thing a tiramisu gets), "made to be shared" is written
      word by word, light crosses, and the lid lifts off the page with its ribbon edge. */
const COCOA = ['#3E2F29', '#6B4A38', '#8C6A50'];
function rule(ctx, b) {
  const g = ctx.S.parts.rule.g;
  g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%';
  ctx.animate(g, [{ scale: '0 1', opacity: 1 }, { scale: '1 1', opacity: 1 }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.5,0,.15,1)' });
  return b.at + b.dur;
}
function write(ctx, b) {
  let t = b.at;
  [['made', .2], ['to', .1], ['be', .1], ['shared', .26]].forEach(([id, d]) => {
    ctx.animate(ctx.S.parts[id].g, [{ clipPath: 'inset(-8% 108% -8% -8%)' }, { clipPath: 'inset(-8% -8% -8% -8%)' }], { at: t, dur: d, ease: 'cubic-bezier(.45,0,.3,1)' });
    t += d * .92;
  });
  return t + .04;
}
const dust = (x, at, seed) => ({ type: 'particles', from: [x, 40], shape: 'dot', count: 14, color: COCOA, angle: 90, spread: 80, speed: 160, gravity: 900, size: 15, life: .62, at, dur: .42, opacity: .85, seed });
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Amisu, made to be shared', glow: false, strokeWidth: 5 },
  exit: 'lift',
  handoff: { at: 1.66, dur: .52 },
  beats: [
    { type: 'custom', at: 0, dur: .46, run: rule },
    { type: 'trace', target: 'word', at: .08, dur: .5, stagger: .07 },
    { type: 'fill', target: 'word', at: .5, dur: .28, stagger: .07 },
    dust(310, .5, 3), dust(880, .58, 5), dust(1500, .68, 7), dust(2030, .76, 9),
    { type: 'custom', at: .92, run: write },
    { type: 'sweep', at: 1.36, dur: .38 }
  ],
  onDone: () => requestAnimationFrame(() => document.documentElement.classList.add('ready'))
});

/* 2. contact hand-offs */
$$('[data-wa]').forEach(a => { a.href = WA("Hi Amisu, I'd like to pre-order a tiramisu."); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-ig]').forEach(a => a.href = 'https://www.instagram.com/' + C.ig + '/');
$$('[data-phone]').forEach(s => s.textContent = C.phoneLabel);

/* 3. the two-day count. Days are Beirut calendar days, kept as UTC midnights so the sums are plain. */
const DAY = 864e5;
function beirutNow() {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(Date.now() + C.leadHours * 36e5)).forEach(x => p[x.type] = x.value);
  const q = {};
  new Intl.DateTimeFormat('en-US', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).forEach(x => q[x.type] = x.value);
  return { earliest: Date.UTC(+p.year, +p.month - 1, +p.day), today: Date.UTC(+q.year, +q.month - 1, +q.day) };
}
const fmt = (t, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'UTC' }, o)).format(new Date(t));
const iso = t => new Date(t).toISOString().slice(0, 10);
const NOW = beirutNow();
const S = { day: NOW.earliest, kind: C.kinds[0].id, people: 6, flavours: [] };

const days = $('#days'), other = $('#otherday'), lineEl = $('#line');
days.innerHTML = Array.from({ length: 9 }, (_, i) => NOW.earliest + i * DAY).map((t, i) =>
  `<button type="button" class="day" role="radio" aria-checked="false" data-t="${t}" aria-label="${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}${i ? '' : ', the earliest day'}"><small>${fmt(t, { weekday: 'short' })}</small><b>${fmt(t, { day: 'numeric' })}</b><em>${i ? fmt(t, { month: 'short' }) : 'Earliest'}</em></button>`).join('');
other.min = iso(NOW.earliest);
$('#kinds').innerHTML = C.kinds.map(k => `<button type="button" class="chip" role="radio" aria-checked="false" data-kind="${k.id}">${esc(k.label)}</button>`).join('');
$('#kinds').setAttribute('role', 'radiogroup');
$('#flavours').innerHTML = C.flavours.map(f => `<button type="button" class="chip" aria-pressed="false" data-flavour="${esc(f)}">${esc(f)}</button>`).join('');

function note() {
  const k = C.kinds.find(x => x.id === S.kind);
  return ["Hi Amisu, I'd like to pre-order.",
    'For: ' + fmt(S.day, { weekday: 'long', day: 'numeric', month: 'long' }),
    'What: ' + k.label + (k.people ? ', for ' + S.people + ' people' : ''),
    'Flavours: ' + (S.flavours.length ? S.flavours.join(', ') : 'please help me choose')].join('\n');
}
function paint(tick) {
  $$('.day', days).forEach(b => b.setAttribute('aria-checked', +b.dataset.t === S.day));
  other.value = $$('.day', days).some(b => +b.dataset.t === S.day) ? '' : iso(S.day);
  const by = S.day - 2 * DAY;
  $('#by').textContent = by <= NOW.today ? 'Today' : 'By ' + fmt(by, { weekday: 'short', day: 'numeric', month: 'short' });
  $('#on').textContent = fmt(S.day, { weekday: 'short', day: 'numeric', month: 'short' });
  $$('#kinds .chip').forEach(b => b.setAttribute('aria-checked', b.dataset.kind === S.kind));
  $$('#flavours .chip').forEach(b => b.setAttribute('aria-pressed', S.flavours.includes(b.dataset.flavour)));
  $('#people').hidden = !C.kinds.find(x => x.id === S.kind).people;
  $('#count').textContent = S.people;
  $('#less').disabled = S.people <= 2; $('#more').disabled = S.people >= C.maxPeople;
  $('#note').textContent = note();
  $('#send').href = WA(note());
  if (tick && !UI.RM()) { lineEl.classList.remove('tick'); void lineEl.offsetWidth; lineEl.classList.add('tick'); }
}
days.addEventListener('click', e => { const b = e.target.closest('.day'); if (b) { S.day = +b.dataset.t; paint(true); } });
other.addEventListener('change', () => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(other.value); if (!m) return;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (t < NOW.earliest) { UI.toast('We need 48 hours. The earliest day is ' + fmt(NOW.earliest, { weekday: 'long', day: 'numeric', month: 'long' }) + '.'); S.day = NOW.earliest; }
  else S.day = t;
  paint(true);
});
$('#kinds').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { S.kind = b.dataset.kind; paint(); } });
$('#flavours').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  const f = b.dataset.flavour, i = S.flavours.indexOf(f);
  i < 0 ? S.flavours.push(f) : S.flavours.splice(i, 1);
  S.flavours.sort((a, c) => C.flavours.indexOf(a) - C.flavours.indexOf(c)); paint();
});
$('#less').addEventListener('click', () => { S.people = Math.max(2, S.people - 1); paint(); });
$('#more').addEventListener('click', () => { S.people = Math.min(C.maxPeople, S.people + 1); paint(); });
paint();

/* 4. page machinery */
function go(id) { const el = $(id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 56, behavior: UI.RM() ? 'auto' : 'smooth' }); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  e.preventDefault(); a.getAttribute('href') === '#top' ? window.scrollTo({ top: 0, behavior: UI.RM() ? 'auto' : 'smooth' }) : go(a.getAttribute('href'));
});
$('#xgo').addEventListener('click', () => { if (!/^box/.test(S.kind)) S.kind = 'box2'; paint(); go('#plan'); UI.toast('Gift box added to your note'); });
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
