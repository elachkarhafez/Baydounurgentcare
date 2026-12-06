/* Sashimi Fusion. The page is their stamp card: eight spots, seven twists on sushi and the free one.
   The engine (window.Prime) gives the intro plumbing, the sheet and small page machinery; everything below is this site's own. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const part = id => LOGO.parts.find(p => p.id === id);
const SWIRL = part('swirl'), TAIL = part('tail');
const svgOf = (ids, vb, cls) => `<svg viewBox="${vb}" ${cls ? `class="${cls}" ` : ''}aria-hidden="true" focusable="false">${LOGO.parts.filter(p => ids(p)).map(p => `<path d="${p.d}" fill="${p.fill || 'currentColor'}"/>`).join('')}</svg>`;

/* 1. the opening. Their logo is a fish: the wordmark is the body and it ends in a tail. So the swirl twists itself shut
   ("new twist"), the letters swim in head first, the tail flicks and throws a few drops, "FUSION SUSHI" and "Since 2009"
   settle, light crosses it, and the paper curtain goes out like a tide (see .pr-ov in site.css). */
const sign = $('#sign');
function twist(c) {
  const x = c.S.parts.swirl;
  c.animate(x.g, [{ opacity: 0, rotate: '-260deg', scale: .22 }, { opacity: 1, rotate: '14deg', scale: 1.07, offset: .74 }, { opacity: 1, rotate: '0deg', scale: 1 }], { at: 0, dur: .6, ease: 'cubic-bezier(.3,.7,.2,1)' });
  return .6;
}
function swim(c, b) {
  const ids = ['S', 'A', 'S2', 'H', 'i', 'm', 'i2', 'tail'], far = c.vb[2] * .56, lift = c.vb[2] * .03;
  ids.forEach((id, k) => c.animate(c.S.parts[id].g, [
    { opacity: 0, translate: `${far}px ${-lift}px`, rotate: '-11deg' },
    { opacity: 1, translate: `${far * .44}px ${lift * .9}px`, rotate: '8deg', offset: .42 },
    { opacity: 1, translate: `${far * .11}px ${-lift * .4}px`, rotate: '-4deg', offset: .78 },
    { opacity: 1, translate: '0px 0px', rotate: '0deg' }
  ], { at: b.at + k * .05, dur: .45, ease: 'cubic-bezier(.3,.6,.3,1)' }));
  return b.at + 7 * .05 + .45;
}
function flick(c, b) {
  c.animate(c.S.parts.tail.g, [{ rotate: '0deg' }, { rotate: '-19deg' }, { rotate: '13deg' }, { rotate: '-7deg' }, { rotate: '0deg' }], { at: b.at, dur: .36, ease: 'ease-in-out' });
  return b.at + .36;
}
Sign.intro(sign, LOGO, {
  mount: { label: 'Sashimi Fusion, Fusion Sushi, since 2009', glow: false, stroke: false },
  exit: 'lift',
  handoff: { at: 1.5, dur: .55 },
  beats: [
    { type: 'custom', at: 0, run: twist },
    { type: 'particles', from: 'swirl', shape: 'dot', count: 12, color: ['#E4867A', '#E4867A', '#3C5EB6'], at: .42, dur: .08, size: 22, speed: 760, gravity: 1500, life: .55 },
    { type: 'custom', at: .3, run: swim },
    { type: 'rise', target: 'sub', at: .82, stagger: .02, dur: .32, dy: 70 },
    { type: 'custom', at: 1.08, run: flick },
    { type: 'particles', from: 'tail', shape: 'bubble', count: 8, color: '#3C5EB6', at: 1.1, dur: .12, angle: -40, spread: 80, size: 46, speed: 420, life: .7 },
    { type: 'pop', target: 'since', at: 1.02, stagger: .028, dur: .3, over: 1.25 },
    { type: 'sweep', at: 1.12, dur: .4 }
  ],
  onDone: afterIntro
});

function afterIntro() {
  // the logo stays playable: a tap gives it one more twist and a tail flick
  const S = sign.__sign; if (!S) return;
  sign.setAttribute('role', 'button'); sign.tabIndex = 0;
  sign.setAttribute('aria-label', 'Sashimi Fusion logo. Tap to give it a twist');
  const again = () => {
    if (UI.RM()) return;
    S.parts.swirl.g.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 820, easing: 'cubic-bezier(.5,0,.2,1)' });
    S.parts.tail.g.animate([{ rotate: '0deg' }, { rotate: '-19deg' }, { rotate: '13deg' }, { rotate: '-7deg' }, { rotate: '0deg' }], { duration: 420, delay: 520, easing: 'ease-in-out' });
  };
  sign.addEventListener('click', again);
  sign.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); again(); } });
  slides();
}

