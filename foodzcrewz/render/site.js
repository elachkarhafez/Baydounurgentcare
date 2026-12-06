/* Foodz.crewz: two sides of one creator, stretched like a cheese pull. Eating out around Beirut, cooking in at home. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM();
const IG = 'https://www.instagram.com/', DM = 'https://ig.me/m/' + C.ig;

/* ---------- facts: every line below is from her posts (captions, on-screen text, what the clip shows) ---------- */
const SPOTS = [
  { id: 'crispy', name: 'Crispy Cloud', handle: 'crispycloud.lb', post: 'DgA_zmGsRxx', clip: 'media/clip/fries.mp4', poster: 'media/clip/fries.jpg',
    line: 'Cloudy with a chance of CRISPY!', note: 'Their wall has a flavour and heat lineup, so I went through a bit of everything.',
    tried: ['mozzarella sticks', 'the cloud burger', 'loaded fries', 'sweet heat', 'heavenly sweet', 'bbq', 'nashville'], code: 'FOODZ15' },
  { id: 'reflekt', name: 'Reflekt', handle: 'reflekt.leb', post: 'DgQ3bTyMVQ1', clip: 'media/clip/reflekt.mp4', poster: 'media/clip/reflekt.jpg',
    line: 'A Lebanese classic, reimagined', note: 'El Mama is the newest burger on their menu: the nostalgic flavours of a Lebanese style burger, with a healthier twist.',
    tried: ['El Mama burger'] },
  { id: 'protein', name: 'The Protein Bar', handle: 'theproteinbarlb', post: 'DgAxvIBsX2m', clip: 'media/clip/protein.mp4', poster: 'media/clip/protein.jpg',
    line: 'Protein cravings? We found the spot!', note: 'I tried some of their goodies. Which one would you try first?',
    tried: ['a shake', 'pancakes', 'a strawberry bowl', 'an ice cream cup'] },
  { id: 'horeca', name: 'HORECA Lebanon 2026', handle: '', post: 'Dfs4oAxjCQ9', photo: 'media/ph/bomdia.webp',
    line: 'A little taste of everything', note: 'A whole day of food, hospitality and new ideas at the show.',
    tried: ['Bomdia Cafe', 'Maroun Chedid Cooking Academy'] }
];
const HIGHLIGHTS = [['Settdeni', 'Beirut'], ['DUMOI', ''], ['Buco', ''], ['Cali Burger', ''], ['Kami', '']];

