/* Scarlet Beirut. The page is the walk from their terrace to the club inside, with the list at the door in between,
   because that is their night: "Terrace dining. Clubbing inside." and every poster says "List only". */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;

/* the traced wordmark, reused small in the nav and the closer */
const word = `<svg viewBox="${LOGO.viewBox.join(' ')}" fill="currentColor" aria-hidden="true">${LOGO.parts.map(p => `<path d="${p.d}"/>`).join('')}</svg>`;
$('.brand').innerHTML = word;
$('.closerlogo').innerHTML = word;

/* 1. the opening: the wordmark is drawn letter by letter in a thin white line on their menu maroon, fills white, and the
   room goes scarlet behind it (a red light blooms the way their photos are lit). Flares twinkle off the tall l and t like
   the star-burst lights in their terrace shots, a few bubbles rise, a shine crosses, then the red floods the screen and
   clears as the wordmark settles above the two rooms and the two door leaves open from the seam. */
const sign = $('#sign');
function bloom(ctx, b) {
  const n = document.createElement('div');
  n.style.cssText = 'position:fixed;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;border-radius:50%;z-index:9991;pointer-events:none;opacity:0;background:radial-gradient(circle,#E81D1F 0,#B30303 15%,rgba(119,3,4,.55) 30%,rgba(63,0,17,0) 54%)';
  document.body.appendChild(n); ctx.temp(n);
  ctx.animate(n, [{ opacity: 0, scale: .22 }, { opacity: .95, scale: .6, offset: .42 }, { opacity: .9, scale: .68, offset: .7 }, { opacity: 0, scale: 1.7 }], { at: b.at, dur: b.dur, ease: 'linear' });
  return b.at + b.dur;
}
Sign.intro(sign, LOGO, {
  mount: { label: 'Scarlet', glow: true, glass: false, hot: false, glowColors: { word: '#E81D1F' }, strokeColor: '#FFFFFF', strokeWidth: 2.6 },
  exit: 'fade',
  handoff: { at: 1.55, dur: .55 },
  beats: [
    { type: 'trace', target: 'word', at: 0, dur: .6, stagger: .06 },
    { type: 'custom', at: .4, dur: 1.7, run: bloom },
    { type: 'fill', target: 'word', at: .5, dur: .4, stagger: .06 },
    { type: 'particles', from: 'l', shape: 'star', count: 4, color: '#FFFFFF', size: 64, speed: 70, gravity: 0, angle: -90, spread: 220, life: .75, at: .92, dur: .25 },
    { type: 'particles', from: 't', shape: 'star', count: 4, color: '#FFFFFF', size: 52, speed: 70, gravity: 0, angle: -60, spread: 220, life: .75, at: 1.08, dur: .25 },
    { type: 'particles', from: 'word', shape: 'bubble', count: 10, color: ['#FFFFFF', '#F8C9C4'], angle: -90, spread: 30, opacity: .55, life: .9, at: .85, dur: .45 },
    { type: 'sweep', at: 1.12, dur: .42 }
  ]
});

/* the nav shows the small wordmark only once the big one has scrolled away */
const nav = $('.nav');
if ('IntersectionObserver' in window) new IntersectionObserver(es => nav.classList.toggle('past', !es[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);
else nav.classList.add('past');

/* 2. links from CONFIG */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-menupdf]').forEach(a => { a.href = C.menuPdf; });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.id === 'wa') return;
  const id = a.getAttribute('href'), t = id.length > 1 && document.querySelector(id); if (!t) return;
  e.preventDefault();
  scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 55), behavior: UI.RM() ? 'auto' : 'smooth' });
});

