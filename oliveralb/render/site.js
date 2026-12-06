/* Olivera. The page is their wall of lit arched niches, one arch per night of the week, because the room is built around
   that wall and the week runs on a different table each night (French Tuesdays, Mediterranean Thursdays, the Sunday buffet). */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* pieces of their traced logo, reused small: the branch and the word in the nav, the branch on the Monday card */
function svgOf(groups, cls) {
  const ps = LOGO.parts.filter(p => groups.includes(p.group));
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg class="${cls}" viewBox="${b[0]} ${b[1]} ${b[2] - b[0]} ${b[3] - b[1]}" aria-hidden="true" fill="currentColor">${ps.map(p => `<path d="${p.d}"/>`).join('')}</svg>`;
}
const BRANCH = ['stem', 'leaves', 'olives'];
$('.brand').innerHTML = svgOf(BRANCH, 'bm') + svgOf(['word', 'dot'], 'bw');

/* 1. the opening, on their poster cream: the stem draws itself, the five leaves grow out of it one by one from where they
   join it, the olives swell on, "olivera" rises letter by letter, then one olive lets go of the branch, drops and lands
   as the dot of the i. A few leaves drift down, a shine crosses, and the logo settles into the page. */
const sign = $('#sign');
const mid = id => { const b = LOGO.parts.find(p => p.id === id).bbox; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
const JOIN = { leaf1: '0% 100%', leaf2: '0% 0%', leaf3: '0% 100%', leaf4: '0% 0%', leaf5: '0% 100%' };   // the end of each leaf that touches the stem
function growLeaves(ctx, b) {
  let end = b.at;
  Object.keys(JOIN).forEach((id, k) => {
    const x = ctx.S.parts[id], o = JOIN[id], at = b.at + k * .09, up = o === '0% 100%' ? -1 : 1;
    ctx.animate(x.g, [
      { opacity: 0, scale: .05, rotate: 16 * up + 'deg', transformOrigin: o },
      { opacity: 1, scale: 1.07, rotate: -3 * up + 'deg', transformOrigin: o, offset: .68 },
      { opacity: 1, scale: 1, rotate: '0deg', transformOrigin: o }
    ], { at, dur: .42, ease: 'cubic-bezier(.3,.8,.3,1)' });
    end = at + .42;
  });
  return end;
}
function dropOlive(ctx, b) {
  const dot = ctx.S.parts.idot, from = mid('olive3'), to = mid('idot'), dx = from[0] - to[0], dy = from[1] - to[1];
  ctx.animate(ctx.S.parts.olive3.g, [{ scale: 1 }, { scale: 1.22, offset: .5 }, { scale: 1 }], { at: b.at - .16, dur: .22, ease: 'ease-in-out' });
  ctx.animate(dot.g, [
    { opacity: 0, translate: `${dx}px ${dy}px`, scale: '1 1', easing: 'cubic-bezier(.5,0,.9,.55)' },
    { opacity: 1, translate: `${dx}px ${dy}px`, scale: '1 1', offset: .04, easing: 'cubic-bezier(.5,0,.9,.55)' },
    { opacity: 1, translate: '0px 0px', scale: '1 1', offset: .6, easing: 'ease-out' },
    { opacity: 1, translate: '0px 14px', scale: '1.3 .7', offset: .66, easing: 'cubic-bezier(.2,.7,.4,1)' },
    { opacity: 1, translate: '0px -58px', scale: '.94 1.08', offset: .8, easing: 'cubic-bezier(.5,0,.8,.5)' },
    { opacity: 1, translate: '0px 0px', scale: '1.1 .9', offset: .93 },
    { opacity: 1, translate: '0px 0px', scale: '1 1' }
  ], { at: b.at, dur: .52, ease: 'linear' });
  return b.at + .52;
}
const leaf = (s, col, r) => {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', `M${-s} 0Q0 ${-s * .55} ${s} 0Q0 ${s * .55} ${-s} 0Z`); p.setAttribute('fill', col); p.setAttribute('transform', `rotate(${r() * 180})`);
  return p;
};
Sign.intro(sign, LOGO, {
  mount: { label: 'Olivera', glow: false, strokeWidth: 9 },
  exit: 'fade',
  handoff: { at: 1.7, dur: .5 },
  beats: [
    { type: 'trace', target: 'stem', at: 0, dur: .4 },
    { type: 'fill', target: 'stem', at: .28, dur: .2 },
    { type: 'custom', at: .18, run: growLeaves },
    { type: 'pop', target: 'olives', at: .5, stagger: .06, dur: .32, over: 1.3, order: 'x' },
    { type: 'rise', target: 'word', at: .68, stagger: .05, dy: 170, order: 'x' },
    { type: 'custom', at: 1.12, run: dropOlive },
    { type: 'particles', from: 'leaves', shape: leaf, count: 7, color: ['#384534', '#616141', '#BDCFB7'], angle: 96, spread: 70, speed: 380, gravity: 900, size: 50, life: 1.0, at: .62, dur: .5, opacity: .9, seed: 5 },
    { type: 'sweep', at: 1.3, dur: .42 }
  ]
});

/* 2. dates and time, always in Beirut */
const KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function beirut(now = new Date()) {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: C.tz, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).formatToParts(now).forEach(x => p[x.type] = x.value);
  return { y: +p.year, mo: +p.month, d: +p.day, wd: KEYS.indexOf(p.weekday.toLowerCase().slice(0, 3)) };
}
const NOW = beirut(), TODAY = KEYS[NOW.wd];
const iso = (i = 0) => new Date(Date.UTC(NOW.y, NOW.mo - 1, NOW.d + i)).toISOString().slice(0, 10);
const live = until => !until || until >= iso();
const night = k => C.week.find(n => n.k === k);
/* the next seven days, in order, with their dates */
const NEXT = [0, 1, 2, 3, 4, 5, 6].map(i => {
  const dt = new Date(Date.UTC(NOW.y, NOW.mo - 1, NOW.d + i)), n = night(KEYS[(NOW.wd + i) % 7]);
  return { n, i, date: dt.getUTCDate(), month: MONTHS[dt.getUTCMonth()] };
});
const dateOf = k => NEXT.find(x => x.n.k === k);
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);

/* 3. the wall: seven arched niches, each with a drawn jug like the ones on their wall. The lit one is the chosen night. */
const ARCH = 'M1 66V23a22 22 0 0 1 44 0v43z';
const JUGS = [
  '<path d="M19 63c-6-4-7-14-3-20 2-3 3-6 3-9l-1-3h10l-1 3c0 3 1 6 3 9 4 6 3 16-3 20z"/>',
  '<path d="M18 63c-6-6-6-16-1-21v-7h12v7c5 5 5 15-1 21z"/><path d="M17 37c-6 0-6 8-1 9M29 37c6 0 6 8 1 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  '<circle cx="23" cy="49" r="9.5" fill="none" stroke="currentColor" stroke-width="5.4"/><path d="M20.4 30h5.2v10h-5.2zM16 61h14v2.6H16z"/>',
  '<path d="M17 63V47c0-5 4-7 4-12v-6h4v6c0 5 4 7 4 12v16z"/>'
];
const wall = $('#wall'), panel = $('#night');
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="nclip"><path d="${ARCH}"/></clipPath>
  <radialGradient id="nglow" cx=".5" cy="1" r=".95" fx=".5" fy="1"><stop offset="0" stop-color="#F0C679"/><stop offset=".45" stop-color="#F0C679" stop-opacity=".5"/><stop offset="1" stop-color="#F0C679" stop-opacity="0"/></radialGradient>
  <linearGradient id="nshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#602F19" stop-opacity=".75"/><stop offset=".6" stop-color="#602F19" stop-opacity="0"/></linearGradient></defs></svg>`);