const RECIPES = [
  { id: 'crumble', tab: 'Apple crumble', title: 'Single-serving apple crumble', post: 'DgleMDPtmPt', photo: 'media/ph/crumble.webp',
    line: 'One ramekin, out of the oven bubbling, with a generous scoop of vanilla ice cream.',
    meta: ['375°F / 190°C', '25 to 30 min in the oven', '6-ounce ramekin'], scale: 'ramekin',
    groups: [
      { name: 'For the apple filling', items: [
        { q: 1, t: 'large apple', tp: 'large apples', x: ', peeled, cored and finely sliced' },
        { q: 1, u: 'tablespoon', t: 'packed light brown sugar' },
        { q: .5, u: 'teaspoon', t: 'ground cinnamon' },
        { q: .125, u: 'teaspoon', t: 'ground nutmeg' },
        { t: 'Pinch of salt' }] },
      { name: 'For the oat crumble', items: [
        { q: 1, u: 'tablespoon', t: 'unsalted butter, melted', g: 14 },
        { q: 1, u: 'tablespoon', t: 'packed light brown sugar' },
        { q: .25, u: 'teaspoon', t: 'ground cinnamon' },
        { q: 4, u: 'teaspoon', t: 'all-purpose flour' },
        { q: 1, u: 'tablespoon', t: 'old-fashioned oats' },
        { t: 'Pinch of salt' }] },
      { name: 'To serve', items: [{ t: 'A generous scoop of vanilla ice cream' }] }],
    steps: [
      { t: 'Preheat the oven to 375°F (190°C). Generously grease a 6-ounce ramekin with nonstick cooking spray.', img: 'media/step/c1.jpg' },
      { t: 'Combine the sliced apple, brown sugar, cinnamon, ginger, nutmeg and salt. Mix well, then stack the apple slices in the prepared ramekin.', img: 'media/step/c2.jpg' },
      { t: 'To make the oat crumble, mix the melted butter, brown sugar and cinnamon. Add the flour, oats and salt, then stir until the mixture resembles wet sand and forms small clumps.', img: 'media/step/c3.jpg' },
      { t: 'Sprinkle the crumble mixture evenly over the apples.', img: 'media/step/c4.jpg' },
      { t: 'Place the ramekin on a baking tray to catch any drips.', img: 'media/step/c5.jpg' },
      { t: 'Bake for 25 to 30 minutes, until the crumble topping is golden brown and the apples are bubbling around the edges.', img: 'media/step/c6.jpg', timer: 25, tl: 'Crumble' },
      { t: 'Allow to cool slightly before serving with a generous scoop of vanilla ice cream. Enjoy!', img: 'media/step/c7.jpg' }] },
  { id: 'toast', tab: 'PB banana toast', title: 'Peanut butter banana sourdough toast', post: 'DfvFaOrMv1w', photo: 'media/ph/toast.webp',
    line: 'Sweet, salty and perfectly crispy. Your new breakfast obsession!',
    meta: ['Air fryer', '8 minutes'], scale: '',
    groups: [{ name: 'You need', items: [{ t: 'Sourdough' }, { t: 'Peanut butter' }, { t: 'Banana' }, { t: 'Honey' }, { t: 'Cinnamon' }, { t: 'Flaky sea salt' }, { t: 'Chia seeds' }] }],
    steps: [
      { t: 'Top the sourdough with peanut butter, banana, honey and cinnamon.' },
      { t: 'Air-fry for 8 minutes.', timer: 8, tl: 'Toast' },
      { t: 'Finish with flaky sea salt and chia seeds.', img: 'media/ph/toast.webp' }] }
];

/* ---------- 2. hero: the two sides, playing their own clips, held together by a strand ---------- */
const vids = new Map();
function wireVideo(v) {
  if (RM || vids.has(v)) return;
  vids.set(v, false);
  vio.observe(v);
}
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && e.intersectionRatio > .35) {
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    const p = v.play(); p && p.catch(() => { });
  } else if (!v.paused) v.pause();
}), { threshold: [0, .35, .7] });
function heroIn() {
  document.documentElement.classList.add('hero-in');
  $$('.pcard video').forEach(wireVideo);
}

