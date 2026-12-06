/* The Daring Italian. The page is a string of dares: every block is a setup in fat caps with a slanted comeback, the way
   they letter their own posts ("Dinner plans? Sorted."), and the one thing you can play with is being dared what to order. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', CREAM = '#FDF1E5', MINT = '#90CFAA';
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* their sticker: a starburst like the ones on the pizza post, fully drawn */
function burstPoints(n, rx, ry, depth, cx = 0, cy = 0) {
  const pts = [];
  for (let k = 0; k < n * 2; k++) {
    const a = k / (n * 2) * Math.PI * 2 - Math.PI / 2, f = k % 2 ? 1 - depth : 1;
    pts.push((cx + Math.cos(a) * rx * f).toFixed(1) + ',' + (cy + Math.sin(a) * ry * f).toFixed(1));
  }
  return pts.join(' ');
}
function burstSVG(lines) {
  const fs = lines.map(l => Math.min(34, 140 / (l.length * .93))), H = fs.reduce((a, f) => a + f * 1.06, 0);
  let y = -H / 2;
  return `<svg viewBox="-104 -74 208 148" focusable="false"><polygon points="${burstPoints(22, 100, 70, .17)}" fill="${MINT}"/>` +
    lines.map((l, i) => { y += fs[i] * 1.06; return `<text x="0" y="${(y - fs[i] * .2).toFixed(1)}" text-anchor="middle" font-size="${fs[i].toFixed(1)}">${esc(l)}</text>`; }).join('') + '</svg>';
}
$$('[data-burst]').forEach(el => { el.innerHTML = burstSVG(el.dataset.burst.split('|')); });

/* ---------- 1. the opening ---------- */
const sign = $('#sign'), groups = { the: CREAM, daring: CREAM, italian: CREAM };
let reelTimer = 0;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, colors: groups, strokeWidth: 1.1 },
  exit: 'lift',
  handoff: { at: 1.65, dur: .5 },
  beats: [
    { type: 'trace', target: 'the', at: 0, dur: .5, stagger: .1 },                 // "The" is written by hand
    { type: 'fill', target: 'the', at: .36, dur: .25 },
    { type: 'rise', target: 'daring', at: .22, dur: .4, stagger: .05, dy: 34 },      // DARING steps up letter by letter
    { type: 'custom', at: .72, run(ctx, b) {                                         // ITALIAN is slammed on the table
      ctx.pick('italian').forEach((x, k) => ctx.animate(x.g, [
        { opacity: 0, scale: 1.9, translate: '0px -16px' }, { opacity: 1, scale: .93, translate: '0px 0px', offset: .66 }, { opacity: 1, scale: 1, translate: '0px 0px' }],
        { at: b.at + k * .035, dur: .28, ease: 'cubic-bezier(.5,0,.6,1)' }));
      return b.at + 6 * .035 + .28;
    } },
    { type: 'particles', from: 'italian', shape: 'dot', count: 26, color: [CREAM, '#E9D3B8', '#B3864C'], at: .96, dur: .2, angle: -90, spread: 170, speed: 70, gravity: 150, size: 2.6, life: .55, opacity: .9, seed: 7 },   // flour off the board
    { type: 'custom', at: 1.0, run(ctx, b) {                                          // and DARING jumps from the hit
      ctx.pick('daring').forEach((x, k) => ctx.animate(x.g, [{ translate: '0px 0px' }, { translate: '0px -7px', offset: .4 }, { translate: '0px 0px' }], { at: b.at + k * .025, dur: .26, ease: 'ease-out' }));
      return b.at + 5 * .025 + .26;
    } },
    { type: 'custom', at: 1.14, run(ctx, b) {                                         // one of their mint stickers is slapped on the corner
      const g = mk('g', { style: 'transform-box:fill-box;transform-origin:50% 50%' }, ctx.S.fx);
      mk('polygon', { points: burstPoints(18, 21, 15, .2, 336, 15), fill: MINT }, g);
      ctx.temp(g);
      ctx.animate(g, [{ opacity: 0, scale: 2.6, rotate: '-50deg' }, { opacity: 1, scale: .9, rotate: '-8deg', offset: .7 }, { opacity: 1, scale: 1, rotate: '-12deg' }], { at: b.at, dur: .3, ease: 'cubic-bezier(.4,0,.5,1)' });
      ctx.animate(g, [{ opacity: 1 }, { opacity: 0 }], { at: 1.62, dur: .2 });
      return b.at + .3;
    } },
    { type: 'sweep', at: 1.25, dur: .4 }
  ],
  onDone: startReel
});

