/* Bighamzzz Reviews. A cold open like one of his reels, then the map of every spot he approved. */
const { UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const H = document.documentElement;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const tt = id => 'https://www.tiktok.com/@' + C.tt + '/video/' + id;
const igp = id => 'https://www.instagram.com/p/' + id + '/';

/* ---------- 0. hero landing (after the cold open, or straight away) ---------- */
let heroDone = false;
function heroGo() {
  if (heroDone) return; heroDone = true;
  $$('#heroH .hw').forEach((w, i) => w.style.setProperty('--i', i));
  $('.hero').classList.add('go');
  const v = $('#heroVid'); if (!RM()) { v.currentTime = 0; v.play().catch(() => {}); }
}

/* ---------- 1. the cold open: ALWAYS HONEST. NEVER BULL$&!T. slammed over hard cuts from his reels ---------- */
function boom() {
  const box = $('#boom'), stage = $('#boomStage'), flashEl = $('#boomFlash'), vid = $('#boomVid'), cv = $('#boomFx');
  const key = H.dataset.introKey || 'pr:bighamzzz';
  H.classList.add('pr-run');
  const timers = [], at = (s, f) => timers.push(setTimeout(f, s * 1000));
  let raf = 0, over = false;

  // the logo, from his traced lettering: each letter draws its outline, fills, and pops up from the baseline
  const vb = LOGO.viewBox;
  const delay = p => {
    const n = +p.id.slice(1);
    return n < 6 ? n * .05 : n < 9 ? .3 + (n - 6) * .07 : .42 + (n - 9) * .035;
  };
  const paths = LOGO.parts.map(p => `<path d="${p.d}"/>`).join('');
  $('#boomLogo').innerHTML = `<svg viewBox="${vb.join(' ')}" aria-hidden="true"><defs><clipPath id="bhClip">${paths}</clipPath>
    <linearGradient id="bhShine" x1="0" x2="1" y1="0" y2="0"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    ${LOGO.parts.map(p => `<path class="lp" d="${p.d}" fill="${p.fill || '#fff'}" stroke="${p.fill || '#fff'}" pathLength="1" style="--d:${delay(p).toFixed(3)}s"/>`).join('')}
    <g clip-path="url(#bhClip)"><rect class="shine" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="url(#bhShine)"/></g></svg>`;

  // fx canvas: sparks, speed lines, burst rings
  const ctx = cv.getContext('2d'), dpr = Math.min(1.5, devicePixelRatio || 1);
  let W = 0, Hh = 0;
  const size = () => { W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  const P = [], R = []; let lines = 0;
  const burst = (x, y, n, cols, sp = 520) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = sp * (.35 + Math.random() * .8);
      P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, m: .45 + Math.random() * .45, c: cols[i % cols.length], w: 2 + Math.random() * 3 });
    }
  };
  const ring = (x, y, c) => R.push({ x, y, t: 0, c });
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  let last = performance.now();
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, Hh);
    if (lines > 0) {   // anime speed lines, re-dealt every frame so they flicker
      const cx = W / 2, cy = Hh / 2, rr = Math.hypot(W, Hh) / 2;
      ctx.strokeStyle = 'rgba(255,255,255,' + (.28 * lines) + ')';
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * Math.PI * 2, r0 = rr * (.42 + Math.random() * .3), w = 1 + Math.random() * 3;
        ctx.lineWidth = w; ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * 1.1); ctx.stroke();
      }
      lines = Math.max(0, lines - dt * .55);
    }
    for (let i = R.length - 1; i >= 0; i--) {
      const r = R[i]; r.t += dt; const k = r.t / .5;
      if (k >= 1) { R.splice(i, 1); continue; }
      ctx.strokeStyle = r.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 10 * (1 - k) + 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, 20 + k * Math.max(W, Hh) * .55, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt;
      if (p.t >= p.m) { P.splice(i, 1); continue; }
      p.vx *= .93; p.vy = p.vy * .93 + 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = 1 - p.t / p.m; ctx.strokeStyle = p.c; ctx.lineWidth = p.w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (!over) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const shake = big => { stage.classList.remove('shake-s', 'shake-l'); void stage.offsetWidth; stage.classList.add(big ? 'shake-l' : 'shake-s'); };
  const flash = (o, c) => { flashEl.style.setProperty('--fo', o); flashEl.style.background = c || '#fff'; flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on'); };
  const word = (el, big, cols, o, fc) => {
    el.classList.add('on'); shake(big); flash(o, fc);
    at(.08, () => { const [x, y] = mid(el); burst(x, y, big ? 80 : 22, cols, big ? 820 : 520); if (big) { ring(x, y, '#FEFF01'); lines = 1; } else lines = Math.max(lines, .5); });
  };

  vid.addEventListener('playing', () => box.classList.add('v'), { once: true });
  vid.currentTime = 0; vid.play().catch(() => {});
  const W4 = $$('.bw', stage);
  at(+W4[0].dataset.t, () => word(W4[0], 0, ['#fff'], .45));
  at(+W4[1].dataset.t, () => word(W4[1], 0, ['#FEFF01', '#fff'], .32, '#FEFF01'));
  at(+W4[2].dataset.t, () => word(W4[2], 0, ['#fff'], .45));
  at(+W4[3].dataset.t, () => word(W4[3], 1, ['#00FF00', '#FEFF01', '#fff'], .5, '#00FF00'));
  at(1.5, () => { $('#boomLogo').classList.add('on'); });
  at(1.85, () => { const [x, y] = mid($('#boomLogo')); burst(x + 70, y - 20, 16, ['#fff', '#FEFF01'], 380); });
  at(2.0, () => { const s = $('#boomStamp'); s.classList.add('on'); shake(0); at(.06, () => { const [x, y] = mid(s); burst(x, y, 26, ['#E1141B', '#fff', '#FEFF01'], 560); ring(x, y, '#E1141B'); }); });
  at(2.2, () => $('#boomLogo').classList.add('sh'));
  at(2.46, () => { box.classList.add('out'); flash(.35); });
  at(2.52, heroGo);
  at(2.84, finish);

  function finish() {
    if (over) return; over = true;
    timers.forEach(clearTimeout); cancelAnimationFrame(raf);
    removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
    H.classList.remove('pr-intro', 'pr-lock', 'pr-run');
    try { sessionStorage.setItem(key, '1'); } catch (e) { }
    vid.pause(); vid.removeAttribute('src'); vid.load(); box.remove();
    heroGo();
  }
  function skip(e) { if (e.type === 'keydown' && e.key === 'Tab') return; e.preventDefault(); finish(); }
  addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true);
  $('#boomSkip').addEventListener('click', finish);
}
if (H.classList.contains('pr-intro')) { try { boom(); } catch (e) { H.classList.remove('pr-intro', 'pr-lock', 'pr-run'); heroGo(); } }
else { $('#boom') && $('#boom').remove(); requestAnimationFrame(heroGo); }
setTimeout(() => { if (!H.classList.contains('pr-intro')) heroGo(); }, 4500);

