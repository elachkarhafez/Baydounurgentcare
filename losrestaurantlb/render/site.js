/* L'Os: the page is the road the restaurant has travelled since two friends met in a Beirut café in 1960
   (Ain El Remmaneh, Mkalles, Ain Saadé, Jezzine). The bone from their logo walks that road as you swipe, and the
   road ends at the two tables you can call and book today. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const RED = '#C8262C', INK = '#221F1F';

/* the bone, straight from their traced logo, wherever the page needs a mark */
const BONE = LOGO.parts.find(p => p.id === 'bone');
$$('svg.bone').forEach(s => {
  const [x0, y0, x1, y1] = BONE.bbox;
  s.setAttribute('viewBox', `${x0 - 8} ${y0 - 8} ${x1 - x0 + 16} ${y1 - y0 + 16}`);
  s.innerHTML = `<path d="${BONE.d}" fill-rule="evenodd"/>`;
});
const boneSvg = () => { const [x0, y0, x1, y1] = BONE.bbox; return `<svg class="bone" viewBox="${x0 - 8} ${y0 - 8} ${x1 - x0 + 16} ${y1 - y0 + 16}" aria-hidden="true"><path d="${BONE.d}" fill-rule="evenodd"/></svg>`; };

/* 1. the opening, about 2.45 s on their cream card: the long swash of the L writes itself and fills, the o and the s
   rise beside it, the bone drops in as the apostrophe and bounces with a few crumbs, "Restaurant" and "Depuis 1964"
   are written in letter by letter, a shine crosses, then the card lifts and the logo lands in the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: "L'Os Restaurant, depuis 1964", glow: false },
  exit: 'lift',
  handoff: { at: 1.58, dur: .45 },
  beats: [
    { type: 'trace', target: 'L', at: 0, dur: .62 },
    { type: 'fill', target: 'L', at: .44, dur: .3 },
    { type: 'rise', target: ['o', 's'], at: .36, stagger: .11, dur: .42, dy: 300 },
    { type: 'custom', at: .76, run(ctx, b) {
      ctx.animate(ctx.S.parts.bone.g, [
        { opacity: 0, translate: '0px -1100px', rotate: '-80deg', offset: 0, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { opacity: 1, translate: '0px 0px', rotate: '9deg', offset: .5, easing: 'ease-out' },
        { opacity: 1, translate: '0px -130px', rotate: '-7deg', offset: .74, easing: 'ease-in' },
        { opacity: 1, translate: '0px 0px', rotate: '0deg', offset: 1 }], { at: b.at, dur: .46, ease: 'linear' });
      return b.at + .46;
    } },
    { type: 'particles', from: 'bone', shape: 'crumb', count: 9, color: [RED, INK], at: .99, dur: .06, angle: -90, spread: 150, speed: 520, gravity: 2600, size: 34, life: .5, seed: 64 },
    { type: 'rise', target: 'rest', at: .98, stagger: .024, dur: .26, dy: 70 },
    { type: 'rise', target: 'since', at: 1.1, stagger: .024, dur: .26, dy: 70 },
    { type: 'sweep', at: 1.2, dur: .4 }
  ]
});

/* 2. hero: the old print and today's print trade places, and each one turns through a few of their photos */
(() => {
  if (RM()) return;
  const prints = $('.prints'), frames = $$('[data-cycle]');
  let k = 0;
  const next = f => { const im = [...f.children], i = im.findIndex(x => x.classList.contains('on')); im[i].classList.remove('on'); im[(i + 1) % im.length].classList.add('on'); };
  setTimeout(() => setInterval(() => {
    if (document.hidden) return;
    k++;
    if (k % 2) prints.classList.toggle('swap'); else next(frames[(k / 2) % frames.length]);
  }, 2400), 3200);
})();

/* 3. the road */
const stopsEl = $('#stops'), dotsEl = $('#route-dots'), fill = $('#route-fill'), bone = $('#route-bone'), route = $('#route');
const call = h => `<a class="cta${h.id === 'jezzine' ? ' ghost' : ''}" href="tel:${h.tel}">Call ${esc(h.name)}</a>`;
stopsEl.innerHTML = C.stops.map((s, i) => `
  <article class="stop" id="stop-${i}" aria-label="${esc(s.tag)}: ${esc(s.title)}">
    <figure${s.crop ? ' class="crop"' : ''}><img src="media/photos/${s.photo}.webp" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy"><figcaption>${esc(s.cap)}</figcaption></figure>
    <p class="tag">${esc(s.tag)}</p>
    <h3>${esc(s.title)}</h3>
    <p class="t">${esc(s.text)}</p>
    ${s.book ? `<div class="ctas">${C.houses.map(call).join('')}</div>` : ''}
  </article>`).join('');
