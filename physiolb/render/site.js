/* Qawam Physio, concept demo. The page is a body chart because every physio visit starts with "show me where it hurts". */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = UI.RM();
const money = v => '$' + v;
const svcById = id => C.services.find(s => s.id === id);

/* ---------- WhatsApp hand-off (demo: no real number, so WhatsApp asks who to send it to) ---------- */
const waLink = text => 'https://wa.me/' + (C.whatsapp || '') + '?text=' + encodeURIComponent(text);
const openWa = text => { const u = waLink(text); const w = window.open(u, '_blank', 'noopener'); if (!w) location.href = u; return u; };
window.__lastWa = '';
const sendWa = text => { window.__lastWa = waLink(text); if (window.__qaNoOpen) return; openWa(text); };
$('#barWa').href = waLink('Hi Qawam Physio, I have a question (sent from the demo site).');
$('#closerWa').href = $('#barWa').href;

/* ---------- 1. the opening: a crooked spine straightens, the name rises, a calm pulse, then into the nav ---------- */
let pageStarted = false;
function startPage() { if (pageStarted) return; pageStarted = true; heroStart(); }
const sign = $('#sign');
const align = (ctx, b) => {
  const off = { v1: 70, v2: -95, v3: 120, v4: -80, v5: 55 };
  let end = 0;
  ['v5', 'v4', 'v3', 'v2', 'v1'].forEach((id, k) => {
    const p = ctx.S.parts[id]; if (!p) return;
    const at = b.at + k * .07;
    ctx.animate(p.g, [{ translate: off[id] + 'px 0px', rotate: (off[id] > 0 ? 9 : -9) + 'deg' }, { translate: '0px 0px', rotate: '0deg' }], { at, dur: .62, ease: 'cubic-bezier(.3,1.35,.4,1)' });
    end = at + .62;
  });
  return end;
};
const pulse = (ctx, b) => {
  const ps = ctx.pick('mark'); if (!ps.length) return b.at;
  const bx = ps.reduce((a, x) => [Math.min(a[0], x.p.bbox[0]), Math.min(a[1], x.p.bbox[1]), Math.max(a[2], x.p.bbox[2]), Math.max(a[3], x.p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  const cx = (bx[0] + bx[2]) / 2, cy = (bx[1] + bx[3]) / 2, r = (bx[3] - bx[1]) * .55;
  [0, .16].forEach((d, k) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r);
    c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#B4553C'); c.setAttribute('stroke-width', k ? 3 : 6);
    c.style.transformBox = 'fill-box'; c.style.transformOrigin = '50% 50%';
    ctx.S.fx.appendChild(c); ctx.temp(c);
    ctx.animate(c, [{ opacity: 0, scale: .5 }, { opacity: .55, scale: .8, offset: .2 }, { opacity: 0, scale: 1.5 }], { at: b.at + d, dur: .8, ease: 'cubic-bezier(.2,.7,.2,1)' });
  });
  ps.forEach(x => ctx.animate(x.lit, [{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { at: b.at, dur: .5, ease: 'ease-in-out' }));
  return b.at + .96;
};

/* ---------- the drawn body (front and back), shared by the hero and the pain map ---------- */
const R = [[7,52],[9,64],[24,70],[38,76],[45,88],[48,110],[52,135],[57,160],[62,185],[67,208],[71,224],[74,236],[72,248],[66,250],[63,238],[61,224],[56,206],[50,184],[45,160],[40,136],[36,116],[33,108],[32,130],[30,152],[27,172],[30,192],[34,212],[35,240],[32,268],[29,292],[31,318],[29,346],[23,376],[22,392],[29,404],[24,410],[10,410],[10,396],[10,378],[12,348],[12,320],[10,294],[9,262],[6,236],[2,222],[0,220]];
function smooth(pts) {
  let d = 'M' + pts[0].join(' ');
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = .17;
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t], c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const OUTLINE = smooth(R.map(p => [100 + p[0], p[1]]).concat(R.slice(0, -1).reverse().map(p => [100 - p[0], p[1]])));
const mirror = d => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => (200 - x) + ' ' + y);
const both = d => d + ' ' + mirror(d);
const FRONT_IN = [
  'M86 72Q93 75 99 73', 'M114 72Q107 75 101 73', 'M78 92Q90 104 100 100Q110 104 122 92', 'M100 104L100 196',
  'M91 124Q100 127 109 124', 'M92 142Q100 145 108 142', 'M93 160Q100 162 107 160', both('M78 188Q90 206 98 216'),
  both('M80 232Q84 262 86 280'), both('M118 302Q120 340 117 372'), both('M112 120Q116 140 122 152')
];
const BACK_IN = [
  both('M110 84Q126 86 128 98Q120 118 112 116'), both('M100 204Q86 206 79 226Q90 238 100 232'),
  both('M119 242Q120 264 119 284'), both('M112 292Q119 295 126 292'), both('M112 302Q106 320 110 342'), both('M126 302Q131 320 126 342'),
  'M93 64Q100 70 107 64'
];
function vertebrae(g) {
  const out = [];
  for (let i = 0; i < 17; i++) {
    const y = 60 + i * 8.6, w = 5 + i * .32;
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', (100 - w / 2).toFixed(1)); r.setAttribute('y', y.toFixed(1)); r.setAttribute('width', w.toFixed(1)); r.setAttribute('height', 6); r.setAttribute('rx', 2.2);
    r.setAttribute('class', 'vert'); g.appendChild(r); out.push(r);
  }
  return out;
}
function drawBody(svg, view, opts = {}) {
  svg.innerHTML = '';
  const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
  const path = (d, cls, dd) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); if (opts.draw) { p.setAttribute('pathLength', 1); p.classList.add('draw'); p.style.setProperty('--dd', dd + 's'); } g.appendChild(p); return p; };
  const skin = document.createElementNS(NS, 'path'); skin.setAttribute('d', OUTLINE + 'Z'); skin.setAttribute('class', 'bd-skin'); g.appendChild(skin);
  const head = document.createElementNS(NS, 'ellipse');
  Object.entries({ cx: 100, cy: 31, rx: 15, ry: 19, class: 'bd-skin' }).forEach(([k, v]) => head.setAttribute(k, v)); g.appendChild(head);
  path(OUTLINE, 'bd-out', 0);
  path('M85 31a15 19 0 1 0 30 0a15 19 0 1 0 -30 0', 'bd-out', .1);
  (view === 'front' ? FRONT_IN : BACK_IN).forEach((d, i) => path(d, 'bd-in', .5 + i * .06));
  let verts = [];
  if (view === 'back') { const vg = document.createElementNS(NS, 'g'); g.appendChild(vg); verts = vertebrae(vg); }
  const fx = document.createElementNS(NS, 'g'); svg.appendChild(fx);
  return { g, fx, verts };
}

