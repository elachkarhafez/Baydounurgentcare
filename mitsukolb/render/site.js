/* Mitsuko: the opening (the crest unfolds petal by petal), the hero film captions, the five-petal tasting and page bits. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const B = /*BLOSSOM*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
function mk(tag, a, parent) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
let uid = 0;

/* The crest from the trace: five petals (the traced outline cut along its radial gaps), stamen lines, traced dots, centre ring. */
function crest(parent, o = {}) {
  const id = 'cr' + (++uid), g = mk('g', { class: 'crest' }, parent), defs = mk('defs', {}, g);
  const fg = o.fg || '#6E021B', bg = o.bg || '#FFE8EC';
  mk('path', { id: id + 'o', d: B.outer }, mk('clipPath', { id: id + 'oc' }, defs));
  const pets = B.wedges.map((w, k) => {
    mk('polygon', { points: w }, mk('clipPath', { id: id + 'w' + k }, defs));
    const pg = mk('g', { class: 'pet', 'data-i': k }, g), cl = mk('g', { 'clip-path': `url(#${id}w${k})` }, pg);
    const base = mk('path', o.dial ? { class: 'pet-base', d: B.outer } : { d: B.outer, fill: fg }, cl);
    let ink = null;
    if (o.dial) ink = mk('circle', { class: 'ink', cx: B.cx, cy: B.cy, r: 60 }, mk('g', { 'clip-path': `url(#${id}oc)` }, cl));
    return { g: pg, base, ink };
  });
  const st = mk('g', { class: 'stam' }, g), lines = [], dots = [];
  B.dots.forEach(([x, y]) => {
    const a = Math.atan2(y - B.cy, x - B.cx);
    lines.push(mk('line', { x1: (B.cx + 7 * Math.cos(a)).toFixed(2), y1: (B.cy + 7 * Math.sin(a)).toFixed(2), x2: x, y2: y, stroke: bg, 'stroke-width': .75, 'stroke-linecap': 'round', pathLength: 1 }, st));
    dots.push(mk('circle', { cx: x, cy: y, r: 2.5, fill: bg }, st));
  });
  const ring = mk('circle', { class: 'ring', cx: B.cx, cy: B.cy, r: 7, fill: bg }, g);
  const disc = mk('circle', { class: 'disc', cx: B.cx, cy: B.cy, r: 5.1, fill: fg }, g);
  if (o.dial) { lines.forEach(l => l.removeAttribute('stroke')); dots.forEach(d => d.removeAttribute('fill')); ring.removeAttribute('fill'); disc.removeAttribute('fill'); }
  return { g, pets, lines, dots, ring, disc, st };
}

/* 1. the opening */
const sign = $('#sign');
const WORD = { viewBox: LOGO.viewBox, parts: LOGO.parts.filter(p => p.id !== 'p0') };
const mopts = { label: 'Mitsuko 光子', glow: false, strokeColor: '#6E021B', strokeWidth: .5 };
const S = Sign.mount(sign, WORD, mopts);
const CR = crest(S.svg);
S.svg.insertBefore(CR.g, S.svg.firstChild.nextSibling);
const ORIGIN = `${B.cx}px ${B.cy}px`;
[...CR.pets.map(p => p.g), ...CR.lines].forEach(n => { n.style.transformBox = 'view-box'; n.style.transformOrigin = ORIGIN; });
[...CR.dots, CR.ring, CR.disc].forEach(n => { n.style.transformBox = 'fill-box'; n.style.transformOrigin = '50% 50%'; });

