/* 369 Cafe: the book wall. Concept: the page is the book corner at 369, because their cup says coffee, books, community:
   the menu is a stack of books on their floating shelves, and every book opens to one part of their real printed menu. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: the cup draws and fills, steam rises, 369 writes itself, the tagline rises along its arc, CAFE settles, shine, glide into the nav */
Sign.intro($('#sign'), LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 1.1, strokeColor: '#A96048' },
  exit: 'lift',
  handoff: { at: 2.0, dur: .45 },
  beats: [
    { type: 'trace', target: 'cup', at: 0, dur: .55 },
    { type: 'fill', target: ['cup', 'cupin'], at: .4, dur: .25 },
    { type: 'rise', target: 'coffee', at: .55, dur: .35, dy: 10 },
    { type: 'trace', target: 'steam', at: .6, dur: .5, stagger: .1 },
    { type: 'fill', target: 'steam', at: .95, dur: .3, stagger: .08 },
    { type: 'particles', from: 'steam2', shape: 'steam', count: 10, color: ['#C9AF90', '#E3D3C4'], at: .7, dur: .9, angle: -90, spread: 30, speed: .5, life: 1.1, opacity: .6 },
    { type: 'trace', target: 'digits', at: .75, dur: .55, stagger: .12 },
    { type: 'fill', target: 'digits', at: 1.2, dur: .3, stagger: .08 },
    { type: 'rise', target: 'tag', at: 1.05, dur: .3, stagger: .022, dy: 8, order: 'x' },
    { type: 'trace', target: 'rules', at: 1.4, dur: .3 },
    { type: 'fill', target: 'rules', at: 1.6, dur: .15 },
    { type: 'rise', target: 'cafe', at: 1.4, dur: .3, stagger: .06, dy: 8 },
    { type: 'sweep', at: 1.65, dur: .4 }
  ]
});

/* 2. hero: their hot chocolate reel, chapters follow the video */
const v = $('#reel'), chaps = $$('.chap button'), T = [4, 8, 12, 16, 21];
const steam = $('.steam');
{
  const sp = LOGO.parts.filter(p => p.group === 'steam'); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  sp.forEach(p => { x0 = Math.min(x0, p.bbox[0]); y0 = Math.min(y0, p.bbox[1]); x1 = Math.max(x1, p.bbox[2]); y1 = Math.max(y1, p.bbox[3]); });
  steam.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
  steam.innerHTML = sp.map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('');
}
chaps.forEach((b, i) => b.addEventListener('click', () => { v.currentTime = T[i] + .05; v.play().catch(() => {}); }));
v.addEventListener('timeupdate', () => {
  const t = v.currentTime;
  chaps.forEach((b, i) => { const p = Math.max(0, Math.min(1, (t - T[i]) / (T[i + 1] - T[i]))); b.style.setProperty('--p', (p * 100).toFixed(1) + '%'); b.classList.toggle('on', t >= T[i] && t < T[i + 1]); });
});
if (!RM) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: .25 }).observe(v);

/* 3. the book wall */
const shelves = $('#shelves'), stacks = [C.books.slice(0, 3), C.books.slice(3, 6), C.books.slice(6)];
const W = [92, 78, 86, 70, 96, 82, 88, 74];
shelves.innerHTML = stacks.map(s => `<div class="ledge" data-reveal><div class="stack">${s.map(b => {
  const i = C.books.indexOf(b);
  return `<button type="button" class="spine" data-i="${i}" style="--c:${b.c};--k:${b.ink || '#F1DFCB'};width:${W[i]}%">${UI.esc(b.title)}<i>369</i></button>`;
}).join('')}</div></div>`).join('');

