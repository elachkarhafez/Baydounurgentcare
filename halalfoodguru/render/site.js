/* Halal Food Guru: the page is his reel feed brought to life, because everything he does is a reel. His covers drift
   as a living wall behind the badge, his highlight lists deal out their reels, and each spot opens like a reel does. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const H = document.documentElement, fine = matchMedia('(pointer: fine)').matches;
const reelUrl = code => 'https://www.instagram.com/p/' + code + '/';
const cover = s => 'media/reels/' + s.img + '.webp';

/* 0. sound: off by default, a toggle in the nav. Tiny synthesised clicks and pops, no files. */
let actx = null, soundOn = false;
const snd = $('#snd');
snd.addEventListener('click', () => {
  soundOn = !soundOn;
  snd.setAttribute('aria-pressed', String(soundOn));
  snd.setAttribute('aria-label', soundOn ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
  if (soundOn) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { actx = null; } sfx('pop'); }
});
function sfx(kind) {
  if (!soundOn || !actx) return;
  const t = actx.currentTime, g = actx.createGain(); g.connect(actx.destination);
  const tone = (f0, f1, dur, type = 'sine', vol = .12) => {
    const o = actx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); o.start(t); o.stop(t + dur + .02);
  };
  if (kind === 'tick') tone(1200, 900, .05, 'triangle', .06);
  else if (kind === 'pop') tone(420, 980, .09, 'sine', .14);
  else if (kind === 'thud') tone(140, 55, .18, 'sine', .22);
  else if (kind === 'whoosh') {
    const n = actx.createBufferSource(), b = actx.createBuffer(1, actx.sampleRate * .3, actx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + .28); f.Q.value = 1.2;
    g.gain.setValueAtTime(.09, t); n.buffer = b; n.connect(f); f.connect(g); n.start(t);
  }
}

/* 1. the living wall: his covers in drifting columns, nudged by the pointer, the phone's tilt and the scroll */
const wall = $('#wall'), hero = $('.hero');
const COLS = innerWidth >= 900 ? 7 : 3;
const tilt = document.createElement('div'); tilt.className = 'tilt'; wall.appendChild(tilt);
const cols = [];
for (let c = 0; c < COLS; c++) {
  const list = C.spots.map((_, i) => C.spots[(i * 2 + c * 3) % C.spots.length]).slice(0, 5);
  const col = document.createElement('div'); col.className = 'col';
  col.innerHTML = `<div class="track" style="--dur:${46 + (c * 7) % 19}s">${list.concat(list).map(s => `<img src="${cover(s)}" alt="" width="540" height="960" decoding="async">`).join('')}</div>`;
  tilt.appendChild(col); cols.push({ el: col, depth: [.6, 1, .8, 1.2, .7, 1.1, .9][c % 7], y0: (c % 2) * -120 });
}
let px = 0, py = 0, tx = 0, ty = 0, heroOn = true, loop = 0;
if (fine) addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 40) / 30)); }, { passive: true });
function frame() {
  loop = 0; if (!heroOn) return;
  px += (tx - px) * .06; py += (ty - py) * .06;
  const sy = Math.min(scrollY, 900);
  cols.forEach(c => { c.el.style.transform = `translate3d(${(px * 18 * c.depth).toFixed(2)}px,${(c.y0 + py * 14 * c.depth - sy * .18 * c.depth).toFixed(2)}px,0)`; });
  loop = requestAnimationFrame(frame);
}
if (!RM()) {
  new IntersectionObserver(es => es.forEach(e => {
    heroOn = e.isIntersecting; wall.classList.toggle('run', heroOn);
    if (heroOn && !loop) loop = requestAnimationFrame(frame);
  })).observe(hero);
}

