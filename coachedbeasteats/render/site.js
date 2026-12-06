/* Coach Beast Eats: his footage, his caption lettering, his six newest sit-downs as a drive across Lebanon. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM;
const fmt = n => n.toLocaleString('en-US');
const root = document.documentElement;
if (!RM() && 'IntersectionObserver' in window) root.classList.add('js-rv');

/* split text into caption words that pop in one by one, like his subtitles */
function words(el, text) {
  el.innerHTML = text.split(' ').map((w, i, a) => `<span class="w" style="--i:${i}">${UI.esc(w)}${i < a.length - 1 ? ' ' : ''}</span>`).join('');
}
const h1 = $('#hero-h');
words(h1, h1.textContent.trim());

/* 1. the opening: REC dot pops with sparks, letters rise and draw in white, fill, steam lifts off EATS, a shine, then the nav */
let introDone = false;
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#FFFFFF', strokeWidth: 7 },
  exit: 'split',
  handoff: { at: 1.85, dur: .5 },
  beats: [
    { type: 'pop', target: 'mark', at: 0, dur: .4, from: 0, over: 1.3 },
    { type: 'particles', from: 'mark', shape: 'spark', count: 14, color: ['#FCB900', '#E0393E', '#FFFFFF'], at: .12 },
    { type: 'rise', target: ['coach', 'beast', 'eats'], order: 'x', at: .08, dur: .5, stagger: .035, dy: 70 },
    { type: 'trace', target: ['coach', 'beast', 'eats'], order: 'x', at: .1, dur: .55, stagger: .03 },
    { type: 'fill', target: ['coach', 'beast', 'eats'], order: 'x', at: .62, stagger: .025 },
    { type: 'custom', at: .5, run(ctx, b) {
        const g = ctx.S.parts.dot.g;
        ctx.animate(g, [{ opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }], { at: b.at, dur: 1.0, ease: 'steps(1,end)' });
        return b.at + 1.0;
      } },
    { type: 'particles', from: 'eats', shape: 'steam', count: 9, color: '#FFFFFF', opacity: .3, at: 1.0, dur: .6 },
    { type: 'sweep', at: 1.3 }
  ],
  onDone: () => setTimeout(afterIntro, 0)
});

/* 2. hero: footage, live timecode and the place pill follow the cuts; headline words pop; counter rolls */
const vid = $('#heroVid'), tc = $('#tc'), here = $('#here');
const SEGS = ['Furn Obeid, Sin el Fil', 'Al Daouk Sweets, Beirut', 'Pizza Joe', "Anthony's Diner, Achrafieh", 'Msabki, Chtaura'];
let seg = 0;
function playSafe(v) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
function tick() {
  const t = vid.currentTime || 0, s = Math.floor(t), f = Math.floor((t - s) * 30);
  tc.textContent = '00:' + String(s).padStart(2, '0') + ':' + String(f).padStart(2, '0');
  const i = Math.min(SEGS.length - 1, Math.floor(t / 1.7));
  if (i !== seg) {
    seg = i; here.classList.add('swap');
    setTimeout(() => { $('em', here).textContent = SEGS[i]; here.classList.remove('swap'); }, 220);
  }
  if (!vid.paused) requestAnimationFrame(tick);
}
vid.addEventListener('play', () => requestAnimationFrame(tick));
if (RM()) { vid.removeAttribute('autoplay'); vid.pause(); }
function afterIntro() {
  if (introDone) return; introDone = true;
  h1.classList.add('go');
  if (!RM()) playSafe(vid);
}
if (sessionStorage.getItem('pr:coachedbeasteats') || /nointro/.test(location.search) || RM()) setTimeout(afterIntro, 50);
setTimeout(afterIntro, 4200);

function countUp(el, to, D = 1400) {
  if (RM()) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(to * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* 3. reveals with a fallback: IntersectionObserver, plus anything already on screen, plus a 3 s safety net */
const rvEls = $$('.rv');
if (root.classList.contains('js-rv')) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  rvEls.forEach(e => io.observe(e));
  const sweepIn = () => rvEls.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); });
  addEventListener('scroll', () => requestAnimationFrame(sweepIn), { passive: true });
  setTimeout(sweepIn, 300);
} else rvEls.forEach(e => e.classList.add('in'));
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { countUp(e.target, +e.target.dataset.count); cio.unobserve(e.target); }
}), { threshold: .4 });
$$('[data-count]').forEach(el => cio.observe(el));