/* 2. small logos drawn from the same traced parts */
$('#navlogo').innerHTML = svgOf(p => p.group !== 'since', '300 320 1850 1760');
$('#closer-swirl').innerHTML = svgOf(p => p.id === 'swirl', '319 338 1556 1716').replace(/fill="[^"]*"/, '');

/* 3. hero: three frames of the same Burger Bomb (whole, cut, inside) */
function slides() {
  const imgs = $$('.shot-frames img'), steps = $$('.shot-steps i');
  if (UI.RM() || imgs.length < 2) return;
  let i = 0, seen = true;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe($('#shot'));
  setInterval(() => {
    if (document.hidden || !seen) return;
    i = (i + 1) % imgs.length;
    imgs.forEach((m, j) => m.classList.toggle('on', j === i));
    steps.forEach((s, j) => s.classList.toggle('on', j === i));
  }, 2800);
}

/* 4. the card. Eight spots drawn from the traced swirl like their printed card (1 to 7, then Free with the tail);
   the row of twists is the thing you swipe, and each one you stop on gets the blue stamp. */
const N = C.twists.length, VB = '190 221 1950 1950', CX = 1097, CY = 1196;
const tcx = (TAIL.bbox[0] + TAIL.bbox[2]) / 2, tcy = (TAIL.bbox[1] + TAIL.bbox[3]) / 2;
const spotsEl = $('#spots'), railEl = $('#rail'), lcard = $('#lcard'), countEl = $('#count');
spotsEl.innerHTML = C.twists.map((t, i) => {
  const rot = [-24, 18, -8, 31, 12, -30, 6, -16][i % 8], dx = [30, -40, 10, -20, 44, 0, -36, 20][i % 8];
  return `<button class="spot" type="button" data-i="${i}" aria-pressed="false" aria-label="Spot ${i + 1}: ${esc(t.name)}">
<svg viewBox="${VB}" aria-hidden="true" focusable="false"><path class="sw" d="${SWIRL.d}"/>${t.free ? `<path class="tl" d="${TAIL.d}"/><text class="fr" x="${CX + 40}" y="${CY + 190}" font-size="400">Free</text>` : `<text class="num" x="${CX + 30}" y="${CY + 250}" font-size="620">${i + 1}</text>`}
<g class="ink"><g transform="translate(${CX + dx} ${CY + 40}) rotate(${rot}) scale(2.1) translate(${-tcx} ${-tcy})"><path d="${TAIL.d}"/></g><circle cx="${CX + dx}" cy="${CY + 40}" r="610" fill="none" stroke="#3C5EB6" stroke-width="44" stroke-dasharray="900 240 1300 190 560 420" transform="rotate(${rot * 3} ${CX + dx} ${CY + 40})"/></g></svg></button>`;
}).join('');
railEl.innerHTML = C.twists.map((t, i) => `<article class="twist${t.free ? ' twist-free' : ''}" data-i="${i}">
<div class="twist-photo"><img src="${esc(t.photo)}" width="640" height="480" loading="lazy" alt="${esc(t.alt)}"></div>
<div class="twist-body"><div class="twist-top"><span class="twist-no">${t.free ? 'FREE' : i + 1}</span><h3>${esc(t.name)}</h3>${t.price ? `<span class="twist-price">${esc(t.price)}</span>` : ''}</div>
<p>${esc(t.line)}</p><small>${esc(t.from)}</small></div></article>`).join('');
const spots = $$('.spot', spotsEl), cards = $$('.twist', railEl), rail = UI.rail(railEl, null);
const prev = $('#prev'), next = $('#next'), stamped = new Set();
let cur = -1, live = false, dwell;
function count() {
  const n = stamped.size;
  if (n >= N) { countEl.innerHTML = 'Full card. Your 8th is free. <button type="button" id="fresh">Start a new card</button>'; $('#fresh').addEventListener('click', fresh); }
  else countEl.textContent = n ? `${n} of ${N} stamped. Keep swiping.` : 'Swipe the row and the card gets stamped.';
}
function stamp(i) {
  if (stamped.has(i)) return;
  stamped.add(i);
  const s = spots[i]; s.classList.add('is-stamped'); s.setAttribute('aria-pressed', 'true');
  if (!UI.RM()) {
    s.classList.add('is-stamping'); lcard.classList.remove('thump'); void lcard.offsetWidth; lcard.classList.add('thump');
    setTimeout(() => s.classList.remove('is-stamping'), 460);
  }
  count();
}
function fresh() {
  stamped.clear(); spots.forEach(s => { s.classList.remove('is-stamped'); s.setAttribute('aria-pressed', 'false'); });
  count(); rail.go(0); if (cur === 0) { clearTimeout(dwell); dwell = setTimeout(() => stamp(0), 500); }
}
function setCur(i) {
  if (i === cur) return;
  cur = i;
  spots.forEach((s, j) => s.classList.toggle('is-cur', j === i));
  cards.forEach((c, j) => c.classList.toggle('is-cur', j === i));
  prev.disabled = i === 0; next.disabled = i === N - 1;
  clearTimeout(dwell);
  if (live) dwell = setTimeout(() => stamp(i), 240);   // only the one you stop on, not the ones you pass
}
railEl.addEventListener('scroll', () => requestAnimationFrame(() => setCur(rail.index())), { passive: true });
spots.forEach((s, i) => s.addEventListener('click', () => { if (i === cur) stamp(i); else rail.go(i); }));
prev.addEventListener('click', () => rail.go(Math.max(0, cur - 1)));
next.addEventListener('click', () => rail.go(Math.min(N - 1, cur + 1)));
setCur(0);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect(); live = true; setTimeout(() => stamp(cur), 420);   // the first stamp lands on its own, so the idea shows itself
  }, { threshold: .7 });
  io.observe(lcard);
} else { live = true; stamp(0); }