wall.innerHTML = C.week.map((n, i) => `<button type="button" class="niche${n.closed ? ' closed' : ''}" role="tab" id="tab-${n.k}" data-k="${n.k}" aria-controls="night" aria-selected="false" tabindex="-1" aria-label="${esc(n.day + (n.closed ? ', closed' : n.script ? ', ' + n.title + ' ' + n.script : ''))}">
  <svg viewBox="0 0 46 67" aria-hidden="true"><path class="back" d="${ARCH}" fill="#814116"/><path d="${ARCH}" fill="url(#nshade)"/>
  <g clip-path="url(#nclip)"><ellipse class="glow" cx="23" cy="66" rx="30" ry="34" fill="url(#nglow)"/></g>
  <g class="jug" fill="#F8E7D3" color="#F8E7D3">${JUGS[i % JUGS.length]}</g><path d="M0 65.2h46" stroke="#F8E7D3" stroke-width="1.6"/></svg>
  <b>${n.short}</b>${n.k === TODAY ? '<small>Today</small>' : ''}</button>`).join('');
const tabs = $$('.niche', wall);

function renderNight(n) {
  const d = dateOf(n.k), open = !n.closed, nextOpen = NEXT.find(x => x.i > 0 && !x.n.closed) || NEXT.find(x => !x.n.closed);
  const fig = n.closed ? `<figure class="shut">${svgOf(BRANCH, '')}</figure>`
    : `<figure class="${n.poster ? 'poster' : ''}"><img src="${n.img}" alt="${esc(n.alt)}" ${n.poster ? 'width="1000" height="1250"' : 'width="720" height="540"'}${n.pos ? ` style="object-position:${n.pos}"` : ''}></figure>`;
  const note = n.note && live(n.note.until) ? `<p class="note">${esc(n.note.text)}</p>` : '';
  const facts = (n.facts || []).map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('');
  const res = open ? n : nextOpen.n;
  panel.setAttribute('aria-labelledby', 'tab-' + n.k);
  panel.innerHTML = `${fig}<div class="txt">
    <h3>${esc(n.title)}${n.script ? ` <span class="script">${esc(n.script)}</span>` : ''}</h3>
    <p>${esc(n.text)}</p>${note}${facts ? `<dl class="facts">${facts}</dl>` : ''}
    <div class="act"><button class="btn" type="button" data-reserve="${res.k}">Reserve ${esc(res.day)}${open && d ? ' ' + d.date + ' ' + d.month.slice(0, 3) : ''}</button>
    <a class="btn btn-line" href="${esc(C.menuUrl)}" target="_blank" rel="noopener">See the menu</a></div></div>`;
}
let current = null;
function pick(k, o = {}) {
  if (k === current) return;
  current = k;
  tabs.forEach(t => { const on = t.dataset.k === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && o.focus) t.focus(); });
  renderNight(night(k));
  if (!RM && o.animate !== false && panel.animate) panel.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