/* ---------- 1. the opening: her name as her reel captions look, pulled apart like the cheese in her profile photo ---------- */
const NS = 'http://www.w3.org/2000/svg';
const sign = $('#sign');
const S = Sign.mount(sign, LOGO, { label: 'Foodz.crewz', glow: false, strokeColor: '#b23433', strokeWidth: 70 });
Object.values(S.parts).forEach(x => x.stroke && x.g.insertBefore(x.stroke, x.lit));
const bb = id => S.parts[id].p.bbox;
const ZR = bb('z1')[2], CL = bb('c1')[0], CX = (ZR + CL) / 2, CY = 500, D = 520;
const mk = (tag, a, par) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
mk('stop', { offset: 0, 'stop-color': '#fde7c0' }, mk('linearGradient', { id: 'chz', x1: 0, y1: 0, x2: 0, y2: 1 }, S.svg.querySelector('defs')));
S.svg.querySelector('#chz').append(mk('stop', { offset: .55, 'stop-color': '#f8c187' }), mk('stop', { offset: 1, 'stop-color': '#e39a52' }));
function ribbon(x0, x1, half) {
  const w = x1 - x0, xm = x0 + w / 2, te = 380, tm = 120, sag = 130;
  const yT0 = CY - te / 2, yB0 = CY + te / 2, yTm = CY + sag - tm / 2, yBm = CY + sag + tm / 2, f = n => n.toFixed(1);
  const L = `M${f(x0)} ${f(yT0)}C${f(x0 + w * .22)} ${f(yT0)} ${f(xm - w * .2)} ${f(yTm)} ${f(xm)} ${f(yTm)}`;
  const R = `C${f(xm + w * .2)} ${f(yTm)} ${f(x1 - w * .22)} ${f(yT0)} ${f(x1)} ${f(yT0)}L${f(x1)} ${f(yB0)}C${f(x1 - w * .22)} ${f(yB0)} ${f(xm + w * .2)} ${f(yBm)} ${f(xm)} ${f(yBm)}`;
  if (half === 'l') return `${L}L${f(xm)} ${f(yBm)}C${f(xm - w * .2)} ${f(yBm)} ${f(x0 + w * .22)} ${f(yB0)} ${f(x0)} ${f(yB0)}Z`;
  if (half === 'r') return `M${f(xm)} ${f(yTm)}${R}Z`;
  return `${L}${R}C${f(xm - w * .2)} ${f(yBm)} ${f(x0 + w * .22)} ${f(yB0)} ${f(x0)} ${f(yB0)}Z`;
}
function strandNodes() {
  const first = S.svg.querySelector('.pr-part'), x0 = ZR - D - 30, x1 = CL + D + 30;
  const n = ['', 'l', 'r'].map((h, i) => mk('path', { d: ribbon(x0, x1, h), fill: 'url(#chz)', class: 'chz', style: `transform-box:fill-box;transform-origin:${['50% 50%', '0% 50%', '100% 50%'][i]}` }));
  n.forEach(p => S.svg.insertBefore(p, first));
  return n;
}
const foodz = S.pick('foodz'), crewz = S.pick('crewz'), dot = S.parts.dot;
const pullKF = dir => [{ transform: 'translateX(0px)' }, { transform: `translateX(${dir * D}px)`, offset: .46, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: `translateX(${dir * D * 1.02}px)`, offset: .6, easing: 'cubic-bezier(.5,0,.2,1.4)' }, { transform: `translateX(${-dir * D * .05}px)`, offset: .8 }, { transform: `translateX(${dir * D * .015}px)`, offset: .9 }, { transform: 'translateX(0px)' }];
const crumbCols = ['#f8c187', '#a64602', '#dccdab', '#8b5937'];

/* a tap or key that lands while the cover waits for the font still skips the opening once it starts */
let early = false;
const earlySkip = e => { if (!window.__intro && document.documentElement.classList.contains('pr-intro') && !(e.key && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key))) early = true; };
addEventListener('pointerdown', earlySkip, true); addEventListener('keydown', earlySkip, true);
const earlyT = setInterval(() => {
  if (window.__intro && early && !window.__intro.done) window.__intro.finish();
  if (window.__intro || !document.documentElement.classList.contains('pr-intro')) { if (window.__intro || !early) { clearInterval(earlyT); removeEventListener('pointerdown', earlySkip, true); removeEventListener('keydown', earlySkip, true); } }
}, 40);
setTimeout(() => clearInterval(earlyT), 6000);