/* ---------- 2. hero reel: a tick per cut, the spot name slams in at each cut ---------- */
const v = $('#heroVid'), tag = $('#cutTag'), ticks = $('.ticks');
const cuts = C.cuts.map(c => c[0]);
ticks.innerHTML = cuts.map(() => '<i><b></b></i>').join('');
const bars = $$('b', ticks);
let lastCut = -1;
function heroTick() {
  if (v.duration && !v.paused) {
    const t = v.currentTime, n = cuts.length;
    let k = 0; for (let i = 0; i < n; i++) if (t >= cuts[i]) k = i;
    const end = k < n - 1 ? cuts[k + 1] : v.duration;
    bars.forEach((b, i) => b.style.width = i < k ? '100%' : i > k ? '0' : Math.min(100, (t - cuts[k]) / (end - cuts[k]) * 100) + '%');
    if (k !== lastCut) {
      const name = C.cuts[k][1];
      if (lastCut < 0 || C.cuts[lastCut][1] !== name) { tag.textContent = name; tag.classList.remove('pop'); void tag.offsetWidth; if (!RM()) tag.classList.add('pop'); }
      lastCut = k;
    }
  }
  requestAnimationFrame(heroTick);
}
requestAnimationFrame(heroTick);
if (RM()) { v.removeAttribute('autoplay'); v.pause(); }
const vb = $('#vidBtn');
const setBtn = () => { vb.textContent = v.paused ? '▶' : 'II'; vb.setAttribute('aria-label', v.paused ? 'Play the clips' : 'Pause the clips'); };
vb.addEventListener('click', () => { if (v.paused) { v.dataset.user = 'on'; v.play(); } else { v.dataset.user = 'off'; v.pause(); } });
v.addEventListener('play', setBtn); v.addEventListener('pause', setBtn); setBtn();
new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) v.pause(); else if (!RM() && heroDone && v.dataset.user !== 'off') v.play().catch(() => {}); })).observe(v);

