/* Oh my gelato!: the page is a Lebanese to gelato phrasebook. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = document.documentElement;

/* 1. the opening: the heart draws and fills, beats once and throws scoop-coloured sprinkles,
      the name pops round the arc letter by letter, "artisans at heart" rises, a light crosses, it settles into the hero. */
const sign = $('#sign');
const SCOOPS = ['#E5C0B7', '#CAE4BF', '#EDE7CF', '#FC5C3F'];
function beat(ctx, b) {
  ctx.animate(ctx.S.parts.heart.g, [{ scale: 1 }, { scale: 1.13, offset: .35 }, { scale: .97, offset: .7 }, { scale: 1 }], { at: b.at, dur: b.dur, ease: 'ease-in-out' });
  return b.at + b.dur;
}
Sign.intro(sign, LOGO, {
  mount: { label: 'Oh my gelato! artisans at heart', glow: false, strokeWidth: 5 },
  exit: 'fade',
  handoff: { at: 1.64, dur: .5 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .6 },
    { type: 'fill', target: 'mark', at: .48, dur: .26 },
    { type: 'pop', target: 'ohmy', at: .5, stagger: .05, dur: .26, over: 1.25 },
    { type: 'pop', target: 'gelato', at: .7, stagger: .055, dur: .3, over: 1.3 },
    { type: 'custom', at: .76, dur: .46, run: beat },
    { type: 'particles', from: 'mark', shape: 'dot', count: 16, color: SCOOPS, at: .84, dur: .22, speed: 150, spread: 360, gravity: 240, size: 9, life: .8, seed: 7 },
    { type: 'rise', target: 'tag', at: 1.02, stagger: .028, dur: .3, dy: 40 },
    { type: 'sweep', at: 1.4, dur: .4 }
  ],
  onDone: () => requestAnimationFrame(() => H.classList.add('ready'))
});

/* 2. hero: the word in the headline keeps changing, and the photo frame drifts between their own pictures */
const spinW = $('#spin-w'), spinA = $('#spin');
let spinI = 2;
function spinTo(i) {
  spinI = i; const w = C.words[i];
  if (RM) { spinW.textContent = w.lb; return; }
  spinW.className = 'leave';
  setTimeout(() => { spinW.textContent = w.lb; spinW.className = 'enter'; }, 280);
}
const reelImgs = $$('#reel img'), reelCap = $('#reel-cap'), CAPS = ['Nathalie in the lab', 'Christmas bûches in the making', 'The Tiramisu bûche'];
let reelI = 0;
function reelTo(i) { reelImgs[reelI].classList.remove('on'); reelI = i; reelImgs[i].classList.add('on'); reelCap.textContent = CAPS[i]; }
if (!RM) {
  setInterval(() => { if (!document.hidden) spinTo((spinI + 1) % C.words.length); }, 2400);
  setInterval(() => { if (!document.hidden) reelTo((reelI + 1) % reelImgs.length); }, 4600);
}