dotsEl.innerHTML = C.stops.map((s, i) => `<button type="button" role="tab" aria-controls="stop-${i}" aria-selected="false">${esc(s.dot)}</button>`).join('');
const cards = [...stopsEl.children], dots = [...dotsEl.children], N = cards.length;
const maxScroll = () => Math.max(1, stopsEl.scrollWidth - stopsEl.clientWidth);
let cur = -1, raf = 0;
function paintRoad() {
  raf = 0;
  const p = Math.min(1, Math.max(0, stopsEl.scrollLeft / maxScroll())), W = route.clientWidth - 12;
  bone.style.transform = `translateX(${(W / (2 * N) + p * W * (N - 1) / N).toFixed(1)}px) rotate(${(Math.sin(p * (N - 1) * Math.PI) * -9).toFixed(1)}deg)`;
  fill.style.transform = `scaleX(${p.toFixed(4)})`;
  const i = Math.round(p * (N - 1));
  if (i !== cur) { cur = i; dots.forEach((d, j) => { d.classList.toggle('on', j === i); d.classList.toggle('past', j < i); d.setAttribute('aria-selected', j === i); }); }
}
const goStop = i => {
  const c = cards[i], left = Math.min(maxScroll(), Math.max(0, c.offsetLeft - stopsEl.offsetLeft - (stopsEl.clientWidth - c.offsetWidth) / 2));
  stopsEl.scrollTo({ left: i === N - 1 ? maxScroll() : left, behavior: RM() ? 'auto' : 'smooth' });
};
stopsEl.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paintRoad); }, { passive: true });
addEventListener('resize', paintRoad);
dots.forEach((d, i) => d.addEventListener('click', () => goStop(i)));
stopsEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); goStop(Math.min(N - 1, cur + 1)); } if (e.key === 'ArrowLeft') { e.preventDefault(); goStop(Math.max(0, cur - 1)); } });
paintRoad();
if ('IntersectionObserver' in window && !RM()) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { bone.classList.add('hop'); io.disconnect(); } }, { threshold: .9 });
  io.observe(route);
}
$('#people').innerHTML = C.people.map(p => `<li data-reveal>${boneSvg()}<div><b>${esc(p.name)}</b><span>${esc(p.text)}</span></div></li>`).join('');

/* 4. the menu, as printed */
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
$('#baguette').innerHTML = C.baguette.map(([n, p]) => `<li>${esc(n)}<b>${money(p)}</b></li>`).join('');
const tabs = $('#tabs'), panel = $('#panel');
tabs.innerHTML = C.cats.map(([id, label], i) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel" aria-selected="${!i}">${esc(label)}</button>`).join('');
function showCat(i) {
  const [id, label, items] = C.cats[i];
  [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', j === i));
  panel.setAttribute('aria-labelledby', 'tab-' + id);
  panel.innerHTML = `<h3>${esc(label)}</h3><ul class="rows">${items.map(([n, p, s], k) => `<li style="--i:${k}"><span>${s ? '<span class="star">*</span> ' : ''}${esc(n)}</span><i></i><b>${money(p)}</b></li>`).join('')}</ul>`;
}
[...tabs.children].forEach((b, i) => b.addEventListener('click', () => { showCat(i); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); }));
showCat(0);

/* 5. their photos, their captions */
$('#rail').innerHTML = C.tables.map(t => `<figure><img src="media/photos/${t.photo}.webp" alt="${esc(t.alt)}" width="513" height="640" loading="lazy"><figcaption>${esc(t.cap)}</figcaption></figure>`).join('');
UI.rail($('#rail'), $('#rail-dots'));

/* 6. the two houses */
$('#houses').innerHTML = C.houses.map((h, i) => `
  <div class="house" data-reveal style="--d:${i * .08}s">
    <h3>${esc(h.name)}</h3>
    <p>${esc(h.where)}</p>
    <a class="tel" href="tel:${h.tel}">${esc(h.telLabel)}</a>
    <div class="ctas"><a class="cta" href="tel:${h.tel}">Call ${esc(h.name)}</a><a class="cta ghost" href="${h.maps}" target="_blank" rel="noopener">Open the map</a></div>
  </div>`).join('');

/* 7. page machinery: smooth scrolling on in-page links only (not in CSS), the phone bar, reveals */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: RM() ? 'auto' : 'smooth' });
}));
UI.bar($('.bar'), '#book, footer');
UI.reveal();
