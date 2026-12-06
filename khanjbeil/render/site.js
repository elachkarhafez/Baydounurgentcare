/* Khan Jbeil: the page is a sheet of stamps on their placemat paper, and their seal is the postmark. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };

/* 1. the opening: the seal comes down like a hand stamp, the lettering inks in right to left, the postmark waves are
   drawn beside it, then the white sheet tears along its perforation as the seal flies to the corner of the hero stamp */
const sign = $('#sign');
const stampDown = (c, b) => {
  const seal = c.S.parts.seal.g;
  c.animate(seal, [{ opacity: 0, scale: 1.55, rotate: '-20deg' }, { opacity: 1, scale: .94, rotate: '0deg', offset: .5 }, { opacity: 1, scale: 1.03, rotate: '0deg', offset: .76 }, { opacity: 1, scale: 1, rotate: '0deg' }], { at: b.at, dur: .4, ease: 'cubic-bezier(.3,0,.2,1)' });
  const ring = svgEl('circle', { cx: 328, cy: 312, r: 322, fill: 'none', stroke: '#43A5A3', 'stroke-width': 7 });
  ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = '50% 50%';
  c.S.fx.appendChild(ring); c.temp(ring);
  c.animate(ring, [{ opacity: 0, scale: 1 }, { opacity: .55, scale: 1.02, offset: .1 }, { opacity: 0, scale: 1.3 }], { at: b.at + .2, dur: .5, ease: 'ease-out' });
  /* paper behind the sheet, so the perforation reads as dots until the sheet tears */
  const back = document.createElement('div'); back.className = 'pr-back'; back.setAttribute('aria-hidden', 'true');
  document.body.appendChild(back); c.temp(back);
  c.animate(back, [{ opacity: 1 }, { opacity: 1, offset: .96 }, { opacity: 0 }], { at: 0, dur: 1.66, ease: 'linear' });
  return b.at + .7;
};
const postmark = (c, b) => {
  [228, 272, 316, 360, 404].forEach((y, k) => {
    let d = `M-18 ${y}`; for (let i = 0; i < 9; i++) d += 'q-20 -22 -40 0t-40 0';
    const p = svgEl('path', { d, pathLength: 1, fill: 'none', stroke: '#427973', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '1 1' });
    c.S.svg.insertBefore(p, c.S.svg.firstChild); c.temp(p);
    c.animate(p, [{ strokeDashoffset: 1, opacity: .85 }, { strokeDashoffset: 0, opacity: .85 }], { at: b.at + k * .04, dur: .42, ease: 'cubic-bezier(.4,0,.2,1)' });
  });
  return b.at + .6;
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#fff', strokeWidth: 5 },
  exit: 'split',
  handoff: { at: 1.56, dur: .6 },
  beats: [
    { type: 'custom', at: 0, run: stampDown },
    { type: 'particles', from: [328, 312], shape: 'dot', count: 18, color: ['#43A5A3', '#427973', '#B95570'], angle: -90, spread: 360, speed: 640, gravity: 0, size: 9, life: .5, at: .2, dur: .08, opacity: .9, seed: 4 },
    { type: 'trace', target: 'arcs', at: .3, dur: .42 },
    { type: 'fill', target: 'arcs', at: .6, dur: .22 },
    { type: 'rise', target: 'khan', at: .4, stagger: .1, dy: 74, dur: .44 },
    { type: 'rise', target: 'jbeil', at: .72, dy: 60, dur: .44 },
    { type: 'pop', target: 'dots', at: .9, stagger: .06, dur: .3, over: 1.5 },
    { type: 'pop', target: 'caps', at: .84, stagger: .04, dur: .28, over: 1.4 },
    { type: 'rise', target: 'tag', at: 1.04, stagger: .045, dy: 26, dur: .36 },
    { type: 'custom', at: .98, run: postmark },
    { type: 'sweep', at: 1.22, dur: .4 }
  ]
});

/* 2. Beirut time */
const KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
function beirut(now = new Date()) {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(now).forEach(x => p[x.type] = x.value);
  return { iso: `${p.year}-${p.month}-${p.day}`, wd: KEYS.indexOf(p.weekday.toLowerCase().slice(0, 3)) };
}
const NOW = beirut(), live = until => !until || until >= NOW.iso;

/* 3. the stamps */
const stamp = (s, i, numbered) => {
  const alt = s.alt || s.name + (s.note ? ', ' + s.note.toLowerCase() : '') + ' at Khan Jbeil';
  const cap = numbered
    ? `<b>${esc(s.name)}</b><em>No. ${i + 1}</em>`
    : `<b>${esc(s.name)}</b><em>${esc(s.note || '')}</em>`;
  const sub = numbered ? `<figcaption class="sub"><span>${esc(s.note || ' ')}</span></figcaption>` : '';
  return `<figure class="stamp" data-reveal style="--d:${(Math.min(i, 3) * .07).toFixed(2)}s"><div class="perf"><div class="frame"><img src="media/${s.img}.jpg" alt="${esc(alt)}" width="${s.w}" height="${s.h}" loading="lazy"></div><figcaption>${cap}</figcaption>${sub}</div></figure>`;
};
$('#table-rail').innerHTML = C.table.map((s, i) => stamp(s, i, true)).join('');
$('#night-rail').innerHTML = C.nights.filter(n => live(n.until)).map((s, i) => stamp(s, i, false)).join('');
UI.rail($('#table-rail'), $('#table-dots'));
UI.rail($('#night-rail'), $('#night-dots'));

/* 4. which table: two stamps, the seal lands on the one you pick and the right way to book it shows up */
const opts = $$('.opt'), ways = $$('.way');
const nights = ['Friday', 'Saturday'].concat(live(C.nye.until) ? [C.nye.label] : []);
const state = { kind: 'table', night: NOW.wd === 6 ? 'Saturday' : 'Friday', guests: 4 };
const wa = text => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;
function paintMsg() {
  const text = `Hi Khan Jbeil, I'd like to book a sahriye table. Night: ${state.night}. Guests: ${state.guests}.`;
  $('#msg').textContent = text; $('#send').href = wa(text); $('#guests').textContent = state.guests;
  $$('#night-chips button').forEach(b => b.setAttribute('aria-checked', b.dataset.night === state.night ? 'true' : 'false'));
}
function choose(kind, focus) {
  state.kind = kind;
  opts.forEach(o => { const on = o.dataset.kind === kind; o.setAttribute('aria-checked', on ? 'true' : 'false'); o.tabIndex = on ? 0 : -1; if (on && focus) o.focus(); });
  ways.forEach(w => { const on = w.dataset.way === kind; w.hidden = !on; w.classList.toggle('in', on); });
}
$('#night-chips').innerHTML = nights.map(n => `<button type="button" role="radio" data-night="${esc(n)}">${esc(n)}</button>`).join('');
$('#night-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.night = b.dataset.night; paintMsg(); } });
$$('.step button').forEach(b => b.addEventListener('click', () => { state.guests = Math.min(40, Math.max(1, state.guests + +b.dataset.step)); paintMsg(); }));
opts.forEach((o, i) => {
  o.addEventListener('click', () => choose(o.dataset.kind));
  o.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); choose(opts[1 - i].dataset.kind, true); } });
});
choose('table'); ways.forEach(w => w.classList.remove('in')); paintMsg();

/* 5. facts into links, open now in Beirut */
$$('[data-wa]').forEach(a => a.href = wa("Hi Khan Jbeil, I'd like to book a table."));
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-menu]').forEach(a => a.href = C.menuUrl);
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'), t = id.length > 1 && $(id); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', id);
}));