const PULL = 1.0, PD = .78, SNAP = PULL + PD * .6;
Sign.intro(sign, LOGO, {
  exit: 'split',
  handoff: { at: 1.84, dur: .55 },
  stageWidth: Math.min(innerWidth * .66, 760),
  beats: [
    { type: 'trace', target: '*', order: 'x', at: 0, dur: .55, stagger: .035 },
    { type: 'custom', at: .3, run(c) { c.pick('*').forEach((x, k) => c.animate(x.lit, [{ opacity: 0 }, { opacity: 1 }], { at: .3 + k * .035, dur: .3 })); return .95; } },
    { type: 'rise', target: '*', order: 'x', at: .22, dur: .45, stagger: .035, dy: 120 },
    { type: 'particles', from: [CX, 60], shape: 'crumb', count: 22, color: crumbCols, angle: 90, spread: 200, speed: 500, gravity: 5200, size: 60, life: .7, at: .45, dur: .4 },
    { type: 'custom', at: PULL, run(c) {
      foodz.forEach(x => c.animate(x.g, pullKF(-1), { at: PULL, dur: PD, ease: 'linear' }));
      crewz.forEach(x => c.animate(x.g, pullKF(1), { at: PULL, dur: PD, ease: 'linear' }));
      c.animate(dot.g, [{ scale: 1 }, { scale: 0 }], { at: PULL, dur: .14 });
      c.animate(dot.g, [{ scale: 0 }, { scale: 1.7, offset: .5 }, { scale: 1 }], { at: SNAP, dur: .32, ease: 'ease-out' });
      const [full, l, r] = strandNodes(); [full, l, r].forEach(n => c.temp(n));
      c.animate(full, [{ transform: 'scaleX(.02)', opacity: 0 }, { transform: 'scaleX(.03)', opacity: 1, offset: .03 }, { transform: 'scaleX(1)', opacity: 1, offset: .77 }, { transform: 'scaleX(1.02)', opacity: 1, offset: .98 }, { transform: 'scaleX(1.02)', opacity: 0 }], { at: PULL, dur: SNAP - PULL, ease: 'cubic-bezier(.3,0,.2,1)' });
      [[l, 1], [r, -1]].forEach(([n, s]) => {
        const k = SNAP / (SNAP + .2);
        c.animate(n, [{ opacity: 0, transform: 'translateX(0px) scaleX(1)' }, { opacity: 0, transform: 'translateX(0px) scaleX(1)', offset: k - .001 }, { opacity: 1, transform: 'translateX(0px) scaleX(1)', offset: k, easing: 'cubic-bezier(.6,0,.9,.6)' }, { opacity: 1, transform: `translateX(${s * D * .95}px) scaleX(0)` }], { at: 0, dur: SNAP + .2, ease: 'linear' });
      });
      return SNAP + .32;
    } },
    { type: 'particles', from: [CX, CY + 110], shape: 'dot', count: 6, color: ['#f8c187', '#fde7c0'], angle: 90, spread: 40, speed: 120, gravity: 2600, size: 30, life: .6, at: 1.22, dur: .2 },
    { type: 'particles', from: 'dot', shape: 'crumb', count: 20, color: crumbCols, spread: 360, speed: 1500, size: 75, life: .8, at: SNAP, dur: .06 },
    { type: 'sweep', at: 1.58, dur: .45 }
  ],
  onDone: heroIn
});

/* the nav wordmark pulls again when tapped or hovered */
let pulling = false;
function pullAgain() {
  if (pulling || RM || document.documentElement.classList.contains('pr-intro')) return;
  pulling = true;
  const [full, l, r] = strandNodes(), o = { duration: PD * 1000, easing: 'linear' }, sn = (SNAP - PULL) * 1000;
  foodz.forEach(x => x.g.animate(pullKF(-1), o)); crewz.forEach(x => x.g.animate(pullKF(1), o));
  dot.g.animate([{ scale: 1 }, { scale: 0, offset: .15 }, { scale: 0, offset: .6 }, { scale: 1.7, offset: .75 }, { scale: 1 }], o);
  full.animate([{ transform: 'scaleX(.02)' }, { transform: 'scaleX(1)', offset: .77 }, { transform: 'scaleX(1.02)', opacity: 1, offset: .98 }, { transform: 'scaleX(1.02)', opacity: 0 }], { duration: sn, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
  [[l, 1], [r, -1]].forEach(([n, s]) => { n.style.opacity = 0; n.animate([{ opacity: 1, transform: 'translateX(0px) scaleX(1)' }, { opacity: 1, transform: `translateX(${s * D * .95}px) scaleX(0)` }], { delay: sn, duration: 200, easing: 'cubic-bezier(.6,0,.9,.6)' }); });
  setTimeout(() => { full.remove(); l.remove(); r.remove(); pulling = false; }, PD * 1000 + 60);
}
$('.brand').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pullAgain(); });
$('.brand').addEventListener('click', pullAgain);

