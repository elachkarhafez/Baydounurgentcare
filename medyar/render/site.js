/* Medyar: "the page climbs the hill". The city runs from the Damour highway up to the nature reserve, so the site
   opens on the flower rising over the sea line, the hero is a staircase of their drone shots, and the one idea is a
   drawn section of the hill you climb stop by stop (tap, swipe, keys, or drag the flower). */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
// safety net: if anything below throws, nothing stays hidden
addEventListener('error', () => document.querySelectorAll('[data-reveal],.rise,.slope').forEach(e => e.classList.add('in', 'go')));
const LOGO = /*PARTS*/;
const HOMES = /*HOMES*/;
const RM = UI.RM();
const D = document, H = D.documentElement;
const wa = t => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t);

/* 1. the opening: horizon draws, the six petals trace and bloom out of the centre, the disc pops, MEDYAR rises letter
   by letter, "A City Rise" writes itself, petals drift up, light sweeps, then the curtain lifts (the city rises)
   and the logo flies into the nav. */
const PETALS = ['petalTL', 'petalTR', 'petalR', 'petalBR', 'petalBL', 'petalL'];
const BACKS = ['backT', 'backTR', 'backBR', 'backB', 'backBL', 'backTL'];
const sign = $('#sign');
let heroStarted = false;
Sign.intro(sign, LOGO, {
  mount: { label: 'Medyar, A City Rise', glow: false, strokeColor: '#0283AE', strokeWidth: 1.1 },
  exit: 'lift',
  handoff: { at: 1.9, dur: .55 },
  stageWidth: Math.min(innerWidth * .8, 480),
  beats: [
    { type: 'custom', at: 0, run: c => {
      // the sea line: draws out from the middle, under the flower
      const NS = 'http://www.w3.org/2000/svg', [x, y, w, h] = c.vb, ly = 152;
      const g = D.createElementNS(NS, 'g'), ln = D.createElementNS(NS, 'path');
      ln.setAttribute('d', `M${x - w * .2} ${ly} H${x + w * 1.2}`); ln.setAttribute('stroke', '#82D2E7'); ln.setAttribute('stroke-width', '1.2'); ln.setAttribute('fill', 'none');
      ln.setAttribute('pathLength', '1'); ln.style.strokeDasharray = '1 1';
      g.appendChild(ln); c.svg.appendChild(g); c.temp(g);
      c.animate(ln, [{ strokeDashoffset: 1, opacity: .9 }, { strokeDashoffset: 0, opacity: .9 }], { at: 0, dur: .9, ease: 'cubic-bezier(.6,0,.2,1)' });
      c.animate(ln, [{ opacity: .9 }, { opacity: 0 }], { at: 1.7, dur: .4 });
      return 1;
    } },
    { type: 'trace', target: PETALS, at: .05, dur: .55, stagger: .05 },
    { type: 'trace', target: BACKS, at: .15, dur: .4, stagger: .04 },
    { type: 'custom', at: .45, run: c => {
      // bloom: each petal starts pulled into the centre and opens out to its place
      const cx = 66, cy = 83;
      PETALS.forEach((id, k) => {
        const p = c.S.parts[id]; if (!p) return;
        const b = LOGO.parts.find(q => q.id === id).bbox, dx = (cx - (b[0] + b[2]) / 2) * .3, dy = (cy - (b[1] + b[3]) / 2) * .3;
        c.animate(p.g, [{ translate: `${dx}px ${dy}px`, scale: .82 }, { translate: '0px 0px', scale: 1 }], { at: .45 + k * .04, dur: .7, ease: 'cubic-bezier(.2,1.3,.3,1)' });
      });
      return 1.3;
    } },
    { type: 'fill', target: PETALS, at: .5, stagger: .05 },
    { type: 'fill', target: BACKS, at: .62, stagger: .03 },
    { type: 'pop', target: 'disc', at: .72, from: .2, over: 1.12 },
    { type: 'rise', target: 'word', at: .95, stagger: .07, dy: 20 },
    { type: 'trace', target: 'script', at: 1.25, dur: .5, stagger: .025 },
    { type: 'fill', target: 'script', at: 1.55, stagger: .02 },
    { type: 'particles', from: 'disc', shape: 'petal', count: 20, color: ['#88D1E6', '#82D2E7', '#0283AE'], at: .9, dur: .7, angle: -90, spread: 80, speed: 85, size: 11, life: 1.3, seed: 7 },
    { type: 'particles', from: [66, 152], shape: 'dot', count: 18, color: ['#82D2E7', '#FFFFFF'], at: .35, dur: .8, angle: 0, spread: 360, speed: 26, size: 2.2, life: .9, seed: 3 },
    { type: 'sweep', at: 1.7 }
  ],
  onDone: () => setTimeout(startHero)
});

