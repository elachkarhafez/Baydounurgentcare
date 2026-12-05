/* Bites with Omar: the page is his pinned Michigan map, because every reel he posts ends with a pin, the place and the city. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';

/* 1. the opening: the yellow sun pops, Omar draws in ink then fills, the red fork swings in from behind him,
   BITES WITH rises letter by letter, OMAR slams down in red and shakes out crumbs, a shine crosses, and the badge
   flies into the nav as the white stage splits. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#171110', strokeWidth: .9 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .62, 300),
  handoff: { at: 1.8, dur: .45 },
  beats: [
    { type: 'pop', target: 'sun', at: 0, dur: .5, from: .15, over: 1.1 },
    { type: 'particles', from: 'sun', shape: 'seed', count: 14, color: ['#FFF6D0', '#EBD9A8', '#ffffff'], at: .18, dur: .2, spread: 320, life: .8 },
    { type: 'trace', target: 'man', at: .15, dur: .6, stagger: .05, order: 'list' },
    { type: 'fill', target: 'man', at: .6, dur: .4, stagger: .03 },
    { type: 'custom', at: .62, dur: .55, run: (c, b) => {
      const g = c.S.parts.fork.g;
      c.animate(g, [{ opacity: 0, rotate: '-70deg', translate: '-14px 10px' }, { opacity: 1, rotate: '14deg', translate: '0px 0px', offset: .62 }, { opacity: 1, rotate: '-5deg', translate: '0px 0px', offset: .82 }, { opacity: 1, rotate: '0deg', translate: '0px 0px' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.7,.3,1)' });
      return b.at + b.dur;
    } },
    { type: 'rise', target: 'bites', at: .95, dur: .38, stagger: .045, dy: 14, order: 'x' },
    { type: 'pop', target: 'omar', at: 1.3, dur: .3, stagger: .06, from: 2.6, over: .9, ease: 'cubic-bezier(.55,0,.8,.3)' },
    { type: 'custom', at: 1.52, dur: .26, run: (c, b) => {
      c.animate(c.svg, [{ translate: '0px 0px' }, { translate: '0px 3px', offset: .25 }, { translate: '0px -2px', offset: .55 }, { translate: '0px 0px' }], { at: b.at, dur: b.dur, ease: 'linear' });
      return b.at + b.dur;
    } },
    { type: 'particles', from: 'omar', shape: 'crumb', count: 18, color: ['#C33C31', '#F8CE14', '#F0A175', '#C8913A'], at: 1.5, dur: .15, angle: -90, spread: 170, life: .75 },
    { type: 'sweep', at: 1.52, dur: .45 },
    { type: 'particles', from: 'sun', shape: 'star', count: 5, color: ['#F8CE14', '#C33C31'], at: 1.6, dur: .2, spread: 360, speed: 30, gravity: 0, life: .6 }
  ]
});

/* 2. the map: a drawn Michigan, projected from latitude and longitude. Not to scale for driving, close enough to read. */
const P = (lat, lon) => [(lon + 90.6) * 71.3, (48.4 - lat) * 100];
const path = (pts, close = true) => pts.map((p, i) => (i ? 'L' : 'M') + P(p[0], p[1]).map(v => v.toFixed(2)).join(' ')).join('') + (close ? 'Z' : '');
const LOWER = [[41.76, -86.82], [42.1, -86.48], [42.4, -86.28], [42.77, -86.21], [43.05, -86.23], [43.23, -86.34], [43.62, -86.53], [43.95, -86.45], [44.25, -86.32], [44.53, -86.25], [44.75, -86.08], [44.91, -86.05], [45.2, -85.62], [44.78, -85.58], [45.0, -85.4], [45.3, -85.27], [45.42, -85.0], [45.6, -84.98], [45.78, -84.73], [45.65, -84.47], [45.42, -83.82], [45.06, -83.43], [44.75, -83.3], [44.42, -83.33], [44.25, -83.45], [44.02, -83.68], [43.6, -83.9], [43.75, -83.47], [44.02, -83.0], [43.75, -82.6], [43.42, -82.54], [42.97, -82.42], [42.75, -82.48], [42.62, -82.52], [42.6, -82.65], [42.55, -82.8], [42.47, -82.88], [42.4, -82.92], [42.35, -82.97], [42.33, -83.05], [42.28, -83.12], [42.2, -83.14], [42.1, -83.16], [42.03, -83.2], [41.95, -83.27], [41.85, -83.35], [41.73, -83.45], [41.7, -84.8]];
const UPPER = [[45.87, -84.73], [45.95, -85.5], [45.98, -86.25], [45.75, -86.6], [45.9, -86.9], [45.75, -87.06], [45.1, -87.6], [45.8, -88.1], [46.0, -88.6], [46.1, -89.6], [46.55, -90.4], [46.88, -89.3], [47.2, -88.6], [47.45, -87.9], [47.05, -88.25], [46.85, -87.7], [46.54, -87.4], [46.42, -86.65], [46.67, -85.98], [46.77, -84.96], [46.5, -84.35], [46.1, -83.8], [45.98, -84.35]];
const ONTARIO = [[42.98, -82.4], [42.75, -82.46], [42.58, -82.55], [42.45, -82.45], [42.35, -82.45], [42.3, -82.6], [42.32, -82.8], [42.33, -82.95], [42.3, -83.07], [42.18, -83.11], [42.05, -83.12], [42.02, -82.9], [41.95, -82.5], [42.1, -81.8], [42.4, -81.4], [42.6, -80.5], [49, -80.5], [49, -86], [48.5, -86], [47, -84.7], [46.6, -84.6], [46.5, -84.35], [46.3, -81], [44.5, -81.5], [43.5, -81.72]];
const SOUTH = [[41.76, -86.82], [41.7, -84.8], [41.73, -83.45], [41.6, -83.0], [41.45, -82.5], [41.5, -80.5], [39.5, -80.5], [39.5, -88], [41.62, -87.5], [41.62, -87.0]];
const WEST = [[45.1, -87.6], [45.8, -88.1], [46.0, -88.6], [46.1, -89.6], [46.55, -90.4], [46.6, -91.5], [41.62, -91.5], [41.62, -87.6], [43.0, -87.9], [44.0, -87.6], [44.5, -87.5], [45.0, -87.3]];
const ROADS = [
  [[42.25, -83.98], [42.24, -83.75], [42.23, -83.6], [42.22, -83.35], [42.25, -83.25], [42.3, -83.18], [42.33, -83.1], [42.37, -83.05], [42.42, -82.95], [42.5, -82.88]],
  [[42.05, -83.42], [42.22, -83.43], [42.3, -83.44], [42.37, -83.44], [42.45, -83.43], [42.53, -83.45]],
  [[42.55, -83.9], [42.48, -83.55], [42.42, -83.44], [42.38, -83.3], [42.37, -83.18], [42.33, -83.07]],
  [[42.32, -83.85], [42.33, -83.7], [42.35, -83.6], [42.38, -83.44]]
];
const VB = { metro: [466, 574, 94, 70.5], state: [-10, 0, 620, 680] };
const map = $('#map');
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
mk('rect', { x: -400, y: -400, width: 1600, height: 1600, fill: '#D7E0EA' }, map);
[ONTARIO, SOUTH, WEST].forEach(p => mk('path', { class: 'other', d: path(p) }, map));
[LOWER, UPPER].forEach(p => mk('path', { class: 'land', d: path(p) }, map));
const roads = mk('g', { class: 'roads' }, map);
ROADS.forEach(r => mk('path', { class: 'road', d: path(r, false) }, roads));
const labels = mk('g', { class: 'labels' }, map);
const lbl = (t, lat, lon, cls, size) => { const [x, y] = P(lat, lon); const e = mk('text', { x, y, class: cls, 'text-anchor': 'middle', 'font-size': size }, labels); e.textContent = t; return e; };
lbl('Detroit', 42.36, -83.02, 'lbl', 2.6);
lbl('Lake St. Clair', 42.5, -82.8, 'wlbl', 2.2);
lbl('Lake Erie', 41.9, -83.05, 'wlbl', 2.2);
lbl('Ontario', 42.2, -82.88, 'lbl', 2.4);
const big = mk('g', { class: 'biglabels', opacity: 0 }, map);
[['Lake Michigan', 44.0, -87.1], ['Lake Huron', 44.6, -82.6], ['Lake Superior', 47.5, -86.4]].forEach(([t, a, o]) => { const [x, y] = P(a, o); mk('text', { x, y, class: 'wlbl', 'text-anchor': 'middle', style: 'font-size:17px' }, big).textContent = t; });
const box = P(42.62, -84.0), box2 = P(42.0, -82.8);
mk('rect', { x: box[0], y: box[1], width: box2[0] - box[0], height: box2[1] - box[1], fill: 'none', stroke: '#C33C31', 'stroke-width': 4, 'stroke-dasharray': '8 6', rx: 4 }, big);