/* the spots you can tap. side is the patient's own side (front view: their right is on your left) */
const AREAS = {
  neck: { name: 'Neck', svc: 'back', also: 'needling', note: 'A stiff neck, desk posture, headaches that start at the back of the neck.' },
  shoulder: { name: 'Shoulder', svc: 'ortho', also: 'sports', note: 'Frozen shoulder, rotator cuff, pain when you lift your arm or sleep on it.' },
  elbow: { name: 'Elbow', svc: 'sports', also: 'needling', note: 'Tennis or golfer\'s elbow, pain when you grip or carry bags.' },
  wrist: { name: 'Wrist and hand', svc: 'ortho', also: 'surgery', note: 'Carpal tunnel, a sprain, or a stiff wrist after a cast comes off.' },
  hip: { name: 'Hip', svc: 'ortho', also: 'surgery', note: 'Pain on stairs or getting out of the car, or rehab after a hip replacement.' },
  pelvis: { name: 'Pelvis', svc: 'women', also: 'back', note: 'Pelvic floor, pain in pregnancy, and getting strong again after birth.' },
  knee: { name: 'Knee', svc: 'sports', also: 'surgery', note: 'ACL, meniscus, runner\'s knee, or getting it moving after knee surgery.' },
  ankle: { name: 'Ankle and foot', svc: 'sports', also: 'ortho', note: 'A sprained ankle, plantar fasciitis, a heel that hurts on the first steps.' },
  upper: { name: 'Upper back', svc: 'back', also: 'needling', note: 'Tight between the shoulder blades, long hours at a desk or behind the wheel.' },
  lower: { name: 'Lower back', svc: 'back', also: 'needling', note: 'Lower back pain, a slipped disc, or pain that runs down one leg.' },
  glute: { name: 'Buttock', svc: 'back', also: 'needling', note: 'Sciatica: pain in the buttock that shoots down the back of the leg.' },
  hamstring: { name: 'Back of the thigh', svc: 'sports', also: 'needling', note: 'A pulled hamstring from football, padel or running.' },
  calf: { name: 'Calf', svc: 'sports', also: 'needling', note: 'A calf strain, cramps, or tightness every time you run.' },
  heel: { name: 'Heel and Achilles', svc: 'sports', also: 'ortho', note: 'Achilles pain, a sore heel in the morning.' }
};
const SPOTS = {
  front: [['neck', 0, 61, 8, 0], ['shoulder', 38, 80, 10, 1], ['elbow', 51, 160, 8, 1], ['wrist', 66, 228, 9, 1], ['hip', 30, 200, 9, 1], ['pelvis', 0, 214, 8, 0], ['knee', 19.5, 290, 10, 1], ['ankle', 17, 390, 9, 1]],
  back: [['neck', 0, 60, 8, 0], ['shoulder', 38, 82, 10, 1], ['upper', 0, 104, 11, 0], ['elbow', 51, 160, 8, 1], ['lower', 0, 182, 12, 0], ['glute', 17, 216, 9, 1], ['hamstring', 19, 254, 9, 1], ['calf', 20, 328, 9, 1], ['heel', 17, 394, 8, 1]]
};
const sideName = (view, x) => x === 0 ? '' : (view === 'front' ? (x < 0 ? 'Right ' : 'Left ') : (x < 0 ? 'Left ' : 'Right '));
const label = (view, area, x) => { const s = sideName(view, x); return s ? s + AREAS[area].name.toLowerCase() : AREAS[area].name; };

