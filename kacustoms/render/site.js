/* K&A Customs. The page is their bay: the hex LED ceiling lights the work, and the finishes go on like vinyl. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM();
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const hexPts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');

/* ---------- 1. the opening: the shop lights come on, the ring draws, the car drives in, K&A rises, Customs writes itself ---------- */
const sign = $('#sign');
let ceilingStart = () => {};
Sign.intro(sign, LOGO, {
  mount: { label: 'K&A Customs', glow: false, strokeWidth: 5 },
  exit: 'lift',
  handoff: { at: 2.0, dur: .5 },
  stageWidth: Math.min(innerWidth * .7, 380),
  beats: [
    { type: 'custom', at: 0, run: c => { // the hex LED ceiling over the curtain flickers on, cell by cell
      const ov = document.querySelector('.pr-ov'); if (!ov) return 0;
      const W = innerWidth, H = Math.round(innerHeight * .36), r = W < 600 ? 30 : 46;
      const s = mk('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' });
      s.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;overflow:visible';
      const g1 = mk('g', { fill: 'none', stroke: '#fff', 'stroke-width': 7, opacity: .35, style: 'filter:blur(6px)' }, s);
      const g2 = mk('g', { fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, s);
      const dx = r * 1.5, dy = r * Math.sqrt(3), cells = [];
      for (let i = -1; i * dx < W + r; i++) for (let j = -1; j * dy < H; j++) {
        const cx = i * dx, cy = j * dy + (i % 2 ? dy / 2 : 0);
        const ex = (cx - W / 2) / (W * .48), ey = (cy - H * .25) / (H * .7);
        if (ex * ex + ey * ey > 1) continue;
        cells.push(mk('polygon', { points: hexPts(cx, cy, r * .96) }, g1), mk('polygon', { points: hexPts(cx, cy, r * .96) }, g2));
      }
      ov.appendChild(s); c.temp(s);
      for (let k = 0; k < cells.length; k += 2) {
        const at = .02 + Math.random() * .75;
        [cells[k], cells[k + 1]].forEach(n => c.animate(n, [{ opacity: 0 }, { opacity: .9, offset: .2 }, { opacity: .1, offset: .35 }, { opacity: 1, offset: .55 }, { opacity: .4, offset: .7 }, { opacity: 1 }], { at, dur: .32, ease: 'linear' }));
      }
      c.animate(s, [{ opacity: 1 }, { opacity: 0 }], { at: 2.0, dur: .35 });
      return 1.0;
    } },
    { type: 'pop', target: 'disc', at: .05, dur: .5, from: .82, over: 1.03 },
    { type: 'trace', target: 'ring', at: .12, dur: .65 },
    { type: 'fill', target: 'ring', at: .62, dur: .3 },
    { type: 'custom', at: .42, run: c => { // the gold car drives in from the left and settles
      c.pick('car').forEach(x => c.animate(x.g, [
        { opacity: 0, translate: '-520px 0px' }, { opacity: 1, translate: '14px 0px', offset: .78 }, { opacity: 1, translate: '0px 0px' }
      ], { at: .42, dur: .72, ease: 'cubic-bezier(.2,.75,.25,1)' }));
      return 1.14;
    } },
    { type: 'particles', from: [345, 232], shape: 'dot', count: 14, color: ['#D2C194', '#BDA068', '#786D58'], at: .55, dur: .45, angle: 180, spread: 40, speed: 260, gravity: 40, size: 7, life: .55 },
    { type: 'rise', target: 'K', at: .8, dur: .5, dy: 70 },
    { type: 'rise', target: ['amp', 'amph1', 'amph2'], at: .9, dur: .5, dy: 70, stagger: 0 },
    { type: 'rise', target: ['A', 'Ah'], at: 1.0, dur: .5, dy: 70, stagger: 0 },
    { type: 'trace', target: ['C', 'us', 't', 'ms'], at: 1.12, dur: .42, stagger: .1, order: 'x' },
    { type: 'fill', target: ['C', 'us', 't', 'ms'], at: 1.42, dur: .3, stagger: .07, order: 'x' },
    { type: 'fill', target: 'th', at: 1.6, dur: .2 },
    { type: 'sweep', at: 1.62, dur: .55 },
    { type: 'particles', from: 'ring', shape: 'star', count: 12, color: ['#D2C194', '#FFFFFF'], at: 1.7, dur: .3, speed: 240, gravity: 120, size: 16, life: .7 }
  ],
  onDone: () => ceilingStart()
});