/* 4. worth the drive: route stops, a deck of his real clips, and the verdict from his caption */
const deck = $('#deck'), route = $('#route');
deck.innerHTML = C.spots.map((s, i) => `
  <button type="button" class="rc" data-i="${i}" aria-label="${UI.esc(s.place)}, ${UI.esc(s.town)}">
    <img src="media/clips/${s.code}.jpg" alt="" width="360" height="640" loading="lazy">
    <video muted playsinline loop preload="none" data-src="media/clips/${s.code}.mp4" poster="media/clips/${s.code}.jpg"></video>
    <span class="tag">${fmt(s.views)} views</span>
    <span class="nm">${UI.esc(s.place)}</span>
  </button>`).join('');
route.innerHTML = '<i class="fill"></i><svg class="car" viewBox="0 0 24 20" aria-hidden="true"><path d="M3 12l2-6c.4-1.2 1.4-2 2.7-2h8.6c1.3 0 2.3.8 2.7 2l2 6v5h-3v-2H6v2H3z" fill="#FCB900" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7" cy="13" r="1.5" fill="#000"/><circle cx="17" cy="13" r="1.5" fill="#000"/></svg>' +
  C.spots.map((s, i) => `<button type="button" role="tab" aria-selected="false" data-i="${i}"><span>${UI.esc(s.stop)}</span></button>`).join('');
const cards = $$('.rc', deck), stops = $$('button', route), fill = $('.fill', route), car = $('.car', route);
let cur = -1, snapT = 0;
function placeCar(i) {
  const rb = route.getBoundingClientRect(), b0 = stops[0].getBoundingClientRect(), bi = stops[i].getBoundingClientRect();
  const x0 = b0.left + b0.width / 2 - rb.left, xi = bi.left + bi.width / 2 - rb.left;
  fill.style.left = x0 + 'px'; fill.style.width = (xi - x0) + 'px';
  car.style.left = xi + 'px';
  route.style.setProperty('--x0', x0 + 'px');
}
function show(i, scroll) {
  if (i === cur) return;
  cur = i;
  const s = C.spots[i];
  cards.forEach((c, j) => {
    const on = j === i, v = $('video', c);
    c.classList.toggle('on', on);
    if (on) { if (!v.src) v.src = v.dataset.src; if (!RM()) playSafe(v); } else if (v.src) v.pause();
  });
  stops.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.classList.toggle('past', j < i); });
  placeCar(i);
  if (scroll) { const c = cards[i]; deck.scrollTo({ left: c.offsetLeft - (deck.clientWidth - c.offsetWidth) / 2, behavior: RM() ? 'auto' : 'smooth' }); }
  const v = $('#verdict');
  v.classList.add('swap');
  setTimeout(() => {
    $('#vPlace').textContent = s.place;
    $('#vWhere').textContent = s.town + ' · ' + s.food + ' · ' + fmt(s.likes) + ' likes';
    words($('#vCap'), '"' + s.cap + '"');
    $('#vNote').textContent = s.ar ? 'Translated from his Arabic caption' : 'His caption';
    $('#vLink').href = 'https://www.instagram.com/p/' + s.code + '/';
    $('#vNext').textContent = i < C.spots.length - 1 ? 'Next stop: ' + C.spots[i + 1].stop : 'Back to Tripoli';
    v.classList.remove('swap');
    countUp($('#vViews'), s.views, 700);
  }, RM() ? 0 : 230);
}
function nearest() {
  const mid = deck.scrollLeft + deck.clientWidth / 2;
  let best = 0, bd = 1e9;
  cards.forEach((c, j) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = j; } });
  return best;
}
deck.addEventListener('scroll', () => { clearTimeout(snapT); snapT = setTimeout(() => show(nearest()), 90); }, { passive: true });
cards.forEach((c, j) => c.addEventListener('click', () => show(j, true)));
stops.forEach((b, j) => b.addEventListener('click', () => show(j, true)));
$('#vNext').addEventListener('click', () => show((cur + 1) % C.spots.length, true));
addEventListener('resize', () => { if (cur >= 0) placeCar(cur); });
const dio = new IntersectionObserver(es => es.forEach(e => {
  const v = cur >= 0 && $('video', cards[cur]);
  if (!v) return;
  if (e.isIntersecting && !RM()) playSafe(v); else v.pause();
}), { threshold: .25 });
dio.observe(deck);
requestAnimationFrame(() => show(0, true));

