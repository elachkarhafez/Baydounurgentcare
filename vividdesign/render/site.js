/* Vivid Design Studio: the page is their front door. The hero is a black-framed window onto a house; step through
   it and you're standing in the house, looking around by moving your phone. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: VIV draws in grey, ID lands in white, DESIGN STUDIO rises letter by letter, a light runs across,
   then the black splits down the middle like a pair of doors and the logo walks into the nav. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#ffffff', strokeWidth: 2.2 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .8, 520),
  handoff: { at: 1.85, dur: .6 },
  beats: [
    { type: 'trace', target: 'viv', at: 0, dur: .75, stagger: .1 },
    { type: 'fill', target: 'viv', at: .55, stagger: .08 },
    { type: 'rise', target: 'id', at: .7, stagger: .1 },
    { type: 'rise', target: 'sub', at: 1.0, stagger: .035, order: 'x' },
    { type: 'sweep', at: 1.35 }
  ],
  after: '.nav-links, .nav-call, .hero .rv, .vr'
});

/* 2. the house */
const vrEl = $('#vr'), R = window.ROOMS, ORDER = ['ext', 'foyer', 'great', 'kitchen'];
const roomName = $('[data-room]'), roomCount = $('[data-count]'), hint = $('[data-hint]'), hintText = $('[data-hint-text]');
const plan = $('[data-plan]');
const coarse = matchMedia('(pointer: coarse)').matches;
let viewer = null, immersed = false;

// floor plan of the sample house, straight from the model's coordinates (x right, y away from the street)
(function drawPlan() {
  const p = (x, y) => `${x},${-y}`;
  const walls = [
    `M${p(-1, 0)} L${p(-8, 0)} L${p(-8, 13)} L${p(8, 13)} L${p(8, 0)} L${p(1, 0)}`,
    `M${p(8, 1.5)} L${p(14.5, 1.5)} L${p(14.5, 13)} L${p(8, 13)}`
  ];
  const iw = [
    `M${p(-7.8, 4.9)} L${p(-1.9, 4.9)} M${p(1.9, 4.9)} L${p(7.8, 4.9)}`,
    `M${p(-2.3, 0.2)} L${p(-2.3, 4.9)} M${p(2.3, 0.2)} L${p(2.3, 4.9)}`,
    `M${p(2.75, 4.9)} L${p(2.75, 6.2)} M${p(2.75, 11.2)} L${p(2.75, 12.9)}`
  ];
  const pts = ORDER.map(id => { const c = R[id].cam; return `<circle class="pt" data-go="${id}" cx="${c[0]}" cy="${-c[1]}" r=".75"><title>${R[id].name}</title></circle>`; }).join('');
  plan.innerHTML = `<defs><radialGradient id="cone" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(5)">
    <stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    ${walls.map(d => `<path class="wall" d="${d}"/>`).join('')}${iw.map(d => `<path class="iw" d="${d}"/>`).join('')}
    <g data-you><path class="cone" d="M0,0 L-2.3,-4.6 A5.1,5.1 0 0 1 2.3,-4.6 Z"/></g>${pts}`;
  plan.addEventListener('click', e => { const t = e.target.closest('[data-go]'); if (t && viewer) viewer.go(t.dataset.go); });
})();
const you = plan.querySelector('[data-you]');

function setRoom(id) {
  roomName.textContent = R[id].name; roomCount.textContent = (ORDER.indexOf(id) + 1) + ' / ' + ORDER.length;
  plan.querySelectorAll('.pt').forEach(c => c.classList.toggle('is-here', c.dataset.go === id));
}
function onFrame(s) {
  const c = R[s.room].cam;
  you.setAttribute('transform', `translate(${c[0]} ${-c[1]}) rotate(${s.heading.toFixed(1)})`);
}