wall.addEventListener('click', e => { const t = e.target.closest('.niche'); if (t) pick(t.dataset.k); });
wall.addEventListener('keydown', e => {
  const i = tabs.indexOf(document.activeElement); if (i < 0) return;
  const j = e.key === 'ArrowRight' ? (i + 1) % 7 : e.key === 'ArrowLeft' ? (i + 6) % 7 : e.key === 'Home' ? 0 : e.key === 'End' ? 6 : -1;
  if (j >= 0) { e.preventDefault(); pick(tabs[j].dataset.k, { focus: true }); }
});
pick((NEXT.find(x => !x.n.closed) || NEXT[0]).n.k, { animate: false });
/* it shows itself once: the LED strips come on along the wall, left to right, then only the chosen night stays lit */
if (!RM && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    tabs.forEach((t, i) => { setTimeout(() => t.classList.add('lit'), 120 + i * 95); setTimeout(() => t.classList.remove('lit'), 620 + i * 95); });
  }, { threshold: .7 });
  io.observe(wall);
}

/* 4. winter dishes, dated posts, letters */
$('#dishes').innerHTML = C.dishes.map(d => `<figure class="dish"><img src="${d.img}" alt="${esc(d.name)} at Olivera" width="720" height="960" loading="lazy"><figcaption>${esc(d.name)}</figcaption></figure>`).join('');
UI.rail($('#dishes'), $('#dish-dots'));
const dates = C.dates.filter(d => live(d.until));
$('#datelist').innerHTML = dates.map(d => `<li><img src="${d.img}" alt="" width="64" height="80" loading="lazy"><div><span class="when">${esc(d.when)}</span><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p>
  <a href="${esc(wa(`Hi Olivera, I'd like to ask about ${d.ask}.`))}" target="_blank" rel="noopener">Ask about it</a></div></li>`).join('');
if (!dates.length) $('#dates').classList.add('none');
$('#quotes').innerHTML = C.letters.map(l => `<li><blockquote>“${esc(l.q)}”</blockquote><cite>${esc(l.by)}, ${esc(l.where)}</cite></li>`).join('');

/* 5. hours and links */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text.replace(/ (AM|PM)/g, (m, a) => ' ' + a.toLowerCase())}</span></li>`).join('');
$$('[data-open-now]').forEach(el => { el.textContent = el.textContent.replace(/ (AM|PM)/g, (m, a) => ' ' + a.toLowerCase()); });
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-menu]').forEach(a => { a.href = C.menuUrl; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$$('[data-ask]').forEach(a => { a.href = wa(`Hi Olivera, I'd like to ask about ${a.dataset.ask}.`); a.target = '_blank'; a.rel = 'noopener'; });