/* 2. the hero copy writes itself on after the badge lands; numbers count up */
const write = $('#write'), later = [$('#lede'), $('#heronums'), $('#heroctas')];
const txt = write.textContent;
write.innerHTML = txt.split(' ').map(w => `<span style="white-space:nowrap">${[...w].map(ch => `<span class="ch" aria-hidden="true">${esc(ch)}</span>`).join('')}</span>`).join(' ');
$$('.ch', write).forEach((s, i) => s.style.transitionDelay = (i * 0.022).toFixed(3) + 's');
if (!RM()) later.forEach(el => el.classList.add('later'));
function count(el) {
  const [n, suf] = C.stats[el.dataset.count];
  if (RM()) { el.textContent = n + suf; return; }
  const t0 = performance.now(), D = 1300;
  const tick = now => { const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(n * e) + suf; if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
let heroStarted = false;
function startHero() {
  if (heroStarted) return; heroStarted = true;
  $('#sign').classList.add('float');
  if (RM()) { write.classList.add('on'); $$('#heronums [data-count]').forEach(count); return; }
  write.classList.add('on');
  const caret = document.createElement('span'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
  const n = $$('.ch', write).length;
  setTimeout(() => write.appendChild(caret), n * 22 + 200);
  later.forEach((el, k) => setTimeout(() => el.classList.add('in'), 380 + k * 140));
  setTimeout(() => $$('#heronums [data-count]').forEach(count), 520);
}
$('#sign').addEventListener('click', () => {
  if (RM() || !heroStarted) return;
  sfx('pop');
  $('#sign').animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.12) rotate(-8deg)' }, { transform: 'scale(.96) rotate(5deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)', composite: 'add' });
});

/* 3. marquee of the spots he has posted */
const names = C.spots.map(s => s.name), mq = $('#mq');
mq.innerHTML = names.map(n => `<span>${esc(n)}</span>`).join('') + names.map(n => `<span aria-hidden="true">${esc(n)}</span>`).join('');
if (!RM()) new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting))).observe($('.marquee'));