/* 2. nav */
const nav = $('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });

/* 3. hero: the staircase of drone windows, one film at four offsets; labels follow the shot on screen */
const SHOTS = [[0, 'Medyar Park, facing the sea'], [1.9, 'The road up the hill'], [3.36, 'Buildings by the highway'], [6.03, 'Medyar Park'], [9.48, 'The villas'], [14.27, 'The park after dark']];
const label = t => { let s = SHOTS[0][1]; for (const [a, l] of SHOTS) if (t >= a) s = l; return s; };
const rise = $('.rise'), wins = $$('.win', rise);
function startHero() {
  if (heroStarted) return; heroStarted = true;
  requestAnimationFrame(() => rise.classList.add('go'));
  wins.forEach(w => {
    const v = $('video', w), cap = $('figcaption', w);
    if (!w.offsetParent) return;
    v.src = v.dataset.src; v.load();
    v.addEventListener('loadedmetadata', () => { try { v.currentTime = +v.dataset.off || 0; } catch (e) { } if (!RM) v.play().catch(() => { }); }, { once: true });
    let last = '';
    v.addEventListener('timeupdate', () => { const l = label(v.currentTime); if (l !== last) { last = l; cap.textContent = l; } });
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
    wins.forEach(w => { const v = $('video', w); if (!v.src) return; e.isIntersecting && !RM ? v.play().catch(() => { }) : v.pause(); });
  }), { threshold: .05 }).observe(rise);
}
if (!H.classList.contains('pr-intro')) startHero();
setTimeout(startHero, 3500);

/* 4. numbers count up once */
const fmtN = (n, el) => (el.dataset.dec ? n.toFixed(+el.dataset.dec) : 'sep' in el.dataset ? Math.round(n).toLocaleString('en-US') : Math.round(n)) + (el.dataset.plus != null ? '+' : '');
$$('[data-count]').forEach(el => { el.dataset.final = el.textContent; });
if (!RM && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, N = +el.dataset.count, t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1300), k = 1 - Math.pow(1 - p, 3); el.textContent = fmtN(N * k, el); if (p < 1) requestAnimationFrame(step); else el.textContent = el.dataset.final; };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => io.observe(el));
}

/* 5. homes data helpers */
const GROUP = { ready: 'Ready to move', uc: 'Under construction', ohana: 'Ohana Villas', karma: 'Karma Villas', lebanese: 'Lebanese Villas' };
HOMES.forEach((h, i) => { h.i = i; h.villa = ['ohana', 'karma', 'lebanese'].includes(h.g); });
const specLine = h => `${h.a.toLocaleString('en-US')} m² · ${h.b} bed · ${h.ba} bath`;

