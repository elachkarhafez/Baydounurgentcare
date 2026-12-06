/* Uncle Mike. The engine (window.Prime) gives machinery; the box, the hunger question and the choreography are this site's. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM;
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);

/* state the intro's onDone uses (on a second visit onDone fires straight away) */
const reel = $('#reel'), shots = $$('#reel img'), cap = $('#reel-cap'), ticks = $('#reel-ticks');
const caps = ['Hot off the tray', 'The box, opened', 'A tender, straight from the fryer'];
let shot = 0, reelTimer = null;

/* 1. the opening, on white like their own logo file:
   the comb is a flame, so it draws, catches and flickers while fryer sparks jump off it; the eyes narrow in,
   the beak and wattle pop, UNCLE MIKE rises letter by letter like the print on the box, breading crumbs fall,
   a shine crosses, and the curtain splits like the box flaps opening while the logo lands on the lid sticker. */
function flame(ctx, b) {
  const comb = ['combOut', 'combIn'].map(id => ctx.S.parts[id] && ctx.S.parts[id].g).filter(Boolean);
  comb.forEach((g, k) => {
    g.style.transformOrigin = '50% 100%';
    ctx.animate(g, [
      { transform: 'scale(1,1) skewX(0deg)' }, { transform: 'scale(.97,1.09) skewX(-3deg)' },
      { transform: 'scale(1.02,.95) skewX(2deg)' }, { transform: 'scale(.98,1.06) skewX(-1.5deg)' },
      { transform: 'scale(1,1) skewX(0deg)' }
    ], { at: b.at + k * .06, dur: .95, ease: 'ease-in-out' });
  });
  return b.at + 1.01;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 7, strokeColor: '#1D1D1F' },
  exit: 'split',
  handoff: { at: 1.7, dur: .45 },
  beats: [
    { type: 'trace', target: 'comb', at: 0, dur: .55, stagger: .08 },
    { type: 'fill', target: 'comb', at: .42, dur: .3 },
    { type: 'custom', at: .55, run: flame },
    { type: 'particles', from: 'comb', shape: 'spark', count: 16, color: ['#F6C336', '#F6931E', '#EB2824'], angle: -90, spread: 80, speed: 420, gravity: 500, size: 16, life: .7, at: .5, dur: .5, seed: 3 },
    { type: 'pop', target: 'eyes', at: .6, stagger: .06, from: .4 },
    { type: 'pop', target: 'lids', at: .74, stagger: .06, from: .4 },
    { type: 'pop', target: 'beak', at: .84, stagger: .04, from: .3 },
    { type: 'pop', target: 'wattle', at: .9, stagger: .05, from: .3 },
    { type: 'rise', target: 'word', at: .94, stagger: .045, dy: 130, dur: .4 },
    { type: 'particles', from: 'word', shape: 'crumb', count: 18, color: ['#F6931E', '#F6C336', '#BF7A02'], angle: 90, spread: 120, speed: 160, gravity: 700, size: 13, life: .8, at: 1.22, dur: .35, seed: 9 },
    { type: 'sweep', at: 1.32, dur: .38 }
  ],
  onDone: () => startReel()
});

/* 2. hand-offs: WhatsApp and phone from the bio, the map search, their socials */
$$('[data-wa]').forEach(a => { a.href = wa(C.hello); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$$('[data-tt]').forEach(a => { a.href = 'https://www.tiktok.com/@' + C.tiktok; });

/* 3. the lid reel: three of their photos taking turns */
ticks.innerHTML = shots.map((_, i) => `<button type="button" aria-label="Photo ${i + 1} of ${shots.length}"></button>`).join('');
const tickBtns = [...ticks.children];
function show(i) {
  shot = (i + shots.length) % shots.length;
  shots.forEach((im, j) => {
    if (j === shot) { im.classList.remove('is-on'); void im.offsetWidth; im.classList.add('is-on'); im.loading = 'eager'; }
    else im.classList.remove('is-on');
  });
  tickBtns.forEach((b, j) => b.classList.toggle('is-on', j === shot));
  cap.textContent = caps[shot];
}
function startReel() {
  if (reelTimer || RM()) return;
  reelTimer = setInterval(() => { if (!document.hidden) show(shot + 1); }, 3800);
}
tickBtns.forEach((b, i) => b.addEventListener('click', () => { clearInterval(reelTimer); reelTimer = null; show(i); startReel(); }));
show(0);

/* 4. how hungry are you? Their videos keep asking it, so the page asks it too */
const seg = $('#seg'), photo = $('#pick-photo');
seg.innerHTML = '<span class="thumb" aria-hidden="true"></span>' +
  C.hungry.map(h => `<button type="button" data-h="${h.id}" aria-pressed="false">${h.label}</button>`).join('');
const thumb = $('.thumb', seg), segBtns = $$('button', seg);
C.hungry.forEach(h => { const im = new Image(); im.src = h.img; });
let cur = -1;
function pick(i, first) {
  if (i === cur) return;
  cur = i; const h = C.hungry[i];
  segBtns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  thumb.style.translate = (i * 100) + '% 0';
  const msg = `Hi Uncle Mike! ${h.mood}. I'd like ${h.ask}.`;
  $('#pick-from').textContent = h.from;
  $('#pick-line').textContent = h.line;
  $('#pick-msg').textContent = msg;
  const btn = $('#pick-wa'); btn.href = wa(msg); btn.target = '_blank'; btn.rel = 'noopener';
  const next = new Image();
  next.src = h.img; next.alt = h.alt; next.width = 720; next.height = 900; next.decoding = 'async';
  const old = $$('img', photo);
  if (first || RM() || !old.length) { photo.replaceChildren(next); return; }
  next.className = 'land';
  photo.insertBefore(next, photo.firstChild);
  old.forEach(o => {
    o.classList.add('lift');
    o.addEventListener('animationend', () => o.remove(), { once: true });
    setTimeout(() => o.remove(), 900);
  });
}
segBtns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
seg.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!d) return;
  e.preventDefault(); const n = (cur + d + segBtns.length) % segBtns.length; pick(n); segBtns[n].focus();
});
pick(1, true);

/* 5. open now, in Beirut time */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* 6. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href'); if (t.length < 2 || a.hasAttribute('data-wa') || a.hasAttribute('data-call')) return;
  const el = document.querySelector(t); if (!el) return;
  e.preventDefault(); el.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
}));