/* ---------- hero: draw the back, then the spine lights up and a spot pings with what treats it ---------- */
const heroSvg = $('#heroBody');
const hero = drawBody(heroSvg, 'back', { draw: !RM });
const heroCycle = [['lower', 0, 182], ['neck', 0, 60], ['knee', -19.5, 290], ['shoulder', 38, 82], ['heel', 17, 394], ['upper', 0, 104]];
function heroStart() {
  heroSvg.classList.add('drawn');
  if (RM) { showTag(0); return; }
  let i = 0, visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(heroSvg);
  const spineRun = () => hero.verts.slice().reverse().forEach((v, k) => { setTimeout(() => v.classList.add('lit'), k * 45); setTimeout(() => v.classList.remove('lit'), k * 45 + 380); });
  const tick = () => {
    if (visible && !document.hidden) {
      spineRun();
      setTimeout(() => showTag(i++ % heroCycle.length), 700);
    }
  };
  setTimeout(() => { tick(); setInterval(tick, 3200); }, RM ? 0 : 1300);
}
function showTag(i) {
  const [area, x, y] = heroCycle[i], tag = $('#heroTag');
  tag.classList.remove('on');
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', 100 + x); c.setAttribute('cy', y); c.setAttribute('r', 9); c.setAttribute('class', 'ping');
  const d = document.createElementNS(NS, 'circle');
  d.setAttribute('cx', 100 + x); d.setAttribute('cy', y); d.setAttribute('r', 3.2); d.setAttribute('class', 'dot');
  hero.fx.textContent = ''; hero.fx.append(c, d);
  requestAnimationFrame(() => { c.classList.add('go'); d.classList.add('on'); });
  setTimeout(() => {
    tag.querySelector('span').textContent = label('back', area, x);
    tag.querySelector('b').textContent = svcById(AREAS[area].svc).name;
    const fig = $('.hero-fig').getBoundingClientRect(), s = heroSvg.getBoundingClientRect();
    const py = s.top - fig.top + (y / 430) * s.height;
    tag.style.top = Math.max(0, Math.min(fig.height - 56, py - 24)) + 'px';
    tag.classList.add('on');
  }, 250);
}

/* ---------- 4. the pain map ---------- */
const mapSvg = $('#mapBody');
let view = 'front';
const picked = new Map();   // key "area:x" -> {area, x, view}
let lastKey = null;
function renderMap() {
  const b = drawBody(mapSvg, view);
  SPOTS[view].forEach(([area, dx, y, r, sym]) => [sym ? -dx : dx].concat(sym ? [dx] : []).forEach(x => {
    const key = area + ':' + (view === 'front' ? -x : x);   // the same body side keeps the same key across views
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'spot' + (picked.has(key) ? ' on' : ''));
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
    g.setAttribute('aria-pressed', picked.has(key) ? 'true' : 'false');
    g.setAttribute('aria-label', label(view, area, x));
    g.innerHTML = `<circle class="hit" cx="${100 + x}" cy="${y}" r="${r + 6}"/><circle class="ring" cx="${100 + x}" cy="${y}" r="${r}"/><circle class="pip" cx="${100 + x}" cy="${y}" r="${r * .55}"/>`;
    const act = () => toggle(key, { area, x: view === 'front' ? -x : x, view, label: label(view, area, x) }, g);
    g.addEventListener('click', act);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    b.fx.appendChild(g);
  }));
}
function toggle(key, info, g) {
  if (picked.has(key)) { picked.delete(key); if (lastKey === key) lastKey = [...picked.keys()].pop() || null; }
  else { picked.set(key, info); lastKey = key; }
  if (g) { g.classList.toggle('on', picked.has(key)); g.setAttribute('aria-pressed', picked.has(key) ? 'true' : 'false'); }
  renderSuggest();
}
function renderSuggest() {
  const box = $('#suggest');
  if (!picked.size) { box.innerHTML = '<p class="s-empty">Nothing picked yet. Try the lower back or a knee.</p>'; return; }
  const cur = picked.get(lastKey), A = AREAS[cur.area], s = svcById(A.svc), also = svcById(A.also);
  box.innerHTML = `<div class="s-areas">${[...picked].map(([k, v]) => `<button type="button" data-k="${esc(k)}" aria-label="Remove ${esc(v.label)}">${esc(v.label)} <span aria-hidden="true">&times;</span></button>`).join('')}</div>
  <div class="s-in"><p class="muted">Sounds like</p><p class="s-svc">${esc(s.name)}</p><p class="s-note">${esc(A.note)}</p>
  ${also ? `<p class="s-also">Often paired with ${esc(also.name.toLowerCase())}</p>` : ''}
  <a class="btn" href="#book" data-bookthis>Book for this</a></div>`;
  $$('.s-areas button', box).forEach(btn => btn.addEventListener('click', () => {
    const k = btn.dataset.k; toggle(k, null, null); renderMap();
  }));
  $('[data-bookthis]', box).addEventListener('click', () => {
    bookState.service = s.id; $('#bService').value = s.id;
    bookState.where = [...picked.values()].map(v => v.label).join(', ');
    paintWhere(); paintSum();
  });
}
$$('.seg button').forEach(b => b.addEventListener('click', () => {
  view = b.dataset.view;
  $$('.seg button').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
  renderMap();
}));
renderMap();

/* ---------- services rail ---------- */
const ICON = {
  sports: '<path class="ln" d="M12 34l8-10 6 4 6-12"/><circle class="ln-c" cx="34" cy="12" r="4"/><path class="ln" d="M8 40h32"/>',
  back: '<path class="ln" d="M24 6c-5 8 5 14 0 22s5 12 0 16"/><path class="ln-c" d="M18 12h12M17 20h14M18 28h12M19 36h10"/>',
  surgery: '<path class="ln" d="M16 6v14c0 4 3 6 8 6s8 2 8 6v10"/><path class="ln-c" d="M20 30l-4 4M24 30l-4 4M28 30l-4 4"/>',
  ortho: '<path class="ln" d="M14 10a4 4 0 0 1 6 4l10 18a4 4 0 1 1-4 4L16 18a4 4 0 0 1-2-8z"/><circle class="ln-c" cx="34" cy="12" r="3"/>',
  neuro: '<path class="ln" d="M24 8c-8 0-14 6-14 13 0 6 4 9 6 12v7h16v-7c2-3 6-6 6-12 0-7-6-13-14-13z"/><path class="ln-c" d="M18 20h4l2-4 3 8 2-4h3"/>',
  women: '<circle class="ln" cx="24" cy="18" r="9"/><path class="ln" d="M24 27v14M18 35h12"/><path class="ln-c" d="M20 18a4 4 0 0 0 8 0"/>',
  needling: '<path class="ln" d="M10 38L34 14"/><path class="ln-c" d="M30 10l8 8M8 40l4-2"/><path class="ln" d="M14 20c4 2 8 6 10 10"/>',
  home: '<path class="ln" d="M8 22L24 9l16 13v18H8z"/><path class="ln-c" d="M20 40v-9h8v9"/>'
};
$('#svcRail').innerHTML = C.services.map((s, i) => `<article class="card svc" data-reveal style="--d:${(i % 4) * .06}s">
  <svg viewBox="0 0 48 48" aria-hidden="true">${ICON[s.id]}</svg>
  <h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>
  <p class="price">From ${money(s.price)}<i>sample</i></p>
  <a class="btn ghost small" href="${s.id === 'home' ? '#home' : '#book'}" data-svc="${s.id}">${s.id === 'home' ? 'Ask for a visit' : 'Book this'}</a></article>`).join('');