const pinsG = mk('g', { class: 'pins' }, map);
const pins = {};
const mapped = C.spots.filter(s => s.lat != null).sort((a, b) => a.lon - b.lon);
mapped.forEach((s, i) => {
  const [x, y] = P(s.lat, s.lon), up = i % 2 === 0;
  const g = mk('g', { class: 'pin', tabindex: 0, role: 'button', 'aria-label': `${s.place}, ${s.city}. Show the review`, 'data-id': s.id }, pinsG);
  const inner = mk('g', {}, g), bob = mk('g', { class: 'pinbob' }, inner);
  mk('circle', { class: 'ring', cx: 0, cy: 0, r: 9 }, inner);
  mk('path', { class: 'drop', d: 'M0 0C-2-5-9-9-9-16a9 9 0 0 1 18 0C9-9 2-5 0 0Z' }, bob);
  mk('circle', { class: 'dot', cx: 0, cy: -16, r: 3.4 }, bob);
  const t = mk('text', { x: 0, y: up ? -30 : 15, 'text-anchor': 'middle' }, inner);
  t.textContent = s.place.replace('Cookies in Dearborn', 'Cookies');
  pins[s.id] = { g, inner, bob, t, x, y };
  const go = () => select(s.id, { bounce: true });
  g.addEventListener('click', go);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

let vb = VB.metro.slice(), view = 'metro';
function paintMap() {
  map.setAttribute('viewBox', vb.map(v => v.toFixed(2)).join(' '));
  const r = map.getBoundingClientRect(), pw = r.width || 358, ph = r.height || 268;
  const k = Math.max(vb[2] / pw, vb[3] / ph);
  map.style.setProperty('--sw', (1.4 * k).toFixed(3));
  map.style.setProperty('--rw', (3 * k).toFixed(3));
  const near = Math.min(1, Math.max(0, (VB.state[2] - vb[2]) / (VB.state[2] - VB.metro[2])));
  labels.setAttribute('opacity', Math.max(0, near * 1.6 - .6).toFixed(2));
  roads.setAttribute('opacity', near.toFixed(2));
  big.setAttribute('opacity', (1 - near).toFixed(2));
  const ps = (pw < 500 ? 1.12 : 1.2) * k;
  Object.values(pins).forEach(p => { p.inner.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${ps.toFixed(4)})`); p.t.style.opacity = near > .8 ? 1 : 0; });
}
function zoomTo(name) {
  const from = vb.slice(), to = VB[name], t0 = performance.now(), dur = RM() ? 0 : 750;
  view = name;
  $('#zoom').textContent = name === 'metro' ? 'See all of Michigan' : 'Zoom back in';
  $('#zoom').setAttribute('aria-pressed', name === 'state');
  $('#maptag').textContent = name === 'metro' ? 'Metro Detroit' : 'All of Michigan';
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = now => {
    const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = ease(t);
    vb = from.map((v, i) => v + (to[i] - v) * e); paintMap();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
$('#zoom').addEventListener('click', () => zoomTo(view === 'metro' ? 'state' : 'metro'));
addEventListener('resize', paintMap);
paintMap();

/* 3. filters, cards and the rail */
const st = { city: 'all', food: 'all', sel: null };
const cityOf = s => s.city || 'Not tagged';
const uniq = a => [...new Set(a)];
const cities = uniq(C.spots.map(cityOf)), foods = uniq(C.spots.map(s => s.food));
const chipRow = (el, key, list, cls) => {
  el.innerHTML = [['all', key === 'city' ? 'Every city' : 'All food']].concat(list.map(v => [v, v])).map(([v, t]) =>
    `<button type="button" class="chip ${cls}" data-${key}="${esc(v)}" aria-pressed="${v === 'all'}">${esc(t)}</button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st[key] = b.dataset[key];
    $$('.chip', el).forEach(c => c.setAttribute('aria-pressed', c === b));
    applyFilters();
  });
};
chipRow($('#cityChips'), 'city', cities, 'city');
chipRow($('#foodChips'), 'food', foods, 'food');
const matches = s => (st.city === 'all' || cityOf(s) === st.city) && (st.food === 'all' || s.food === st.food);
const byId = id => C.spots.find(s => s.id === id);
const mapsUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.maps);
function cardHTML(s) {
  const where = s.city ? `📍 ${esc(s.city)}, Michigan` : '📍 Michigan (no city in the reel)';
  return `<img class="cover" src="${esc(s.cover)}" alt="Cover of Omar's reel: ${esc(s.dish)}" width="96" height="171" loading="lazy">
    <div class="head"><h3>${esc(s.place)}</h3><span class="where">${where}</span><p class="dish">Ate: ${esc(s.dish)}</p></div>
    <p class="said">${esc(s.said)}</p>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
    <p class="ctas"><a class="btn red" href="${esc(s.post)}" target="_blank" rel="noopener">Watch the review</a>${s.maps ? `<a class="btn line" href="${mapsUrl(s)}" target="_blank" rel="noopener">Find it</a>` : ''}</p>`;
}
function showCard(el, s, animate) {
  el.classList.remove('empty', 'pop');
  if (!s) { el.classList.add('empty'); el.innerHTML = '<p>No reviews match that yet. Try another city or food.</p>'; return; }
  el.innerHTML = cardHTML(s);
  if (animate && !RM()) { void el.offsetWidth; el.classList.add('pop'); }
}
function select(id, o = {}) {
  const s = byId(id); st.sel = id;
  Object.entries(pins).forEach(([k, p]) => p.g.classList.toggle('on', k === id));
  showCard($('#card'), s, o.animate !== false);
  if (!s.lat) $('#maptag').textContent = `${s.place}: no city tagged, so no pin`;
  else $('#maptag').textContent = view === 'metro' ? 'Metro Detroit' : 'All of Michigan';
  const p = pins[id];
  if (p && o.bounce && !RM()) p.bob.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 520, easing: 'ease-out' });
  if (p) pinsG.appendChild(p.g);
}
function applyFilters() {
  const list = C.spots.filter(matches);
  Object.entries(pins).forEach(([k, p]) => p.g.classList.toggle('off', !matches(byId(k))));
  if (!list.length) { showCard($('#card'), null); Object.values(pins).forEach(p => p.g.classList.remove('on')); return; }
  if (!list.some(s => s.id === st.sel)) select(list[0].id);
  buildStrip();
}