/* 4. the Guru's lists: highlight bubbles; each list deals its reels in its own way */
const bubbles = $('#bubbles'), rail = $('#rail'), dots = $('#dots'), note = $('#note');
let list = C.lists[0].id, busy = false;
bubbles.innerHTML = C.lists.map((l, i) => `<button class="bubble" role="tab" type="button" id="tab-${l.id}" aria-selected="${i === 0}" aria-controls="rail" data-list="${l.id}"><span class="ring"><img src="media/reels/${l.cover}.webp" alt="" width="68" height="68" loading="lazy"></span>${esc(l.name)}</button>`).join('');
const spotsOf = id => C.spots.map((s, i) => ({ s, i })).filter(o => o.s.list === id);
function cards(id) {
  return spotsOf(id).map(({ s, i }) => `<button class="spot" type="button" data-i="${i}" aria-label="Open the ${esc(s.name)} review"><span class="cv"><img src="${cover(s)}" alt="${esc(s.alt)}" width="540" height="960" loading="lazy" decoding="async"><span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Review</span></span><span class="nm">${esc(s.name)}</span><span class="wh">${esc(s.where)}</span></button>`).join('');
}
const FX = {
  deal: (el, k) => el.animate([{ transform: 'translate(-110vw,70px) rotate(-22deg)' }, { transform: 'translate(8px,-6px) rotate(2deg)', offset: .78 }, { transform: 'none' }], { duration: 680, delay: k * 120, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' }),
  flip: (el, k) => el.animate([{ transform: 'perspective(900px) rotateY(-100deg) translateX(-40px)', opacity: 0 }, { opacity: 1, offset: .45 }, { transform: 'perspective(900px) rotateY(8deg)', offset: .8 }, { transform: 'perspective(900px) rotateY(0)', opacity: 1 }], { duration: 760, delay: k * 140, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' }),
  fan: (el, k, step) => el.animate([{ transform: `translateX(${-k * step}px) rotate(0deg) scale(.9)`, opacity: k ? 0 : 1 }, { transform: `translateX(${-k * step}px) rotate(${(k - 1) * 4}deg) scale(.92)`, opacity: 1, offset: .25 }, { transform: `translateX(4px) rotate(${(k - 1) * -2}deg)`, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 60, easing: 'cubic-bezier(.3,.75,.25,1)', fill: 'backwards' }),
  slam: (el, k) => el.animate([{ transform: 'translateY(-110px) scale(1.35) rotate(8deg)', opacity: 0 }, { transform: 'translateY(6px) scale(.95) rotate(-2deg)', opacity: 1, offset: .62 }, { transform: 'translateY(-2px) scale(1.01)', offset: .82 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: k * 170, easing: 'cubic-bezier(.55,0,.55,1)', fill: 'backwards' })
};
function paintDots() {
  const items = $$('.spot', rail); if (!items.length) return;
  const scrollable = rail.scrollWidth > rail.clientWidth + 4;
  dots.hidden = !scrollable;
  if (!scrollable) return;
  const mid = rail.scrollLeft + rail.clientWidth / 2;
  let best = 0, bd = 1e9;
  items.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
  if (dots.children.length !== items.length) dots.innerHTML = items.map((_, i) => `<button type="button" aria-label="Show spot ${i + 1} of ${items.length}"></button>`).join('');
  [...dots.children].forEach((b, i) => b.classList.toggle('on', i === best));
}
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = $$('.spot', rail)[[...dots.children].indexOf(b)]; rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: RM() ? 'auto' : 'smooth' }); });
/* coverflow on phones: the centred reel sits up front, the others lean back a touch */
let cfq = 0;
function coverflow() {
  cfq = 0; paintDots();
  if (RM() || rail.scrollWidth <= rail.clientWidth + 4) { $$('.spot .cv', rail).forEach(v => v.style.transform = ''); return; }
  const mid = rail.scrollLeft + rail.clientWidth / 2;
  $$('.spot', rail).forEach(c => {
    const d = Math.max(-1.4, Math.min(1.4, (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth)), a = Math.abs(d);
    c.firstElementChild.style.transform = `translateY(${(a * 12).toFixed(1)}px) scale(${(1 - a * .08).toFixed(3)}) rotate(${(d * 2.5).toFixed(2)}deg)`;
  });
}
rail.addEventListener('scroll', () => { if (!cfq) cfq = requestAnimationFrame(coverflow); }, { passive: true });
addEventListener('resize', () => { if (!cfq) cfq = requestAnimationFrame(coverflow); });
async function openList(id, animate = true) {
  if (busy) return; busy = true; list = id;
  const L = C.lists.find(l => l.id === id);
  $$('.bubble', bubbles).forEach(b => b.setAttribute('aria-selected', String(b.dataset.list === id)));
  note.textContent = L.note;
  const old = $$('.spot', rail);
  if (animate && !RM() && old.length) await Promise.all(old.map((c, k) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(18px) scale(.96)' }], { duration: 170, delay: k * 30, easing: 'ease-in', fill: 'forwards' }).finished));
  rail.innerHTML = cards(id); rail.scrollLeft = 0;
  coverflow();
  const items = $$('.spot', rail), step = items[1] ? items[1].offsetLeft - items[0].offsetLeft : 0;
  if (animate && !RM()) {
    items.forEach((c, k) => FX[L.fx](c, k, step));
    if (L.fx === 'slam') items.forEach((_, k) => setTimeout(() => { sfx('thud'); rail.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 180 }); }, k * 170 + 390));
    else if (L.fx === 'deal') items.forEach((_, k) => setTimeout(() => sfx('tick'), k * 120 + 300));
    else sfx('whoosh');
  }
  busy = false;
}
bubbles.addEventListener('click', e => { const b = e.target.closest('.bubble'); if (b && b.dataset.list !== list) openList(b.dataset.list); });
bubbles.addEventListener('keydown', e => {
  if (!/Arrow(Left|Right)/.test(e.key)) return;
  const tabs = $$('.bubble', bubbles), i = tabs.findIndex(t => t.dataset.list === list), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  tabs[j].focus(); openList(tabs[j].dataset.list);
});
openList(list, false);
/* deal the first list when the section scrolls into view */
if (!RM()) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); $$('.spot', rail).forEach((c, k) => FX.deal(c, k)); } }, { threshold: .25 });
  io.observe(rail);
}