/* 5. numbers */
const max = Math.max(...C.spots.map(s => s.views));
const avg = Math.round(C.spots.reduce((a, s) => a + s.views, 0) / C.spots.length);
$('#avg').textContent = fmt(avg);
$('#bars').innerHTML = [...C.spots].sort((a, b) => b.views - a.views).map((s, i) => `<li><span class="p">${UI.esc(s.place)}</span><span class="t"><i style="--w:${(s.views / max * 100).toFixed(1)}%;--d:${i * .08}s"></i></span><span class="n">${fmt(s.views)}</span></li>`).join('');

/* 6. closer clip plays only on screen */
const cv = $('#closer .cv');
const kio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !RM()) { cv.preload = 'auto'; playSafe(cv); } else cv.pause(); }), { threshold: .2 });
kio.observe(cv);

/* 7. the collab take: three steps, a message, copy, then his Instagram DMs */
const form = $('#slate'), steps = $$('.step', form), nextB = $('#next'), backB = $('#back');
const data = { kind: '', want: [] };
let st = 0;
$$('.chips', form).forEach(g => {
  const multi = g.hasAttribute('data-multi'), field = g.dataset.field;
  g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (multi) {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      data[field] = $$('button', g).filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent);
    } else {
      $$('button', g).forEach(x => x.setAttribute('aria-checked', x === b));
      data[field] = b.textContent;
      if (field === 'kind' && st === 0) setTimeout(() => go(1), 260);
    }
    err(field, '');
  });
});
function val(n) { return (form.elements[n] && form.elements[n].value || '').trim(); }
function err(f, m) { const el = $(`[data-err="${f}"]`, form); if (el) el.textContent = m; }
form.addEventListener('input', e => { if (e.target.name) err(e.target.name, ''); });
function check(i) {
  let ok = true;
  if (i === 0 && !data.kind) { err('kind', 'Pick one so he knows what he is walking into.'); ok = false; }
  if (i === 1) {
    if (!data.want.length) { err('want', 'Pick at least one.'); ok = false; }
    if (!val('place')) { err('place', 'Add the name of the place.'); ok = false; }
  }
  if (i === 2) {
    if (!val('who')) { err('who', 'Add your name.'); ok = false; }
    if (val('reach').replace(/[^0-9a-z@]/gi, '').length < 4) { err('reach', 'Add a phone number or an Instagram handle.'); ok = false; }
  }
  return ok;
}
function message() {
  const lines = [
    'Hi Coach! I found your site and would love to have you over.',
    '',
    'We are: ' + data.kind,
    'Place: ' + val('place') + (val('town') ? ', ' + val('town') : ''),
    'We would like: ' + data.want.join(', '),
    'When: ' + val('when'),
    'My name: ' + val('who'),
    'Reach me: ' + val('reach')
  ];
  if (val('note')) lines.push('Note: ' + val('note'));
  return lines.join('\n');
}
function go(i) {
  const back = i < st;
  steps[st].hidden = true;
  st = i;
  const s = steps[st];
  s.hidden = false;
  s.classList.remove('enter', 'back'); void s.offsetWidth;
  if (!RM()) { s.classList.add('enter'); if (back) s.classList.add('back'); }
  if (st === 3) $('#msg').textContent = message();
  $('#progbar').style.setProperty('--p', ((st + 1) / 4 * 100) + '%');
  $('#progtc').textContent = st < 3 ? 'TAKE ' + (st + 1) + ' / 3' : 'READY TO SEND';
  backB.hidden = st === 0;
  nextB.hidden = st === 3;
  nextB.textContent = st === 2 ? 'Write my message' : 'Next';
  const f = s.querySelector('input,button'); if (f && st > 0) f.focus({ preventScroll: true });
}
nextB.addEventListener('click', () => { if (check(st)) go(st + 1); });
backB.addEventListener('click', () => go(st - 1));
form.addEventListener('submit', e => e.preventDefault());
function copy(t) {
  try {
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
    const ok = document.execCommand('copy'); ta.remove();
    if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {});
    return ok || !!navigator.clipboard;
  } catch (e) { return false; }
}
$('#send').addEventListener('click', () => {
  const ok = copy(message());
  $('#hint').textContent = ok ? 'Copied. His chat is opening: paste the message and send it.' : 'Long-press the message above to copy it, then paste it in his chat.';
  UI.toast(ok ? 'Message copied' : 'Copy the message above');
});

/* 8. page machinery */
UI.bar($('.bar'), '.hero .acts, #closer, footer, #collab');