const rail = $('#rail');
rail.innerHTML = C.spots.map(s => `<button type="button" class="tile" data-id="${s.id}"><img src="${esc(s.cover)}" alt="Cover of Omar's reel at ${esc(s.place)}" width="150" height="267" loading="lazy"><b>${esc(s.place)}</b><span>📍 ${esc(s.city || 'Michigan')}</span></button>`).join('');
rail.addEventListener('click', e => {
  const t = e.target.closest('.tile'); if (!t) return;
  const s = byId(t.dataset.id);
  if (!matches(s)) { st.city = 'all'; st.food = 'all'; $$('.chip').forEach(c => c.setAttribute('aria-pressed', (c.dataset.city || c.dataset.food) === 'all')); applyFilters(); }
  if (s.lat && view !== 'metro') zoomTo('metro');
  select(s.id, { bounce: true });
  $('#guide').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
});
UI.rail(rail, $('#dots'));
select('dign', { animate: false });

/* 4. "Where should I eat?": spins through the list (from the current filters) and lands on one */
const strip = $('#strip');
let lastPick = null, spinning = false;
function rowHTML(s) { return `<div>${esc(s.place)}${s.city ? ', ' + esc(s.city) : ''}</div>`; }
function buildStrip(target) {
  const list = C.spots.filter(matches);
  const pool = list.length ? list : C.spots;
  const rows = [];
  for (let k = 0; k < 4; k++) pool.forEach(s => rows.push(s));
  if (target) rows.push(target);
  strip.innerHTML = rows.length ? rows.map(rowHTML).join('') : '';
  strip.style.transform = 'translateY(0)';
  if (!target) strip.innerHTML = `<div>${esc(pool.length === C.spots.length ? 'Tap the button' : pool.length + ' spots in the mix')}</div>` + strip.innerHTML;
  return rows.length;
}
buildStrip();
$('#spin').addEventListener('click', () => {
  if (spinning) return;
  const list = C.spots.filter(matches), pool = list.length ? list : C.spots;
  let choices = pool.filter(s => s.id !== lastPick); if (!choices.length) choices = pool;
  const s = choices[Math.floor(Math.random() * choices.length)]; lastPick = s.id;
  const n = buildStrip(s), h = strip.firstElementChild.offsetHeight || 60, y = -(n - 1) * h;
  const done = () => {
    spinning = false; strip.style.transform = `translateY(${y}px)`;
    const card = $('#picked'); card.hidden = false; showCard(card, s, true);
    if (s.lat) select(s.id, { animate: false });
  };
  if (RM()) { done(); return; }
  spinning = true;
  const a = strip.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${y + h * .18}px)`, offset: .9 }, { transform: `translateY(${y}px)` }], { duration: 1700, easing: 'cubic-bezier(.2,.75,.25,1)' });
  a.onfinish = done;
});

/* 5. "Where should I go next?": a prefilled Instagram DM */
$('#nextform').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, spot = f.spot.value.trim(), city = f.city.value.trim();
  if (!spot) { f.spot.focus(); return; }
  const msg = `Hey Omar! You need to try ${spot}${city ? ' in ' + city : ''}. Found you on your website.`;
  Order.copy(msg);
  UI.toast('Copied. Paste it in the DM that opens.', 3200);
  Order.open('https://ig.me/m/' + C.ig, true);
});

/* 6. Work with Omar: stats, the photo attach and the hand-offs */
$$('[data-stat]').forEach(el => el.textContent = C.stats[el.dataset.stat]);
const ask = $('#ask'), thumbs = $('#thumbs'), files = [];
function paintThumbs() {
  thumbs.innerHTML = '';
  files.forEach((f, i) => {
    const li = document.createElement('li'), img = document.createElement('img'), x = document.createElement('button');
    img.src = f.url; img.alt = 'Photo ' + (i + 1) + ': ' + f.file.name;
    x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1));
    x.addEventListener('click', () => { URL.revokeObjectURL(f.url); files.splice(i, 1); paintThumbs(); });
    li.append(img, x); thumbs.appendChild(li);
  });
  $('#send').textContent = files.length && canShareFiles() ? 'Send to Omar with photos' : 'Email Omar';
}
$('#files').addEventListener('change', e => {
  [...e.target.files].filter(f => /^image\//.test(f.type)).slice(0, 10 - files.length).forEach(file => files.push({ file, url: URL.createObjectURL(file) }));
  e.target.value = ''; paintThumbs();
});
const coarse = () => matchMedia('(pointer: coarse)').matches;
const canShareFiles = () => { try { return coarse() && !!navigator.canShare && navigator.canShare({ files: files.map(f => f.file) }); } catch (e) { return false; } };
function readAsk() {
  const v = n => (ask.elements[n].value || '').trim();
  return { who: v('who'), biz: v('biz'), city: v('city'), dates: v('dates'), notes: v('notes'), kind: (ask.querySelector('[name=kind]:checked') || {}).value || '' };
}
function checkAsk() {
  const d = readAsk(), bad = [];
  ['who', 'biz'].forEach(n => { const el = ask.elements[n], off = !d[n]; el.setAttribute('aria-invalid', off); if (off) bad.push(el); });
  const err = $('#askerr');
  if (bad.length) { err.hidden = false; err.textContent = 'Add your name and the restaurant or brand so I know who you are.'; bad[0].focus(); return null; }
  err.hidden = true; return d;
}
function askText(d) {
  return [`Hi Omar! I'm ${d.who} from ${d.biz}${d.city ? ' in ' + d.city : ''}.`, `Collab idea: ${d.kind}`,
    d.dates ? `Dates that work: ${d.dates}` : '', d.notes ? `Notes: ${d.notes}` : '',
    files.length ? `I'm sending ${files.length} photo${files.length > 1 ? 's' : ''} of our menu or food.` : '',
    'Sent from bites with omar website'].filter(Boolean).join('\n');
}
ask.addEventListener('submit', e => {
  e.preventDefault();
  const d = checkAsk(); if (!d) return;
  const subject = `Collab: ${d.biz}${d.city ? ' (' + d.city + ')' : ''}`, body = askText(d);
  if (files.length && canShareFiles()) {
    navigator.share({ files: files.map(f => f.file), title: subject, text: body }).catch(err => {
      if (err && err.name === 'AbortError') return;
      Order.open(`mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`, false);
    });
    return;
  }
  if (files.length) UI.toast('Your email is opening. Attach the photos there.', 3600);
  Order.open(`mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`, false);
});
$('#dm').addEventListener('click', () => {
  const d = checkAsk(); if (!d) return;
  Order.copy(askText(d));
  UI.toast(files.length ? 'Copied. Paste it in the DM and attach your photos there.' : 'Copied. Paste it in the DM that opens.', 3600);
  Order.open('https://ig.me/m/' + C.ig, true);
});

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
window.__site = { select, zoomTo, st, files };