/* ---------- 3. section slams ---------- */
const splitWords = (root, cls) => {
  let i = 0;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = cls; s.style.setProperty('--i', i++); s.textContent = w; f.appendChild(s);
      });
      c.replaceWith(f);
    } else if (cls === 'sw' && c.nodeType === 1 && !c.children.length) { c.classList.add('sw'); c.style.setProperty('--i', i++); }
    else walk(c);
  });
  walk(root);
};
$$('[data-words]').forEach(p => splitWords(p, 'w'));
$$('[data-slam]').forEach(p => splitWords(p, 'sw'));
const onView = (sel, fn, th = .45) => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), { threshold: th });
  $$(sel).forEach(el => io.observe(el));
};
onView('[data-words]', el => el.classList.add('on'), .5);
onView('[data-slamhead]', el => el.classList.add('on'), .4);
$$('[data-pop]').forEach(el => el.style.setProperty('--d', ([...el.parentNode.children].indexOf(el) * .12) + 's'));
const countUp = el => {
  const n = +el.dataset.count; if (RM()) { el.textContent = n; return; }
  const t0 = performance.now(), d = 750;
  const f = now => { const k = Math.min(1, (now - t0) / d); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
onView('[data-pop]', el => { el.classList.add('on'); const n = $('[data-count]', el); n && setTimeout(() => countUp(n), 150); }, .4);

/* ---------- 4. the map ---------- */
const S = C.spots, YES = S.filter(s => s.v === 'yes');
const FAR = ['chaikhana', 'wiards', 'joes', 'farhat'];
$('#pinCount').textContent = YES.length;
$('#farCount').textContent = S.filter(s => FAR.includes(s.k)).length;
const pinSvg = s => s.v === 'yes'
  ? '<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 42C17 42 3 26 3 16a14 14 0 1 1 28 0c0 10-14 26-14 26z" fill="#FEFF01" stroke="#000" stroke-width="2.5"/><path d="M10.5 16.5l4.6 4.6 8.6-9.2" fill="none" stroke="#000" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  : '<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 42C17 42 3 26 3 16a14 14 0 1 1 28 0c0 10-14 26-14 26z" fill="#fff" stroke="#000" stroke-width="2.5"/><circle cx="17" cy="16" r="4.5" fill="#000"/></svg>';
// drop order: a sweep from west to east, so the pins rain across Dearborn
const order = S.map((s, i) => i).sort((a, b) => S[a].ll[1] - S[b].ll[1]);
const delayOf = i => order.indexOf(i) * 85;
const pinHtml = (s, i) => `<span class="pin ${s.v}" style="--d:${delayOf(i)}ms">${pinSvg(s)}<i class="ring"></i><i class="pulse"></i></span>`;

let map = null, markers = [], mapReady = false, dropped = false;
const mapEl = $('#mapEl');
function dropPins() {
  if (dropped) return; dropped = true;
  mapEl.classList.add('dropped');
  if (!RM()) setTimeout(() => { const w = $('.mapwrap'); w.classList.remove('shake-s'); void w.offsetWidth; w.classList.add('shake-s'); }, 520);
}
function initMap() {
  const L = window.L;
  map = L.map(mapEl, { scrollWheelZoom: false, zoomSnap: .25, attributionControl: true, maxZoom: 16, minZoom: 8 });
  let ok = 0, bad = 0;
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, pane: 'overlayPane', opacity: .8 }).addTo(map);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16, attribution: 'Tiles © <a href="https://www.esri.com/">Esri</a>, HERE, Garmin, © OpenStreetMap contributors'
  }).on('tileload', () => ok++).on('tileerror', () => { bad++; if (bad >= 4 && !ok) mapEl.classList.add('notiles'); }).addTo(map);
  [['Dearborn', 42.322, -83.20], ['Dearborn Heights', 42.345, -83.29], ['Detroit', 42.36, -83.07], ['Garden City', 42.335, -83.345], ['Westland', 42.335, -83.40],
   ['Ann Arbor', 42.29, -83.74], ['Ypsilanti', 42.24, -83.61], ['Sterling Heights', 42.58, -83.03]].forEach(t =>
    L.marker([t[1], t[2]], { icon: L.divIcon({ className: '', html: `<span class="town">${t[0]}</span>`, iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(map));
  S.forEach((s, i) => {
    const m = L.marker(s.ll, { icon: L.divIcon({ className: 'pinic', html: pinHtml(s, i), iconSize: [0, 0] }), title: s.name, alt: s.name, riseOnHover: true }).addTo(map);
    m.on('click', () => openSpot(i, true));
    markers.push(m);
  });
  showCore();
  mapReady = true;
}
const bounds = list => window.L.latLngBounds(list.map(s => s.ll));
let wide = false;
function showCore(fly) { wide = false; const b = bounds(S.filter(s => !FAR.includes(s.k))); fly ? map.flyToBounds(b, { padding: [28, 28], duration: RM() ? 0 : .9 }) : map.fitBounds(b, { padding: [28, 28] }); $('#mapAll').innerHTML = `Zoom out: <b>${S.filter(s => FAR.includes(s.k)).length}</b> more across Metro Detroit`; }
function showAll() { wide = true; map.flyToBounds(bounds(S), { padding: [28, 28], duration: RM() ? 0 : .9 }); $('#mapAll').textContent = 'Back to Dearborn'; }
$('#mapAll').addEventListener('click', () => { if (!map) return; wide ? showCore(true) : showAll(); });

// no map library: the pins on a plain grid, placed by longitude/latitude
function fallbackMap() {
  const ll = S.map(s => s.ll), la = ll.map(p => p[0]), lo = ll.map(p => p[1]);
  const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  mapEl.innerHTML = '<div class="fallmap">' + S.map((s, i) =>
    `<button type="button" aria-label="${esc(s.name)}" data-i="${i}" style="position:absolute;left:${6 + (s.ll[1] - o0) / (o1 - o0) * 88}%;top:${8 + (1 - (s.ll[0] - a0) / (a1 - a0)) * 86}%;background:none;border:0;padding:0">${pinHtml(s, i)}</button>`).join('') + '</div>';
  mapEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); b && openSpot(+b.dataset.i); });
  $('#mapAll').hidden = true; mapReady = true;
}
function loadLeaflet() {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
  const js = document.createElement('script'); js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  let done = false;
  const fail = () => { if (done) return; done = true; fallbackMap(); maybeDrop(); };
  js.onload = () => { if (done) return; done = true; try { initMap(); } catch (e) { mapEl.innerHTML = ''; fallbackMap(); } maybeDrop(); };
  js.onerror = fail; setTimeout(fail, 9000);
  document.head.appendChild(js);
}
let mapSeen = false;
const maybeDrop = () => { if (mapSeen && mapReady) dropPins(); };
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); loadLeaflet(); } }), { rootMargin: '900px 0px' }).observe(mapEl);
onView('#mapEl', () => { mapSeen = true; maybeDrop(); }, .35);

