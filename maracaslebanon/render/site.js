/* Maracas: the page is one sunset over their stretch of the Jounieh coast, because every post they make is #sunsetdrinks.
   The sun-flower from their own logo is the sun: it sets into the sea in the hero and the page gets darker band by band,
   from golden hour to the lanterns on the terrace. The one thing to do: pick your sidekick from their own caption
   ("Guac, salsa, or queso.. choose your sidekick.") and it rides along in the booking message. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const state = { pick: 'guac', slide: 0, held: false };
const sunBase = { y: -40 };  /* declared before Sign.intro: on a second visit onDone fires synchronously */
let sunTick = false;

/* the sun-flower and the whole logo, reused as plain inline SVG */
const svgOf = (ids, pad = 4) => {
  const ps = LOGO.parts.filter(p => ids === '*' || ids.includes(p.id) || ids.includes(p.group));
  const x0 = Math.min(...ps.map(p => p.bbox[0])) - pad, y0 = Math.min(...ps.map(p => p.bbox[1])) - pad;
  const x1 = Math.max(...ps.map(p => p.bbox[2])) + pad, y1 = Math.max(...ps.map(p => p.bbox[3])) + pad;
  return { vb: `${x0} ${y0} ${x1 - x0} ${y1 - y0}`, d: ps.map(p => `<path d="${p.d}"/>`).join('') };
};
const sunSvg = $('[data-sun]'), SUN = svgOf(['sunL']);
sunSvg.setAttribute('viewBox', SUN.vb); sunSvg.innerHTML = SUN.d;
const ALL = svgOf('*');
$$('[data-closer-logo]').forEach(el => { el.innerHTML = `<svg viewBox="${ALL.vb}" fill="currentColor">${ALL.d}</svg>`; });

/* 1. the opening on their own orange-to-red tile: the rules run out, the scrolls and suns draw themselves and the
   suns turn, the fan opens, MARACAS rises letter by letter and gives a shake like a pair of maracas (seeds fly),
   the cocina y coctelería line follows, a light sweeps, and the tile fades into the golden-hour hero */
const sign = $('#sign');
let sunReady = false;
Sign.intro(sign, LOGO, {
  mount: { label: 'Maracas cocina y coctelería', glow: false, strokeColor: '#FFF8EC', strokeWidth: 3 },
  exit: 'fade',
  handoff: { at: 1.72, dur: .48 },
  beats: [
    { type: 'trace', target: 'rules', at: 0, dur: .4, stagger: .05 },
    { type: 'fill', target: 'rules', at: .32, dur: .2 },
    { type: 'trace', target: ['scrollL', 'scrollR', 'leafL', 'leafR'], at: .08, dur: .55, stagger: .04 },
    { type: 'trace', target: 'suns', at: .12, dur: .5 },
    { type: 'fill', target: ['scrollL', 'scrollR', 'leafL', 'leafR', 'suns'], at: .5, dur: .25 },
    { type: 'custom', at: .12, run: (c, b) => {
      ['sunL', 'sunR'].forEach((id, i) => { const g = c.S.parts[id].g; g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%';
        c.animate(g, [{ rotate: '0deg' }, { rotate: (i ? -1 : 1) * 120 + 'deg' }], { at: b.at, dur: 1.1, ease: 'cubic-bezier(.3,.6,.2,1)' }); });
      return b.at + 1.1;
    } },
    { type: 'pop', target: ['fan', 'fanbase', 'bud', 'dot'], at: .42, dur: .34, stagger: .05, from: .2, over: 1.12 },
    { type: 'rise', target: 'word', order: 'x', at: .62, dur: .34, stagger: .055, dy: 60 },
    { type: 'custom', at: 1.12, run: (c, b) => {
      c.pick('word').forEach((x, i) => { const g = x.g; g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
        const s = i % 2 ? -1 : 1;
        c.animate(g, [{ rotate: '0deg' }, { rotate: s * 5 + 'deg' }, { rotate: -s * 4 + 'deg' }, { rotate: s * 2.5 + 'deg' }, { rotate: '0deg' }], { at: b.at + i * .015, dur: .38, ease: 'ease-in-out' }); });
      return b.at + .5;
    } },
    { type: 'particles', from: 'word', shape: 'seed', count: 26, color: ['#FFF8EC', '#FFD27A', '#E8780C'], angle: -90, spread: 150, speed: 360, gravity: 520, size: 16, life: .7, at: 1.14, dur: .2, seed: 5 },
    { type: 'rise', target: 'sub', order: 'x', at: 1.2, dur: .3, stagger: .012, dy: 14 },
    { type: 'sweep', at: 1.34, dur: .4 }
  ],
  onDone: () => { sunReady = true; settleSun(); }
});