$$('#svcRail [data-svc]').forEach(a => a.addEventListener('click', () => {
  if (a.dataset.svc === 'home') { $('#hSvc').value = 'Not sure yet'; return; }
  bookState.service = a.dataset.svc; $('#bService').value = a.dataset.svc; paintSum();
}));

/* ---------- 1. booking ---------- */
const bookState = { branch: C.branches[0].id, service: 'back', ther: 'any', day: null, time: null, pay: 'self', payer: 'AFHIL', where: '', files: [] };
const chip = (name, value, text, checked, small) => `<label class="chip"><input type="radio" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}><span>${esc(text)}${small ? ` <small>${esc(small)}</small>` : ''}</span></label>`;
$('#bBranch').innerHTML = C.branches.map((b, i) => chip('branch', b.id, b.name, i === 0)).join('');
$('#bService').innerHTML = C.services.filter(s => s.id !== 'home').map(s => `<option value="${s.id}">${esc(s.name)} (from ${money(s.price)}, sample)</option>`).join('');
$('#bService').value = bookState.service;
function paintTher() {
  const list = [['any', 'Any therapist', '']].concat(C.therapists.filter(t => t.branch === bookState.branch).map(t => [t.name, t.name, t.role.split(' and ')[0].split(',')[0]]));
  if (!list.some(t => t[0] === bookState.ther)) bookState.ther = 'any';
  $('#bTher').innerHTML = list.map(t => chip('ther', t[0], t[1], t[0] === bookState.ther, t[2])).join('') + (list.length === 1 ? '<p class="muted">Whoever is free at your time.</p>' : '');
}
paintTher();
$('#bBranch').addEventListener('change', e => { bookState.branch = e.target.value; paintTher(); paintCal(); paintSlots(); paintSum(); });
$('#bTher').addEventListener('change', e => { bookState.ther = e.target.value; paintSlots(); paintSum(); });
$('#bService').addEventListener('change', e => { bookState.service = e.target.value; paintSum(); });

/* calendar: today plus three weeks, Sundays closed, slots from the branch hours, some already taken (sample) */
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const today = new Date(); today.setHours(0, 0, 0, 0);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const nice = d => DOW[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3);
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function slotsFor(d) {
  const wd = d.getDay(); if (wd === 0) return [];
  const late = bookState.branch === 'jounieh' ? 18 : 19, sat = bookState.branch === 'jounieh' ? 12 : 13;
  const hrs = wd === 6 ? [9, 10, 11, 12, 13].filter(h => h <= sat) : Array.from({ length: late - 8 + 1 }, (_, i) => 8 + i).filter(h => bookState.branch !== 'jounieh' || h >= 9);
  const now = new Date();
  return hrs.flatMap(h => [h + ':00', h + ':30']).filter((t, i) => i % 3 !== 2).map(t => {
    const [h, m] = t.split(':').map(Number), at = new Date(d); at.setHours(h, m);
    const taken = at < now || hash(iso(d) + t + bookState.branch + bookState.ther) % 100 < 38;
    return { t: (h < 10 ? '0' : '') + t, taken };
  });
}
function paintCal() {
  const start = new Date(today); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const days = Array.from({ length: 28 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const last = new Date(today); last.setDate(today.getDate() + 21);
  const lastD = days[27], twoY = lastD.getFullYear() !== today.getFullYear();
  $('#calMonth').textContent = MON[today.getMonth()] + (twoY ? ' ' + today.getFullYear() : '') + (lastD.getMonth() !== today.getMonth() ? ' to ' + MON[lastD.getMonth()] : '') + ' ' + lastD.getFullYear();
  $('#calGrid').innerHTML = DOW.map(d => `<span class="dow">${d.slice(0, 2)}</span>`).join('') + days.map(d => {
    const off = d < today || d > last || d.getDay() === 0 || !slotsFor(d).some(s => !s.taken);
    const sel = bookState.day === iso(d);
    return `<button type="button" data-day="${iso(d)}"${off ? ' disabled' : ''} aria-pressed="${sel}" aria-label="${nice(d)}${off ? ', closed or full' : ''}">${d.getDate()}${d.getDate() === 1 || +d === +days[0] ? `<small>${MON[d.getMonth()].slice(0, 3)}</small>` : ''}</button>`;
  }).join('');
  if (bookState.day && $(`#calGrid [data-day="${bookState.day}"]`)?.disabled) { bookState.day = null; bookState.time = null; }
}
function paintSlots() {
  const box = $('#slots');
  if (!bookState.day) { box.innerHTML = '<p class="muted">Pick a day to see the times.</p>'; return; }
  const d = new Date(bookState.day + 'T00:00:00'), list = slotsFor(d);
  if (bookState.time && !list.some(s => s.t === bookState.time && !s.taken)) bookState.time = null;
  box.innerHTML = list.map(s => `<button type="button" data-t="${s.t}"${s.taken ? ' disabled aria-label="' + s.t + ' taken"' : ''} aria-pressed="${bookState.time === s.t}">${s.t}</button>`).join('');
}
$('#calGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-day]'); if (!b || b.disabled) return;
  bookState.day = b.dataset.day; bookState.time = null;
  $$('#calGrid [data-day]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  paintSlots(); paintSum();
});
$('#slots').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b || b.disabled) return;
  bookState.time = b.dataset.t;
  $$('#slots [data-t]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  paintSum();
});
paintCal(); paintSlots();