/* the rail under the map: every pin as a card */
$('#rail').innerHTML = S.map((s, i) => `
  <button class="spot" type="button" data-i="${i}">
    <img src="media/spots/${s.clip || s.k}.jpg" alt="" loading="lazy" width="360" height="640">
    <span class="bd"><span class="kind">${esc(s.kind)} · ${esc(s.area)}</span><h3>${esc(s.name)}</h3>
    ${s.v === 'yes' ? `<q>${esc(s.q[0].tag ? '#bighamzzzapproved' : s.q[0].t)}</q>` : '<q class="seen">Reviewed, no verdict</q>'}</span>
  </button>`).join('');
UI.rail($('#rail'), $('#dots'));
$('#rail').addEventListener('click', e => { const b = e.target.closest('.spot'); b && openSpot(+b.dataset.i, false, b); });

/* the card: his clip, his words, where it is */
const sh = UI.sheet($('#sheet'), { onClose: () => { const x = $('#sheet video'); x && x.pause(); $$('.pin.act').forEach(p => p.classList.remove('act')); } });
function openSpot(i, fromPin, from) {
  const s = S[i];
  if (map && !fromPin) map.flyTo(s.ll, Math.max(map.getZoom(), 14), { duration: RM() ? 0 : .7 });
  $$('.pin.act').forEach(p => p.classList.remove('act'));
  const pe = markers[i] && markers[i].getElement && markers[i].getElement(); pe && $('.pin', pe).classList.add('act');
  $('#sheet-h').textContent = s.name;
  const link = q => q.s === 'tt' ? tt(q.id) : igp(q.id);
  $('#sheet-body').innerHTML = `
    <div class="sv-wrap">
      <video class="sv" src="media/spots/${s.clip || s.k}.mp4" poster="media/spots/${s.clip || s.k}.jpg" muted playsinline loop ${RM() ? 'controls' : 'autoplay'} aria-label="5 seconds from his ${esc(s.name)} review"></video>
      ${s.v === 'yes' ? '<p class="stamp">BIG HAMZZZ APPROVED</p>' : ''}
    </div>
    <div class="sbody">
      <p class="meta">${esc(s.kind)} · ${esc(s.addr)}</p>
      ${s.note ? `<p class="note-x">${esc(s.note)}</p>` : ''}
      ${s.q.map(q => `<div class="quote${q.no ? ' no' : ''}">
        <span class="vtag ${q.no ? 'no' : s.v}">${q.no ? 'Not approved' : s.v === 'yes' ? 'Approved' : 'Reviewed'}</span>
        <p>${q.tag ? esc(q.t) : '\u201C' + esc(q.t) + '\u201D'}</p>
        <small>${q.s === 'tt' ? 'TikTok' : 'Instagram'}, ${esc(q.d)} · <a href="${link(q)}" target="_blank" rel="noopener">Watch it</a></small>
      </div>`).join('')}
      <p class="ctas"><a class="cta" href="${link(s.q[0])}" target="_blank" rel="noopener">Watch the full review</a><a class="cta ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + ', ' + s.addr)}" target="_blank" rel="noopener">Directions</a></p>
    </div>`;
  sh.open(from || (pe && $('.pin', pe)) || undefined);
}

