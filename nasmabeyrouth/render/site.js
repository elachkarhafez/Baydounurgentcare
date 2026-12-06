/* Nasma Beyrouth. Nasma means breeze: the page is a breeze over their table. It turns their plates over one at a time
   like leaves, and the petals it carries are the roses off their own logo. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const P = id => LOGO.parts.find(p => p.id === id);

/* state the deck uses, declared before the intro (onDone fires at once on a second visit) */
let at = 0, busy = false, timer = 0, touched = false;

/* 1. the opening: the vine ring draws itself round, Nasma writes in, the roses open along the vine,
   a breeze sways the sprigs and carries petals off to the right, a light passes, and the logo settles into the page. */
function sway(ctx) {
  ['sprig1', 'top', 'bottom', 'sprig2'].forEach((t, k) => ctx.pick(t).forEach(x => {
    const r = k % 2 ? -1 : 1;
    ctx.animate(x.g, [{ rotate: '0deg' }, { rotate: 4 * r + 'deg' }, { rotate: -2 * r + 'deg' }, { rotate: '0deg' }],
      { at: 1.08 + k * .04, dur: .6, ease: 'ease-in-out' });
  }));
  return 1.8;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 6 },
  exit: 'fade',
  handoff: { at: 1.62, dur: .45 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .62 },
    { type: 'trace', target: ['sprig1', 'sprig2'], at: .3, dur: .5 },
    { type: 'fill', target: 'vine', at: .62, dur: .28 },
    { type: 'trace', target: 'word', at: .22, dur: .62, stagger: .07, order: 'x' },
    { type: 'fill', target: 'word', at: .74, dur: .3, stagger: .05, order: 'x' },
    { type: 'pop', target: ['top', 'bottom'], at: .9, dur: .42, stagger: .03, order: 'random', over: 1.35, seed: 4 },
    { type: 'custom', at: 1.08, run: sway },
    { type: 'particles', from: 'top', shape: 'petal', count: 18, color: ['#B50408', '#C9101E', '#840304'], angle: -8, spread: 46,
      speed: 420, gravity: 70, size: 46, life: 1, at: 1.05, dur: .45, opacity: 1, seed: 9 },
    { type: 'sweep', at: 1.28, dur: .36 }
  ]
});

/* 2. links from CONFIG */
$$('[data-toters]').forEach(a => { a.href = C.toters; });
$('#ig').href = 'https://www.instagram.com/' + C.ig + '/';
$('#places').innerHTML = C.places.map(p => `<li data-reveal>
  <div><h3>${UI.esc(p.name)}</h3><p class="where">${UI.esc(p.sub)} · <a class="tel" href="tel:${p.tel}">${p.telLabel}</a></p></div>
  <div class="acts"><a class="btn" href="tel:${p.tel}">Call</a><a class="btn btn-line" href="${p.map}" target="_blank" rel="noopener">Map</a></div></li>`).join('');

/* 3. the breeze deck */
const deck = $('#deck'), petals = $('#petals'), say = $('.leaf-say'), N = C.leaves.length;
deck.innerHTML = C.leaves.map((l, i) =>
  `<figure aria-hidden="${i ? 'true' : 'false'}"><img src="${l.img}" alt="${UI.esc(l.alt)}" width="640" height="480"${i > 1 ? ' loading="lazy"' : ''} decoding="async" draggable="false"></figure>`).join('');
const figs = $$('figure', deck);
function paint() {
  figs.forEach((f, i) => {
    const k = (i - at + N) % N;
    f.style.zIndex = N - k;
    f.className = k === 0 ? '' : k === 1 ? 'under' : k === 2 ? 'under2' : 'gone';
    f.setAttribute('aria-hidden', String(k !== 0));
  });
  caption();
}
let capT = 0;
function caption() {
  const l = C.leaves[at], n = at;
  if (say.dataset.n === String(n)) return;
  say.dataset.n = n; clearTimeout(capT);
  say.classList.add('swap');
  capT = setTimeout(() => {
    $('#leaf-name').textContent = l.name;
    $('#leaf-line').textContent = l.line;
    $('#count').textContent = (at + 1) + ' / ' + N;
    say.classList.remove('swap');
  }, RM ? 0 : 220);
}
paint();

