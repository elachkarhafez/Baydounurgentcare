/* Café Libanais. The one idea: their printed menu sheet, read one framed box at a time, picked by each box's own lettering. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const IG = 'https://www.instagram.com/' + C.ig + '/';
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* state used by onDone is declared before the intro (onDone runs synchronously on a second visit) */
let slideTimer = 0, slideIdx = 0, startSlides = () => {};

/* 1. the opening: the sheet header prints itself. The dotted rules run out from the logo like the top of their menu,
   the Arabic كافيه is written right to left, LIBANAIS rises letter by letter, the marks drop on, a little coffee
   steam lifts off the kaf, a light sweep, then the header lifts away like the top sheet. */
const sign = $('#sign');
const [vx, vy, vw, vh] = LOGO.viewBox;
const NS = 'http://www.w3.org/2000/svg';
const dotsBeat = {
  type: 'custom', at: 0,
  run(ctx) {
    const n = 11, gap = vh * .16, r = vh * .028, cy = vy + vh * .62;
    for (let side = 0; side < 2; side++) for (let k = 0; k < n; k++) {
      const c = document.createElementNS(NS, 'circle');
      const x = side ? vx + vw + gap * (k + 1) : vx - gap * (k + 1);
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', cy.toFixed(1)); c.setAttribute('r', r.toFixed(1)); c.setAttribute('fill', '#231F20');
      ctx.S.fx.appendChild(c); ctx.temp(c);
      ctx.animate(c, [{ opacity: 0 }, { opacity: 1 }], { at: .05 + k * .045, dur: .12, ease: 'linear' });
      ctx.animate(c, [{ opacity: 1 }, { opacity: 0 }], { at: 1.4 + (n - k) * .01, dur: .18, ease: 'linear' });
    }
    return 1.6;
  }
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: vh * .012 },
  exit: 'lift',
  handoff: { at: 1.6, dur: .55 },
  stageWidth: Math.min(innerWidth * .76, 420),
  beats: [
    dotsBeat,
    { type: 'trace', target: 'ar', at: 0, dur: .6, stagger: .14 },
    { type: 'fill', target: 'ar', at: .5, stagger: .08 },
    { type: 'rise', target: 'word', at: .3, order: 'x', stagger: .055, dy: vh * .22 },
    { type: 'pop', target: ['marks', 'reg'], at: .85, stagger: .06 },
    { type: 'particles', from: 'kaf', shape: 'steam', count: 9, color: ['#CFC8C5', '#E4DEDB'], at: .75, dur: .5, life: 1.1, opacity: .4, size: vh * .05 },
    { type: 'sweep', at: 1.05, dur: .5 }
  ],
  onDone: () => startSlides()
});

/* 2. hero: their photos in the arch, with their own captions */
const arch = $('#arch'), cap = $('#cap'), adots = $('#arch-dots');
arch.innerHTML = C.slides.map(([src, alt], i) => `<img src="${src}" alt="${esc(alt)}" width="900" height="900"${i ? ' loading="lazy"' : ' fetchpriority="high" class="on"'}>`).join('');
adots.innerHTML = C.slides.map((_, i) => `<button type="button" aria-label="Photo ${i + 1} of ${C.slides.length}"${i ? '' : ' class="on" aria-current="true"'}></button>`).join('');
cap.textContent = '“' + C.slides[0][2] + '”';
const imgs = [...arch.children], db = [...adots.children];
function show(i) {
  slideIdx = (i + imgs.length) % imgs.length;
  imgs.forEach((im, j) => im.classList.toggle('on', j === slideIdx));
  db.forEach((b, j) => { b.classList.toggle('on', j === slideIdx); b.setAttribute('aria-current', j === slideIdx ? 'true' : 'false'); });
  cap.parentNode.classList.add('fade');
  setTimeout(() => { cap.textContent = '“' + C.slides[slideIdx][2] + '”'; cap.parentNode.classList.remove('fade'); }, 300);
}
let archSeen = true;
new IntersectionObserver(es => { archSeen = es[0].isIntersecting; }).observe(arch);
startSlides = () => {
  if (RM() || slideTimer) return;
  slideTimer = setInterval(() => { if (archSeen && !document.hidden) show(slideIdx + 1); }, 4200);
};
db.forEach((b, i) => b.addEventListener('click', () => { show(i); clearInterval(slideTimer); slideTimer = 0; startSlides(); }));

/* 3. THE SHEET: one framed box at a time */
const chips = $('#chips'), fr = $('#fr'), count = $('#count'), paper = $('#paper');
const S = C.sheet;
let cur = -1, col = 0;
chips.innerHTML = S.map((b, i) => `<button type="button" class="chip" role="tab" id="chip-${b.id}" aria-controls="fr" aria-selected="false" data-i="${i}">
  <img src="media/let/${b.id}.png" alt="" width="${b.art[0]}" height="${b.art[1]}" loading="lazy"><span>${esc(b.label)}</span></button>`).join('');
const chipEls = [...chips.children];