/* ---------- 2. the hex ceilings on the page ---------- */
const ceilings = $$('[data-ceiling]').map(svg => {
  let cells = [], lit = false;
  function build() {
    const W = svg.clientWidth || innerWidth, H = svg.clientHeight || 64, r = W < 600 ? 19 : 28;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.textContent = '';
    const g1 = mk('g', { class: 'glows' }, svg), g2 = mk('g', {}, svg);
    const dx = r * 1.5, dy = r * Math.sqrt(3); cells = [];
    for (let i = -1; i * dx < W + r; i++) for (let j = -1; j * dy < H + r; j++) {
      const cx = i * dx, cy = j * dy + (i % 2 ? dy / 2 : 0);
      if (cy > H - r * .2) continue;
      const ex = (cx - W / 2) / (W * (W < 600 ? .62 : .42)), ey = cy / (H * 1.05), inC = ex * ex + ey * ey < 1;
      const a = mk('polygon', { points: hexPts(cx, cy, r * .95), class: 'hx glow' }, g1), b = mk('polygon', { points: hexPts(cx, cy, r * .95), class: 'hx' }, g2);
      cells.push({ els: [a, b], inC });
    }
    if (lit) cells.forEach(c => c.inC && c.els.forEach(e => e.classList.add('on')));
  }
  function light() {
    if (lit) return; lit = true;
    cells.forEach(c => {
      if (!c.inC) return;
      if (RM) return c.els.forEach(e => e.classList.add('on'));
      const t = Math.random() * 900, set = v => c.els.forEach(e => e.classList.toggle('on', v));
      setTimeout(() => set(true), t); setTimeout(() => set(false), t + 70); setTimeout(() => set(true), t + 150);
    });
  }
  build();
  let rw = svg.clientWidth; addEventListener('resize', () => { if (svg.clientWidth !== rw) { rw = svg.clientWidth; build(); } });
  return { svg, light };
});
const heroCeil = ceilings[0];
const io0 = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const c = ceilings.find(c => c.svg === e.target);
  if (c === heroCeil && document.documentElement.classList.contains('pr-intro')) return;
  c && c.light(); io0.unobserve(e.target);
}), { threshold: .3 });
ceilings.forEach(c => io0.observe(c.svg));
ceilingStart = () => { heroCeil && heroCeil.light(); startReel(); };