/* ---------- 3. eating out: spot rail + sheet ---------- */
const spotsEl = $('#spots');
spotsEl.innerHTML = SPOTS.map((s, i) => `
<article class="spot" style="--i:${i}">
  <button class="spot-media" type="button" data-spot="${s.id}" aria-label="Open ${esc(s.name)}: clip and what I ordered">
    ${s.clip ? `<video muted playsinline loop preload="none" poster="${s.poster}" data-src="${s.clip}"></video>` : `<img src="${s.photo}" alt="" loading="lazy" width="600" height="800">`}
  </button>
  <div class="spot-b">
    <h3>${esc(s.name)}</h3>
    <p class="q">${esc(s.line)}</p>
    <p class="tags">${s.tried.slice(0, 3).map(t => `<span>${esc(t)}</span>`).join('')}${s.tried.length > 3 ? `<span>+${s.tried.length - 3}</span>` : ''}</p>
    ${s.code ? `<button class="code" type="button" data-code="${s.code}"><span>My code</span> <b>${s.code}</b> <i>15% off · tap to copy</i></button>` : ''}
  </div>
</article>`).join('');
UI.rail(spotsEl, $('#spot-dots'));
$$('video', spotsEl).forEach(wireVideo);
$('#hl').innerHTML = HIGHLIGHTS.map(([n, w], i) => `<li style="--i:${i}"><a href="${IG + C.ig}/" target="_blank" rel="noopener"><span class="hn">${String(i + 1).padStart(2, '0')}</span><b>${esc(n)}</b>${w ? `<em>${esc(w)}</em>` : ''}<span class="go" aria-hidden="true">→</span></a></li>`).join('') +
  `<li class="more" style="--i:${HIGHLIGHTS.length}"><a href="${IG + C.ig}/" target="_blank" rel="noopener"><span class="hn">+</span><b>and more on my profile</b><span class="go" aria-hidden="true">→</span></a></li>`;

const ssEl = $('#spotsheet'), ss = UI.sheet(ssEl, { onClose: () => { const v = $('video', ssEl); v && v.pause(); } });
function openSpot(id, from) {
  const s = SPOTS.find(x => x.id === id);
  ssEl.innerHTML = `
  <div class="pr-sheet-top"><h2 id="ss-h">${esc(s.name)}</h2><button class="pr-x" type="button" data-close aria-label="Close">×</button></div>
  <div class="ss-grid">
    <div class="ss-media">${s.clip ? `<video muted playsinline loop autoplay poster="${s.poster}" src="${s.clip}"></video>` : `<img src="${s.photo}" alt="A Bomdia Cafe cup at HORECA Lebanon 2026" width="600" height="800">`}</div>
    <div>
      <p class="ss-q">${esc(s.line)}</p>
      <p>${esc(s.note)}</p>
      <h3>${s.id === 'horeca' ? 'Stands I stopped at' : 'What I tried'}</h3>
      <ul class="ss-tried">${s.tried.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      ${s.code ? `<button class="code" type="button" data-code="${s.code}"><span>My code</span> <b>${s.code}</b> <i>15% off · tap to copy</i></button>` : ''}
      <p class="ss-links"><a class="btn btn-red" href="${IG}p/${s.post}/" target="_blank" rel="noopener">Watch the full post</a>${s.handle ? `<a class="btn btn-line" href="${IG + s.handle}/" target="_blank" rel="noopener">@${esc(s.handle)}</a>` : ''}</p>
    </div>
  </div>`;
  if (RM) { const v = $('video', ssEl); v && v.removeAttribute('autoplay'); }
  ss.open(from);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-spot]'); if (b) openSpot(b.dataset.spot, b);
  const c = e.target.closest('[data-code]');
  if (c) { Order.copy(c.dataset.code); c.classList.add('copied'); UI.toast(c.dataset.code + ' copied. Use it at Crispy Cloud for 15% off'); setTimeout(() => c.classList.remove('copied'), 1600); }
});