/* the nav wordmark: the same traced logo, small */
(() => {
  const [x, y, w, h] = LOGO.viewBox;
  $('#navlogo').innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}" aria-hidden="true" focusable="false">${LOGO.parts.map(p => `<path d="${p.d}" fill="${CREAM}"/>`).join('')}</svg>`;
})();

/* the nav wordmark only shows once the big one has scrolled away, so the logo is never on screen twice */
if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => $('.brand').classList.toggle('show', !e.isIntersecting)), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);
else $('.brand').classList.add('show');

/* ---------- 2. the hero reel: three of their photos take turns on phones (side by side on a wide screen) ---------- */
function startReel() {
  const shots = $$('.reel .shot'); let i = 0;
  if (RM() || shots.length < 2) return;
  clearInterval(reelTimer);
  reelTimer = setInterval(() => {
    if (document.hidden || innerWidth >= 900) return;
    shots[i].classList.remove('on'); i = (i + 1) % shots.length; shots[i].classList.add('on');
  }, 4200);
}

/* ---------- 3. the dare ---------- */
(() => {
  const D = C.dares, card = $('#card'), img = $('#dimg'), num = $('#dnum');
  let i = 0;
  const pre = k => { const im = new Image(); im.src = D[k % D.length].photo; };
  function show(k, animate) {
    const d = D[k];
    img.src = d.photo; img.width = d.w; img.height = d.h; img.alt = d.alt;
    num.innerHTML = burstSVG(['Dare', 'No. ' + (k + 1)]);
    $('#dk').textContent = 'Dare ' + (k + 1) + ' of ' + D.length;
    $('#dpair').innerHTML = `<span class="set">${esc(d.set)}</span> <span class="come">${esc(d.come)}</span>`;
    $('#dline').textContent = d.line;
    $('#dorder').textContent = 'We dare you to order ' + d.what + '.';
    card.classList.toggle('odd', k % 2 === 1);
    if (animate && !RM()) { card.classList.remove('deal'); void card.offsetWidth; card.classList.add('deal'); }
    pre(k + 1);
  }
  const deal = () => { i = (i + 1) % D.length; show(i, true); };
  $('#deal').addEventListener('click', deal);
  $('#pic').addEventListener('click', deal);
  show(0, false);
})();

/* ---------- 4. the dated post leaves by itself ---------- */
(() => {
  const e = C.event, sec = $('#event');
  if (!e || Date.now() >= Date.parse(e.until)) return;
  $('.ev-title', sec).textContent = e.title; $('.ev-sub', sec).textContent = e.sub; $('.ev-text', sec).textContent = e.text;
  $('.ev-price', sec).textContent = e.price; $('.ev-date', sec).textContent = e.date; $('.ev-time', sec).textContent = e.time;
  sec.hidden = false;
})();

/* ---------- 5. open now and the day line, in Beirut time ---------- */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text + '.'; (el.closest('.status') || el).classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
(() => {
  const track = $('#track'), fill = $('#tfill'), now = $('#tnow'), lab = $('#tnowt');
  let seen = false;
  function paint() {
    if (!seen) return;
    const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: C.tz, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value);
    const m = (+p.hour % 24) * 60 + +p.minute, open = m >= 600, pos = open ? (m - 600) / 840 : 0;
    fill.style.width = (pos * 100).toFixed(1) + '%'; now.style.left = (pos * 100).toFixed(1) + '%';
    track.classList.toggle('shut', !open);
    lab.textContent = open ? 'Now' : 'Doors at 10';
    lab.style.translate = pos < .1 ? '-20% 0' : pos > .9 ? '-80% 0' : '-50% 0';
  }
  if (!('IntersectionObserver' in window)) { seen = true; paint(); }
  else new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { seen = true; paint(); io.disconnect(); } }), { threshold: .6 }).observe(track);
  setInterval(paint, 60000);
})();

/* ---------- 6. their chat post plays when it scrolls in ---------- */
(() => {
  const t = $('#thread');
  if (RM() || !('IntersectionObserver' in window)) { t.classList.add('in'); return; }
  new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { t.classList.add('in'); io.disconnect(); } }), { threshold: .5 }).observe(t);
})();

/* ---------- 7. page machinery ---------- */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: RM() ? 'auto' : 'smooth' });
}));