/* ---------- 5. your spot in my captions, then a prefilled email ---------- */
const prev = $('#capPrev'), spotIn = $('#spot'), stampEl = $('#capStamp');
let capTimer = [];
const LINES = () => [
  [['WHAT', ''], ['UP', ''], ['EVERYBODY', 'g']],
  [["WE'RE", ''], ['CHECKING', ''], ['OUT', '']],
  ((spotIn.value.trim() || 'YOUR SPOT').toUpperCase().split(/\s+/).slice(0, 5)).map(w => [w, 'g'])
];
function playCaps() {
  capTimer.forEach(clearTimeout); capTimer = []; stampEl.classList.remove('on');
  const lines = LINES();
  const show = l => { prev.innerHTML = l.map((w, i) => `<span class="w${w[1] ? ' ' + w[1] : ''}" style="animation-delay:${RM() ? 0 : i * 110}ms">${esc(w[0])}</span>`).join(' '); };
  if (RM()) { show([...lines[1], ...lines[2]]); stampEl.classList.add('on'); return; }
  lines.forEach((l, i) => capTimer.push(setTimeout(() => show(l), i * 1000)));
  capTimer.push(setTimeout(() => stampEl.classList.add('on'), 2700));
}
let typeT;
spotIn.addEventListener('input', () => { clearTimeout(typeT); typeT = setTimeout(playCaps, 450); });
$('#replay').addEventListener('click', playCaps);
onView('.preview', playCaps, .4);

const mailto = (subject, lines) => 'mailto:' + C.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
$('#pitch').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), spot = (f.get('spot') || '').trim();
  if (!spot) { $('#err').textContent = 'Put your spot\'s name in first.'; spotIn.focus(); return; }
  $('#err').textContent = '';
  const body = [
    'Hey Hamzzz, business inquiry from your website.', '',
    'Spot: ' + spot,
    'What it is: ' + f.get('kind'),
    f.get('city') ? 'Where: ' + f.get('city') : '',
    f.get('try') ? 'What you should try: ' + f.get('try') : '',
    f.get('me') ? 'Me: ' + f.get('me') : '', ''
  ].filter((l, i, a) => l || a[i - 1]);
  location.href = mailto('Collab: ' + spot, body);
});
$('#mailClose').href = mailto('Got a spot for you', ['Hey Hamzzz,', '', 'You need to try: ', '']);

/* ---------- 6. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