/* ---------- 4. cooking in: recipe card, servings, checklist, step-by-step with a real timer ---------- */
const FR = { .125: '⅛', .25: '¼', .333: '⅓', .375: '⅜', .5: '½', .625: '⅝', .667: '⅔', .75: '¾', .875: '⅞' };
function qty(q) {
  const w = Math.floor(q + 1e-9), f = +(q - w).toFixed(3), fs = FR[f] || (f ? String(f).slice(1) : '');
  return (w ? w : '') + (fs ? fs : '') || '0';
}
const plural = (u, q) => q > 1 ? u + 's' : u;
let ticks = {};
try { ticks = JSON.parse(localStorage.getItem('fc-ticks') || '{}'); } catch (e) { }
const saveTicks = () => { try { localStorage.setItem('fc-ticks', JSON.stringify(ticks)); } catch (e) { } };
let cur = RECIPES[0], serves = 1, stepRail = null;
let tEnd = 0, tTot = 0, tLbl = '', tInt = 0;

$('#rtabs').innerHTML = RECIPES.map((r, i) => `<button role="tab" type="button" id="tab-${r.id}" aria-selected="${i === 0}" aria-controls="recipe" data-r="${r.id}"><img src="${r.photo}" alt="" width="40" height="40">${esc(r.tab)}</button>`).join('');
$('#rtabs').addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b || b.dataset.r === cur.id) return;
  cur = RECIPES.find(r => r.id === b.dataset.r); serves = 1;
  $$('#rtabs [role=tab]').forEach(t => t.setAttribute('aria-selected', t === b));
  const el = $('#recipe');
  if (RM) return renderRecipe();
  el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
    renderRecipe();
    el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
});
function line(it) {
  if (it.q == null) return esc(it.t);
  const q = it.q * serves, n = qty(q);
  if (it.u) return `<b>${n} ${plural(it.u, q)}</b> ${esc(it.t)}${it.g ? ` (${Math.round(it.g * serves)} g)` : ''}`;
  return `<b>${n}</b> ${esc(q > 1 && it.tp ? it.tp : it.t)}${esc(it.x || '')}`;
}
function renderIngr() {
  $('#ingr').innerHTML = cur.groups.map((g, gi) => `<div class="ig"><h4>${esc(g.name)}</h4><ul>${g.items.map((it, ii) => {
    const k = cur.id + gi + '-' + ii;
    return `<li><label><input type="checkbox" data-k="${k}"${ticks[k] ? ' checked' : ''}><span class="bx" aria-hidden="true"></span><span class="lt">${line(it)}</span></label></li>`;
  }).join('')}</ul></div>`).join('');
  const sv = $('#serves'); if (sv) sv.textContent = serves;
}
function renderRecipe() {
  const r = cur;
  $('#recipe').innerHTML = `
  <div class="r-top">
    <figure class="r-ph"><img src="${r.photo}" alt="${esc(r.title)} from the Foodz.crewz reel" width="600" height="1067"></figure>
    <div class="r-hd">
      <h3>${esc(r.title)}</h3>
      <p class="q">${esc(r.line)}</p>
      <p class="tags">${r.meta.map(m => `<span>${esc(m)}</span>`).join('')}</p>
      ${r.scale ? `<div class="stepper"><span>How many ${r.scale}s</span><button type="button" data-sv="-1" aria-label="One fewer">−</button><output id="serves" aria-live="polite">1</output><button type="button" data-sv="1" aria-label="One more">+</button></div>` : ''}
      <a class="small reel" href="${IG}p/${r.post}/" target="_blank" rel="noopener">Watch the reel on Instagram →</a>
    </div>
  </div>
  <div class="r-ingr" id="ingr"></div>
  <div class="r-steps">
    <div class="r-steps-h"><h4>Cook along, one step at a time</h4>${'wakeLock' in navigator ? '<button class="btn btn-line btn-s" type="button" id="wake" aria-pressed="false">Keep screen on</button>' : ''}</div>
    <ol class="steps" id="steps">${r.steps.map((s, i) => `
      <li class="step" style="--i:${i}">
        ${s.img ? `<img src="${s.img}" alt="Step ${i + 1} in the reel" loading="lazy" width="480" height="480">` : `<span class="step-n" aria-hidden="true">${i + 1}</span>`}
        <div class="step-b"><span class="step-c">Step ${i + 1} of ${r.steps.length}</span><p>${esc(s.t)}</p>
        ${s.timer ? `<button class="tbtn" type="button" data-timer="${s.timer}" data-tl="${esc(s.tl)}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="tr" cx="18" cy="18" r="15" pathLength="1"/></svg><span>Start a ${s.timer} min timer</span></button>` : ''}
        ${i === 0 && r.scale ? `<p class="small mult" hidden>Making more than one? Fill each ramekin the same way.</p>` : ''}</div>
      </li>`).join('')}</ol>
    <div class="steps-nav"><button class="btn btn-line btn-s" type="button" data-sn="-1">Back</button><div class="dots" id="step-dots"></div><button class="btn btn-red btn-s" type="button" data-sn="1">Next step</button></div>
  </div>`;
  renderIngr();
  stepRail = UI.rail($('#steps'), $('#step-dots'));
  paintTimerBtns();
}
renderRecipe();
$('#recipe').addEventListener('click', e => {
  const sv = e.target.closest('[data-sv]');
  if (sv) {
    serves = Math.max(1, Math.min(6, serves + +sv.dataset.sv)); renderIngr();
    const m = $('.mult'); if (m) m.hidden = serves < 2;
    if (!RM) $('#ingr').animate([{ opacity: .4 }, { opacity: 1 }], { duration: 250 });
  }
  const sn = e.target.closest('[data-sn]');
  if (sn && stepRail) stepRail.go(Math.max(0, Math.min(cur.steps.length - 1, stepRail.index() + +sn.dataset.sn)));
  const tb = e.target.closest('[data-timer]'); if (tb) startTimer(+tb.dataset.timer, tb.dataset.tl);
  if (e.target.closest('#wake')) toggleWake();
});
$('#recipe').addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.k; if (!k) return;
  if (e.target.checked) ticks[k] = 1; else delete ticks[k];
  saveTicks();
});