/* 6. the hill */
const STOPS = [
  { n: 'By the highway', clip: 'road', where: 'Stop 1 of 4 · the foot of the hill', title: 'The buildings',
    text: 'Five-storey buildings right off the main road, reached by an easy path along the Damour-Beirut highway. Parking sits in the basement, with four floors of apartments above and garden, backyard or terrace options.',
    groups: ['ready', 'uc'], minis: [['media/p/lands.webp', 'Land for townhouses', 'Plots of 1,200 m² for investment, near the buildings.']], at: [244, 323] },
  { n: 'Medyar Park', clip: 'park', where: 'Stop 2 of 4 · the middle of the city', title: 'Medyar Park',
    text: 'A playground for the kids, a bike lane through the green, an artificial lake with paddle boats, and nature trails. The park also hosts the community concerts and cultural festivals.',
    groups: [], minis: [['media/p/park.webp', 'Medyar Park', '70,000 m² of park, as listed in the brochure.'], ['media/p/club.webp', 'Country Club', 'The members club, set in the green.'], ['media/p/school.webp', 'Educational District', 'The school inside the gated community.']], at: [452, 260] },
  { n: 'The villa districts', clip: 'villas', where: 'Stop 3 of 4 · villas across the hill', title: 'Karma and Lebanese villas',
    text: 'Karma Villas pair classic shapes with clean modern lines, surrounded by green space. The Lebanese villas keep the old style: several floors, big terraces and red brick roofs.',
    groups: ['karma', 'lebanese'], minis: [['media/p/vlands.webp', 'Build your own', 'Land in the villa districts, from 1,200 m².']], at: [664, 164] },
  { n: 'Top of the hill', clip: 'top', where: 'Stop 4 of 4 · beside the nature reserve', title: 'Ohana Villas',
    text: 'Ohana sits on top of the hill beside the nature reserve, next to the country club and the sports fields. Every villa has its own garden and an optional private pool, with the sea in view. The Ohana Hills complex is planned for 141 villas.',
    groups: ['ohana'], minis: [], at: [900, 73] }
];
const svg = $('#slope'), route = $('#route'), done = $('#routeDone'), climber = $('#climber'), stopsG = $('#stops');
const NS = 'http://www.w3.org/2000/svg', mk = (t, a, p) => { const e = D.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const L = route.getTotalLength(), N = 320, pts = [];
for (let i = 0; i <= N; i++) { const p = route.getPointAtLength(L * i / N); pts.push([p.x, p.y]); }
const nearest = (x, y) => { let b = 0, bd = 1e12; pts.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b / N; };
STOPS.forEach(s => { s.f = nearest(s.at[0], s.at[1]); });
// the flower that climbs: the traced mark, small
const big = innerWidth < 700, ms = big ? .56 : .39;
const mark = mk('g', { transform: `translate(${-66 * ms} ${-83 * ms - (big ? 34 : 22)}) scale(${ms})` });
mk('circle', { class: 'halo', cx: 66, cy: 83, r: 70 }, mark);
LOGO.parts.filter(p => p.group === 'mark').forEach(p => mk('path', { d: p.d, fill: p.fill, 'fill-rule': 'evenodd' }, mark));
const pin = mk('g', {}, climber); mk('path', { d: `M0 0 V${big ? -34 : -22}`, stroke: '#0084AD', 'stroke-width': 2 }, pin); pin.appendChild(mark);
mk('circle', { r: big ? 8 : 5, fill: '#0084AD' }, pin);
if (big) $$('#slope .lbl').forEach(t => t.style.fontSize = '30px');
climber.setAttribute('tabindex', '-1');
const dots = STOPS.map((s, i) => {
  const p = route.getPointAtLength(L * s.f), g = mk('g', { class: 'stopdot', transform: `translate(${p.x} ${p.y + (big ? 40 : 28)})`, role: 'button', tabindex: 0, 'aria-label': `Stop ${i + 1}: ${s.n}` }, stopsG);
  mk('circle', { class: 'hit', r: big ? 40 : 30 }, g); mk('circle', { class: 'ring', r: big ? 25 : 16 }, g); const t = mk('text', { class: 'num', 'font-size': big ? 26 : 16 }, g); t.textContent = i + 1;
  g.addEventListener('click', () => select(i, true)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i, true); } });
  return g;
});
let cur = 0, fNow = 0, anim = 0, touched = false;
function place(f) {
  fNow = f; const p = route.getPointAtLength(L * f);
  climber.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  done.style.strokeDasharray = `${(L * f).toFixed(1)} 3000`;
}
function glide(to, ms = 800) {
  cancelAnimationFrame(anim); if (RM) { place(to); return; }
  const from = fNow, t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / ms), k = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; place(from + (to - from) * k); if (p < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
}
// tabs under the drawing
const tabs = $('#stopTabs');
tabs.innerHTML = STOPS.map((s, i) => `<button class="stab" role="tab" id="stab${i}" aria-controls="stopPanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><i>${i + 1}</i>${esc(s.n)}</button>`).join('');
const tabEls = $$('.stab', tabs);
tabEls.forEach((b, i) => b.addEventListener('click', () => select(i, true)));
tabs.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
  e.preventDefault(); const i = Math.max(0, Math.min(STOPS.length - 1, cur + d)); select(i, true); tabEls[i].focus();
});
const panel = $('#stopPanel');
const row = h => `<li><button type="button" data-home="${h.i}"><img src="${esc(h.c)}" alt="" width="48" height="48" loading="lazy"><span><b>${esc(h.n)}</b><small>${specLine(h)}</small></span><span class="go">View</span></button></li>`;
function renderStop(i, sub) {
  const s = STOPS[i], g = sub || s.groups[0];
  const list = g ? HOMES.filter(h => h.g === g) : [];
  panel.setAttribute('aria-labelledby', 'stab' + i);
  panel.innerHTML = `
    <div class="stop-media"><video muted playsinline loop autoplay preload="metadata" poster="media/film/${s.clip}.webp" src="media/film/${s.clip}.mp4" aria-label="Drone shot: ${esc(s.n)}"></video><span class="tag">${esc(s.n)}</span></div>
    <div class="stop-body">
      <p class="where">${esc(s.where)}</p>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
      ${s.groups.length ? `<div class="subtabs" role="group" aria-label="Districts">${s.groups.map(k => `<button type="button" data-sub="${k}" aria-pressed="${k === g}">${GROUP[k]} · ${HOMES.filter(h => h.g === k).length}</button>`).join('')}</div>
      <ul class="rows">${list.slice(0, 5).map(row).join('')}</ul>
      ${list.length > 5 ? `<p class="more"><a href="#homes" data-see="${g}">See all ${list.length} ${esc(GROUP[g])} homes</a></p>` : ''}` : ''}
      ${s.minis.length ? `<div class="minis">${s.minis.map(m => `<div class="mini"><img src="${m[0]}" alt="" width="72" height="72" loading="lazy"><span><b>${esc(m[1])}</b><span>${esc(m[2])}</span></span></div>`).join('')}</div>` : ''}
    </div>`;
  const v = $('video', panel); if (RM) { v.removeAttribute('autoplay'); v.pause(); }
  if (!sub) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
}
function select(i, user) {
  if (user) touched = true;
  cur = i; glide(STOPS[i].f, Math.max(500, Math.abs(STOPS[i].f - fNow) * 1600));
  dots.forEach((d, j) => d.classList.toggle('on', j === i));
  tabEls.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  if (user && innerWidth < 700) tabEls[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' });
  renderStop(i);
}
panel.addEventListener('click', e => {
  const sb = e.target.closest('[data-sub]'); if (sb) { renderStop(cur, sb.dataset.sub); return; }
  const hb = e.target.closest('[data-home]'); if (hb) { openHome(HOMES[+hb.dataset.home], hb); return; }
  const see = e.target.closest('[data-see]'); if (see) { const g = see.dataset.see; fType = ['ready', 'uc'].includes(g) ? g : 'villas'; fBeds = 0; paintChips(); renderCards(); }
});
// swipe the panel to climb up or down
let sx = 0, sy = 0;
panel.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
panel.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.rows,.subtabs')) select(Math.max(0, Math.min(STOPS.length - 1, cur + (dx < 0 ? 1 : -1))), true);
}, { passive: true });
// drag the flower along the route; let go and it settles on the nearest stop
const toSvg = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 400]; };
let dragging = false;
svg.addEventListener('pointerdown', e => {
  if (e.target.closest('.stopdot')) return;
  const [x, y] = toSvg(e), f = nearest(x, y), p = route.getPointAtLength(L * f);
  if (Math.hypot(p.x - x, p.y - y) > 90) return;
  dragging = touched = true; cancelAnimationFrame(anim); climber.classList.add('drag'); svg.setPointerCapture(e.pointerId); place(f);
});
svg.addEventListener('pointermove', e => {
  if (!dragging) return; const [x, y] = toSvg(e); place(nearest(x, y));
  let b = 0; STOPS.forEach((s, i) => { if (Math.abs(s.f - fNow) < Math.abs(STOPS[b].f - fNow)) b = i; });
  dots.forEach((d, j) => d.classList.toggle('on', j === b));
});
const endDrag = () => {
  if (!dragging) return; dragging = false; climber.classList.remove('drag');
  let b = 0; STOPS.forEach((s, i) => { if (Math.abs(s.f - fNow) < Math.abs(STOPS[b].f - fNow)) b = i; });
  select(b, true);
};
svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
place(STOPS[0].f); select(0);
if (RM) svg.pauseAnimations && svg.pauseAnimations();
// first time it's on screen, the flower shows it can climb: up to the park and back down
const slope = $('.slope');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.disconnect(); slope.classList.add('in');
    if (RM) return;
    setTimeout(() => { if (!touched) glide(STOPS[1].f * .92, 1100); }, 900);
    setTimeout(() => { if (!touched) glide(STOPS[0].f, 900); }, 2200);
  }), { threshold: .45 });
  io.observe(slope);
} else slope.classList.add('in');