/* petals: the small roses and buds of their traced logo, carried off by the breeze */
const SHAPES = ['b2', 'b5', 'bud1', 'b1', 'b3', 'rose2'].map(P).filter(Boolean);
function gust(dir) {
  if (RM || !SHAPES.length) return;
  const r = deck.getBoundingClientRect(), host = petals.getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const s = SHAPES[i % SHAPES.length], [x0, y0, x1, y1] = s.bbox;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.innerHTML = `<path fill="${s.fill}" d="${s.d}"/>`;
    const sz = 12 + Math.random() * 14; svg.style.width = svg.style.height = sz + 'px';
    petals.appendChild(svg);
    const sx = (dir > 0 ? r.left + r.width * (.2 + Math.random() * .5) : r.left + r.width * (.3 + Math.random() * .5)) - host.left;
    const sy = r.top + r.height * (.1 + Math.random() * .8) - host.top;
    const dx = dir * (160 + Math.random() * 200), dy = -30 + Math.random() * 90, rot = (Math.random() * 2 - 1) * 320;
    const a = svg.animate([
      { transform: `translate(${sx}px,${sy}px) rotate(0deg) scale(.4)`, opacity: 0 },
      { transform: `translate(${sx + dx * .35}px,${sy + dy * .2 - 26}px) rotate(${rot * .4}deg) scale(1)`, opacity: 1, offset: .3 },
      { transform: `translate(${sx + dx * .7}px,${sy + dy * .7 + 10}px) rotate(${rot * .75}deg) scale(.95)`, opacity: .9, offset: .65 },
      { transform: `translate(${sx + dx}px,${sy + dy}px) rotate(${rot}deg) scale(.8)`, opacity: 0 }
    ], { duration: 1100 + Math.random() * 700, delay: i * 45, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
    a.onfinish = () => svg.remove();
  }
}

function turn(dir, fromX = 0, way = 1) {
  if (busy) return; busy = true;
  if (RM) { at = (at + (dir > 0 ? 1 : -1) + N) % N; paint(); busy = false; return; }
  gust(dir > 0 ? way : -1);
  if (dir > 0) {
    // the top plate lifts off with the breeze and the next one is already underneath
    const top = figs[at], rot0 = fromX / 18;
    const a = top.animate([
      { transform: `translateX(${fromX}px) rotate(${rot0}deg)` },
      { transform: `translate(${fromX * .4 + way * 70}px,-22px) rotate(${rot0 + way * 7}deg)`, offset: .35 },
      { transform: `translate(${fromX + way * 420}px,-60px) rotate(${way * 22}deg)`, opacity: 0 }
    ], { duration: 640, easing: 'cubic-bezier(.45,0,.3,1)' });
    at = (at + 1) % N; caption();
    a.onfinish = () => { paint(); busy = false; };
    setTimeout(() => figs.forEach((f, i) => { if (i !== figs.indexOf(top)) { const k = (i - at + N) % N; f.className = k === 0 ? '' : k === 1 ? 'under' : k === 2 ? 'under2' : 'gone'; } }), 140);
  } else {
    // the breeze brings the last plate back in from the left
    at = (at - 1 + N) % N; paint();
    const top = figs[at];
    const a = top.animate([
      { transform: `translate(${Math.min(fromX, 0) - 420}px,-60px) rotate(-22deg)`, opacity: 0 },
      { transform: 'translate(-60px,-20px) rotate(-6deg)', opacity: 1, offset: .65 },
      { transform: 'none' }
    ], { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' });
    a.onfinish = () => { busy = false; };
  }
}
function user() { touched = true; clearInterval(timer); }
$('#next').addEventListener('click', () => { user(); turn(1); });
$('#prev').addEventListener('click', () => { user(); turn(-1); });
deck.tabIndex = 0;
deck.setAttribute('aria-label', 'Plates. Swipe, tap, or use the arrow keys');
deck.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { user(); turn(1); } else if (e.key === 'ArrowLeft') { user(); turn(-1); }
});

/* swipe: drag the top plate either way, let go past a little and the breeze takes it that way; a tap turns to the next one */
let sx = null, sy = 0, dx = 0, drag = false;
deck.addEventListener('pointerdown', e => { if (busy) return; sx = e.clientX; sy = e.clientY; dx = 0; drag = false; });
deck.addEventListener('pointermove', e => {
  if (sx == null) return;
  dx = e.clientX - sx;
  if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) { drag = true; try { deck.setPointerCapture(e.pointerId); } catch (_) {} }
  if (drag) { deck.classList.add('dragging'); figs[at].style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; }
});
function release() {
  if (sx == null) return;
  const top = figs[at], d = dx; sx = null; deck.classList.remove('dragging');
  if (!drag) { user(); turn(1); return; }
  user(); top.style.transform = '';
  if (Math.abs(d) > 60) turn(1, d, d > 0 ? 1 : -1);
  else if (!RM) top.animate([{ transform: `translateX(${d}px) rotate(${d / 18}deg)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
}
deck.addEventListener('pointerup', release);
deck.addEventListener('pointercancel', () => { if (sx != null) { figs[at].style.transform = ''; sx = null; } });

/* the breeze turns them on its own while the deck is on screen, until you touch it */
if (!RM) new IntersectionObserver(es => es.forEach(e => {
  clearInterval(timer);
  if (e.isIntersecting && !touched) timer = setInterval(() => { if (!document.hidden) turn(1); }, 5200);
}), { threshold: .6 }).observe(deck);

/* 4. page machinery */
UI.rail($('#iftar-rail'), $('#iftar-dots'));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  if (a.hasAttribute('data-toters')) return;
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const t = document.querySelector(id); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
