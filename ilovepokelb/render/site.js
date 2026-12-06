/* I Love Poke Lebanon: the page rides their surfboard logo, and the week is a surf forecast with two crests (their two weekly deals). */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = document.documentElement;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* state the intro's onDone uses (it fires at once on a second visit) */
let reelI = 0, reelT = 0;
const reel = $('#reel'), reelC = $('#reel-c'), reelTk = $('#reel-t');

/* 1. the opening: the board draws itself, fills, and rides in on a wave throwing spray; I and the heart pop,
      P-O-K-E rise letter by letter, the pink dot in the O drops in like a bowl, a light runs down the board,
      then it hands off into the hero crest. */
const ride = (ctx, b) => {
  ['board', 'pc'].forEach(id => ctx.animate(ctx.S.parts[id].g, [
    { transform: 'translate(-1500px,260px)' },
    { transform: 'translate(-380px,-70px)', offset: .6 },
    { transform: 'translate(40px,12px)', offset: .85 },
    { transform: 'translate(0,0)' }
  ], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.7,.3,1)' }));
  return b.at + b.dur;
};
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'I Love Poke', glow: false, strokeWidth: 7, strokeColor: '#FFF3DE' },
  exit: 'fade',
  handoff: { at: 1.66, dur: .45 },
  beats: [
    { type: 'trace', target: 'board', at: 0, dur: .55 },
    { type: 'custom', at: 0, dur: .9, run: ride },
    { type: 'fill', target: ['board', 'pc'], at: .4, dur: .28 },
    { type: 'particles', from: [340, 560], shape: 'dot', count: 26, color: ['#ffffff', '#FFF3DE', '#64B9B3'], at: .6, dur: .3, angle: -150, spread: 70, speed: 1100, gravity: 1500, size: 34, life: .8, seed: 4 },
    { type: 'pop', target: 'love', at: .78, stagger: .08, dur: .3, over: 1.25 },
    { type: 'rise', target: ['p', 'o', 'k', 'e'], at: .9, stagger: .055, dur: .3, dy: 70 },
    { type: 'pop', target: 'dot', at: 1.12, dur: .3, over: 1.4 },
    { type: 'particles', from: 'dot', shape: 'dot', count: 14, color: ['#DD627E', '#ffffff'], at: 1.2, dur: .15, speed: 700, spread: 360, gravity: 900, size: 26, life: .6, seed: 9 },
    { type: 'sweep', at: 1.26, dur: .38 }
  ],
  onDone: () => { H.classList.add('ready'); startReel(); }
});

/* 2. hero frames: three of their own photos with their own captions */
function paintReel(i) {
  reelI = i;
  $$('img', reel).forEach((im, j) => im.classList.toggle('on', j === i));
  reelC.textContent = C.hero[i][2];
  $$('i', reelTk).forEach((t, j) => { t.classList.toggle('on', j === i); });
  // restart the tick bar
  const t = $$('i', reelTk)[i]; if (t) { t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }
}
reel.innerHTML = C.hero.map((h, i) => `<img src="${h[0]}" alt="${esc(h[1])}" width="900" height="675"${i ? ' loading="lazy"' : ''} decoding="async">`).join('');
reelTk.innerHTML = C.hero.map(() => '<i></i>').join('');
paintReel(0);
function startReel() {
  if (RM || reelT) return;
  reelT = setInterval(() => { if (!document.hidden) paintReel((reelI + 1) % C.hero.length); }, 4600);
}

/* 3. the swell: the week drawn as a wave. Tuesday and Thursday are the crests. Tap a day and the board rides over. */
const NS = 'http://www.w3.org/2000/svg', W = 700, X = i => 50 + i * 100;
const LEVEL = [150, 74, 144, 74, 152, 156, 150];             // Tue and Thu peak (the two deals)
const pts = [[-150, 150], [-50, 150], ...LEVEL.map((y, i) => [X(i), y]), [750, 148], [850, 150]];
function yAt(x) {                                              // Catmull-Rom through equally spaced points: x is linear in t
  const k = Math.max(1, Math.min(pts.length - 3, Math.floor((x + 150) / 100)));
  const [p0, p1, p2, p3] = [pts[k - 1], pts[k], pts[k + 1], pts[k + 2]].map(p => p[1]);
  const t = (x - pts[k][0]) / 100, t2 = t * t, t3 = t2 * t;
  return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}
const chart = $('#chart');
let line = 'M0,' + yAt(0).toFixed(1);
for (let x = 5; x <= W; x += 5) line += ' L' + x + ',' + yAt(x).toFixed(1);
chart.innerHTML = `<defs><linearGradient id="wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#64B9B3" stop-opacity=".55"/><stop offset="1" stop-color="#64B9B3" stop-opacity="0"/></linearGradient></defs>
  <path class="fillw" d="${line} L${W},210 L0,210 Z"/><path class="line" d="${line}"/>
  ${Object.keys(C.deals).map(i => `<circle class="peak" cx="${X(+i)}" cy="${LEVEL[i]}" r="7"/><text class="tag" x="${X(+i)}" y="${LEVEL[i] - 44}">${esc(C.deals[i].tag)}</text>`).join('')}
  <g id="rider"><path class="board-shape" d="M-30,-6Q-30,-9.5-26,-10C-6,-12.5 14,-9 31,-1.6Q33.5,0 31,1.6C14,9-6,12.5-26,10Q-30,9.5-30,6Z"/>
  <path class="board-heart" d="M-13,-3.2c1.7-2.6 5-1.6 5,1 0,2.6-3.4 4.4-5,5.6-1.6-1.2-5-3-5-5.6 0-2.6 3.3-3.6 5-1Z"/><circle class="board-dot" cx="6" cy="0" r="3.4"/></g>`;