/* 5. the detail view: the tapped cover flies up into a full review, and flies back home on close */
const sheet = $('#detail'), dImg = $('#d-img'), dBg = $('#d-bg'), dCover = $('#d-cover');
let cur = null, lastFocus = null, animating = false;
function fill(i) {
  const s = C.spots[i], sib = spotsOf(s.list), k = sib.findIndex(o => o.i === i);
  cur = { i, sib, k };
  dImg.src = cover(s); dImg.alt = s.alt;
  $('#d-tag').textContent = s.tag; $('#d-name').textContent = s.name; $('#d-where').textContent = s.where;
  $('#d-said').textContent = '“' + s.said + '”'; $('#d-fact').textContent = s.fact;
  $('#d-watch').href = reelUrl(s.code); $('#d-watch').setAttribute('aria-label', 'Watch the ' + s.name + ' review on Instagram');
  $('#d-count').textContent = (k + 1) + ' of ' + sib.length + ' in ' + C.lists.find(l => l.id === s.list).name;
  $('#d-prev').disabled = $('#d-next').disabled = sib.length < 2;
}
const cardImg = i => { const c = rail.querySelector(`.spot[data-i="${i}"]`); return c && c.querySelector('img'); };
function flyer(fromR, toR, src) {
  const f = document.createElement('figure'); f.className = 'flyer';
  f.innerHTML = `<img src="${src}" alt="">`;
  Object.assign(f.style, { left: toR.left + 'px', top: toR.top + 'px', width: toR.width + 'px', height: toR.height + 'px' });
  document.body.appendChild(f);
  const s = fromR.width / toR.width;
  return { f, a: f.animate([{ transform: `translate(${fromR.left - toR.left}px,${fromR.top - toR.top}px) scale(${s})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,.8,.2,1)' }) };
}
function openDetail(i) {
  if (animating) return;
  lastFocus = document.activeElement; fill(i);
  sheet.hidden = false; H.classList.add('locked'); sfx('whoosh');
  const src = cardImg(i);
  if (RM() || !src) { dBg.style.opacity = 1; sheet.classList.add('open'); $('#d-x').focus(); return; }
  animating = true; dImg.style.opacity = 0; src.style.visibility = 'hidden';
  dBg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, fill: 'forwards' }).finished.then(() => dBg.style.opacity = 1);
  requestAnimationFrame(() => {
    const { f, a } = flyer(src.getBoundingClientRect(), dImg.getBoundingClientRect(), dImg.src);
    sheet.classList.add('open');
    a.finished.then(() => { dImg.style.opacity = 1; f.remove(); src.style.visibility = ''; animating = false; $('#d-x').focus(); });
  });
}
function closeDetail() {
  if (animating || sheet.hidden) return;
  const src = cardImg(cur.i), done = () => { sheet.hidden = true; sheet.classList.remove('open'); H.classList.remove('locked'); dBg.getAnimations().forEach(a => a.cancel()); dBg.style.opacity = 0; dImg.style.opacity = 1; animating = false; const c = rail.querySelector(`.spot[data-i="${cur.i}"]`); (c || lastFocus || document.body).focus({ preventScroll: true }); };
  sfx('tick');
  if (RM() || !src) { done(); return; }
  const r = src.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight;
  animating = true; sheet.classList.remove('open');
  dBg.getAnimations().forEach(a => a.cancel());
  dBg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
  if (!vis) { sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).finished.then(done); return; }
  const to = dImg.getBoundingClientRect();
  src.style.visibility = 'hidden'; dImg.style.opacity = 0;
  const f = document.createElement('figure'); f.className = 'flyer'; f.innerHTML = `<img src="${dImg.src}" alt="">`;
  Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.appendChild(f);
  const s = to.width / r.width;
  f.animate([{ transform: `translate(${to.left - r.left}px,${to.top - r.top}px) scale(${s})` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => { f.remove(); src.style.visibility = ''; done(); });
}
function stepDetail(dir) {
  if (!cur || cur.sib.length < 2 || animating) return;
  const n = cur.sib[(cur.k + dir + cur.sib.length) % cur.sib.length].i;
  const c = rail.querySelector(`.spot[data-i="${n}"]`);
  if (c && rail.scrollWidth > rail.clientWidth + 4) rail.scrollLeft = c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2;
  sfx('tick');
  if (RM()) { fill(n); return; }
  animating = true;
  const body = $('#d-body');
  Promise.all([dCover.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 60}px) rotate(${-dir * 4}deg)`, opacity: 0 }], { duration: 180, easing: 'ease-in' }).finished,
    body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).finished]).then(() => {
    fill(n);
    dCover.animate([{ transform: `translateX(${dir * 60}px) rotate(${dir * 4}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    body.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(() => animating = false);
  });
}
rail.addEventListener('click', e => { const c = e.target.closest('.spot'); if (c) openDetail(+c.dataset.i); });
$('#d-x').addEventListener('click', closeDetail);
dBg.addEventListener('click', closeDetail);
$('#d-prev').addEventListener('click', () => stepDetail(-1));
$('#d-next').addEventListener('click', () => stepDetail(1));
sheet.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); closeDetail(); }
  else if (e.key === 'ArrowRight') stepDetail(1);
  else if (e.key === 'ArrowLeft') stepDetail(-1);
  else if (e.key === 'Tab') {
    const f = $$('a[href],button:not([disabled])', sheet), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
});
let sw = null;
dCover.addEventListener('pointerdown', e => { sw = { x: e.clientX, y: e.clientY }; });
dCover.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) stepDetail(dx < 0 ? 1 : -1); });

/* 6. Book a collab: three animated steps, photos drop in as thumbnails, a summary ticket, then his Instagram DMs
   (his Book now button lives inside the Instagram app, so the DM is the public channel a link can open) */
const ask = $('#ask'), steps = $$('.step', ask), thumbs = $('#thumbs'), files = [];
let at = 0;
const LABEL = ['Next: the food', 'Next: check it'];
function go(to) {
  if (to === at) return;
  if (to > at && at === 0 && !checkPlace()) return;
  const dir = to > at ? 1 : -1, from = steps[at], into = steps[to];
  if (to === 2) ticket();
  const swap = () => {
    from.hidden = true; into.hidden = false; at = to;
    $$('.prog li', ask).forEach((li, i) => { li.classList.toggle('on', i === at); li.classList.toggle('done', i < at); });
    $('#progbar').style.transform = `scaleX(${((at + 1) / 3).toFixed(3)})`;
    $('#back').hidden = at === 0; $('#fwd').hidden = at === 2; $('#send').hidden = at !== 2;
    if (at < 2) $('#fwd').textContent = LABEL[at];
    if (!RM()) into.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (to === 2 && !RM()) $('#ticket').animate([{ transform: 'translateY(24px) rotate(-2deg) scale(.96)', opacity: 0 }, { transform: 'translateY(-3px) rotate(.6deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 560, delay: 80, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    const first = into.querySelector('input:not([type=radio]):not([type=file]),textarea');
    if (first && at === 0) first.focus({ preventScroll: true });
    sfx('tick');
    const top = ask.getBoundingClientRect().top;
    if (top < 60) scrollTo({ top: scrollY + top - 70, behavior: RM() ? 'auto' : 'smooth' });
  };
  if (RM()) swap(); else from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 28}px)` }], { duration: 170, easing: 'ease-in' }).finished.then(swap);
}
function checkPlace() {
  const el = ask.elements.biz, ok = !!el.value.trim(), err = $('#askerr');
  el.setAttribute('aria-invalid', String(!ok));
  if (!ok) { err.hidden = false; err.textContent = 'Add the restaurant or brand name so I know who you are.'; el.focus(); if (!RM()) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return false; }
  err.hidden = true; return true;
}
ask.elements.biz.addEventListener('input', e => { if (e.target.value.trim()) { e.target.removeAttribute('aria-invalid'); $('#askerr').hidden = true; } });
$('#fwd').addEventListener('click', () => go(at + 1));
$('#back').addEventListener('click', () => go(at - 1));
$$('.prog li', ask).forEach((li, i) => li.addEventListener('click', () => { if (i < at) go(i); }));
const coarse = () => matchMedia('(pointer: coarse)').matches;
const canShareFiles = () => { try { return coarse() && !!navigator.canShare && navigator.canShare({ files: files.map(f => f.file) }); } catch (e) { return false; } };
function addThumb(f, k) {
  const li = document.createElement('li'), img = document.createElement('img'), x = document.createElement('button');
  img.src = f.url; img.alt = 'Your photo: ' + f.file.name;
  x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove ' + f.file.name);
  x.addEventListener('click', () => {
    const i = files.indexOf(f); if (i < 0) return; files.splice(i, 1); URL.revokeObjectURL(f.url);
    const gone = () => li.remove();
    if (RM()) gone(); else li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.5) rotate(-12deg)' }], { duration: 200, easing: 'ease-in' }).finished.then(gone);
  });
  li.append(img, x); thumbs.appendChild(li);
  if (!RM()) li.animate([{ opacity: 0, transform: 'translateY(-50px) rotate(-12deg) scale(.6)' }, { opacity: 1, transform: 'translateY(4px) rotate(4deg) scale(1.05)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 560, delay: k * 80, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
  setTimeout(() => sfx('pop'), k * 80 + 300);
}
$('#files').addEventListener('change', e => {
  const add = [...e.target.files].filter(f => /^image\//.test(f.type)).slice(0, 10 - files.length).map(file => ({ file, url: URL.createObjectURL(file) }));
  add.forEach((f, k) => { files.push(f); addThumb(f, k); });
  e.target.value = '';
});
function readAsk() {
  const v = n => (ask.elements[n].value || '').trim();
  return { biz: v('biz'), city: v('city'), notes: v('notes'), kind: (ask.querySelector('[name=kind]:checked') || {}).value || '' };
}
function askText(d) {
  return [`Hi Halal Food Guru! Collab request from ${d.biz}${d.city ? ' in ' + d.city : ''}.`, `Type: ${d.kind}`,
    d.notes ? `What to try: ${d.notes}` : '',
    files.length ? `I have ${files.length} photo${files.length > 1 ? 's' : ''} of the food to send you.` : '',
    'Sent from your website'].filter(Boolean).join('\n');
}
function ticket() {
  const d = readAsk(), share = files.length && canShareFiles();
  $('#ticket').innerHTML = `<div class="tk-top"><img src="media/logo.svg" alt="" width="44" height="44"><div><b>Collab request</b><span>for @${esc(C.ig)}</span></div></div>
    <dl><dt>Place</dt><dd>${esc(d.biz)}</dd>${d.city ? `<dt>City</dt><dd>${esc(d.city)}</dd>` : ''}<dt>Type</dt><dd>${esc(d.kind)}</dd>${d.notes ? `<dt>Try</dt><dd>${esc(d.notes)}</dd>` : ''}<dt>Photos</dt><dd>${files.length ? files.length + (share ? ' (sent with the message)' : ' (attach them in the DM)') : 'None yet'}</dd></dl>
    ${files.length ? `<div class="tk-ph">${files.map(f => `<img src="${f.url}" alt="">`).join('')}</div>` : ''}
    <p class="tk-msg">${esc(askText(d))}</p>`;
  $('#send').textContent = share ? 'Send with photos' : 'Send to my DMs';
}
ask.addEventListener('submit', e => {
  e.preventDefault();
  if (at < 2) { go(at + 1); return; }
  const d = readAsk(), body = askText(d);
  sfx('pop');
  if (files.length && canShareFiles()) {
    navigator.share({ files: files.map(f => f.file), title: 'Collab: ' + d.biz, text: body }).catch(er => {
      if (er && er.name === 'AbortError') return;
      Order.copy(body); UI.toast('Copied. Paste it in the DM and attach your photos there.', 3600); Order.open('https://ig.me/m/' + C.ig, true);
    });
    return;
  }
  Order.copy(body);
  UI.toast(files.length ? 'Copied. Paste it in the DM and attach your photos there.' : 'Copied. Paste it in the DM that opens.', 3600);
  Order.open('https://ig.me/m/' + C.ig, true);
});

/* 7. counters on the collab cards, reveals, phone bar */
if (RM()) $$('.statcards [data-count]').forEach(count);
else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); count(e.target); } }), { threshold: .6 }); $$('.statcards [data-count]').forEach(el => io.observe(el)); }
UI.reveal();
UI.bar($('.bar'), '#closer, footer');
window.__site = { openList, openDetail, closeDetail, stepDetail, go, files, get at() { return at; }, get list() { return list; } };