/* the timer: keeps time from a fixed end, so a locked phone or a background tab can't make it drift */
const pill = $('#tpill'), fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function startTimer(min, lbl) {
  tTot = min * 60; tEnd = Date.now() + tTot * 1000; tLbl = lbl;
  clearInterval(tInt); tInt = setInterval(tick, 250); tick();
  pill.hidden = false; $('#tpill-l').textContent = lbl;
  UI.toast(`${lbl} timer started: ${min} minutes`);
  try { audio(); } catch (e) { }
}
function stopTimer() { clearInterval(tInt); tEnd = 0; pill.hidden = true; paintTimerBtns(); }
function paintTimerBtns(left) {
  $$('[data-timer]').forEach(b => {
    const on = tEnd && b.dataset.tl === tLbl, sp = $('span', b), ring = $('.tr', b);
    b.classList.toggle('on', !!on);
    sp.textContent = on ? fmt(left) + ' left' : `Start a ${b.dataset.timer} min timer`;
    ring.style.strokeDashoffset = on ? (1 - left / tTot).toFixed(4) : '0';
  });
}
function tick() {
  const left = Math.max(0, (tEnd - Date.now()) / 1000);
  $('#tpill-t').textContent = fmt(left); paintTimerBtns(left);
  if (left <= 0) { stopTimer(); ding(); UI.toast(tLbl === 'Crumble' ? 'Time! Check the top is golden and the apples are bubbling.' : 'Time! Finish with sea salt and chia seeds.', 5000); }
}
$('#tpill-x').addEventListener('click', stopTimer);
let AC = null;
function audio() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); }
function ding() {
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { }
  if (!AC) return;
  [0, .35, .7].forEach(d => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 880; o.connect(g); g.connect(AC.destination); const t = AC.currentTime + d; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.start(t); o.stop(t + .32); });
}
let lock = null;
async function toggleWake() {
  const b = $('#wake');
  try {
    if (lock) { await lock.release(); lock = null; }
    else { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; const w = $('#wake'); if (w) { w.setAttribute('aria-pressed', 'false'); w.textContent = 'Keep screen on'; } }); }
  } catch (e) { UI.toast('Your browser said no to keeping the screen on'); }
  if (b) { b.setAttribute('aria-pressed', lock ? 'true' : 'false'); b.textContent = lock ? 'Screen stays on' : 'Keep screen on'; }
}

