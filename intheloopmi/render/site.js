/* In The Loop MI. Concept: the page is their loop around Metro Detroit, because everything they post is "within 50 miles of Detroit". */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: the gold ring draws, the sky fills, the skyline rises, the pin drops and bounces, the letters rise, MI pops, a shine, into the nav */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'In The Loop MI', glow: false, strokeWidth: 9 },
  exit: 'split',
  handoff: { at: 2.0, dur: .5 },
  stageWidth: Math.min(innerWidth * .7, 340),
  beats: [
    { type: 'fill', target: 'base', at: 0, dur: .25 },
    { type: 'trace', target: 'ring', at: .05, dur: .6 },
    { type: 'fill', target: 'ring', at: .5, dur: .25 },
    { type: 'fill', target: 'dome', at: .35, dur: .35 },
    { type: 'rise', target: 'sky', at: .55, stagger: .045, dur: .45, dy: 160, order: 'center' },
    { type: 'custom', at: .95, run(c, b) {
      c.pick('pin').forEach(x => c.animate(x.g, [
        { translate: '0px -760px', opacity: 0 }, { translate: '0px 0px', opacity: 1, offset: .5, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { translate: '0px -90px', offset: .68, easing: 'cubic-bezier(.2,.6,.4,1)' }, { translate: '0px 0px', offset: .84, easing: 'cubic-bezier(.6,0,1,.6)' },
        { translate: '0px -22px', offset: .92 }, { translate: '0px 0px', opacity: 1 }], { at: b.at, dur: .75, ease: 'linear' }));
      return b.at + .75;
    } },
    { type: 'particles', from: [789, 870], shape: 'star', count: 12, color: ['#DAB055', '#5EBFB2', '#FFFFFF'], at: 1.33, dur: .12, angle: -90, spread: 200, speed: 520, gravity: 600, life: .7 },
    { type: 'rise', target: 'top', at: 1.3, stagger: .05, dur: .4, dy: 90 },
    { type: 'rise', target: 'loop', at: 1.5, stagger: .06, dur: .45, dy: 110 },
    { type: 'pop', target: 'seal', at: 1.78, dur: .35 },
    { type: 'sweep', at: 1.75, dur: .5 }
  ]
});