/* 5. branches: each one has its own number. The one you call is remembered and the phone bar calls it next time. */
const KEY = 'sf-branch';
const brHTML = b => `<li class="br" data-br="${b.id}"><div class="br-head"><h3>${esc(b.name)}</h3><span class="br-tag" hidden>Your branch</span></div>
${b.note ? `<p class="br-note">${esc(b.note)}</p>` : ''}<div class="br-acts">
${b.phones.map(([tel, label], k) => `<a class="btn ${k ? 'btn-line' : 'btn-ink'}" href="tel:${tel}" data-pick="${b.id}" aria-label="Call ${esc(b.name)} on ${label}">Call ${label}</a>`).join('')}
${b.whatsapp ? `<a class="btn btn-wa" href="https://wa.me/${b.whatsapp}?text=${encodeURIComponent(C.waText)}" target="_blank" rel="noopener" data-pick="${b.id}">WhatsApp</a>` : ''}
${b.maps ? `<a class="btn btn-line" href="${esc(b.maps)}" target="_blank" rel="noopener">Map</a>` : ''}</div></li>`;
$('#brlist').innerHTML = $('#brsheet-list').innerHTML = C.branches.map(brHTML).join('');
$$('#brlist .br').forEach((li, k) => { li.setAttribute('data-reveal', ''); li.style.setProperty('--d', (k * .06) + 's'); });
const sheet = UI.sheet($('#brsheet'));
const barcall = $('#barcall');
function mine(id) {
  const b = C.branches.find(x => x.id === id); if (!b) return;
  $$('.br').forEach(li => { const on = li.dataset.br === id; li.classList.toggle('is-mine', on); $('.br-tag', li).hidden = !on; });
  barcall.textContent = 'Call ' + b.name; barcall.href = 'tel:' + b.phones[0][0]; barcall.removeAttribute('data-branches');
  barcall.setAttribute('aria-label', 'Call the ' + b.name + ' branch');
}
try { const saved = localStorage.getItem(KEY); if (saved) mine(saved); } catch (e) { }
document.addEventListener('click', e => {
  const pick = e.target.closest('[data-pick]');
  if (pick) { try { localStorage.setItem(KEY, pick.dataset.pick); } catch (err) { } mine(pick.dataset.pick); return; }
  const open = e.target.closest('[data-branches]');
  if (open) { e.preventDefault(); sheet.open(open); return; }
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute('href').length > 1 && !a.hasAttribute('data-menu')) {
    const to = document.getElementById(a.getAttribute('href').slice(1));
    if (to) { e.preventDefault(); to.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth', block: 'start' }); }
  }
});

/* 6. links from CONFIG, then page machinery */
$$('[data-menu]').forEach(a => { a.href = C.menuUrl; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$$('[data-franchise]').forEach(a => { a.href = C.franchiseUrl; });
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