/* 6. reserve: night, guests, time and a name become one message. WhatsApp opens with it written; calling is one tap. */
const sheet = UI.sheet($('#reserve')), R = { k: null, guests: 2, time: '', name: '' };
const WHAT = n => n.k === 'tue' ? 'Tuesdays à la française, $26 per person' : n.k === 'thu' ? 'Around the Mediterranean, $28 per person, drinks à la carte'
  : n.k === 'sun' ? 'Sunday Mediterranean buffet from 1 pm. $33 adults, $16 kids' : 'À la carte';
$('#r-nights').innerHTML = NEXT.filter(x => !x.n.closed).map(x => `<label class="pr-choice"><input type="radio" name="night" value="${x.n.k}"><span>${x.i === 0 ? 'Today' : x.n.short} ${x.date} ${x.month.slice(0, 3)}</span></label>`).join('');
const mins = t => { const [h, m] = t.split(':'); return +h * 60 + +m; };
function times(n) {
  const [o, c0] = C.hours[n.k].map(mins), c = c0 <= o ? c0 + 1440 : c0, out = ['<option value="">Not sure yet</option>'];
  for (let m = o; m <= c - 90; m += 30) { const t = Hours.fmt(m).replace(/ (AM|PM)/, (x, a) => ' ' + a.toLowerCase()); out.push(`<option${t === R.time ? ' selected' : ''}>${t}</option>`); }
  return out.join('');
}
function message() {
  const n = night(R.k), d = dateOf(R.k);
  return ['Hi Olivera, I\'d like to reserve a table.',
    `Night: ${n.day} ${d.date} ${d.month}${n.special ? ' (' + n.title + ' ' + n.script + ')' : ''}`,
    `Guests: ${R.guests}`, R.time && `Time: around ${R.time}`, R.name && `Name: ${R.name}`].filter(Boolean).join('\n');
}
function paint() {
  const n = night(R.k);
  $$('#r-nights input').forEach(i => { i.checked = i.value === R.k; });
  $('#r-what').textContent = WHAT(n);
  $('#r-guests').textContent = R.guests;
  const m = message(); $('#r-msg').textContent = m; $('#r-wa').href = wa(m);
}
function setNight(k) { R.k = k; const sel = $('#r-time'); sel.innerHTML = times(night(k)); R.time = sel.value; paint(); }
$('#r-nights').addEventListener('change', e => setNight(e.target.value));
$('#rform').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { R.guests = Math.max(1, Math.min(30, R.guests + +b.dataset.g)); paint(); } });
$('#r-time').addEventListener('change', e => { R.time = e.target.value; paint(); });
$('#r-name').addEventListener('input', e => { R.name = e.target.value.trim().slice(0, 40); paint(); });
$('#rform').addEventListener('submit', e => e.preventDefault());
$('#r-call').href = 'tel:' + C.phone;
setNight((NEXT.find(x => !x.n.closed)).n.k);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-reserve]'); if (!b) return;
  const k = b.dataset.reserve || (current && !night(current).closed ? current : R.k);
  setNight(k); sheet.open(b);
});

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