/* ---------- 5. work with me: the form writes the DM ---------- */
const form = $('#cform'), pick = {};
$$('.chips', form).forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (g.hasAttribute('data-one')) $$('button', g).forEach(x => x !== b && x.setAttribute('aria-pressed', 'false'));
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  pick[g.dataset.name] = $$('button[aria-pressed=true]', g).map(x => x.textContent);
  dmText();
}));
$$('.chips button', form).forEach(b => b.setAttribute('aria-pressed', 'false'));
function msg() {
  const v = n => form.elements[n].value.trim(), h = v('handle').replace(/^@?/, '@');
  const L = ['Hi Foodz.crewz! I found you through your website.'];
  if (v('name')) L.push('Name: ' + v('name'));
  if (v('biz')) L.push('Spot or brand: ' + v('biz') + (v('handle') ? ' (' + h + ')' : ''));
  if (v('area')) L.push('Area: ' + v('area'));
  if ((pick.kind || []).length) L.push('We are: ' + pick.kind.join(', '));
  if ((pick.want || []).length) L.push("We'd like: " + pick.want.join(', '));
  if (v('note')) L.push('Note: ' + v('note'));
  return L.join('\n');
}
function dmText() { $('#dm-b').textContent = msg(); }
form.addEventListener('input', () => { dmText(); const fe = $('#ferr'); if (fe.textContent && form.elements.name.value.trim() && form.elements.biz.value.trim()) { fe.textContent = ''; ['name', 'biz'].forEach(n => form.elements[n].removeAttribute('aria-invalid')); } }); dmText();
function check() {
  const miss = ['name', 'biz'].filter(n => !form.elements[n].value.trim());
  ['name', 'biz'].forEach(n => form.elements[n].setAttribute('aria-invalid', miss.includes(n)));
  $('#ferr').textContent = miss.length ? 'Add your name and your spot or brand so I know who it is.' : '';
  if (miss.length) form.elements[miss[0]].focus();
  return !miss.length;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!check()) return;
  Order.copy(msg());
  UI.toast('Copied. Paste it in the chat that opens.', 3200);
  Order.open(DM, true);
});
$('#copyonly').addEventListener('click', () => { if (!check()) return; Order.copy(msg()); UI.toast('Message copied'); });
$('#tipbtn').addEventListener('click', () => { Order.copy('Hi! A spot you should try: '); UI.toast('Started a message for you. Paste it and add the spot.', 3000); });

/* ---------- 6. page machinery: counts, choreographed sections, the phone bar ---------- */
const nf = new Intl.NumberFormat('en-US');
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.count; if (RM) return;
  const t0 = performance.now(), run = t => { const p = Math.min(1, (t - t0) / 1100), k = 1 - Math.pow(1 - p, 3); el.textContent = nf.format(Math.round(to * k)); if (p < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
}), { threshold: .6 });
$$('[data-count]').forEach(el => cio.observe(el));
const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); sio.unobserve(e.target); } }), { threshold: .14 });
$$('.sec').forEach(s => RM ? s.classList.add('on') : sio.observe(s));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  if (t === document.body) scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