/* 7. every home: filter chips, cards, the home sheet */
let fType = 'all', fBeds = 0, showAll = false;
const TYPES = [['all', 'All homes'], ['ready', 'Ready to move'], ['uc', 'Under construction'], ['villas', 'Villas']];
const BEDS = [[0, 'Any bedrooms'], [2, '2 bed'], [3, '3 bed'], [4, '4 bed'], [5, '5+ bed']];
const fTypeEl = $('#fType'), fBedsEl = $('#fBeds'), cardsEl = $('#hCards'), countEl = $('#hCount'), moreEl = $('#hMore'), posEl = $('#hPos');
fTypeEl.innerHTML = TYPES.map(([k, l]) => `<button class="chip" type="button" data-t="${k}">${l}</button>`).join('');
fBedsEl.innerHTML = BEDS.map(([k, l]) => `<button class="chip" type="button" data-b="${k}">${l}</button>`).join('');
function paintChips() {
  $$('[data-t]', fTypeEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === fType));
  $$('[data-b]', fBedsEl).forEach(b => b.setAttribute('aria-pressed', +b.dataset.b === fBeds));
}
const match = h => (fType === 'all' || (fType === 'villas' ? h.villa : h.g === fType)) && (!fBeds || (fBeds === 5 ? h.b >= 5 : h.b === fBeds));
const desk = matchMedia('(min-width:1024px)');
function renderCards() {
  const list = HOMES.filter(match), lim = desk.matches && !showAll ? 8 : list.length;
  countEl.textContent = list.length ? `${list.length} ${list.length === 1 ? 'home' : 'homes'}` : 'Nothing listed with that mix right now. Ask the team, new homes come up often.';
  cardsEl.innerHTML = list.slice(0, lim).map((h, k) => `
    <button class="card enter" type="button" data-home="${h.i}" style="animation-delay:${Math.min(k, 7) * 45}ms">
      <span class="ph"><img src="${esc(h.c)}" alt="${esc(h.n)}, ${esc(GROUP[h.g])}" width="640" height="480" loading="lazy"><span class="st ${h.g === 'uc' ? 'uc' : ''}">${esc(GROUP[h.g])}</span></span>
      <span class="bd"><h3>${esc(h.n)}</h3><span class="spec"><span>${h.a.toLocaleString('en-US')} m²</span><span>${h.b} bedrooms</span><span>${h.ba} bathrooms</span><span>${h.pk} parking</span></span>${h.note ? `<span class="nt">${esc(h.note)}</span>` : ''}</span>
    </button>`).join('');
  moreEl.hidden = !(desk.matches && list.length > lim);
  cardsEl.scrollLeft = 0; pos();
}
function pos() {
  const cs = cardsEl.children; if (desk.matches || !cs.length) { posEl.textContent = ''; return; }
  const w = cs[0].getBoundingClientRect().width + 12, i = Math.min(cs.length, Math.round(cardsEl.scrollLeft / w) + 1);
  posEl.textContent = `${i} / ${cs.length} · swipe for more`;
}
cardsEl.addEventListener('scroll', () => requestAnimationFrame(pos), { passive: true });
fTypeEl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; fType = b.dataset.t; showAll = false; paintChips(); renderCards(); });
fBedsEl.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; fBeds = +b.dataset.b; showAll = false; paintChips(); renderCards(); });
moreEl.addEventListener('click', () => { showAll = true; renderCards(); });
cardsEl.addEventListener('click', e => { const b = e.target.closest('[data-home]'); if (b) openHome(HOMES[+b.dataset.home], b); });
desk.addEventListener && desk.addEventListener('change', renderCards);
paintChips(); renderCards();