/* 3. the phrasebook */
const callSheet = UI.sheet($('#callsheet'));
const entry = $('#entry'), words = $('#words'), ePhoto = $('#entry-photo'), eCta = $('#e-cta');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let cur = -1;
words.innerHTML = C.words.map((w, i) => `<button class="word" type="button" role="tab" id="w-${w.id}" aria-controls="entry" aria-selected="false" tabindex="-1" data-i="${i}">${esc(w.lb)}</button>`).join('');
ePhoto.innerHTML = C.words.map(w => `<img src="${w.photo}" alt="${esc(w.alt)}" loading="lazy" style="object-position:${w.fit}">`).join('');
const wordBtns = $$('.word', words), wordImgs = $$('img', ePhoto);
function show(i, focus, quiet) {
  i = (i + C.words.length) % C.words.length;
  if (i === cur) return;
  const w = C.words[i]; cur = i;
  wordBtns.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
  wordImgs.forEach((im, j) => im.classList.toggle('on', j === i));
  entry.style.setProperty('--tint', w.tint);
  entry.setAttribute('aria-labelledby', 'w-' + w.id);
  $('#e-lb').textContent = w.lb; $('#e-means').textContent = w.means;
  $('#e-it').innerHTML = [...w.it].map((ch, k) => `<i style="--i:${k}">${esc(ch)}</i>`).join('');
  $('#e-it').setAttribute('aria-label', w.it);
  $('#e-kind').textContent = w.kind; $('#e-note').textContent = w.note;
  $('#e-count').textContent = (i + 1) + ' / ' + C.words.length;
  eCta.textContent = w.cta;
  if (w.act === 'xmas') { eCta.href = C.xmasUrl; eCta.target = '_blank'; eCta.rel = 'noopener'; eCta.onclick = null; }
  else { eCta.href = '#visit'; eCta.removeAttribute('target'); eCta.onclick = e => { e.preventDefault(); callSheet.open(eCta); }; }
  entry.classList.remove('swap'); void entry.offsetWidth; entry.classList.add('swap');
  const b = wordBtns[i];
  if (!quiet && words.scrollWidth > words.clientWidth + 4) words.scrollTo({ left: b.offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' });
  if (focus) b.focus({ preventScroll: true });
}
wordBtns.forEach((b, i) => b.addEventListener('click', () => show(i)));
words.addEventListener('keydown', e => {
  const k = e.key, d = (k === 'ArrowRight' || k === 'ArrowDown') ? 1 : (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 0;
  if (d) { e.preventDefault(); show(cur + d, true); }
});
$('#e-prev').addEventListener('click', () => show(cur - 1));
$('#e-next').addEventListener('click', () => show(cur + 1));
let sx = null, sy = 0;
entry.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
entry.addEventListener('touchend', e => {
  if (sx == null) return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(cur + (dx < 0 ? 1 : -1));
}, { passive: true });
spinA.addEventListener('click', () => show(spinI));

/* 4. every way to eat it */
const rail = $('#rail');
rail.innerHTML = C.formats.map(f => `<a class="fcard" href="${C.orderUrl}/${f[2]}" target="_blank" rel="noopener"><img src="media/f-${f[1]}.webp" alt="${esc(f[3])}" width="300" height="221" loading="lazy"><span>${esc(f[0])}</span></a>`).join('');
UI.rail(rail, $('#rail-dots'));

/* 5. Christmas: tap a name, see that buche */
const frame = $('#xmas-frame'), xcap = $('#xmas-cap'), bl = $('#buches');
frame.innerHTML = C.buches.map(b => `<img src="media/buche-${b[2]}.webp" alt="${esc(b[0])} bûche" loading="lazy">`).join('');
bl.innerHTML = C.buches.map((b, i) => `<li><button class="brow" type="button" aria-pressed="false" data-i="${i}"><span>${esc(b[0])}</span><i></i><b>$${b[1]}</b></button></li>`).join('');
const bImgs = $$('img', frame), bRows = $$('.brow', bl);
function buche(i) {
  bImgs.forEach((im, j) => im.classList.toggle('on', j === i));
  bRows.forEach((r, j) => r.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
  xcap.textContent = C.buches[i][0] + ' bûche, $' + C.buches[i][1];
}
bRows.forEach((r, i) => r.addEventListener('click', () => buche(i)));
buche(0);

/* 6. the story */
$('#years').innerHTML = C.story.map((s, i) => `<li data-reveal style="--d:${i * .06}s"><b>${s[0]}</b><span>${esc(s[1])}</span></li>`).join('');

/* 7. boutiques, open-now on Beirut time */
const week = b => { const h = {}; ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach(d => h[d] = [b.open, b.close]); return h; };
$('#shops').innerHTML = C.boutiques.map((b, i) => `<article class="shop" data-reveal style="--d:${i * .08}s">
  <h3>${b.name}</h3>${b.where ? `<p class="where">${b.where}</p>` : ''}
  <p class="hrs"><span class="now" data-now="${b.id}"></span><br>Every day, ${b.label}</p>
  <p class="shop-act">${b.tel ? `<a class="pill pill-ink" href="tel:${b.tel}">Call ${b.telLabel}</a>` : ''}<a class="pill pill-line" href="${b.maps}" target="_blank" rel="noopener">Open the map</a></p>
</article>`).join('');
$('#call-list').innerHTML = C.boutiques.filter(b => b.tel).map(b => `<li><div><b>${b.name}</b><span data-now="${b.id}"></span></div><a class="pill pill-ink" href="tel:${b.tel}">Call ${b.telLabel}</a></li>`).join('')
  + `<li><div><b>ABC Dbayeh</b><span>No phone listed. Find us on Level 2.</span></div><a class="pill pill-line" href="${C.boutiques[2].maps}" target="_blank" rel="noopener">Open the map</a></li>`;
function tick() {
  let anyOpen = 0;
  C.boutiques.forEach(b => {
    const s = Hours.openNow(week(b), C.tz, {});
    if (s.open) anyOpen++;
    $$(`[data-now="${b.id}"]`).forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', !!s.open); });
  });
  $$('[data-any-open]').forEach(el => el.textContent = anyOpen ? anyOpen + (anyOpen === 1 ? ' boutique open now' : ' boutiques open now') : 'Closed right now');
}
tick(); setInterval(tick, 60000);

/* 8. page machinery */
$$('[data-callsheet]').forEach(b => b.addEventListener('click', () => callSheet.open(b)));
show(1, false, true);
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
const nav = $('#nav');
new IntersectionObserver(es => nav.classList.toggle('stuck', !es[0].isIntersecting), { rootMargin: '-8px 0px 0px 0px' }).observe(sign);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 60), behavior: RM ? 'auto' : 'smooth' });
});
