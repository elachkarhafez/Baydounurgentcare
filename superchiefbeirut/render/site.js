/* Superchief: their bio line "Pour–Sizzle–Spin" is a record with three tracks. Tap a track (or its groove) and the
   tonearm swings its headshell onto that groove, the record spins and the track's shots come up underneath. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const state = { track: null, introDone: false, seen: false, dropped: false, vis: false };
const SVGNS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.append(n); return n; };

/* 1. the opening: the saucer draws itself and fills, the rim lines pop on, the beam drops out of it in strokes with a few
   sparks falling through it, SUPERCHIEF lands letter by letter, a light sweeps, and the logo floats up into the page */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#161412', strokeWidth: 7 },
  exit: 'lift',
  handoff: { at: 1.68, dur: .44 },
  beats: [
    { type: 'trace', target: 'saucer', at: 0, dur: .62 },
    { type: 'fill', target: 'saucer', at: .46, dur: .28 },
    { type: 'pop', target: ['rim1', 'rim2', 'rim3', 'rim4'], at: .5, dur: .26, stagger: .05, from: 0, over: 1.3 },
    { type: 'rise', target: 'beam', at: .72, dur: .34, stagger: .05, dy: -90, order: 'x' },
    { type: 'particles', from: 'beam', shape: 'star', count: 16, color: ['#ee4b3a', '#9e79d8', '#9c4220'], angle: 90, spread: 50, speed: 320, gravity: 300, size: 30, life: .55, at: .82, dur: .25, seed: 4 },
    { type: 'rise', target: 'word', at: .9, dur: .4, stagger: .045, dy: 140 },
    { type: 'sweep', at: 1.42, dur: .34 }
  ],
  onDone: () => { sign.classList.add('hover'); state.introDone = true; maybeDrop(); }
});

/* 2. the record: grooves, the gaps between tracks, the UFO on the label, tap targets per groove */
const deck = $('#deck'), tt = $('.tt', deck), CX = 180, CY = 200;
const BANDS = { pour: [145, 28], sizzle: [115, 28], spin: [80, 38] };
const g = $('.grooves', tt);
for (let r = 60; r <= 158; r += 2.6) mk('circle', { cx: CX, cy: CY, r: r.toFixed(1) }, g);
[130, 100, 158].forEach(r => mk('circle', { cx: CX, cy: CY, r, class: 'gap' }, g));
const lab = $('.label-logo', tt);
lab.setAttribute('transform', `translate(${CX} ${CY - 2}) scale(.062) translate(-802 -478)`);
LOGO.parts.filter(p => p.group === 'mark' || p.group === 'beam' || /^(saucer|rim|beam)/.test(p.id)).forEach(p => mk('path', { d: p.d }, lab));
const bands = $('.bands', tt);
C.tracks.forEach(t => {
  const [r, w] = BANDS[t.id], c = mk('circle', { cx: CX, cy: CY, r, 'stroke-width': w, 'data-t': t.id }, bands);
  const tl = mk('title', {}, c); tl.textContent = t.no + ' ' + t.name;
});

/* the tonearm: solve the swing that puts the stylus (end of the headshell) on each groove */
const PIV = [352, 50], TIP = [336 - 30 * Math.sin(18 * Math.PI / 180), 272 + 30 * Math.cos(18 * Math.PI / 180)];
const tipAt = a => { const s = Math.sin(a), c = Math.cos(a), x = TIP[0] - PIV[0], y = TIP[1] - PIV[1]; return [PIV[0] + x * c - y * s, PIV[1] + x * s + y * c]; };
const angleFor = r => { let lo = 0, hi = Math.PI / 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = tipAt(m); Math.hypot(p[0] - CX, p[1] - CY) > r ? lo = m : hi = m; } return lo * 180 / Math.PI; };
const ANG = {}; C.tracks.forEach(t => { ANG[t.id] = angleFor(BANDS[t.id][0]); });
const arm = $('.arm', tt);

/* track buttons + one rail per track */
const list = $('.tracks', deck), rails = $('.rails', deck), now = $('.nowline', deck);
list.innerHTML = C.tracks.map(t => `<li><button type="button" role="tab" id="tab-${t.id}" data-t="${t.id}" aria-selected="false" aria-controls="rail-${t.id}"><small>${t.no}</small>${esc(t.name)}</button></li>`).join('');
rails.innerHTML = C.tracks.map(t => `<div class="trk" id="rail-${t.id}" role="tabpanel" aria-labelledby="tab-${t.id}" hidden>
  <ul class="rail">${t.shots.map(([src, cap, code, alt, extra], i) => {
    const acct = extra && extra !== 'shortrib' ? extra : C.ig;
    const media = extra === 'shortrib'
      ? `<video src="media/shortrib.mp4" poster="media/${src}.webp" muted loop playsinline preload="none" aria-label="${esc(alt)}"></video>`
      : `<img src="media/${src}.webp" alt="${esc(alt)}" loading="lazy" width="480" height="640">`;
    return `<li class="shot" style="--d:${Math.min(i, 3) * .07}s"><div class="ph">${media}</div><p>${esc(cap)}<a href="https://www.instagram.com/p/${code}/" target="_blank" rel="noopener">@${acct}</a></p></li>`;
  }).join('')}</ul><div class="dots"></div></div>`).join('');