const E = 'cubic-bezier(.2,.8,.2,1)';
Sign.intro(sign, WORD, {
  mount: mopts,
  exit: 'split',
  handoff: { at: 2.05, dur: .6 },
  beats: [
    { type: 'custom', at: 0, run(c) {   // a soft ink wash blooms behind the crest, like ink dropped in water
      const wash = mk('circle', { cx: B.cx, cy: B.cy, r: 46, fill: '#6E021B' });
      wash.style.transformBox = 'fill-box'; wash.style.transformOrigin = '50% 50%'; wash.style.filter = 'blur(8px)';
      c.svg.insertBefore(wash, c.svg.firstChild.nextSibling); c.temp(wash);
      c.animate(wash, [{ opacity: 0, transform: 'scale(.25)' }, { opacity: .22, transform: 'scale(1)', offset: .35 }, { opacity: 0, transform: 'scale(1.9)' }], { at: 0, dur: 1.7, ease: 'ease-out' });
      return 1.7;
    } },
    { type: 'custom', at: .08, run(c) {  // the petals unfold one by one, top first, then clockwise
      CR.pets.forEach((p, k) => c.animate(p.g, [{ opacity: 0, transform: 'rotate(-42deg) scale(.15)' }, { opacity: 1, transform: 'rotate(0deg) scale(1)' }], { at: .08 + k * .13, dur: .62, ease: 'cubic-bezier(.25,1.25,.4,1)' }));
      return .08 + 4 * .13 + .62;
    } },
    { type: 'custom', at: .7, run(c) {   // the centre ring opens, then the stamens draw out to their dots
      c.animate(CR.ring, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { at: .7, dur: .4, ease: E });
      c.animate(CR.disc, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { at: .78, dur: .4, ease: E });
      CR.lines.forEach((l, k) => {
        l.setAttribute('stroke-dasharray', '1 1');
        c.animate(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .85 + k * .025, dur: .38, ease: E });
      });
      CR.dots.forEach((d, k) => c.animate(d, [{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .7 }, { transform: 'scale(1)' }], { at: 1.12 + k * .025, dur: .34, ease: E }));
      return 1.12 + 15 * .025 + .34;
    } },
    { type: 'rise', target: 'line1', at: 1.2, stagger: .07, dur: .55, dy: 14 },
    { type: 'custom', at: 0, run(c) {    // the kanji wait off stage until their strokes start, so no caps show early
      c.pick(['line2', 'line3']).forEach(x => c.animate(x.g, [{ opacity: 0 }, { opacity: 1 }], { at: 1.48, dur: .08 }));
      return 1.56;
    } },
    { type: 'trace', target: ['line2', 'line3'], at: 1.5, dur: .45, stagger: .08 },
    { type: 'fill', target: ['line2', 'line3'], at: 1.78, stagger: .06 },
    { type: 'particles', from: [B.cx, B.cy], shape: 'petal', count: 7, color: ['#DAACB6', '#A45669', '#6E021B'], at: .9, dur: .8, angle: -90, spread: 140, speed: .35, gravity: .2, life: 1.3, size: 1.1, opacity: .8, seed: 4 },
    { type: 'sweep', at: 1.75, dur: .6 }
  ],
  onDone: () => document.documentElement.classList.add('intro-done')
});

/* 2. the hero film: their reels, cut together; the caption follows the clip */
const film = $('#film'), cap = $('#cap');
const CAPS = [[0, 'The bowls you love'], [2.6, 'Torched, topped, glazed'], [5.8, 'Bring your crew'], [8.4, 'Come hungry']];
if (film) {
  let cur = 0;
  film.addEventListener('timeupdate', () => {
    let k = 0; CAPS.forEach(([t], i) => { if (film.currentTime >= t) k = i; });
    if (k === cur) return; cur = k;
    cap.classList.add('out'); setTimeout(() => { cap.textContent = CAPS[k][1]; cap.classList.remove('out'); }, 300);
  });
  if (RM) { film.removeAttribute('autoplay'); film.pause(); }
  else { const p = film.play(); if (p && p.catch) p.catch(() => { }); }
  new IntersectionObserver(es => es.forEach(e => { if (RM) return; e.isIntersecting ? film.play().catch(() => { }) : film.pause(); })).observe(film);
}

/* 3. the tasting: five petals, five courses, dessert in the centre */
const CO = window.COURSES, pick = CO.map(() => null);
let ci = 0, guests = 2;
const money = n => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const dialEl = $('#dial');
const ds = mk('svg', { viewBox: `${B.bbox[0] - 3} ${B.bbox[1] - 3} ${B.bbox[2] - B.bbox[0] + 6} ${B.bbox[3] - B.bbox[1] + 6}`, 'aria-hidden': 'true' }, dialEl);
const DL = crest(ds, { dial: true });
DL.pets.forEach((p, k) => p.g.addEventListener('click', () => go(k)));
DL.disc.style.cursor = 'pointer'; DL.disc.addEventListener('click', () => go(5));
const tabs = $('#tabs');
tabs.innerHTML = CO.map((c, k) => `<button class="tab" role="tab" type="button" data-k="${k}" aria-selected="false"><i>${k + 1}</i>${c.short}</button>`).join('');
$$('.tab', tabs).forEach(b => b.addEventListener('click', () => go(+b.dataset.k)));
const rail = $('#dishes'), ddots = $('#dishdots');