/* 2. the sun sets: it eases down to the waterline after the opening, then sinks with the scroll */
function settleSun() {
  if (UI.RM()) { sunBase.y = 0; paintSun(); return; }
  const t0 = performance.now(), from = -40;
  const step = now => { const k = Math.min(1, (now - t0) / 2400), e = 1 - Math.pow(1 - k, 3); sunBase.y = from * (1 - e); paintSun(); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function paintSun() {
  sunTick = false;
  const s = Math.min(scrollY, 600), y = sunBase.y + (UI.RM() ? 0 : s * .22), r = UI.RM() ? 0 : s * .06;
  sunSvg.style.transform = `translateY(${y}px) rotate(${r}deg)`;
}
paintSun();
addEventListener('scroll', () => { if (!sunTick) { sunTick = true; requestAnimationFrame(paintSun); } }, { passive: true });

/* 3. golden hour slides in the hero frame: their three sunset drinks, each with its own caption */
const SLIDES = ['Sun’s out, strawberry’s in.', 'Pure fresco moment.', 'One bite and it’s caliente!'];
const imgs = $$('#slides img'), cap = $('#slidecap');
if (!UI.RM()) setInterval(() => {
  if (document.hidden) return;
  imgs[state.slide].classList.remove('on');
  state.slide = (state.slide + 1) % imgs.length;
  imgs[state.slide].classList.add('on'); cap.textContent = SLIDES[state.slide];
}, 3800);

/* 4. choose your sidekick: the ring draws round that bowl on their photo, and the booking message carries it */
const chips = $('#chips'), ring = $('#ring'), line = $('#pickline'), sideWa = $('#sidewa');
chips.innerHTML = C.sidekicks.map(s => `<button type="button" data-k="${s.id}" aria-pressed="false">${s.name}</button>`).join('');
const waText = k => {
  const s = C.sidekicks.find(x => x.id === k);
  return `Hi Maracas! We'd like a table for sunset drinks. Day: ___, how many of us: ___.` + (s ? ` We're starting with the ${s.name.toLowerCase()}.` : '');
};
function pick(k, draw = true) {
  state.pick = k;
  const s = C.sidekicks.find(x => x.id === k);
  $$('button', chips).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  ring.setAttribute('cx', s.cx); ring.setAttribute('cy', s.cy); ring.setAttribute('r', s.r);
  if (draw && !UI.RM()) { ring.classList.remove('draw'); void ring.getBBox(); ring.classList.add('draw'); }
  line.textContent = s.line;
  sideWa.textContent = 'Book with the ' + s.name.toLowerCase();
  sideWa.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(waText(k));
}
chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.held = true; pick(b.dataset.k); } });
pick('guac', false);
/* it steps through the three once by itself when you first reach it, until you touch it */
if ('IntersectionObserver' in window && !UI.RM()) {
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    ['salsa', 'queso', 'guac'].forEach((k, i) => setTimeout(() => { if (!state.held) pick(k); }, 1400 + i * 1700));
  }, { threshold: .6 });
  io.observe($('.dipshot'));
}

/* 5. the plain links: every WhatsApp button opens a short booking message */
$$('[data-wa]').forEach(a => { if (a !== sideWa) a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(waText(null)); });
$$('[data-maps]').forEach(a => { a.href = C.maps; });

/* 6. string lights over the terrace come on when you get there */
const lights = $('.lights'), path = $('path', lights), bulbs = $('#bulbs');
function drawLights() {
  const w = Math.max(320, lights.clientWidth || innerWidth), n = Math.round(w / 26);
  lights.setAttribute('viewBox', `0 0 ${w} 60`);
  path.setAttribute('d', `M0 8 Q${w / 4} 52 ${w / 2} 14 T${w} 10`);
  const L = path.getTotalLength();
  let h = '';
  for (let i = 1; i < n; i++) { const p = path.getPointAtLength(L * i / n); h += `<circle cx="${p.x.toFixed(1)}" cy="${(p.y + 3).toFixed(1)}" r="3" style="transition-delay:${(i * .04).toFixed(2)}s"/>`; }
  bulbs.innerHTML = h;
}
drawLights();
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; drawLights(); } });
if ('IntersectionObserver' in window && !UI.RM()) {
  const io2 = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { lights.classList.add('lit'); io2.disconnect(); } }, { threshold: .4 });
  io2.observe($('#night'));
} else lights.classList.add('lit');

/* the nav and the phone bar go from gold to night once the sun is down */
const nightEl = $('#night');
let darkTick = false;
const paintDark = () => { darkTick = false; document.body.classList.toggle('after-dark', nightEl.getBoundingClientRect().top < 60); };
addEventListener('scroll', () => { if (!darkTick) { darkTick = true; requestAnimationFrame(paintDark); } }, { passive: true });
paintDark();

/* 7. smooth scroll for in-page links only (not on html, so the intro's scroll lock stays honest) */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
}));

/* 8. page machinery */
UI.rail($('#drinkrail'), $('#drinkdots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