/* payment, cover and the prescription photo (stays on the device) */
$('#bPayer').innerHTML = ['AFHIL', 'NSSF', 'Private insurer', 'Other fund'].map((p, i) => chip('payer', p, p, i === 0)).join('');
$('#bPay').addEventListener('change', e => { bookState.pay = e.target.value; $('#cover').hidden = bookState.pay !== 'cover'; paintSum(); });
$('#bPayer').addEventListener('change', e => { bookState.payer = e.target.value; paintSum(); });
$('#bPolicy').addEventListener('input', paintSum);
const canShareFiles = f => { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: f })); } catch (e) { return false; } };
function paintThumbs() {
  const box = $('#rxThumbs');
  box.innerHTML = '';
  bookState.files.forEach((f, i) => {
    const t = document.createElement('div'); t.className = 'thumb';
    const img = document.createElement('img'); img.alt = 'Prescription photo ' + (i + 1); img.src = URL.createObjectURL(f); img.onload = () => URL.revokeObjectURL(img.src);
    const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1)); x.textContent = '×';
    x.addEventListener('click', () => { bookState.files.splice(i, 1); paintThumbs(); paintSum(); });
    t.append(img, x); box.appendChild(t);
  });
  $('#bShare').hidden = !(bookState.files.length && canShareFiles(bookState.files));
}
$('#bRx').addEventListener('change', e => { bookState.files = bookState.files.concat([...e.target.files]).slice(0, 4); e.target.value = ''; paintThumbs(); paintSum(); });
function paintWhere() {
  const p = $('#bWhere');
  p.hidden = !bookState.where;
  if (bookState.where) {
    p.innerHTML = 'Where it hurts: ' + esc(bookState.where) + '<button type="button">clear</button>';
    $('button', p).onclick = () => { bookState.where = ''; paintWhere(); paintSum(); };
  }
}
function bookMessage() {
  const br = C.branches.find(b => b.id === bookState.branch), s = svcById(bookState.service);
  const L = [`Hi ${C.name}, I'd like to book a session (sent from the demo site).`, '',
    `Branch: ${br.name}`, `Service: ${s.name}`, `Therapist: ${bookState.ther === 'any' ? 'Any' : bookState.ther}`,
    `When: ${bookState.day ? nice(new Date(bookState.day + 'T00:00:00')) : '?'}${bookState.time ? ' at ' + bookState.time : ''}`];
  if (bookState.where) L.push(`Where it hurts: ${bookState.where}`);
  L.push(bookState.pay === 'self' ? 'Payment: I\'ll pay myself' : `Payment: covered by ${bookState.payer}${$('#bPolicy').value.trim() ? ', number ' + $('#bPolicy').value.trim() : ''}`);
  if (bookState.pay === 'cover') L.push(bookState.files.length ? `Prescription: ${bookState.files.length} photo${bookState.files.length > 1 ? 's' : ''}, attaching in this chat` : 'Prescription: I\'ll bring it');
  L.push(`Name: ${$('#bName').value.trim()}`, `Phone: ${$('#bPhone').value.trim()}`);
  return L.join('\n');
}
function paintSum() {
  const br = C.branches.find(b => b.id === bookState.branch), s = svcById(bookState.service);
  $('#bSum').innerHTML = `<b>${esc(s.name)}</b><span>${esc(br.name)} (sample), ${bookState.ther === 'any' ? 'any therapist' : esc(bookState.ther)}</span>
  <span>${bookState.day ? esc(nice(new Date(bookState.day + 'T00:00:00'))) + (bookState.time ? ' at ' + bookState.time : ', pick a time') : 'Pick a day and time'}</span>
  <span>${bookState.pay === 'self' ? 'Self-pay, from ' + money(s.price) + ' (sample)' : 'Covered by ' + esc(bookState.payer) + (bookState.files.length ? ', ' + bookState.files.length + ' prescription photo' + (bookState.files.length > 1 ? 's' : '') : '')}</span>`;
}
paintSum();
function check(fields, errEl) {
  let first = null;
  fields.forEach(([el, ok]) => { el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !first) first = el; });
  return first;
}
const phoneOk = v => v.replace(/\D/g, '').length >= 7;
$('#bookForm').addEventListener('submit', e => {
  e.preventDefault();
  const err = $('#bErr');
  const bad = check([[$('#bName'), $('#bName').value.trim().length > 1], [$('#bPhone'), phoneOk($('#bPhone').value)]]);
  if (!bookState.day || !bookState.time) { err.textContent = 'Pick a day and a time first.'; $('#calGrid').scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); return; }
  if (bad) { err.textContent = 'Add your name and a phone number so they can confirm.'; bad.focus(); return; }
  err.textContent = '';
  sendWa(bookMessage());
  UI.toast(bookState.files.length ? 'WhatsApp is opening. Attach the prescription photo in the chat.' : 'WhatsApp is opening with your booking.');
});
$('#bShare').addEventListener('click', async () => {
  try { await navigator.share({ files: bookState.files, text: bookMessage() }); } catch (e) { }
});