/* ---------- 3. hero reel: our cars under the lights ---------- */
const frame = $('[data-reel]'), ticks = $('[data-ticks]'), cap = $('[data-reel-cap]');
frame.innerHTML = C.hero.map((h, i) => `<img src="${esc(h.img)}" alt="${esc(h.car + ', ' + h.job + ', in our shop')}" width="720" height="720" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('');
ticks.innerHTML = C.hero.map(() => '<i></i>').join('');
const shots = $$('img', frame), tk = $$('i', ticks);
let ri = -1, rTimer = 0, rOn = true, rStarted = false;
const REEL = 5200;
function showReel(i) {
  ri = (i + C.hero.length) % C.hero.length;
  shots.forEach((s, k) => s.classList.toggle('on', k === ri));
  tk.forEach((t, k) => { t.classList.toggle('on', k === ri); t.classList.toggle('done', k < ri); t.style.setProperty('--t', REEL + 'ms'); });
  const h = C.hero[ri]; cap.innerHTML = `<b>${esc(h.car)}</b> <span>${esc(h.job)}</span>`;
  if (!RM) { frame.classList.remove('glint'); void frame.offsetWidth; frame.classList.add('glint'); }
}
function loopReel() { clearTimeout(rTimer); rTimer = setTimeout(() => { if (rOn && !document.hidden) showReel(ri + 1); loopReel(); }, REEL); }
function startReel() { if (rStarted) return; rStarted = true; showReel(0); loopReel(); }
new IntersectionObserver(es => { rOn = es[0].isIntersecting; }).observe(frame);
frame.addEventListener('click', () => { showReel(ri + 1); loopReel(); });
if (!document.documentElement.classList.contains('pr-intro')) setTimeout(() => ceilingStart(), 50);

/* ---------- 4. services, with the fleur-de-lis from their bio ---------- */
const FLEUR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8C9.6 4.6 9.4 8.6 12 12.6c2.6-4 2.4-8-0-10.8z"/><path d="M11.2 13.1C8 13.2 4 11.3 3.9 7.7c0-2.2 2.2-3.3 3.6-2.1-1.6.5-1.8 2.6-.3 3.6 1.4 1 2.6 1.4 4 1.6z"/><path d="M12.8 13.1c3.2.1 7.2-1.8 7.3-5.4 0-2.2-2.2-3.3-3.6-2.1 1.6.5 1.8 2.6.3 3.6-1.4 1-2.6 1.4-4 1.6z"/><rect x="7" y="13.3" width="10" height="1.8" rx=".5"/><path d="M12 15.6c-.8 2.6-2.6 4.2-4.6 4.6 2.6.9 4-.2 4.6-1.6.6 1.4 2 2.5 4.6 1.6-2-.4-3.8-2-4.6-4.6z"/></svg>';
$('[data-svc]').innerHTML = C.services.map(([, n, d], i) => `<li data-reveal style="--d:${(i * .05).toFixed(2)}s">${FLEUR}<div><b>${esc(n)}</b><span>${esc(d)}</span></div></li>`).join('');

/* ---------- 5. pick a finish: the next photo goes on like a sheet of vinyl behind a gold squeegee ---------- */
const F = C.finishes, stage = $('[data-stage]'), base = $('[data-base]'), topImg = $('[data-top]'), sq = $('[data-sq]'), hint = $('[data-hint]');
const chips = $('[data-chips]'), card = $('[data-fin-card]');
const swatch = (f, k) => `<svg viewBox="0 0 26 26" aria-hidden="true"><defs><linearGradient id="sw${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f.sw[0]}"/><stop offset="1" stop-color="${f.sw[1]}"/></linearGradient></defs><polygon points="${hexPts(13, 13, 11.5)}" fill="url(#sw${k})" stroke="#BDA068" stroke-width="1.2"/><path d="M7 9 L12 6" stroke="rgba(255,255,255,.55)" stroke-width="1.4" stroke-linecap="round"/></svg>`;
chips.innerHTML = F.map((f, k) => `<button class="chip" type="button" role="tab" aria-selected="false" aria-controls="finish" data-k="${k}">${swatch(f, k)}${esc(f.film)}</button>`).join('');
const chipEls = $$('.chip', chips);
F.forEach(f => { const im = new Image(); im.src = f.img; });
let fi = 0, busy = false, auto = true, aTimer = 0, inView = false;
function setCard(k) {
  const f = F[k];
  card.innerHTML = `<h3>${esc(f.film)}</h3><p class="car">${esc(f.car)}</p><p>${esc(f.text)}</p><a href="https://www.instagram.com/p/${esc(f.post)}/" target="_blank" rel="noopener">See it on our Instagram</a>`;
  card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  chipEls.forEach((c, j) => c.setAttribute('aria-selected', j === k ? 'true' : 'false'));
  base.alt = `${f.car} in ${f.film}, a job from our shop`;
}
function paint(p, fromLeft) { // p 0..1 of the new film laid
  const pc = (p * 100).toFixed(2);
  topImg.style.clipPath = fromLeft ? `inset(0 ${(100 - pc).toFixed(2)}% 0 0)` : `inset(0 0 0 ${(100 - pc).toFixed(2)}%)`;
  sq.style.left = (fromLeft ? pc : 100 - pc) + '%';
  sq.classList.toggle('rev', !fromLeft);
  sq.style.opacity = p > 0 && p < 1 ? 1 : 0;
}
function tween(from, to, ms, fromLeft, done) {
  if (RM) { paint(to, fromLeft); return done && done(); }
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    paint(from + (to - from) * e, fromLeft);
    t < 1 ? requestAnimationFrame(step) : done && done();
  };
  requestAnimationFrame(step);
}
function commit(k) {
  base.src = F[k].img; fi = k; setCard(k);
  const d = base.decode ? base.decode().catch(() => {}) : Promise.resolve();
  d.then(() => { topImg.style.clipPath = 'inset(0 0 0 100%)'; sq.style.opacity = 0; busy = false; });
}
function go(k, fromLeft = true) {
  k = (k + F.length) % F.length; if (busy || k === fi) return;
  busy = true; topImg.src = F[k].img;
  const run = () => tween(0, 1, 780, fromLeft, () => commit(k));
  topImg.decode ? topImg.decode().then(run, run) : run();
}
function stopAuto() { auto = false; clearTimeout(aTimer); hint.classList.remove('on'); }
function loopAuto() { clearTimeout(aTimer); if (!auto) return; aTimer = setTimeout(() => { if (auto && inView && !document.hidden) go(fi + 1, true); loopAuto(); }, 4200); }
base.src = F[0].img; setCard(0);
chipEls.forEach((c, k) => c.addEventListener('click', () => { stopAuto(); go(k, k > fi); }));
stage.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); stopAuto(); go(fi + 1, true); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); stopAuto(); go(fi - 1, false); }
});
// drag: pull left to lay the next finish in from the right edge, pull right to bring back the last one from the left
let drag = null;
stage.addEventListener('pointerdown', e => { if (busy) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, p: 0, k: 0, left: true }; });
stage.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 12) drag = null; return; }
    drag.on = true; stopAuto(); stage.classList.add('dragging'); stage.setPointerCapture(e.pointerId);
    drag.left = dx > 0; drag.k = (fi + (drag.left ? -1 : 1) + F.length) % F.length; topImg.src = F[drag.k].img;
  }
  if ((dx > 0) !== drag.left) { paint(0, drag.left); drag.p = 0; return; }
  drag.p = Math.min(1, Math.abs(dx) / stage.clientWidth * 1.15);
  paint(drag.p, drag.left);
});
const endDrag = () => {
  if (!drag) return; const d = drag; drag = null; stage.classList.remove('dragging');
  if (!d.on) return;
  busy = true;
  if (d.p > .3) tween(d.p, 1, 380, d.left, () => commit(d.k));
  else tween(d.p, 0, 260, d.left, () => { busy = false; sq.style.opacity = 0; });
};
stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
// teach it: when the stage first comes into view the film peeks in and the hint shows, then it plays on its own until touched
let taught = false;
new IntersectionObserver(es => {
  inView = es[0].isIntersecting;
  if (inView && !taught && !document.documentElement.classList.contains('pr-intro')) {
    taught = true;
    if (!RM) {
      hint.classList.add('on'); topImg.src = F[1].img;
      setTimeout(() => { if (!auto || busy) return; busy = true; tween(0, .3, 650, false, () => setTimeout(() => tween(.3, 0, 450, false, () => { busy = false; sq.style.opacity = 0; }), 350)); }, 500);
      setTimeout(() => hint.classList.remove('on'), 3600);
    }
    loopAuto();
  }
}, { threshold: .55 }).observe(stage);

/* ---------- 6. PPF rail ---------- */
$('[data-rail]').innerHTML = C.ppf.map((p, i) => `<article class="card" data-reveal style="--d:${(i * .06).toFixed(2)}s"><img src="${esc(p.img)}" alt="${esc(p.car + ' with ' + p.job.toLowerCase())}" width="1000" height="750" loading="lazy"><div><h3>${esc(p.car)}</h3><p class="job">${esc(p.job)}</p><p>${esc(p.text)}</p><a href="https://www.instagram.com/p/${esc(p.post)}/" target="_blank" rel="noopener">See the post</a></div></article>`).join('');
UI.rail($('[data-rail]'), $('[data-dots]'));

/* ---------- 7. quote: their car, their photos, handed to our Instagram DMs or a text ---------- */
const form = $('[data-qform]'), files = $('[data-files]'), thumbs = $('[data-thumbs]'), qerr = $('[data-qerr]'), shareBtn = $('[data-send="share"]');
$('[data-qsvc]').innerHTML = C.services.map(([id, n]) => `<label><input type="checkbox" name="svc" value="${esc(n)}"><span>${esc(n)}</span></label>`).join('');
let picked = [];
function drawThumbs() {
  thumbs.innerHTML = '';
  picked.forEach((f, i) => {
    const li = document.createElement('li'), u = URL.createObjectURL(f);
    li.innerHTML = `<img alt="Photo ${i + 1} you added" src="${u}"><button type="button" aria-label="Remove photo ${i + 1}">×</button>`;
    li.querySelector('img').onload = () => URL.revokeObjectURL(u);
    li.querySelector('button').onclick = () => { picked.splice(i, 1); drawThumbs(); };
    thumbs.appendChild(li);
  });
  const can = picked.length && navigator.canShare && (() => { try { return navigator.canShare({ files: picked }); } catch (e) { return false; } })();
  shareBtn.hidden = !can;
}
files.addEventListener('change', () => { picked = picked.concat([...files.files].filter(f => /^image\//.test(f.type))).slice(0, 10); files.value = ''; drawThumbs(); });
function message() {
  const v = n => (form.elements[n].value || '').trim();
  const svc = $$('input[name=svc]:checked', form).map(i => i.value);
  return ['Hi K&A, I\'d like a quote.', 'Car: ' + v('car'), svc.length ? 'Looking at: ' + svc.join(', ') : '', v('idea') ? 'What I have in mind: ' + v('idea') : '', 'Name: ' + v('name'),
    picked.length ? `I have ${picked.length} photo${picked.length > 1 ? 's' : ''} of the car to send you.` : ''].filter(Boolean).join('\n');
}
function copy(t) {
  try { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length); document.execCommand('copy'); ta.remove(); } catch (e) {}
  try { navigator.clipboard && navigator.clipboard.writeText(t); } catch (e) {}
}
let via = 'ig';
$$('[data-send]', form).forEach(b => b.addEventListener('click', () => { via = b.dataset.send; }));
form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = ['car', 'name'].filter(n => !form.elements[n].value.trim());
  ['car', 'name'].forEach(n => form.elements[n].setAttribute('aria-invalid', bad.includes(n) ? 'true' : 'false'));
  if (bad.length) { qerr.textContent = 'Add ' + bad.map(n => n === 'car' ? 'your car' : 'your name').join(' and ') + ' so we know who it is.'; form.elements[bad[0]].focus(); return; }
  qerr.textContent = '';
  const msg = message();
  if (via === 'share' && picked.length && navigator.share) {
    navigator.share({ files: picked, text: msg, title: 'K&A Customs quote' }).catch(() => {});
  } else if (via === 'sms') {
    location.href = 'sms:' + C.phone + '?&body=' + encodeURIComponent(msg);
  } else {
    copy(msg); UI.toast('Message copied. Paste it in the chat, then add your photos.', 3800);
    window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
  }
});

/* ---------- 8. visit: address, phone, open now in Detroit time ---------- */
$$('[data-addr]').forEach(e => e.textContent = C.address);
$$('[data-phone]').forEach(e => e.textContent = C.phoneLabel);
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-maps]').forEach(a => a.href = C.maps);
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; }), C.hours, C.tz, C.holidays);
$('[data-hours]').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${esc(d.day)}</span><span>${esc(d.text)}</span></li>`).join('');

/* ---------- 9. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