const sheetEl = $('#homeSheet'), sheet = UI.sheet(sheetEl);
function openHome(h, from) {
  const msg = `Hi Medyar, I saw ${h.n} (${GROUP[h.g]}, ${h.a} m², ${h.b} bedrooms) on your website. Can you send me the price and set up a visit?`;
  const gal = (arr, plan) => `<div class="hs-gal${plan ? ' plan' : ''}">${arr.map((m, k) => `<img src="${esc(m[0])}" alt="${esc(h.n)} ${plan ? 'floor plan' : 'photo ' + (k + 1)}" width="${m[1]}" height="${m[2]}" loading="lazy">`).join('')}</div>`;
  sheetEl.innerHTML = `
    <div class="pr-sheet-top"><div><p class="hs-dist">${esc(GROUP[h.g])}</p><h3 id="hsTitle">${esc(h.n)}</h3></div><button class="pr-x" type="button" data-close aria-label="Close">×</button></div>
    ${h.pl ? `<div class="hs-tabs" role="group" aria-label="Show"><button type="button" data-v="ph" aria-pressed="true">Photos${h.im.length > 1 ? ' · ' + h.im.length : ''}</button><button type="button" data-v="pl" aria-pressed="false">Plan</button></div>` : ''}
    <div class="hs-view">${gal(h.im)}</div>
    <div class="hs-spec"><div><b>${h.a.toLocaleString('en-US')}</b><span>m²</span></div><div><b>${h.b}</b><span>bedrooms</span></div><div><b>${h.ba}</b><span>bathrooms</span></div><div><b>${h.pk}</b><span>parking</span></div></div>
    ${h.note ? `<p class="hs-note">${esc(h.note)}</p>` : ''}
    <div class="hs-act"><a class="btn btn-main" href="${wa(msg)}" target="_blank" rel="noopener">Ask about ${esc(h.n)} on WhatsApp</a><button class="btn btn-line" type="button" data-book>Book a visit to see it</button></div>`;
  sheetEl.onclick = e => {
    const v = e.target.closest('[data-v]');
    if (v) { $$('[data-v]', sheetEl).forEach(b => b.setAttribute('aria-pressed', b === v)); $('.hs-view', sheetEl).innerHTML = v.dataset.v === 'pl' ? gal([h.pl], true) : gal(h.im); }
    if (e.target.closest('[data-book]')) { $('#vHome').value = h.n; const kr = form.querySelector(`[name=kind][value="${h.villa ? 'a villa' : 'an apartment'}"]`); if (kr) kr.checked = true; sheet.close(true); syncForm(); $('#visit').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); setTimeout(() => $('#vform [name=name]').focus({ preventScroll: true }), 700); }
  };
  sheet.open(from);
}