/* ---------- 2. home visits ---------- */
$('#hTime').innerHTML = ['Morning', 'Afternoon', 'Evening'].map((t, i) => chip('htime', t, t, i === 0)).join('');
$('#hSvc').innerHTML = ['Not sure yet'].concat(C.services.filter(s => s.id !== 'home').map(s => s.name)).map(n => `<option>${esc(n)}</option>`).join('');
$('#hDay').min = iso(today);
$('#homeForm').addEventListener('submit', e => {
  e.preventDefault();
  const bad = check([[$('#hAddr'), $('#hAddr').value.trim().length > 4], [$('#hName'), $('#hName').value.trim().length > 1], [$('#hPhone'), phoneOk($('#hPhone').value)]]);
  if (bad) { $('#hErr').textContent = 'We need the address, your name and a phone number.'; bad.focus(); return; }
  $('#hErr').textContent = '';
  const day = $('#hDay').value ? nice(new Date($('#hDay').value + 'T00:00:00')) : 'Any day this week';
  const t = $('input[name=htime]:checked').value;
  sendWa([`Hi ${C.name}, I'd like a therapist to come to my home (sent from the demo site).`, '',
    `For: ${$('#hSvc').value}`, `Area: ${$('#hArea').value}`, `Address: ${$('#hAddr').value.trim()}`, `When: ${day}, ${t.toLowerCase()}`,
    `Name: ${$('#hName').value.trim()}`, `Phone: ${$('#hPhone').value.trim()}`].join('\n'));
  UI.toast('WhatsApp is opening with your request.');
});
$('#homeArt').innerHTML = '<path class="ln" d="M10 104h220"/><path class="ln" d="M30 104V52l40-30 40 30v52"/><path class="ln-c" d="M60 104V74h20v30"/><path class="ln" d="M140 104v-24h70v24M150 80v-8h50v8"/><circle class="ln-c" cx="214" cy="44" r="10"/><path class="ln-c" d="M206 92l-18-22"/>';

/* ---------- 3. the shop ---------- */
const PICON = {
  knee: '<rect class="ln" x="62" y="10" width="36" height="76" rx="14"/><circle class="ln-c" cx="80" cy="48" r="9"/><path class="ln" d="M58 26v44M102 26v44M62 24h36M62 72h36"/>',
  lumbar: '<path class="ln" d="M20 40c20-12 100-12 120 0v22c-20-10-100-10-120 0z"/><path class="ln-c" d="M60 36v22M80 34v24M100 36v22"/><path class="ln" d="M140 46h14M6 46h14"/>',
  tape: '<circle class="ln" cx="62" cy="48" r="32"/><circle class="ln" cx="62" cy="48" r="13"/><path class="ln-c" d="M86 70l52 14v-10l-46-12"/>',
  bands: '<ellipse class="ln" cx="60" cy="48" rx="34" ry="22"/><ellipse class="ln-c" cx="82" cy="46" rx="34" ry="22"/><ellipse class="ln" cx="104" cy="50" rx="34" ry="22"/>',
  roller: '<rect class="ln" x="30" y="30" width="100" height="36" rx="4"/><ellipse class="ln" cx="130" cy="48" rx="8" ry="18"/><path class="ln-c" d="M50 30v36M70 30v36M90 30v36M110 30v36"/>',
  pack: '<rect class="ln" x="40" y="14" width="80" height="68" rx="14"/><path class="ln-c" d="M80 30v36M64 39l32 18M64 57l32-18"/>'
};
const cart = {};
try { Object.assign(cart, JSON.parse(localStorage.getItem('qawam-cart') || '{}')); } catch (e) { }
const prodById = id => C.products.find(p => p.id === id);
Object.keys(cart).forEach(k => { if (!prodById(k) || !(cart[k] > 0)) delete cart[k]; });
$('#shopRail').innerHTML = C.products.map((p, i) => `<article class="card prod" data-reveal style="--d:${(i % 3) * .06}s">
  <svg viewBox="0 0 160 96" aria-hidden="true">${PICON[p.id]}</svg>
  <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
  <div class="p-row"><span class="p-price">${money(p.price)}<i>sample</i></span>
  <span class="qty"><button type="button" data-dec="${p.id}" aria-label="One less ${esc(p.name)}">&minus;</button><output data-q="${p.id}">0</output><button type="button" data-inc="${p.id}" aria-label="One more ${esc(p.name)}">+</button></span></div></article>`).join('');