$$('.trk', rails).forEach(w => UI.rail($('.rail', w), $('.dots', w)));

const vid = $('video', rails);
function syncVideo() {
  if (!vid) return;
  const on = state.track === 'sizzle' && state.vis && !UI.RM();
  if (on) vid.play().catch(() => {}); else vid.pause();
}
function spin() { deck.classList.toggle('playing', !!state.dropped && state.vis && !UI.RM()); syncVideo(); }

function pick(id, drop = true) {
  const t = C.tracks.find(x => x.id === id); if (!t) return;
  state.track = id; deck.dataset.track = id;
  $$('button', list).forEach(b => { const on = b.dataset.t === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  $$('circle', bands).forEach(c => c.classList.toggle('on', c.dataset.t === id));
  $$('.trk', rails).forEach(w => {
    const on = w.id === 'rail-' + id, r = $('.rail', w);
    w.hidden = !on; r.classList.remove('show');
    if (on) { r.scrollLeft = 0; requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('show'))); }
  });
  dispatchEvent(new Event('resize'));
  if (drop) { state.dropped = true; arm.style.rotate = ANG[id].toFixed(2) + 'deg'; }
  now.innerHTML = drop ? `Now playing <b>${t.no} ${esc(t.name)}</b>. ${esc(t.line)}` : 'Tap a track and the needle drops on it.';
  spin();
}
list.addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) pick(b.dataset.t); });
list.addEventListener('keydown', e => {
  const ids = C.tracks.map(t => t.id), i = ids.indexOf(state.track), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (d) { e.preventDefault(); const n = ids[(i + d + ids.length) % ids.length]; pick(n); $('#tab-' + n).focus(); }
});
bands.addEventListener('click', e => { const c = e.target.closest('circle[data-t]'); if (c) pick(c.dataset.t); });

/* start on Pour with the arm resting; the needle drops by itself once the deck is in view */
pick('pour', false);
function maybeDrop() {
  if (state.dropped || !state.introDone || !state.seen) return;
  setTimeout(() => { if (!state.dropped) pick(state.track || 'pour'); }, 350);
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(es => es.forEach(e => {
    state.vis = e.isIntersecting;
    if (e.isIntersecting && e.intersectionRatio > .3) { state.seen = true; maybeDrop(); }
    spin();
  }), { threshold: [0, .3, .6] }).observe($('.turntable', deck));
} else { state.vis = state.seen = true; }
setTimeout(() => { state.introDone = true; maybeDrop(); }, 3200);

/* 3. book a table: WhatsApp only, as their bio says */
const form = $('#bookform'), out = $('.msg', form), send = $('#sendwa');
const beirutToday = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz }).format(new Date());
form.day.value = beirutToday; form.day.min = beirutToday;
let guests = 2;
const nice = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return d; } };
const ampm = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const s = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + s; };
function compose() {
  const f = form, lines = ['Hi Superchief! I\'d like to book a table.', '', 'For: ' + f.for.value, 'Guests: ' + guests];
  if (f.day.value) lines.push('Day: ' + nice(f.day.value));
  if (f.time.value) lines.push('Time: ' + ampm(f.time.value));
  if (f.who.value.trim()) lines.push('Name: ' + f.who.value.trim());
  if (f.note.value.trim()) lines.push('Note: ' + f.note.value.trim());
  const msg = lines.join('\n');
  out.textContent = msg;
  send.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
}
form.addEventListener('input', compose);
form.addEventListener('change', compose);
form.addEventListener('click', e => {
  const b = e.target.closest('[data-step]'); if (!b) return;
  guests = Math.max(1, Math.min(30, guests + Number(b.dataset.step)));
  form.guests.value = guests; compose();
});
form.addEventListener('submit', e => e.preventDefault());
compose();

/* 4. facts into the page; the quick "Book on WhatsApp" buttons open the chat straight away */
const hi = encodeURIComponent('Hi Superchief! I\'d like to book a table.');
$$('[data-wa]').forEach(a => { a.href = `https://wa.me/${C.whatsapp}?text=${hi}`; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-area]').forEach(s => { s.textContent = C.area; });
$$('[data-phone]').forEach(s => { s.textContent = C.phoneLabel; });

/* 5. page machinery; in-page links scroll smoothly in JS (not CSS) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
});
UI.rail($('#home-rail'), $('#home-dots'));
UI.bar($('.bar'), '#book, #closer, footer');
UI.reveal();