/* 8. reels: the one most on screen plays muted; tap Sound for audio */
const reelVids = $$('.reel video');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio > .6) { if (!v.src) v.src = v.dataset.src; if (!RM) v.play().catch(() => { }); }
    else if (!v.paused) v.pause();
  }), { threshold: [0, .6, .9] });
  reelVids.forEach(v => io.observe(v));
}
$$('.reel .snd').forEach(b => b.addEventListener('click', () => {
  const v = $('video', b.parentNode), on = v.muted;
  reelVids.forEach(o => { if (o !== v) { o.muted = true; } }); $$('.reel .snd').forEach(o => o.setAttribute('aria-pressed', 'false'));
  if (!v.src) v.src = v.dataset.src;
  v.muted = !on; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Mute' : 'Sound'; v.play().catch(() => { });
}));
UI.rail($('#reels'), $('#reelDots')); UI.rail($('#quotes'), $('#quoteDots')); UI.rail($('#posters'), $('#posterDots'));

/* 9. open now, Beirut time */
Hours.live(s => $$('[data-open-now]').forEach(el => {
  const short = s.open ? 'Open now, until 5 pm' : s.text;
  el.textContent = el.dataset.openNow === 'short' ? short : s.open ? 'Sales office open now, until 5 pm' : 'Sales office ' + s.text.charAt(0).toLowerCase() + s.text.slice(1);
  const o = el.closest('.opennow'); o && o.classList.toggle('is-open', s.open);
}), C.hours, C.tz);