function saveCart() { try { localStorage.setItem('qawam-cart', JSON.stringify(cart)); } catch (e) { } }
function paintCart() {
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  $$('[data-cart-count]').forEach(b => b.textContent = n || '');
  $('.cartbtn').hidden = !n;
  C.products.forEach(p => { const o = $(`[data-q="${p.id}"]`); if (o) o.textContent = cart[p.id] || 0; });
  const lines = Object.entries(cart).filter(([, q]) => q > 0);
  const total = lines.reduce((a, [id, q]) => a + prodById(id).price * q, 0);
  $('#cartLines').innerHTML = lines.length ? lines.map(([id, q]) => { const p = prodById(id); return `<div class="cl"><div><b>${esc(p.name)}</b><small>${q} x ${money(p.price)} (sample)</small></div>
    <span class="qty"><button type="button" data-dec="${id}" aria-label="One less ${esc(p.name)}">&minus;</button><output>${q}</output><button type="button" data-inc="${id}" aria-label="One more ${esc(p.name)}">+</button></span></div>`; }).join('') + `<p class="ctotal"><span>Total (sample prices)</span><span>${money(total)}</span></p>`
    : '<p class="muted" style="padding:10px 0">Nothing in your order yet. Add something from the shop.</p>';
  return { n, total, lines };
}
document.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (inc) { const id = inc.dataset.inc; cart[id] = (cart[id] || 0) + 1; saveCart(); paintCart(); if (!e.target.closest('#cartSheet')) UI.toast(prodById(id).name + ' added'); }
  if (dec) { const id = dec.dataset.dec; cart[id] = Math.max(0, (cart[id] || 0) - 1); if (!cart[id]) delete cart[id]; saveCart(); paintCart(); }
});
const sheet = UI.sheet($('#cartSheet'));
$$('[data-cart]').forEach(b => b.addEventListener('click', () => { paintCart(); sheet.open(b); }));
$('#cBr').innerHTML = C.branches.map((b, i) => chip('cbr', b.name, b.name, i === 0)).join('');
$('#cWay').addEventListener('change', e => { const pick = e.target.value === 'pickup'; $('#cAddrF').hidden = pick; $('#cBrF').hidden = !pick; });
$('#cartForm').addEventListener('submit', e => {
  e.preventDefault();
  const { n, total, lines } = paintCart(), way = $('input[name=way]:checked').value;
  if (!n) { $('#cErr').textContent = 'Your order is empty.'; return; }
  const bad = check([[$('#cAddr'), way === 'pickup' || $('#cAddr').value.trim().length > 4], [$('#cName'), $('#cName').value.trim().length > 1], [$('#cPhone'), phoneOk($('#cPhone').value)]]);
  if (bad) { $('#cErr').textContent = way === 'delivery' ? 'Add the delivery address, your name and phone.' : 'Add your name and phone.'; bad.focus(); return; }
  $('#cErr').textContent = '';
  sendWa([`Hi ${C.name}, I'd like to order (sent from the demo site):`, ''].concat(lines.map(([id, q]) => `- ${q} x ${prodById(id).name}: ${money(prodById(id).price * q)}`),
    [`Total: ${money(total)} (sample prices)`, '', way === 'delivery' ? `Delivery to: ${$('#cAddr').value.trim()}` : `Pick up at: ${$('input[name=cbr]:checked').value}`,
      `Name: ${$('#cName').value.trim()}`, `Phone: ${$('#cPhone').value.trim()}`]).join('\n'));
  UI.toast('WhatsApp is opening with your order.');
});
paintCart();

/* ---------- 5. home exercise cards: line figures that move, only while on screen ---------- */
const EX = [
  { name: 'Chin tucks', for: 'Neck', reps: '10 slow reps, hold 3 seconds', note: 'Slide your head straight back, like making a double chin. Keep your eyes level.',
    a: { head: [86, 15], sh: [80, 31], mid: [80, 50], pe: [80, 70], el: [82, 50], ha: [84, 68], kn: [80, 94], an: [80, 118], to: [90, 119] },
    b: { head: [79, 15] }, work: 'head' },
  { name: 'Cat and cow', for: 'Back', reps: '8 slow rounds', note: 'On hands and knees. Round your back up to the ceiling, then let it sag gently.',
    a: { head: [40, 62], sh: [56, 74], mid: [83, 86], pe: [110, 74], el: [56, 96], ha: [56, 117], kn: [110, 116], an: [140, 117], to: [146, 113] },
    b: { head: [44, 88], sh: [56, 77], mid: [83, 56], pe: [110, 77] }, work: 'mid' },
  { name: 'Bridge', for: 'Lower back and hips', reps: '10 reps, hold 5 seconds at the top', note: 'Feet flat, squeeze your glutes and lift your hips. Lower slowly.',
    a: { head: [22, 108], sh: [40, 112], mid: [65, 113], pe: [90, 113], el: [62, 116], ha: [84, 117], kn: [116, 82], an: [126, 116], to: [138, 117] },
    b: { sh: [42, 111], mid: [67, 100], pe: [92, 88], kn: [124, 78] }, work: 'pe' },
  { name: 'Sit to stand', for: 'Knees', reps: '10 reps, slow on the way down', note: 'Arms forward, push through your heels, stand tall, then sit back slowly.',
    a: { head: [82, 38], sh: [78, 52], mid: [71, 70], pe: [64, 88], el: [96, 54], ha: [112, 55], kn: [88, 92], an: [82, 118], to: [94, 119] },
    b: { head: [80, 14], sh: [80, 30], mid: [80, 50], pe: [80, 70], el: [98, 31], ha: [114, 32], kn: [81, 94] }, work: 'kn' },
  { name: 'Straight leg raise', for: 'After knee surgery', reps: '10 reps each side', note: 'Tighten the thigh, keep the knee straight and lift to the height of the other knee.',
    a: { head: [22, 108], sh: [40, 112], mid: [65, 113], pe: [90, 113], el: [62, 116], ha: [84, 117], kn: [124, 113], an: [150, 113], to: [154, 105] },
    b: { kn: [120, 97], an: [142, 84], to: [149, 79] }, back: { kn: [116, 82], an: [126, 116], to: [138, 117] }, work: 'kn' },
  { name: 'Calf raises', for: 'Ankle and calf', reps: '15 reps, hold the wall', note: 'Rise onto your toes, pause, and come down slowly.',
    a: { head: [80, 14], sh: [80, 30], mid: [80, 50], pe: [80, 70], el: [88, 48], ha: [100, 48], kn: [80, 94], an: [80, 118], to: [92, 119] },
    b: { head: [80, 7], sh: [80, 23], mid: [80, 43], pe: [80, 63], el: [88, 41], ha: [100, 41], kn: [80, 87], an: [82, 110] }, work: 'an', wall: true }
];
$('#exRail').innerHTML = EX.map((x, i) => `<article class="card exc" data-reveal style="--d:${(i % 3) * .06}s">
  <svg viewBox="0 0 160 130" aria-label="${esc(x.name)}, drawn exercise" role="img"><rect class="mat" x="8" y="119" width="144" height="5" rx="2.5"/>${x.wall ? '<path class="floor" d="M112 20v100"/>' : ''}
  <circle class="work" r="9"/><path class="fig fig-b"/><path class="fig"/><circle class="fig-h" r="7.5"/></svg>
  <p class="reps">${esc(x.for)}</p><h3>${esc(x.name)}</h3><p>${esc(x.note)}</p><p class="reps">${esc(x.reps)}</p></article>`).join('');