/* 8. the opening, last so a skipped intro can call back into everything above.
   An ink stage: a sun ring bursts, the yellow disc pops, the Guru draws in yellow line from the middle out and fills
   top to bottom, his glasses catch a glint, HALAL FOOD GURU pops letter by letter round the curve, steam lifts off the
   disc, a shine crosses, a second ring and sparkles go off, then the badge flies into the hero over his reel wall. */
const ring = (c, at, dur, from, to, w, col) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  el.setAttribute('cx', 510); el.setAttribute('cy', 510); el.setAttribute('r', 505);
  el.setAttribute('fill', 'none'); el.setAttribute('stroke', col); el.setAttribute('stroke-width', w);
  el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
  c.svg.insertBefore(el, c.svg.firstChild); c.temp(el);
  c.animate(el, [{ opacity: 0, transform: `scale(${from})` }, { opacity: .95, transform: `scale(${from + (to - from) * .2})`, offset: .15 }, { opacity: 0, transform: `scale(${to})` }], { at, dur, ease: 'cubic-bezier(.2,.7,.3,1)' });
  return at + dur;
};
Sign.intro($('#sign'), LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#F6C938', strokeWidth: 2 },
  exit: 'lift',
  stageWidth: Math.min(innerWidth * .7, 340),
  handoff: { at: 1.78, dur: .5 },
  onDone: startHero,
  beats: [
    { type: 'custom', at: 0, dur: .7, run: c => ring(c, 0, .7, .6, 1.25, 10, '#F6C938') },
    { type: 'pop', target: 'rim', at: .05, dur: .4, from: .3, over: 1.06 },
    { type: 'pop', target: 'disc', at: .08, dur: .46, from: .2, over: 1.1 },
    { type: 'trace', target: 'figure', at: .2, dur: .55, stagger: .003, order: 'center' },
    { type: 'fill', target: 'figure', at: .64, dur: .34, stagger: .002, order: 'y' },
    { type: 'custom', at: 0, dur: .92, run: (c, b) => { c.pick('word').forEach(x => c.animate(x.g, [{ opacity: 0 }, { opacity: 0 }], { at: 0, dur: .92 })); return b.dur; } },
    { type: 'particles', from: [560, 292], shape: 'star', count: 3, color: ['#ffffff'], at: .9, dur: .05, spread: 360, speed: 14, gravity: 0, size: 22, life: .5 },
    { type: 'pop', target: 'word', at: .92, dur: .2, stagger: .045, order: 'list', from: .1, over: 1.3 },
    { type: 'particles', from: 'disc', shape: 'steam', count: 8, color: ['#ffffff', '#FBF1C9'], at: .85, dur: .55, angle: -90, spread: 40, speed: 60, gravity: -8, life: 1.1, opacity: .7 },
    { type: 'sweep', at: 1.36, dur: .4 },
    { type: 'custom', at: 1.48, dur: .6, run: c => ring(c, 1.48, .6, .95, 1.4, 6, '#ffffff') },
    { type: 'particles', from: 'word', shape: 'star', count: 10, color: ['#F6C938', '#ffffff', '#D5A06E'], at: 1.5, dur: .2, spread: 360, speed: 50, gravity: 0, life: .6 }
  ]
});