function rowsHtml(list) {
  return list.map(r => r.h ? `<p class="sub">${esc(r.h)}</p>` :
    `<div class="row" data-k="${slug(r[0])}"><span class="n">${esc(r[0])}${r[2] ? `<small>${esc(r[2])}</small>` : ''}</span><i class="l" aria-hidden="true"></i><span class="p">${esc(r[1])}</span></div>`).join('');
}
function render(i, o = {}) {
  const b = S[i], first = cur < 0, dir = o.dir || (i > cur ? 1 : -1);
  cur = i; col = o.col || 0;
  const two = b.pages.length > 1;
  const art = b.id === 'sandwiches' ? `<div class="art"><img src="media/let/sandwiches.png" alt="Sandwiches" width="432" height="71"></div>`
    : `<div class="art"><img src="media/let/${b.id}.png" alt="${esc(b.label)}" width="${b.art[0]}" height="${b.art[1]}"></div>`;
  fr.className = 'fr ' + b.frame;
  fr.setAttribute('aria-labelledby', 'chip-' + b.id);
  fr.innerHTML = art + (b.note ? `<p class="note">${esc(b.note)}</p>` : '') +
    (two ? `<div class="colsw" role="group" aria-label="Columns">${b.pages.map((_, k) => `<button type="button" aria-pressed="${k === col}" data-col="${k}">Column ${k + 1}</button>`).join('')}</div>` : '') +
    `<div class="cols${two ? ' two' : ''}">${b.pages.map((p, k) => `<div class="col"${two && k !== col ? ' hidden' : ''}>${rowsHtml(p)}</div>`).join('')}</div>`;
  count.innerHTML = `<b>${esc(b.label)}</b>, box ${i + 1} of ${S.length}`;
  chipEls.forEach((c, j) => c.setAttribute('aria-selected', j === i ? 'true' : 'false'));
  const ch = chipEls[i];
  if (!first && chips.scrollWidth > chips.clientWidth) chips.scrollTo({ left: ch.offsetLeft - 16, behavior: RM() ? 'auto' : 'smooth' });
  $$('.colsw button', fr).forEach(btn => btn.addEventListener('click', () => setCol(+btn.dataset.col)));
  if (first || RM()) return;
  /* the box slides in like the next part of the sheet, its lettering stamps down, the rows print in */
  fr.animate([{ opacity: 0, translate: `${dir * 28}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
  const a = $('.art img', fr);
  a && a.animate([{ scale: 1.25, opacity: 0 }, { scale: .96, opacity: 1, offset: .7 }, { scale: 1, opacity: 1 }], { duration: 420, delay: 80, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
  $$('.col:not([hidden]) .row, .col:not([hidden]) .sub', fr).slice(0, 18).forEach((r, k) =>
    r.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: 140 + k * 22, easing: 'ease-out', fill: 'backwards' }));
}
function setCol(k) {
  col = k;
  $$('.col', fr).forEach((c, j) => { c.hidden = j !== k; });
  $$('.colsw button', fr).forEach((b, j) => b.setAttribute('aria-pressed', j === k ? 'true' : 'false'));
  if (!RM()) $$('.col:not([hidden]) .row', fr).slice(0, 18).forEach((r, j) =>
    r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: j * 15, fill: 'backwards' }));
}
chipEls.forEach((c, i) => c.addEventListener('click', () => { if (i !== cur) render(i); }));
chips.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault(); const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + S.length) % S.length; render(n); chipEls[n].focus();
});
$('#prev').addEventListener('click', () => render((cur - 1 + S.length) % S.length, { dir: -1 }));
$('#next').addEventListener('click', () => render((cur + 1) % S.length, { dir: 1 }));
/* swipe the box sideways for the next one */
let sx = 0, sy = 0;
paper.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
paper.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) render((cur + (dx < 0 ? 1 : -1) + S.length) % S.length, { dir: dx < 0 ? 1 : -1 });
}, { passive: true });
render(0);

/* from a photo or a button to its box (and its line) on the sheet */
function goTo(spec) {
  const [id, key] = spec.split(':'), i = S.findIndex(b => b.id === id);
  if (i < 0) return;
  let c = 0;
  if (key) S[i].pages.forEach((p, k) => { if (p.some(r => Array.isArray(r) && slug(r[0]) === key)) c = k; });
  render(i, { col: c, dir: 1 });
  const top = paper.getBoundingClientRect().top + scrollY - 112;
  scrollTo({ top, behavior: RM() ? 'auto' : 'smooth' });
  if (key) {
    const row = $(`.row[data-k="${key}"]`, fr);
    if (row) { row.classList.remove('hit'); void row.offsetWidth; row.classList.add('hit'); }
  }
}
$$('[data-goto]').forEach(b => b.addEventListener('click', () => goTo(b.dataset.goto)));

/* 4. links: directions, Instagram, the printed sheet */
$$('[data-maps]').forEach(a => { a.href = C.maps; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-ig]').forEach(a => { a.href = IG; });
$('#pdf').href = C.menuPdf;
/* smooth scroll for in-page links only (never on html in CSS) */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href'));
  if (!t) return;
  e.preventDefault();
  scrollTo({ top: t === document.body ? 0 : t.getBoundingClientRect().top + scrollY - 60, behavior: RM() ? 'auto' : 'smooth' });
}));

/* 5. closer logo, rail, bar, reveals */
$('#closer-logo').innerHTML = '<img src="media/logo.svg" alt="Café Libanais" width="230" height="57" loading="lazy">';
UI.rail($('#rail'), $('#rail-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
