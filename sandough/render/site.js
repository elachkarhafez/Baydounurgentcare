/* Sandough. The page is one sandwich told from the first slice up, because their wall and bio say
   "Sourdough is the beginning. Layers are the story." and their reels film each one being layered. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const ROYAL = '#0144BE', SKY = '#BCDDFC';

/* ---------- 1. the opening: the running loaf draws itself, jogs on the spot kicking crumbs, and the name proofs up like dough ---------- */
const sign = $('#sign');
const signOpts = { label: 'Sandough Gourmet Bites', glow: false, strokeColor: '#fff', strokeWidth: 7,
  colors: { mark: '#fff', speed: '#fff', word: '#fff', tag: SKY } };
const S = Sign.mount(sign, LOGO, signOpts);
// the logo is white on their blue, so the light bar that crosses it is their pale blue instead of white
S.svg.querySelectorAll('linearGradient stop').forEach(s => s.setAttribute('stop-color', '#7FB4F2'));
const hop = (ctx, at) => {
  const loaf = S.parts.loaf.g, kf = [
    { translate: '0px 0px', rotate: '0deg' }, { translate: '0px -150px', rotate: '-3deg', offset: .24 }, { translate: '0px 0px', rotate: '0deg', offset: .5 },
    { translate: '0px -95px', rotate: '-2deg', offset: .74 }, { translate: '0px 0px', rotate: '0deg' }];
  const zips = [S.parts.zip1.g, S.parts.zip2.g, S.parts.zip3.g], zk = [{ translate: '0px 0px', opacity: 1 }, { translate: '-170px 0px', opacity: .25 }, { translate: '0px 0px', opacity: 1 }];
  if (ctx) { ctx.animate(loaf, kf, { at, dur: .6, ease: 'ease-in-out' }); zips.forEach((z, k) => ctx.animate(z, zk, { at: at + k * .07, dur: .46, ease: 'ease-in-out' })); return at + .6; }
  loaf.animate(kf, { duration: 600, easing: 'ease-in-out' }); zips.forEach((z, k) => z.animate(zk, { duration: 460, delay: k * 70, easing: 'ease-in-out' }));
};
Sign.intro(sign, LOGO, {
  mount: signOpts,
  stageWidth: Math.min(innerWidth * .84, 520),
  exit: 'fade',                          // the curtain is the hero's own blue, so it simply clears
  handoff: { at: 1.7, dur: .46 },
  beats: [
    { type: 'trace', target: 'loaf', at: 0, dur: .72 },
    { type: 'custom', at: .12, run(ctx, b) { // the three speed lines shoot in behind it
      ['zip2', 'zip1', 'zip3'].forEach((id, k) => ctx.animate(S.parts[id].g, [{ opacity: 0, translate: '420px 0px' }, { opacity: 1, translate: '0px 0px' }], { at: b.at + k * .09, dur: .3, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return b.at + .5;
    } },
    { type: 'fill', target: 'loaf', at: .52, dur: .34 },
    { type: 'custom', at: .82, run: (ctx, b) => hop(ctx, b.at) },
    { type: 'particles', from: [300, 990], shape: 'crumb', count: 8, color: ['#fff', SKY], at: .96, dur: .08, angle: 205, spread: 55, speed: 1100, gravity: 2600, size: 34, life: .5, seed: 5 },
    { type: 'particles', from: [330, 990], shape: 'crumb', count: 6, color: ['#fff', SKY], at: 1.24, dur: .08, angle: 200, spread: 50, speed: 900, gravity: 2600, size: 30, life: .45, seed: 11 },
    { type: 'custom', at: .9, run(ctx, b) {  // S-A-N-D-O-U-G-H rise one by one and overshoot, the way dough proofs
      ctx.pick('word').forEach((x, k) => ctx.animate(x.g, [
        { opacity: 0, translate: '0px 250px', scale: '1 .5', transformOrigin: '50% 100%' },
        { opacity: 1, translate: '0px -26px', scale: '1 1.12', transformOrigin: '50% 100%', offset: .62 },
        { opacity: 1, translate: '0px 0px', scale: '1 1', transformOrigin: '50% 100%' }], { at: b.at + k * .055, dur: .4, ease: 'cubic-bezier(.2,.8,.3,1)' }));
      return b.at + 7 * .055 + .4;
    } },
    { type: 'pop', target: 'tag', at: 1.26, dur: .28, stagger: .02, order: 'x', from: .2, over: 1.3 },
    { type: 'sweep', at: 1.32, dur: .46 }
  ],
  onDone() { sign.addEventListener('click', () => { if (!RM()) hop(); }); }
});

/* the nav shows the status while the big sign is on screen and picks the logo up once it scrolls away */
const nav = $('.nav');
new IntersectionObserver(es => nav.classList.toggle('past', !es[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);

/* ---------- 2. the one idea: their reel, a layer at a time, with a line drawing that stacks up beside it ---------- */
const L = C.layers, N = L.length;
const grill = (y, n, x0, gap) => Array.from({ length: n }, (_, i) => `M${x0 + i * gap} ${y}l10-22`).join('');
const ART = {
  slice: `<path d="M46 160h168q12 0 12 12v2q0 12-14 12H48q-14 0-14-12v-2q0-12 12-12z" fill="#fff"/><g fill="${ROYAL}" stroke="none"><ellipse cx="74" cy="173" rx="4" ry="2.4"/><ellipse cx="118" cy="177" rx="3" ry="2"/><ellipse cx="160" cy="171" rx="4.5" ry="2.4"/><ellipse cx="196" cy="177" rx="2.6" ry="1.8"/></g>`,
  cheese: `<path d="M42 150h176q7 0 7 5t-7 5h-10q-4 0-4 5v7q0 5-4.500 5t-4.500-5v-7q0-5-4-5h-42q-4 0-4 4v2q0 5-4.500 5t-4.500-5v-2q0-4-4-4H84q-4 0-4 5v10q0 5-4.500 5t-4.500-5v-10q0-5-4-5H42q-7 0-7-5t7-5z" fill="${SKY}"/>`,
  avocado: [0, 1, 2, 3, 4, 5].map(i => { const x = 56 + i * 29.5; return `<path d="M${x - 18} 150q4-17 20-17t20 17z" fill="#fff"/><path d="M${x - 8} 146q3-7 10-7" fill="none" stroke-width="2"/>`; }).join(''),
  chicken: [0, 1, 2, 3, 4].map(i => { const x = 42 + i * 36; return `<path d="M${x} 134l8-15q2-3 6-3h22q5 0 3 4l-8 14z" fill="#fff"/><path d="M${x + 13} 130l5-9M${x + 23} 130l5-9" fill="none" stroke-width="2"/>`; }).join('') +
    [78, 130, 182].map(x => `<ellipse cx="${x}" cy="112" rx="12" ry="5" fill="${SKY}" transform="rotate(-8 ${x} 112)"/>`).join(''),
  sauce: `<path d="M52 101q7-9 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0" fill="none" stroke-width="4.200"/>`,
  greens: `<path d="M32 88${'q7-12 14 0'.repeat(14)}q3 8-6 8H38q-9 0-6-8z" fill="${SKY}"/>` +
    [82, 130, 178].map(x => `<ellipse cx="${x}" cy="74" rx="24" ry="6.500" fill="#fff"/><path d="M${x - 13} 74h26" fill="none" stroke-width="2"/>`).join(''),
  top: `<path d="M44 70q-12 0-10-12 5-26 52-30 44-4 88 0 47 4 52 30 2 12-10 12z" fill="#fff"/><path d="${grill(60, 6, 68, 23)}" fill="none" stroke-width="2.600"/>`
};
const ORDER = ['slice', 'cheese', 'avocado', 'chicken', 'sauce', 'greens', 'top'];
const stack = $('#stack');
const half = (side) => `<g class="half ${side}"><g clip-path="url(#sd-${side})">${ORDER.map(id => `<g class="lay" data-lay="${id}" style="display:none">${ART[id]}</g>`).join('')}<path class="edge" d="M130 30V186" style="display:none"/></g></g>`;
stack.innerHTML = `<defs><clipPath id="sd-l"><rect x="-30" y="-20" width="160.300" height="240"/></clipPath><clipPath id="sd-r"><rect x="129.700" y="-20" width="160" height="240"/></clipPath></defs>
<ellipse cx="130" cy="191" rx="104" ry="4.500" fill="${SKY}"/>
<g fill="none" stroke="${ROYAL}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round">${half('l')}${half('r')}</g>`;
const halves = $$('.half', stack), lays = id => $$(`[data-lay="${id}"]`, stack), edges = $$('.edge', stack);

const shots = $('#shots');
shots.innerHTML = L.map((l, i) => `<img ${i < 2 ? 'src' : 'data-src'}="media/photos/l${i + 1}.webp" alt="" width="720" height="720" decoding="async"${i ? '' : ' class="on"'}>`).join('') + '<span class="count" id="count"></span>';
const imgs = $$('img', shots), ticks = $('#ticks');
ticks.innerHTML = L.map(() => '<li></li>').join('');
const el = { n: $('#step-n'), name: $('#layer-name'), line: $('#layer-line'), add: $('#add'), order: $('#done-order'), reset: $('#reset'), count: $('#count') };
let step = 0, touched = false, cutAnims = [];

function drop(nodes) {
  if (RM()) return;
  nodes.forEach(n => n.animate([
    { opacity: 0, transform: 'translateY(-64px) scale(1,1)' },
    { opacity: 1, transform: 'translateY(3px) scale(1.04,.86)', offset: .68 },
    { opacity: 1, transform: 'translateY(0) scale(1,1)' }], { duration: 430, easing: 'cubic-bezier(.3,.7,.3,1)' }));
}
function cut(on, animate) {
  cutAnims.forEach(a => a.cancel()); cutAnims = [];
  edges.forEach(e => e.style.display = on ? '' : 'none');
  if (!on) return;
  halves.forEach((h, k) => {
    const to = { transform: `translateX(${k ? 9 : -9}px) rotate(${k ? 4 : -4}deg)` };
    cutAnims.push(h.animate([{ transform: 'translateX(0) rotate(0deg)' }, to], { duration: animate && !RM() ? 420 : 0, easing: 'cubic-bezier(.3,.8,.3,1.2)', fill: 'forwards' }));
  });
}
function go(n, animate) {
  const prev = step; step = Math.max(1, Math.min(N, n));
  const l = L[step - 1], solid = Math.min(step, ORDER.length);
  imgs.forEach((im, i) => {
    if (i <= step && im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
    im.classList.toggle('on', i === step - 1);
  });
  shots.setAttribute('aria-label', l.alt);
  el.n.textContent = `Layer ${step} of ${N}`; el.name.textContent = l.name; el.line.textContent = l.line; el.count.textContent = `${step} / ${N}`;
  [...ticks.children].forEach((t, i) => t.classList.toggle('on', i < step));
  ORDER.forEach((id, i) => lays(id).forEach(g => g.style.display = i < solid ? '' : 'none'));
  if (animate && step > prev && step <= ORDER.length) drop(lays(ORDER[step - 1]));
  if (animate && step < prev) drop(lays(ORDER[0]));
  cut(step === N, animate);
  const last = step === N;
  el.add.hidden = last; el.order.hidden = el.reset.hidden = !last;
  if (!last) el.add.textContent = L[step].add;
}
el.add.addEventListener('click', () => { touched = true; go(step + 1, true); });
el.reset.addEventListener('click', () => { go(1, true); el.add.focus({ preventScroll: true }); });
shots.addEventListener('click', () => { touched = true; go(step === N ? 1 : step + 1, true); });
go(1, false);
// it shows you how once: the first time the builder is on screen, the cheese goes on by itself
if (!RM() && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    setTimeout(() => { if (!touched && step === 1) go(2, true); }, 900);
  }, { threshold: .6 });
  io.observe($('.builder'));
}

/* ---------- 3. the board: their own name cards, then the rest of the names ---------- */
const pic = m => m.strips
  ? `<div class="pic strips">${m.strips.map(([f, label]) => `<div class="strip"><img src="media/photos/${esc(f)}.webp" alt="${esc(label)}" width="800" height="341" loading="lazy"><span>${esc(label)}</span></div>`).join('')}</div>`
  : `<div class="pic"><img src="${esc(m.photo)}" alt="${esc(m.alt)}" width="800" height="800" loading="lazy"></div>`;
$('#mrail').innerHTML = C.menu.filter(m => m.photo || m.strips).map(m =>
  `<article class="card">${pic(m)}<h3>${esc(m.name)}</h3>${m.strips ? `<p>${esc(m.strips.map(s => s[1]).join(', '))}</p>` : ''}</article>`).join('');
$('#more').innerHTML = C.menu.filter(m => !m.photo && !m.strips).map(m => `<li>${esc(m.name)}</li>`).join('');
UI.rail($('#mrail'), $('#mdots'));

/* ---------- 4. the runner in the closer: their loaf, jogging in place ---------- */
const part = id => LOGO.parts.find(p => p.id === id);
$('#runner').innerHTML = `<svg viewBox="-80 40 1400 1050" fill="#fff">${['zip1', 'zip2', 'zip3'].map(id => `<g class="zip"><path d="${part(id).d}"/></g>`).join('')}<g class="bob"><path fill-rule="evenodd" d="${part('loaf').d}"/></g></svg>`;

/* ---------- 5. facts from CONFIG: open now in Beirut time, links ---------- */
Hours.live(s => $$('[data-open-now]').forEach(e => { e.textContent = s.text; e.parentElement.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$$('[data-order]').forEach(a => { a.href = C.orderUrl; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });

/* ---------- 6. page machinery ---------- */
// in-page links glide; kept here instead of CSS so nothing else on the page scrolls on a delay
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