const ov = $('#bookov'), page = $('#bkpage'), cover = $('#bkcover');
let cur = 0, lastFocus = null, busy = false;
const render = i => {
  const b = C.books[i];
  page.innerHTML = `<h3 id="bk-title">${UI.esc(b.title)}</h3>${b.note ? `<p class="note">${UI.esc(b.note)}</p>` : ''}<ul>${b.items.map(([n, p, s]) =>
    `<li><div><span>${UI.esc(n)}</span><span>${UI.esc(p)}</span></div>${s ? `<small>${UI.esc(s)}</small>` : ''}</li>`).join('')}</ul>
    <p class="src">${b.items.some(x => x[1].includes('/')) ? 'Two prices are small and large. ' : ''}Prices from the menu on our counter, December 2026.</p>`;
  page.scrollTop = 0;
  cover.style.setProperty('--c', b.c); cover.style.setProperty('--k', b.ink || '#F1DFCB'); $('#bkctitle').textContent = b.title;
};
function openBook(i, btn) {
  if (busy) return; cur = i; lastFocus = btn || document.activeElement;
  $$('.spine').forEach(s => s.classList.toggle('out', +s.dataset.i === i));
  render(i); ov.hidden = false; document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => ov.classList.add('open'));
  if (!RM) {
    busy = true;
    page.animate([{ transform: 'translateX(40px) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    cover.animate([{ transform: 'translateX(40px) scale(.92) rotateY(0)', opacity: 0 }, { transform: 'rotateY(0)', opacity: 1, offset: .35 }, { transform: 'rotateY(-165deg)', opacity: 1 }],
      { duration: 1000, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }).finished.then(() => { busy = false; });
  } else cover.style.visibility = 'hidden';
  $('.bk-close').focus({ preventScroll: true });
}
function turn(d) {
  if (busy) return; const n = (cur + d + C.books.length) % C.books.length;
  if (RM) { cur = n; render(n); return; }
  busy = true;
  const leaf = page.cloneNode(true); leaf.removeAttribute('id'); leaf.querySelector('h3')?.removeAttribute('id');
  leaf.style.cssText = 'position:absolute;inset:0;z-index:3;margin:0;backface-visibility:hidden';
  page.parentNode.insertBefore(leaf, page.nextSibling);
  cur = n; render(n);
  cover.getAnimations().forEach(a => a.cancel()); cover.style.visibility = 'hidden';
  leaf.animate(d > 0 ? [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-175deg)', opacity: .6 }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateX(60px)', opacity: 0 }],
    { duration: 650, easing: 'cubic-bezier(.45,.05,.3,1)' }).finished.then(() => { leaf.remove(); busy = false; });
  $$('.spine').forEach(s => s.classList.toggle('out', +s.dataset.i === n));
}
function closeBook() {
  ov.classList.remove('open'); ov.hidden = true; document.documentElement.style.overflow = '';
  cover.getAnimations().forEach(a => a.cancel()); cover.style.visibility = ''; busy = false;
  $$('.spine').forEach(s => s.classList.remove('out')); lastFocus?.focus?.({ preventScroll: true });
}
shelves.addEventListener('click', e => { const s = e.target.closest('.spine'); if (s) openBook(+s.dataset.i, s); });
$$('[data-close]', ov).forEach(b => b.addEventListener('click', closeBook));
$('#bkprev').addEventListener('click', () => turn(-1)); $('#bknext').addEventListener('click', () => turn(1));
document.addEventListener('keydown', e => {
  if (ov.hidden) return;
  if (e.key === 'Escape') closeBook(); else if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1);
  else if (e.key === 'Tab') { const f = $$('button', ov).filter(b => !b.closest('[hidden]')), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
let sx = 0; page.parentNode.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
page.parentNode.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); });
/* teach it: the specialty lattes book slides out on its own the first time the wall shows */
if (!RM) new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { $('.spine[data-i="2"]')?.classList.add('tease'); io.disconnect(); } }), { threshold: .6 }).observe(shelves);

/* 4. knafeh day, in Livonia time */
{
  const dow = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'short' }).format(new Date());
  const d = (6 - ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(dow) + 7) % 7;
  $('#kn-when').textContent = d === 0 ? "It's Saturday. Knafeh is out today" : d === 1 ? 'Knafeh is tomorrow' : `Knafeh in ${d} days`;
}

/* 5. hours, rails, page bits */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');
UI.rail($('#mrail'), $('#mdots')); UI.rail($('#crail'), $('#cdots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