/* 10. visit form: builds the WhatsApp and email messages as you type */
const form = $('#vform'), vWa = $('#vWa'), vMail = $('#vMail'), vErr = $('#vErr');
function syncForm() {
  const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
  const day = g('day') ? new Date(g('day') + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const lines = [`Hi Medyar, I'd like to book a site visit.`, `I want to ${g('deal')} ${g('kind')}.`];
  if (g('home')) lines.push(`I liked: ${g('home')}.`);
  if (day) lines.push(`A good day for me: ${day}.`);
  lines.push(`Name: ${g('name')}`, `Phone: ${g('phone')}`);
  const t = lines.join('\n');
  vWa.href = wa(t); vMail.href = `mailto:${C.email}?subject=${encodeURIComponent('Site visit request')}&body=${encodeURIComponent(t.replace(/\n/g, '\r\n'))}`;
  return f;
}
form.addEventListener('input', e => { if (e.target.value && e.target.value.trim()) e.target.removeAttribute('aria-invalid'); syncForm(); }); form.addEventListener('change', syncForm); syncForm();
[vWa, vMail].forEach(a => a.addEventListener('click', e => {
  const name = form.elements.name, phone = form.elements.phone, bad = [name, phone].filter(i => !i.value.trim());
  [name, phone].forEach(i => i.setAttribute('aria-invalid', !i.value.trim()));
  vErr.hidden = !bad.length;
  if (bad.length) { e.preventDefault(); bad[0].focus(); return; }
  syncForm();
}));
form.addEventListener('submit', e => e.preventDefault());

/* 11. page machinery */
// in-page links glide (native jumps stay instant for reduced motion)
D.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  const t = a.getAttribute('href') === '#top' ? D.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t === D.body ? scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
});
UI.bar($('.bar'), '#visit, .foot');
UI.reveal();