function dots(railEl, dotsEl, n) {
  dotsEl.innerHTML = Array.from({ length: n }, () => '<i></i>').join('');
  const upd = () => {
    const kids = [...railEl.children]; if (!kids.length) return;
    const x = railEl.scrollLeft, w = kids[0].offsetWidth + 10;
    const k = Math.min(n - 1, Math.round(x / w));
    [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i === k));
  };
  railEl.onscroll = upd; upd();
}

function go(k, fromPick) {
  ci = k; const c = CO[k];
  $('#step').textContent = 'Course ' + (k + 1) + ' of ' + CO.length;
  $('#cname').textContent = c.name; $('#cnote').textContent = c.note;
  $$('.tab', tabs).forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.classList.toggle('done', pick[i] != null); });
  const t = $$('.tab', tabs)[k]; if (t && fromPick) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' });
  DL.pets.forEach((p, i) => p.g.classList.toggle('now', i === k));
  rail.innerHTML = c.items.map(([n, d, p], i) => {
    const on = pick[k] === i, body = `<b>${n}</b><small>${d || 'From the dessert menu'}</small><span class="pr">${money(p)}<em>${on ? 'Picked' : 'Pick'}</em></span>`;
    return c.photo && i === 0
      ? `<button type="button" class="dish photo" aria-pressed="${on}" data-i="${i}"><img src="${c.photo}" alt="" loading="lazy"><span class="in">${body}</span></button>`
      : `<button type="button" class="dish" aria-pressed="${on}" data-i="${i}">${body}</button>`;
  }).join('');
  rail.scrollLeft = 0;
  $$('.dish', rail).forEach(b => b.addEventListener('click', () => choose(+b.dataset.i)));
  dots(rail, ddots, c.items.length);
  if (!RM && fromPick) rail.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
}

function choose(i) {
  const k = ci; pick[k] = pick[k] === i ? null : i;
  if (k < 5) DL.pets[k].g.classList.toggle('on', pick[k] != null);
  else dialEl.classList.toggle('sweet', pick[k] != null);
  if (pick[k] != null && !RM) dialEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
  ticket(k);
  const next = CO.findIndex((c, j) => j > k && pick[j] == null);
  if (pick[k] != null && next >= 0) setTimeout(() => go(next, true), RM ? 0 : 520);
  else go(k);
}

function plan() {
  const chosen = CO.map((c, k) => pick[k] == null ? null : c.items[pick[k]]).filter(Boolean);
  const pp = chosen.reduce((s, it) => s + it[2], 0);
  return { chosen, pp };
}
function ticket(fresh) {
  const L = $('#lines');
  L.innerHTML = CO.map((c, k) => {
    const it = pick[k] == null ? null : c.items[pick[k]];
    return `<li class="${it ? '' : 'empty'}${k === fresh && it ? ' new' : ''}"><i>${k + 1}</i><span>${it ? it[0] : c.name + ', not picked yet'}</span><span>${it ? money(it[2]) : ''}</span></li>`;
  }).join('');
  const { pp } = plan();
  $('#guests').textContent = guests;
  $('#pp').textContent = money(pp) + ' a person';
  $('#tt').textContent = money(pp * guests) + ' for ' + guests;
}
function message() {
  const { chosen } = plan(), day = $('#day').value, time = $('#time').value;
  let when = '';
  if (day) { const d = new Date(day + 'T12:00'); when = ' on ' + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
  if (time) when += ' at ' + time;
  let m = `Hi Mitsuko! I'd like to book a table for ${guests}${when}.`;
  if (chosen.length) m += '\nWe\'re thinking of: ' + chosen.map(c => c[0]).join(', ') + '.';
  return m + '\n(Planned on your website)';
}
$('#gminus').addEventListener('click', () => { guests = Math.max(1, guests - 1); ticket(); });
$('#gplus').addEventListener('click', () => { guests = Math.min(20, guests + 1); ticket(); });
$('#book-ig').addEventListener('click', () => {
  const m = message();
  try { navigator.clipboard && navigator.clipboard.writeText(m); } catch (e) { }
  UI.toast('Your plan is copied. Paste it in the chat.');
});
try { const t = new Date(); $('#day').min = t.toISOString().slice(0, 10); } catch (e) { }
go(0); ticket();

/* 4. the plates rail */
dots($('#prail'), $('#pdots'), $$('#prail .plate').length);

/* 5. page machinery: calls, the phone bar, reveals that never hide content before they run */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
UI.bar($('.bar'), '#visit, footer');
if ('IntersectionObserver' in window && !RM) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 18% 0px' });
  $$('.rv').forEach(n => { if (n.getBoundingClientRect().top > innerHeight * 1.1) io.observe(n); });
}