const exEls = $$('#exRail .exc');
function pose(x, t) {
  const P = {};
  Object.keys(x.a).forEach(k => { const A = x.a[k], B = (x.b[k] || A); P[k] = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; });
  return P;
}
function drawPose(el, x, t) {
  const P = pose(x, t), [w, back, fig, head] = [el.querySelector('.work'), el.querySelector('.fig-b'), el.querySelector('.fig:not(.fig-b)'), el.querySelector('.fig-h')];
  const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const neck = [P.sh[0] + (P.head[0] - P.sh[0]) * .45, P.sh[1] + (P.head[1] - P.sh[1]) * .45];
  fig.setAttribute('d', `M${f(P.sh)}Q${f(P.mid)} ${f(P.pe)}M${f(P.sh)}L${f(neck)}M${f(P.sh)}L${f(P.el)}L${f(P.ha)}M${f(P.pe)}L${f(P.kn)}L${f(P.an)}L${f(P.to)}`);
  if (x.back) back.setAttribute('d', `M${f(P.pe)}L${f(x.back.kn)}L${f(x.back.an)}L${f(x.back.to)}`);
  else back.setAttribute('d', '');
  head.setAttribute('cx', P.head[0]); head.setAttribute('cy', P.head[1]);
  const wp = P[x.work]; w.setAttribute('cx', wp[0]); w.setAttribute('cy', wp[1]); w.style.opacity = (.12 + .3 * t).toFixed(2);
}
EX.forEach((x, i) => drawPose(exEls[i], x, RM ? .6 : 0));
if (!RM) {
  const vis = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)), { threshold: .2 });
  exEls.forEach(el => io.observe(el));
  const ease = t => .5 - Math.cos(t * Math.PI) / 2;
  const loop = now => {
    if (!document.hidden) exEls.forEach((el, i) => {
      if (!vis.has(el)) return;
      const per = 3.2, ph = ((now / 1000 + i * .5) % per) / per;
      const t = ph < .4 ? ease(ph / .4) : ph < .55 ? 1 : ph < .95 ? 1 - ease((ph - .55) / .4) : 0;
      drawPose(el, EX[i], t);
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ---------- team, branches ---------- */
$('#teamRail').innerHTML = C.therapists.map((t, i) => `<article class="card ther" data-reveal style="--d:${i * .06}s">
  <svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="${['#F0D5C7', '#DDE3D3', '#EBE3D6', '#F0D5C7'][i % 4]}"/><text x="28" y="36" text-anchor="middle" font-family="Young Serif, serif" font-size="22" fill="#1D2A38">${esc(t.name[0])}</text></svg>
  <div><h3>${esc(t.name)}<span class="tag2">sample</span></h3><p>${esc(t.role)}</p><p>${esc(C.branches.find(b => b.id === t.branch).name)}, speaks ${esc(t.langs)}</p></div></article>`).join('');
function openNow(b) {
  const now = new Date(), wd = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  const end = wd === 6 ? (b.id === 'jounieh' ? 13 : 14) : b.id === 'jounieh' ? 19 : 20, start = wd === 6 || b.id === 'jounieh' ? 9 : 8;
  return wd !== 0 && h >= start && h < end;
}
$('#brList').innerHTML = C.branches.map(b => `<div class="br" data-reveal><h3>${esc(b.name)}<i>sample</i></h3>
  <p>${esc(b.hours)}. Sunday closed.${openNow(b) ? ' <span class="open">Open now</span>' : ''}</p><a href="${esc(b.maps)}" target="_blank" rel="noopener">Map</a></div>`).join('');

/* ---------- page machinery ---------- */
UI.rail($('#svcRail'), $('#svcDots'));
UI.rail($('#shopRail'), $('#shopDots'));
UI.rail($('#exRail'), $('#exDots'));
UI.rail($('#teamRail'), $('#teamDots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.disconnect(); } }), { threshold: .3 }).observe($('#closer'));
/* the opening runs last, so onDone (which fires at once when the intro is skipped) only touches things that exist */
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#1D2A38', strokeWidth: 7 },
  exit: 'fade',
  handoff: { at: 1.65, dur: .55 },
  beats: [
    { type: 'trace', target: 'head', at: 0, dur: .45 },
    { type: 'trace', target: ['v5', 'v4', 'v3', 'v2', 'v1'], at: .05, dur: .5, stagger: .06 },
    { type: 'custom', at: .1, run: align },
    { type: 'fill', target: 'mark', at: .62, stagger: .04, dur: .35 },
    { type: 'rise', target: 'word', at: .8, stagger: .06, dy: 60, dur: .5 },
    { type: 'rise', target: 'sub', at: 1.05, stagger: .022, dy: 24, dur: .4 },
    { type: 'custom', at: 1.15, run: pulse },
    { type: 'sweep', at: 1.3, dur: .5 }
  ],
  onDone: () => startPage()
});
