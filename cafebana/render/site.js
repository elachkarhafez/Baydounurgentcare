/* Bana Café. The page is their square: the logo is a square frame with a dot in it, and the square in the hero holds one
   corner of the café at a time while the logo's dot rides the frame to the corner you pick. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const P = id => LOGO.parts.find(p => p.id === id);

/* state the square uses, declared before the intro (onDone can fire at once on a second visit) */
let at = 0, timer = 0, touched = false;

/* 1. the opening: the square draws itself, the U strokes follow, the dot runs the frame like it does on the page,
   the second dot drops in, BANA CAFÉ rises letter by letter, steam lifts off the cup and the logo goes up to the top. */
function ride(ctx) {
  const g = ctx.S.parts.dot2 && ctx.S.parts.dot2.g;
  if (!g) return .2;
  // dot2 sits at about (1720, 1961); the frame's corners are about (180,200), (2175,200), (2175,2196)
  ctx.animate(g, [
    { transform: 'translate(-1540px,-1761px) scale(.7)', offset: 0 },
    { transform: 'translate(455px,-1761px) scale(.7)', offset: .4 },
    { transform: 'translate(455px,235px) scale(.7)', offset: .75 },
    { transform: 'translate(0px,0px) scale(1)', offset: 1 }
  ], { at: .22, dur: .8, ease: 'cubic-bezier(.6,0,.25,1)' });
  return 1.02;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#fff', strokeWidth: 9 },
  exit: 'lift',
  handoff: { at: 1.64, dur: .52 },
  beats: [
    { type: 'trace', target: 'frame', at: 0, dur: .5 },
    { type: 'fill', target: 'dot2', at: .16, dur: .08 },
    { type: 'custom', at: .22, run: ride },
    { type: 'trace', target: 'glyph', at: .2, dur: .6 },
    { type: 'fill', target: ['frame', 'glyph'], at: .55, dur: .3 },
    { type: 'pop', target: 'dot1', at: .92, dur: .3, over: 1.45 },
    { type: 'rise', target: 'word', at: .86, stagger: .055, dy: 90, dur: .4 },
    { type: 'particles', from: [1180, 300], shape: 'steam', count: 9, color: '#fff', angle: -90, spread: 30, speed: 260, gravity: -40, size: 70, life: .9, at: .95, dur: .5, opacity: .5, seed: 7 },
    { type: 'sweep', at: 1.3, dur: .4 }
  ]
});

/* 2. links from CONFIG */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; a.removeAttribute('target'); });
$$('[data-toters]').forEach(a => { a.href = C.toters; });
['#ig', '#igf'].forEach(s => { const a = $(s); if (a) a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$('#goog').href = C.google;
$('#maps').href = C.maps;
$('#way').innerHTML = C.where.map(w => `<li>${UI.esc(w)}</li>`).join('');
$('#driver').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(C.driver); UI.toast('Copied. Paste it to your driver.'); }
  catch (e) { UI.toast(C.driver, 5000); }
});

/* 3. the square */
const frame = $('#sq-frame'), pics = $('#sq-pics'), say = $('.sq-say'), line = $('#sq-line'), go = $('#sq-go');
const tabs = $$('.sq-tabs button');
pics.innerHTML = C.corners.map((c, i) =>
  `<img src="${c.img}" alt="${UI.esc(c.alt)}" width="640" height="640"${i ? ' loading="lazy"' : ''} decoding="async"${i === 0 ? ' class="on"' : ''}>`).join('');
const imgs = $$('img', pics);
function goTo(n, user) {
  n = (n + C.corners.length) % C.corners.length;
  if (user) { touched = true; clearInterval(timer); }
  at = n;
  const c = C.corners[n];
  imgs.forEach((im, i) => im.classList.toggle('on', i === n));
  tabs.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === n)));
  frame.dataset.at = n;
  say.classList.add('swap');
  setTimeout(() => {
    line.textContent = c.line;
    go.textContent = c.go;
    go.removeAttribute('target'); go.removeAttribute('rel');
    if (c.act === 'toters') { go.href = C.toters; go.target = '_blank'; go.rel = 'noopener'; }
    else if (c.act === 'call') go.href = 'tel:' + C.phone;
    else go.href = '#pantry';
    say.classList.remove('swap');
  }, RM ? 0 : 260);
}
tabs.forEach(b => b.addEventListener('click', () => goTo(+b.dataset.c, true)));
frame.addEventListener('click', () => goTo(at + 1, true));
goTo(0);
/* it turns on its own, corner to corner, while it's on screen and until you pick one yourself */
if (!RM) new IntersectionObserver(es => es.forEach(e => {
  clearInterval(timer);
  if (e.isIntersecting && !touched) timer = setInterval(() => goTo(at + 1), 4800);
}), { threshold: .5 }).observe(frame);

/* 4. their speckled clay, scattered over the hero */
(function speck() {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let dots = '';
  for (let i = 0; i < 150; i++) {
    const x = r() * 1000, y = r() * 440, o = (.32 * (1 - y / 440) + .05).toFixed(2);
    dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + r() * 2.4).toFixed(1)}" opacity="${o}"/>`;
  }
  $('#speck').innerHTML = `<svg viewBox="0 0 1000 440" preserveAspectRatio="xMidYMid slice" fill="currentColor">${dots}</svg>`;
})();

/* 5. the rosette from their profile picture: their mark turned eight times round a ring of dots */
(function rosette() {
  const g = P('glyph'), d1 = P('dot1'), d2 = P('dot2');
  if (!g) return;
  let arms = '';
  for (let k = 0; k < 8; k++) arms += `<use href="#bana-arm" transform="rotate(${k * 45})"/>`;
  $('#ros').innerHTML = `<svg viewBox="-1000 -1000 2000 2000" fill="currentColor"><defs><g id="bana-arm" transform="translate(0,-170) scale(.36) translate(-1440,-2160)">
    <path d="${g.d}"/>${d1 ? `<path d="${d1.d}"/>` : ''}${d2 ? `<path d="${d2.d}"/>` : ''}</g></defs>${arms}</svg>`;
})();

/* 6. page machinery */
UI.rail($('#pantry-rail'), $('#pantry-dots'));
UI.rail($('#tables-rail'), $('#tables-dots'));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const t = document.querySelector(id); if (!t) return;
  if (a.hasAttribute('data-toters') || a.hasAttribute('data-call')) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