/* 2. hero: their own posts ride round the loop */
const POSTS = [
  ['calzone', 'Turkey calzone at Emo’s', 'DgIa1IquBKM'], ['carters', 'Carter’s Original on Telegraph', 'DgDpKXMB6NE'],
  ['sahara', 'Sahara Restaurant & Grill', ''], ['flamesubs', 'Flame Subs', 'Dgcy9ZSRq07'], ['bibeirut', 'BiBeirut', ''], ['homies', 'Homies Desserts', '']
];
const orbit = $('#orbit');
const oc = POSTS.map(([f, alt]) => { const d = document.createElement('div'); d.className = 'oc'; d.innerHTML = `<img src="media/p/${f}.webp" alt="${UI.esc(alt)}" width="150" height="200">`; orbit.appendChild(d); return d; });
let ang = 0, vis = true, last = 0;
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(orbit);
function spin(t) {
  const dt = last ? Math.min(50, t - last) : 0; last = t;
  if (vis && !RM) ang += dt * .00012;
  const W = orbit.clientWidth, R = W * .4, cw = W * .25, ch = cw * 4 / 3;
  oc.forEach((d, k) => {
    const a = ang + k / oc.length * Math.PI * 2, x = W / 2 + Math.cos(a) * R - cw / 2, y = W / 2 + Math.sin(a) * R - ch / 2;
    d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(Math.sin(a) * 6).toFixed(1)}deg)`;
    d.style.zIndex = Math.round(Math.sin(a) * 10) + 10;
  });
  requestAnimationFrame(spin);
}
requestAnimationFrame(spin);

/* 3. the loop map: their December and Santa guides, placed on Metro Detroit */
const GUIDES = {
  dec: [
    ['Holiday Nights at Greenfield Village', 'Dearborn', 'Select Dec 3–28', 'Lantern-lit village stroll', 42.3036, -83.2316, '2026-12-28'],
    ['Wild Lights at the Detroit Zoo', 'Royal Oak', 'Select Dec 4–31', 'Walk through holiday lights', 42.4776, -83.1497, '2026-12-31'],
    ['Christmas at Cadillac Square & Campus Martius', 'Detroit', 'December', 'Holiday market, lodge & ice skating', 42.3316, -83.0466, '2026-12-31'],
    ['KindleFest', 'Ann Arbor', 'Dec 4', 'Holiday market in Kerrytown', 42.2853, -83.7456, '2026-12-04'],
    ['Wayne County LightFest', 'Westland', 'Select Dec 2–24', 'Drive-through lights • $5/car', 42.3242, -83.4002, '2026-12-24'],
    ['Santa’s Magic Forest', 'Taylor', 'Fri–Sun, Dec 4–20', 'Santa and vintage displays', 42.2409, -83.2697, '2026-12-20'],
    ['Meadow Brook Holiday Walk', 'Rochester', 'Select Dec 1–30', 'Tour a decorated mansion', 42.6680, -83.2040, '2026-12-30'],
    ['Home Alone in Concert', 'Detroit', 'Dec 9', 'Film with the Detroit Symphony', 42.3489, -83.0597, '2026-12-09'],
    ['The Nutcracker', 'Detroit', 'Dec 19–20', 'Ballet at Music Hall', 42.3361, -83.0453, '2026-12-20'],
    ['The Polar Express', 'Detroit', 'Dec 23', 'Film at Michigan Central', 42.3289, -83.0778, '2026-12-23']
  ],
  santa: [
    ['Hudson’s Detroit', 'Detroit', 'Select dates through Dec 24', 'Free photos at Winter Wonders', 42.3340, -83.0470, '2026-12-24'],
    ['Santa’s Magic Forest', 'Taylor', 'Dec 4–6, 11–13, 18–20', 'Vintage Hudson’s holiday displays', 42.2409, -83.2697, '2026-12-20'],
    ['Blake’s Orchard & Cider Mill', 'Armada', 'Dec 5–6, 12–13, 19–20', 'Ticketed Santa experience', 42.8442, -82.8846, '2026-12-20'],
    ['Ford House', 'Grosse Pointe Shores', 'Dec 2, 6, 9, 13 & 16', 'Reserve ahead', 42.4535, -82.8720, '2026-12-16'],
    ['Somerset Collection', 'Troy', 'Through Dec 23', 'Santa photos at the castle', 42.5617, -83.1847, '2026-12-23'],
    ['Fairlane Town Center', 'Dearborn', 'Through Dec 24', 'North Court near H&M', 42.3195, -83.2216, '2026-12-24'],
    ['Twelve Oaks Mall', 'Novi', 'Through Dec 24', 'Santa’s North Court photo set', 42.4909, -83.4706, '2026-12-24'],
    ['Great Lakes Crossing Outlets', 'Auburn Hills', 'Through Dec 24', 'Santa photos in District 7', 42.7064, -83.3015, '2026-12-24'],
    ['The Mall at Partridge Creek', 'Clinton Township', 'Through Dec 24', 'Santa photos at The Cabin', 42.6190, -82.9150, '2026-12-24'],
    ['Briarwood Mall', 'Ann Arbor', 'Through Dec 24', 'Santa photos near LensCrafters', 42.2420, -83.7460, '2026-12-24']
  ]
};
const [LAT0, LON0] = C.home, KX = Math.cos(LAT0 * Math.PI / 180) * 69.17;
const proj = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * 69.0];
const today = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz }).format(new Date());
const NS = 'http://www.w3.org/2000/svg', map = $('#map');
const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || map).appendChild(e); return e; };
// water: the Detroit River, Lake St. Clair, the St. Clair River and western Lake Erie, drawn roughly from shoreline points
const US = [[41.6, -83.3], [41.8, -83.4], [41.92, -83.35], [42.03, -83.2], [42.07, -83.15], [42.12, -83.17], [42.2, -83.15], [42.28, -83.1], [42.325, -83.04], [42.34, -82.97], [42.36, -82.93], [42.39, -82.89], [42.44, -82.87], [42.5, -82.87], [42.56, -82.82], [42.6, -82.78], [42.66, -82.76], [42.68, -82.72], [42.63, -82.6], [42.62, -82.52], [42.7, -82.49], [42.8, -82.48], [42.97, -82.42], [43, -82.4]];
const CA = [[43, -82.37], [42.8, -82.45], [42.62, -82.45], [42.5, -82.4], [42.4, -82.5], [42.32, -82.7], [42.33, -82.85], [42.32, -82.95], [42.31, -83.02], [42.25, -83.09], [42.1, -83.12], [42.03, -83.12], [42.0, -82.9], [41.95, -82.6], [41.6, -82.6]];
const pts = US.concat(CA).map(([a, b]) => proj(a, b).map(v => v.toFixed(1)).join(',')).join(' ');
const defs = el('defs', {}); el('circle', { cx: 0, cy: 0, r: 53 }, el('clipPath', { id: 'mclip' }, defs));
const g0 = el('g', { 'clip-path': 'url(#mclip)' });
el('circle', { cx: 0, cy: 0, r: 53, fill: 'rgba(251,244,229,.05)' }, g0);
el('polygon', { points: pts, class: 'mp-water' }, g0);
[10, 20, 30, 40, 50].forEach(r => { el('circle', { cx: 0, cy: 0, r, class: 'mp-ring' }, g0); el('text', { x: 1, y: -r + 3, class: 'mp-lbl' }, g0).textContent = r + ' mi'; });
el('text', { x: 14, y: 12, class: 'mp-lbl' }, g0).textContent = 'Windsor, ON';
const reach = el('circle', { cx: 0, cy: 0, r: 50, class: 'mp-reach' });
el('circle', { cx: 0, cy: 0, r: 1.6, class: 'mp-home' });
const handle = el('circle', { cx: 50, cy: 0, r: 3.2, class: 'mp-handle', tabindex: -1 });
const pinsG = el('g', {});
let guide = 'dec', radius = 50, still = false, sel = -1, spots = [];
const dist = s => { const [x, y] = proj(s[4], s[5]); return Math.hypot(x, y); };
function draw(drop) {
  spots = GUIDES[guide].map((s, i) => ({ s, i, d: dist(s), xy: proj(s[4], s[5]), ended: s[6] < today, todayOn: s[2] === 'Dec ' + +today.slice(8) }));
  pinsG.textContent = '';
  spots.forEach((p, k) => {
    // pins that share a spot fan out a little so each stays tappable
    const twin = spots.slice(0, k).filter(q => Math.hypot(q.xy[0] - p.xy[0], q.xy[1] - p.xy[1]) < 3).length;
    const x = p.xy[0] + twin * 3.4, y = p.xy[1] - twin * 1.5;
    const g = el('g', { class: 'pin', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, role: 'button', 'aria-label': p.s[0] }, pinsG);
    const inner = el('g', {}, g);
    el('path', { d: 'M0 0C-1.2-2.4-3.4-3.6-3.4-6.2a3.4 3.4 0 0 1 6.8 0C3.4-3.6 1.2-2.4 0 0Z' }, inner);
    el('text', { x: 0, y: -5.2 }, inner).textContent = k + 1;
    if (drop && !RM) inner.animate([{ transform: 'translateY(-40px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: .6 }, { transform: 'translateY(-3px)', offset: .8 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 650, delay: k * 70, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' });
    g.addEventListener('click', () => pick(k, true));
    p.g = g;
  });
  $('#spots').innerHTML = spots.map((p, k) => `<li data-k="${k}"><span class="n">${k + 1}</span><span><b>${UI.esc(p.s[0])}${p.todayOn ? '<span class="tag">Today</span>' : p.ended ? '<span class="tag">Ended</span>' : ''}</b><small>${UI.esc(p.s[1])} • ${UI.esc(p.s[2])}</small><small>${UI.esc(p.s[3])}</small></span><span class="d">${Math.max(1, Math.round(p.d))} mi</span></li>`).join('');
  $$('#spots li').forEach(li => li.addEventListener('click', () => pick(+li.dataset.k, false)));
  sel = -1; filter();
}
function filter() {
  reach.setAttribute('r', radius); handle.setAttribute('cx', radius);
  let n = 0;
  spots.forEach((p, k) => {
    const out = p.d > radius + .01 || (still && p.ended); if (!out) n++;
    p.g.classList.toggle('out', out); $$('#spots li')[k].classList.toggle('out', out);
  });
  $('#miles').textContent = radius; $('#count').textContent = n;
  $('#countt').textContent = (n === 1 ? 'spot' : 'spots') + ' within ' + radius + ' miles';
}
function pick(k, scroll) {
  sel = k;
  spots.forEach((p, j) => { p.g.classList.toggle('on', j === k); $$('#spots li')[j].classList.toggle('on', j === k); });
  pinsG.appendChild(spots[k].g);
  if (scroll) $$('#spots li')[k].scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
}
const rng = $('#radius');
rng.addEventListener('input', () => { radius = +rng.value; filter(); });
$('#still').addEventListener('change', e => { still = e.target.checked; filter(); });
$$('[data-guide]').forEach(b => b.addEventListener('click', () => {
  $$('[data-guide]').forEach(x => x.setAttribute('aria-selected', x === b)); guide = b.dataset.guide; draw(true);
}));
// drag the gold ring on the map itself
let dragging = false;
const toR = e => { const r = map.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 112 - 56, y = (e.clientY - r.top) / r.height * 112 - 56; return Math.max(5, Math.min(50, Math.round(Math.hypot(x, y)))); };
map.addEventListener('pointerdown', e => { const r = toR(e); if (Math.abs(r - radius) < 7 || e.target === handle) { dragging = true; map.setPointerCapture(e.pointerId); } });
map.addEventListener('pointermove', e => { if (dragging) { radius = toR(e); rng.value = radius; filter(); } });
map.addEventListener('pointerup', () => { dragging = false; });
draw(false);
// on first view the ring shrinks to 15 miles and back out, so you can see it moves
let shown = false;
new IntersectionObserver(es => {
  if (!es[0].isIntersecting || shown) return; shown = true;
  draw(true);
  if (RM) return;
  const t0 = performance.now();
  (function step(t) { const p = Math.min(1, (t - t0) / 2600); radius = Math.round(15 + 35 * (1 + Math.cos(p * 2 * Math.PI)) / 2); rng.value = radius; filter(); if (p < 1 && !dragging) requestAnimationFrame(step); })(t0);
}, { threshold: .45 }).observe(map);

/* 4. places we've covered */
const COVER = [
  ['calzone', 'Emo’s Brick Oven Pizza', 'Turkey calzone, West Dearborn', 'DgIa1IquBKM'],
  ['carters', 'Carter’s Original', 'On Telegraph, 100% halal menu', 'DgDpKXMB6NE'],
  ['flamesubs', 'Flame Subs', 'Plus Greenland Market, their butcher', 'Dgcy9ZSRq07'],
  ['sahara', 'Sahara Restaurant & Grill', 'A birthday lunch', ''],
  ['bibeirut', 'BiBeirut', 'Pinned on our page', ''],
  ['homies', 'Homies Desserts', 'Pinned on our page', '']
];
$('#rail').innerHTML = COVER.map(([f, n, s, code]) => `<a class="card" data-reveal href="https://www.instagram.com/${code ? 'p/' + code + '/' : 'intheloop.mi/'}" target="_blank" rel="noopener"><img src="media/p/${f}.webp" alt="${UI.esc(n)}" width="400" height="400" loading="lazy"><div><b>${UI.esc(n)}</b><span>${UI.esc(s)}</span></div></a>`).join('');
UI.rail($('#rail'), $('#dots'));

/* 5. advertise: build the message, hand off to the DM or email */
const form = $('#advform');
function message() {
  const f = new FormData(form), wants = f.getAll('want');
  return ['Hi In The Loop! I’d like to advertise with you.', '',
    'Business: ' + (f.get('biz') || '').trim() + (f.get('city') ? ' (' + f.get('city').trim() + ')' : ''),
    'Type: ' + f.get('kind'), 'Interested in: ' + (wants.join(', ') || 'not sure yet'),
    f.get('when') ? 'When: ' + f.get('when').trim() : '', 'Name: ' + (f.get('name') || '').trim(), 'Contact: ' + (f.get('contact') || '').trim(), '',
    'Could you send me your rates?'].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
}
const upd = () => { $('#msg').textContent = message(); };
form.addEventListener('input', upd); form.addEventListener('change', upd); upd();
$$('[data-send]').forEach(b => b.addEventListener('click', () => {
  let bad = null;
  ['biz', 'name', 'contact'].forEach(n => { const i = form.elements[n], e = !i.value.trim(); i.setAttribute('aria-invalid', e); if (e && !bad) bad = i; });
  if (bad) { $('#err').textContent = 'Fill in your business, your name and a phone or email.'; bad.focus(); return; }
  $('#err').textContent = '';
  const m = message();
  if (b.dataset.send === 'email') { location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Advertising with In The Loop') + '&body=' + encodeURIComponent(m.replace(/\n/g, '\r\n')); return; }
  try { navigator.clipboard.writeText(m); } catch (e) { }
  const ta = document.createElement('textarea'); ta.value = m; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove();
  UI.toast('Message copied. Paste it in the chat that opens.');
  window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
}));

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer, #advertise');
UI.reveal();