/* 3. the menus, set like their PDF */
function tabset(tabsEl, panelEl, cats, render) {
  tabsEl.innerHTML = cats.map((c, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(c[0])}</button>`).join('');
  const show = i => { $$('button', tabsEl).forEach((b, j) => b.setAttribute('aria-selected', String(j === i))); panelEl.innerHTML = render(cats[i]); };
  tabsEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    show(+b.dataset.i);
    tabsEl.scrollTo({ left: b.offsetLeft - tabsEl.clientWidth / 2 + b.clientWidth / 2, behavior: UI.RM() ? 'auto' : 'smooth' });
  });
  show(0);
}
const nu = s => esc(s).replace(/\d[\d\-]*/g, m => `<span class="nu">${m}</span>`);
const dish = (r, i) => `<li style="--i:${i}"><span class="n">${nu(r[0])}</span><span class="p">${esc(r[2])}</span>${r[1] ? `<span class="d">${esc(r[1])}</span>` : ''}</li>`;
tabset($('#foodtabs'), $('#foodpanel'), C.food, c =>
  `<h3 class="the sm">${c[0] === 'Sides' ? '' : '<small>The</small> '}${esc(c[0])}</h3><ul class="rows">${c[1].map(dish).join('')}</ul>`);
$('#cocktails').innerHTML = C.cocktails.map(dish).join('');
const cell = (k, v) => `<span>${v ? (k ? `<em>${k}</em>` : '') + esc(v) : ''}</span>`;
tabset($('#bartabs'), $('#barpanel'), C.bar, c =>
  `<ul class="rows btl">${c[1].map((r, i) => `<li style="--i:${Math.min(i, 12)}"><span class="n">${esc(r[0])}</span><span class="p">${r[3] ? cell('', r[3]) : cell('G', r[1]) + cell('B', r[2])}</span></li>`).join('')}</ul>`);

/* 4. the list. Dates are read in Beirut time, so a night drops off once it has passed. */
const key = d => new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const today = key(new Date());
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const at = k => new Date(k + 'T12:00:00Z');
const short = k => { const d = at(k); return `${WD[d.getUTCDay()]}, ${d.getUTCDate()} ${MO[d.getUTCMonth()]}`; };
const long = k => `${short(k)} ${at(k).getUTCFullYear()}`;

function nightRows() {
  const rows = C.lineup.filter(r => r[0] >= today).map(r => ({ k: r[0], who: r[1], note: r[2], priv: !!r[3] }));
  const have = new Set(C.lineup.map(r => r[0]));
  /* the bio says Friday and Saturday: the next six weekends are always there, with or without a posted line-up */
  for (let i = 0; i < 42; i++) {
    const d = at(today); d.setUTCDate(d.getUTCDate() + i);
    const k = d.toISOString().slice(0, 10), wd = d.getUTCDay();
    if ((wd === 5 || wd === 6) && !have.has(k)) rows.push({ k, who: wd === 5 ? 'Friday night' : 'Saturday night', note: '', plain: true });
  }
  return rows.sort((a, b) => a.k < b.k ? -1 : 1);
}
const brunchRows = () => C.brunches.filter(r => r[0] >= today).map(r => ({ k: r[0], who: r[1], note: 'Lunch and drinks from 1 PM' }));

const st = { kind: 'night', k: null, guests: 2, where: 'Terrace table', name: '', all: false };
const listEl = $('#nights'), moreBtn = $('#morenights'), readyEl = $('#ready'), waBtn = $('#wa'), whoEl = $('#who');
const rowsNow = () => st.kind === 'night' ? nightRows() : brunchRows();
const picked = () => rowsNow().find(r => r.k === st.k && !r.priv);
const party = () => st.guests > 1 ? `${st.name} + ${st.guests - 1}` : st.name;
const partyH = () => esc(st.name) + (st.guests > 1 ? ` <span class="nu">+ ${st.guests - 1}</span>` : '');

function paintList() {
  const rows = rowsNow(), cut = 6, shown = st.all ? rows : rows.slice(0, cut);
  $('#segnote').textContent = st.kind === 'night'
    ? 'Fridays and Saturdays, plus every date on their Holiday Schedule 2026.'
    : rows.length ? 'Holiday Brunches 2026. Lunch and drinks, starting 1 PM.' : 'No brunch dates are posted right now. Call the door to ask about the next one.';
  listEl.innerHTML = shown.map((r, i) => `<li style="--i:${Math.min(i, 8)}"><button type="button" data-k="${r.k}" aria-pressed="${r.k === st.k}"${r.priv ? ' disabled' : ''}>
    <span class="dt">${short(r.k)}</span>
    <span class="nm">${r.priv ? 'Private' : esc(r.who)}${r.priv ? '<small>Closed for a private night</small>' : r.note ? `<small>${esc(r.note)}</small>` : ''}</span>
    <span class="tick" aria-hidden="true"></span>
    ${r.k === st.k && st.name ? `<span class="yours">${partyH()}</span>` : ''}</button></li>`).join('');
  moreBtn.hidden = st.all || rows.length <= cut;
  moreBtn.textContent = st.kind === 'night' ? `Show all ${rows.length} nights` : 'Show every brunch';
  $('#wherefld').hidden = st.kind !== 'night';
}
function message() {
  const r = picked(); if (!r) return '';
  const what = st.kind === 'night' ? `Night: ${long(r.k)}${r.plain ? '' : ', ' + r.who}${r.note ? ' (' + r.note + ')' : ''}` : `Brunch: ${long(r.k)}, ${r.who} (from 1 PM)`;
  return ['Hi Scarlet, I would like to get on the list.', what, `Guests: ${st.guests}`, st.kind === 'night' ? `Where: ${st.where}` : '', `Name: ${st.name}`].filter(Boolean).join('\n');
}
function paintReady() {
  const r = picked(), ok = !!(r && st.name);
  readyEl.classList.toggle('ok', ok);
  readyEl.innerHTML = ok
    ? `<b>${partyH()}</b><br>${short(r.k)}${r.plain ? '' : ', ' + esc(r.who)}${st.kind === 'night' ? ', ' + st.where.toLowerCase() : ', brunch'}. Ready to send.`
    : !r && !st.name ? 'Pick a date above and add your name.' : !r ? 'Now pick a date above.' : 'Now add the name for the list.';
  waBtn.href = ok ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(message())}` : '#';
  waBtn.setAttribute('aria-disabled', String(!ok));
}
const paint = () => { paintList(); paintReady(); };

listEl.addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b || b.disabled) return;
  st.k = st.k === b.dataset.k ? null : b.dataset.k;
  /* keep the animation from replaying on every tap: only the pressed state and the name line change */
  $$('button[data-k]', listEl).forEach(x => { x.setAttribute('aria-pressed', String(x.dataset.k === st.k)); const y = $('.yours', x); if (y) y.remove(); });
  if (st.k && st.name) b.insertAdjacentHTML('beforeend', `<span class="yours">${partyH()}</span>`);
  paintReady();
});
moreBtn.addEventListener('click', () => { st.all = true; paintList(); });
$$('.seg button').forEach(b => b.addEventListener('click', () => {
  st.kind = b.dataset.kind; st.k = null; st.all = false;
  $$('.seg button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
  paint();
}));
$$('[data-g]').forEach(b => b.addEventListener('click', () => {
  st.guests = Math.min(20, Math.max(1, st.guests + +b.dataset.g)); $('#guests').textContent = st.guests; syncName(); paintReady();
}));
$$('input[name=where]').forEach(i => i.addEventListener('change', () => { st.where = i.value; paintReady(); }));
function syncName() {
  const b = st.k && $(`button[data-k="${st.k}"]`, listEl); if (!b) return;
  let y = $('.yours', b);
  if (!st.name) { if (y) y.remove(); return; }
  if (!y) { b.insertAdjacentHTML('beforeend', '<span class="yours"></span>'); y = $('.yours', b); }
  y.innerHTML = partyH();
}
whoEl.addEventListener('input', () => { st.name = whoEl.value.trim().replace(/\s+/g, ' '); syncName(); paintReady(); });
$('#ask').addEventListener('submit', e => e.preventDefault());
waBtn.addEventListener('click', e => {
  if (picked() && st.name) return;
  e.preventDefault();
  if (!picked()) { UI.toast('Pick a date on the list first'); listEl.scrollIntoView({ block: 'center', behavior: UI.RM() ? 'auto' : 'smooth' }); }
  else { UI.toast('Add the name for the list'); whoEl.focus(); }
});
paint();

/* the holiday line in "find us" goes away once the run is over */
if (today > '2027-01-02') { const r = $('#runline'); if (r) r.parentNode.remove(); }

/* 5. page machinery */
UI.rail($('#foodrail'), $('#fooddots'));
UI.rail($('#redrail'), $('#reddots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
