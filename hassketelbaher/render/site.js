/* Hassket El Baher: the page is a fish read head to tail. The engine gives the plumbing; the bone, the beats and the copy are this site's. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the menu as their fishbone */
const B = C.bones, segs = $$('#bone .seg'), btnHost = $('.bonebtns'), seen = new Set();
let cur = 0, demoDone = false;
const money = v => '$' + (v % 1 ? v.toFixed(2) : v);
B.forEach((b, i) => {
  const t = document.createElement('button');
  t.type = 'button'; t.setAttribute('role', 'tab'); t.id = 'bone-tab-' + i;
  t.setAttribute('aria-controls', 'card');
  t.setAttribute('aria-label', b.name + (i === 0 ? ' (the head)' : i === B.length - 1 ? ' (the tail)' : ''));
  t.addEventListener('click', () => show(i, true));
  btnHost.appendChild(t);
});
const tabs = $$('button', btnHost);
function show(i, user) {
  cur = Math.max(0, Math.min(B.length - 1, i)); seen.add(cur);
  const b = B[cur];
  segs.forEach((s, k) => { s.classList.toggle('on', k === cur); s.classList.toggle('seen', seen.has(k)); s.classList.remove('lit'); });
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur); t.tabIndex = k === cur ? 0 : -1; });
  $('#card').setAttribute('aria-labelledby', 'bone-tab-' + cur);
  $('#card-h').textContent = b.name;
  $('#card-note').textContent = b.note || '';
  $('#where').textContent = (cur === 0 ? 'The head' : cur === B.length - 1 ? 'The tail' : 'Bone ' + (cur + 1) + ' of ' + B.length);
  $('#card-rows').innerHTML = b.items.map(([n, p, s], k) => `<li style="--n:${k}"><span>${UI.esc ? UI.esc(n) : n}${s ? '<i class="chili" role="img" aria-label="spicy"></i>' : ''}</span>${p != null ? `<b>${money(p)}</b>` : (b.id === 'fresh' ? '<small>ask for today’s</small>' : '')}</li>`).join('');
  const fig = $('#card-fig'), grid = $('.cardgrid');
  if (b.photo) {
    const im = $('#card-img'); im.src = b.photo[0]; im.width = b.photo[1]; im.height = b.photo[2]; im.alt = b.photo[3];
    $('#card-cap').textContent = b.photo[4]; fig.hidden = false; fig.classList.toggle('small', !!b.small);
  } else fig.hidden = true;
  grid.classList.toggle('has-fig', !!b.photo && !b.small);
  $$('.step').forEach(s => s.disabled = (+s.dataset.step < 0 ? cur === 0 : cur === B.length - 1));
  if (user) demoDone = true;
}
$$('.step').forEach(s => s.addEventListener('click', () => show(cur + +s.dataset.step, true)));
btnHost.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); show(cur + d, true); tabs[cur].focus(); }
});
/* swipe the card toward the tail or the head */
(() => {
  const card = $('#card'); let x0 = null, y0 = 0;
  card.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  card.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) show(cur + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
})();
show(0);
/* the bone shows itself once: a ripple from head to tail the first time it is on screen */
if (!still && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    segs.forEach((s, k) => setTimeout(() => { if (!demoDone) { s.classList.add('lit'); setTimeout(() => s.classList.remove('lit'), 260); } }, 350 + k * 95));
  }, { threshold: .6 });
  io.observe($('#bone'));
}

/* 2. facts into the page */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-wa]').forEach(a => { a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Hi Hassket El Baher, I would like to book a table.'); });
/* smooth scrolling only for in-page links */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
  if (!t) return; e.preventDefault();
  window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 64, behavior: still ? 'auto' : 'smooth' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();

/* 3. the opening: the bone is drawn like a line being cast, bubbles come up off it, the fish flicks once, البحر rises under it */
function flick(ctx, b) {
  ['bone', 'crown', 'hook'].forEach(id => {
    const g = ctx.S.parts[id] && ctx.S.parts[id].g; if (!g) return;
    ctx.animate(g, [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(-14px,0) rotate(-2.2deg)' }, { transform: 'translate(10px,0) rotate(1.4deg)' }, { transform: 'translate(0,0) rotate(0deg)' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.1,.3,1)' });
  });
  return b.at + b.dur;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 5, strokeColor: '#fff' },
  exit: 'lift',
  handoff: { at: 1.67, dur: .5 },
  beats: [
    { type: 'trace', target: 'bone', at: 0, dur: .8, ease: 'cubic-bezier(.5,0,.2,1)' },
    { type: 'trace', target: ['hook', 'crown'], at: .42, dur: .34, stagger: .12 },
    { type: 'fill', target: 'mark', at: .72, dur: .28, stagger: .05 },
    { type: 'particles', from: 'bone', shape: 'bubble', count: 14, color: ['#ffffff', '#C0D6E5'], angle: -90, spread: 50, speed: 120, gravity: -40, size: 12, life: .9, at: .7, dur: .7, opacity: .8, seed: 7 },
    { type: 'rise', target: 'sub', at: .95, stagger: .07, dur: .32, dy: 60, order: 'reverse' },
    { type: 'custom', at: 1.22, dur: .46, run: flick },
    { type: 'sweep', at: 1.3, dur: .4 }
  ]
});
