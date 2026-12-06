/* Coach Beast Eats: the page is his viewfinder. REC dot from his bio, his reels as the footage, the collab as the take. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM;
const fmt = n => n.toLocaleString('en-US');

/* 1. the opening: REC dot pops and blinks, the letters draw then fill, a light sweep, then it lands in the nav */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#11181F', strokeWidth: 8 },
  exit: 'lift',
  handoff: { at: 1.75, dur: .5 },
  beats: [
    { type: 'pop', target: 'mark', at: 0, dur: .4, from: 0, over: 1.25 },
    { type: 'particles', from: 'mark', shape: 'dot', count: 12, color: ['#E0393E', '#11181F'], at: .18, spread: 360, life: .7 },
    { type: 'custom', at: .45, run(ctx, b) {
        const g = ctx.S.parts.dot.g;
        ctx.animate(g, [{ opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }], { at: b.at, dur: 1.0, ease: 'steps(1,end)' });
        return b.at + 1.0;
      } },
    { type: 'trace', target: ['coach', 'beast', 'eats'], order: 'x', at: .15, dur: .62, stagger: .028 },
    { type: 'fill', target: ['coach', 'beast', 'eats'], order: 'x', at: .72, stagger: .022 },
    { type: 'sweep', at: 1.3 }
  ],
  onDone: () => startHero()
});

/* 2. hero: the reel montage plays inside the viewfinder, timecode and place follow the clip */
const vid = $('#heroVid'), tc = $('#tc'), cap = $('#vfcap');
const SEGS = ['Furn Obeid, Sin el Fil', 'Al Daouk Sweets, Beirut', 'Pizza Joe', "Anthony's Diner, Achrafieh", 'Msabki, Chtaura'];
let seg = -1, started = false;
function startHero() {
  if (started) return; started = true;
  if (RM()) { vid.pause(); vid.removeAttribute('autoplay'); return; }
  const p = vid.play(); if (p && p.catch) p.catch(() => {});
}
function tick() {
  const t = vid.currentTime || 0;
  const s = Math.floor(t), f = Math.floor((t - s) * 30);
  tc.textContent = '00:' + String(s).padStart(2, '0') + ':' + String(f).padStart(2, '0');
  const i = Math.min(SEGS.length - 1, Math.floor(t / 1.7));
  if (i !== seg) {
    seg = i; cap.classList.add('swap');
    setTimeout(() => { cap.textContent = SEGS[i]; cap.classList.remove('swap'); }, 200);
  }
  if (!vid.paused) requestAnimationFrame(tick);
}
vid.addEventListener('play', () => requestAnimationFrame(tick));
const vio = new IntersectionObserver(es => es.forEach(e => {
  if (!started || RM()) return;
  if (e.isIntersecting) { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } else vid.pause();
}), { threshold: .2 });
vio.observe(vid);
if (RM()) { vid.pause(); }
if (sessionStorage.getItem('pr:coachedbeasteats') || /nointro/.test(location.search)) startHero();
setTimeout(startHero, 4200);

/* 3. spots rail from his six newest reels; stills turn from black and white to colour as they come into view */
$('#rail').innerHTML = C.spots.map((s, i) => `
  <a class="card" href="https://www.instagram.com/p/${s.code}/" target="_blank" rel="noopener" data-reveal style="--d:${i * .06}s">
    <div class="ph"><img src="media/spots/${s.code}.webp" alt="${UI.esc(s.place)} reel still: ${UI.esc(s.food)}" width="540" height="720" loading="lazy"><span class="vw">${fmt(s.views)} views</span></div>
    <h3>${UI.esc(s.place)}</h3>
    <p class="where">${UI.esc(s.town)} · ${UI.esc(s.food)}</p>
    <p class="cap">"${UI.esc(s.cap)}"${s.ar ? '<small>Translated from his Arabic caption</small>' : ''}</p>
  </a>`).join('');
UI.rail($('#rail'), $('#dots'));
const cio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in-view', e.intersectionRatio > .6)), { threshold: [0, .6, 1] });
$$('#rail .card').forEach(c => cio.observe(c));

/* 4. numbers: count up once, views bars grow from the real reel numbers */
const max = Math.max(...C.spots.map(s => s.views));
const avg = Math.round(C.spots.reduce((a, s) => a + s.views, 0) / C.spots.length);
$('#avg').textContent = fmt(avg);
$('#bars').innerHTML = C.spots.map((s, i) => `<li><span class="p">${UI.esc(s.place)}</span><span class="t"><i style="--w:${(s.views / max * 100).toFixed(1)}%;--d:${i * .08}s"></i></span><span class="n">${fmt(s.views)}</span></li>`).join('');
function countUp(el) {
  const to = +el.dataset.count;
  if (RM()) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), D = 1300;
  const step = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(to * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const nio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); nio.unobserve(e.target); } }), { threshold: .5 });
$$('[data-count]').forEach(el => nio.observe(el));

/* 5. the collab take: three steps, a message, copy, then his Instagram DMs */
const form = $('#slate'), steps = $$('.step', form), nextB = $('#next'), backB = $('#back');
const data = { kind: '', want: [] };
let cur = 0;
$$('.chips', form).forEach(g => {
  const multi = g.hasAttribute('data-multi'), field = g.dataset.field;
  g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (multi) {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      data[field] = $$('button', g).filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent);
    } else {
      $$('button', g).forEach(x => x.setAttribute('aria-checked', x === b));
      data[field] = b.textContent;
      if (field === 'kind' && cur === 0) setTimeout(() => go(1), 260);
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
  const back = i < cur;
  steps[cur].hidden = true;
  cur = i;
  const s = steps[cur];
  s.hidden = false;
  s.classList.remove('enter', 'back'); void s.offsetWidth;
  if (!RM()) s.classList.add('enter'); if (back) s.classList.add('back');
  if (cur === 3) $('#msg').textContent = message();
  form.style.setProperty('--p', ((Math.min(cur, 3) + 1) / 4 * 100) + '%');
  $('#progbar').style.setProperty('--p', ((cur + 1) / 4 * 100) + '%');
  $('#progtc').textContent = cur < 3 ? 'TAKE ' + (cur + 1) + ' / 3' : 'READY TO SEND';
  backB.hidden = cur === 0;
  nextB.hidden = cur === 3;
  nextB.textContent = cur === 2 ? 'Write my message' : 'Next';
  const f = s.querySelector('input,button'); if (f && cur > 0) f.focus({ preventScroll: true });
}
nextB.addEventListener('click', () => { if (check(cur)) go(cur + 1); });
backB.addEventListener('click', () => go(cur - 1));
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
$('#progbar').style.setProperty('--p', '25%');

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer, #collab');
UI.reveal();