async function boot() {
  try {
    const { createViewer } = await import('./assets/vr.js');
    viewer = createViewer(vrEl, { rooms: R, start: 'ext', onRoom: setRoom, onFrame, reduced: RM }); window.__vr = viewer;
    if (!viewer) throw new Error('no webgl');
    await viewer.ready; vrEl.classList.add('is-live'); viewer.setAuto(!RM);
  } catch (e) { vrEl.classList.add('is-failed'); viewer = null; }
}
// start the 3D once the page is idle so the opening stays smooth
('requestIdleCallback' in window ? requestIdleCallback : f => setTimeout(f, 300))(boot, { timeout: 1500 });

/* 3. step through the window */
let hintT = 0;
async function enter() {
  if (immersed) return;
  if (!viewer) { await boot(); if (!viewer) { location.href = 'media/pano/ext-4k.webp'; return; } }
  immersed = true;
  // ask for motion inside the tap, before anything awaits (iOS only grants it from a user gesture)
  const motion = coarse ? viewer.enableGyro() : Promise.resolve(false);
  const r0 = vrEl.getBoundingClientRect();
  vrEl.classList.add('is-full'); document.body.classList.add('is-immersed');
  viewer.setAuto(false); viewer.setInteractive(true); viewer.resize(); viewer.hi();
  if (!RM && vrEl.animate) {
    const sx = r0.width / innerWidth, sy = r0.height / innerHeight;
    vrEl.animate([{ transformOrigin: '0 0', transform: `translate(${r0.left}px, ${r0.top}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: 900, easing: 'cubic-bezier(.7,0,.15,1)' });
  }
  history.pushState({ vr: 1 }, '', '#walkthrough');
  vrEl.focus({ preventScroll: true });
  viewer.recenter(R[viewer.state.room].yaw0 || 0);
  const on = await motion;
  if (on) viewer.recenter(R[viewer.state.room].yaw0 || 0);
  const mBtn = $('[data-motion]');
  mBtn.hidden = !coarse; mBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  hintText.textContent = on ? 'Move your phone to look around' : coarse ? 'Swipe to look around. Tap a circle to walk.' : 'Drag to look around. Click a circle to walk.';
  hint.classList.toggle('is-phone', on);
  hint.classList.remove('is-gone'); clearTimeout(hintT); hintT = setTimeout(() => hint.classList.add('is-gone'), 4200);
}
function exit(fromPop) {
  if (!immersed) return; immersed = false;
  vrEl.classList.remove('is-full', 'is-split'); document.body.classList.remove('is-immersed');
  if (viewer) { viewer.setInteractive(false); viewer.disableGyro(); viewer.setSplit(false); viewer.resize(); viewer.setAuto(!RM); }
  $('[data-split]').setAttribute('aria-pressed', 'false');
  if (!fromPop && location.hash === '#walkthrough') history.back();
}
$$('[data-enter]').forEach(b => b.addEventListener('click', enter));
vrEl.addEventListener('click', e => { if (!immersed && !e.target.closest('button')) enter(); });
$('[data-exit]').addEventListener('click', () => exit());
addEventListener('popstate', () => exit(true));
addEventListener('keydown', e => { if (e.key === 'Escape' && immersed) exit(); });
vrEl.addEventListener('pointerdown', () => immersed && hint.classList.add('is-gone'));
$('[data-recenter]').addEventListener('click', () => viewer && viewer.recenter(R[viewer.state.room].yaw0 || 0));
$('[data-motion]').addEventListener('click', async e => {
  const b = e.currentTarget;
  if (viewer.state.gyro) { viewer.disableGyro(); b.setAttribute('aria-pressed', 'false'); }
  else b.setAttribute('aria-pressed', (await viewer.enableGyro()) ? 'true' : 'false');
});
$('[data-split]').addEventListener('click', e => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false'); viewer && viewer.setSplit(on);
  if (on && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
});
if (location.hash === '#walkthrough') history.replaceState(null, '', location.pathname);

/* 4. page machinery */
$$('[data-rail]').forEach(r => UI.rail(r, r.nextElementSibling));
UI.bar($('.bar'), '#closer, footer, #top');
UI.reveal('.rv');