const rider = $('#rider');
let bx = null, rideRaf = 0;
function placeBoard(x) {
  const y = yAt(x), a = Math.atan2(yAt(x + 3) - yAt(x - 3), 6) * 180 / Math.PI;
  rider.setAttribute('transform', `translate(${x.toFixed(1)},${(y - 17).toFixed(1)}) rotate(${a.toFixed(1)}) scale(1.5)`);
}
function rideTo(i) {
  const to = X(i);
  cancelAnimationFrame(rideRaf);
  if (bx == null || RM) { bx = to; placeBoard(to); return; }
  const from = bx, d = Math.min(1100, 380 + Math.abs(to - from) * 1.3), t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / d), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    bx = from + (to - from) * e; placeBoard(bx);
    if (p < 1) rideRaf = requestAnimationFrame(step);
  };
  rideRaf = requestAnimationFrame(step);
}

const days = $('#days'), tide = $('#tide'), nowEl = $('#now');
const short = d => d.slice(0, 3);
days.innerHTML = C.days.map((d, i) => `<button class="day${C.deals[i] ? ' deal' : ''}" type="button" role="tab" id="d-${i}" aria-controls="tide" aria-selected="false" tabindex="-1" aria-label="${d}${C.deals[i] ? ', ' + esc(C.deals[i].tag) : ''}">${short(d)}</button>`).join('');
const dayBtns = $$('.day', days);
const nextDeal = i => { for (let k = 1; k <= 7; k++) { const j = (i + k) % 7; if (C.deals[j]) return j; } return -1; };
let curDay = -1;
function showDay(i, focus) {
  i = (i + 7) % 7; if (i === curDay) return; curDay = i;
  dayBtns.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
  tide.setAttribute('aria-labelledby', 'd-' + i);
  const d = C.deals[i], day = C.days[i];
  if (d) {
    tide.classList.remove('calm', 'swap');
    tide.innerHTML = `<img src="${d.img}" alt="${esc(d.alt)}" width="720" height="900" loading="lazy" decoding="async">
      <div><span class="tg">${esc(day)}</span><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></div>`;
  } else {
    const n = nextDeal(i);
    tide.classList.remove('swap'); tide.classList.add('calm');
    tide.innerHTML = `<img src="${C.flat.img}" alt="${esc(C.flat.alt)}" width="720" height="900" loading="lazy" decoding="async">
      <div><span class="tg">${esc(day)}</span><h3>Flat water, full bowls</h3><p>No deal on ${esc(day)}, the bowls are the same as ever at all five spots and on noknok. The next wave is ${esc(C.days[n])}, ${esc(C.deals[n].next)}.</p></div>`;
  }
  if (!RM) { void tide.offsetWidth; tide.classList.add('swap'); }
  rideTo(i);
  if (focus) dayBtns[i].focus();
}
dayBtns.forEach((b, i) => b.addEventListener('click', () => showDay(i)));
days.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); showDay(curDay + d, true); }
});
const todayName = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: C.tz }).format(new Date());
const today = Math.max(0, C.days.indexOf(todayName));
if (C.deals[today]) nowEl.innerHTML = `It's ${todayName} in Beirut, so <b>${esc(C.deals[today].next)}</b> is on today.`;
else { const n = nextDeal(today); nowEl.innerHTML = `It's ${todayName} in Beirut. Next deal: <b>${C.days[n]}, ${esc(C.deals[n].next)}</b>.`; }
showDay(today);

/* 4. the feed rail */
UI.rail($('#rail'), $('#dots'));

/* 5. spots: a rack of five boards, pick one */
const rack = $('#rack'), spot = $('#spot');
const BOARD = '<svg viewBox="0 0 60 140" preserveAspectRatio="none" aria-hidden="true"><path class="sh" d="M30,3C47,28 52,75 50,127Q50,137 41,137H19Q10,137 10,127C8,75 13,28 30,3Z"/></svg>';
rack.innerHTML = C.spots.map((s, i) => `<button class="bd ${s.tone}" type="button" role="tab" id="b-${s.id}" aria-controls="spot" aria-selected="false" tabindex="-1">${BOARD}<span>${esc(s.name)}</span></button>`).join('');
const bds = $$('.bd', rack);
let curSpot = -1;
function showSpot(i, focus) {
  i = (i + C.spots.length) % C.spots.length; if (i === curSpot) return; curSpot = i;
  const s = C.spots[i];
  bds.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
  spot.setAttribute('aria-labelledby', 'b-' + s.id);
  spot.innerHTML = `${s.photo ? `<img src="${s.photo}" alt="${esc(s.alt)}" width="720" height="540" loading="lazy" decoding="async">` : ''}
    <p class="num">Spot ${i + 1} of ${C.spots.length}</p><h3>${esc(s.name)}</h3><p>${esc(s.at)}</p>
    <p class="row"><a class="cta dark" href="https://www.google.com/maps/search/?api=1&amp;query=${s.ll}" target="_blank" rel="noopener">Open the map</a>
    <a class="cta ghost" href="${C.noknok}" target="_blank" rel="noopener">Order on noknok</a></p>`;
  if (!RM) { spot.classList.remove('swap'); void spot.offsetWidth; spot.classList.add('swap'); }
  if (focus) bds[i].focus();
}
bds.forEach((b, i) => b.addEventListener('click', () => showSpot(i)));
rack.addEventListener('keydown', e => {
  const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
  if (d) { e.preventDefault(); showSpot(curSpot + d, true); }
});
showSpot(0);

/* 6. page machinery */
$$('[data-noknok]').forEach(a => a.href = C.noknok);
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
const nav = $('#nav');
new IntersectionObserver(es => nav.classList.toggle('stuck', !es[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 56), behavior: RM ? 'auto' : 'smooth' });
});
