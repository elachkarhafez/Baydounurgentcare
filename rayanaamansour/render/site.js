/* Raya: the media kit as an edit timeline. Engine = window.Prime (sign intro, sheets, reveals, rail, bar). */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const IG = code => 'https://www.instagram.com/p/' + code + '/';
const fmt = n => n.toLocaleString('en-US');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- 1. the opening: cherries drop and bounce, the name writes in, a gloss sweep, then into the nav ---------- */
function dropCherries(ctx, b) {
  const vh = ctx.vb[3], at = b.at, dur = .82;
  const fall = 'cubic-bezier(.55,0,1,.45)', rise = 'cubic-bezier(0,.55,.45,1)';
  ctx.pick(['stem', 'fruit', 'gloss']).forEach(x => ctx.animate(x.g, [
    { translate: `0px ${-vh * 1.35}px`, opacity: 0, easing: fall },
    { translate: `0px ${-vh * .8}px`, opacity: 1, offset: .14, easing: fall },
    { translate: '0px 0px', opacity: 1, offset: .46, easing: rise },
    { translate: `0px ${-vh * .17}px`, opacity: 1, offset: .65, easing: fall },
    { translate: '0px 0px', opacity: 1, offset: .81, easing: rise },
    { translate: `0px ${-vh * .045}px`, opacity: 1, offset: .9, easing: fall },
    { translate: '0px 0px', opacity: 1 }
  ], { at, dur, ease: 'linear' }));
  const land = at + dur * .46;
  ctx.pick(['fruit', 'gloss']).forEach(x => ctx.animate(x.g, [
    { scale: '1 1', transformOrigin: '50% 100%' }, { scale: '1.14 .84', transformOrigin: '50% 100%', offset: .28 },
    { scale: '.95 1.06', transformOrigin: '50% 100%', offset: .62 }, { scale: '1 1', transformOrigin: '50% 100%' }
  ], { at: land - .02, dur: .38, ease: 'ease-out' }));
  ctx.pick('leaf').forEach(x => ctx.animate(x.g, [
    { rotate: '-50deg', scale: '0', transformOrigin: '0% 60%' }, { rotate: '10deg', scale: '1.12', transformOrigin: '0% 60%', offset: .65 }, { rotate: '0deg', scale: '1', transformOrigin: '0% 60%' }
  ], { at: land + .05, dur: .5, ease: 'ease-out' }));
  return at + dur;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Raya', glow: false, strokeWidth: 2.4 },
  exit: 'split',
  handoff: { at: 1.75, dur: .55 },
  beats: [
    { type: 'custom', at: .02, run: dropCherries },
    { type: 'particles', from: 'fruit', shape: 'bubble', count: 8, color: ['#CE7A7B', '#E2C1B1'], at: .42, dur: .3, life: 1.1 },
    { type: 'rise', target: 'word', at: .32, dur: .6, stagger: .13, dy: 26 },
    { type: 'trace', target: 'word', at: .32, dur: .7, stagger: .13 },
    { type: 'fill', target: 'word', at: .78, dur: .42, stagger: .13 },
    { type: 'sweep', at: 1.38, dur: .62 },
    { type: 'particles', from: 'gloss', shape: 'star', count: 12, color: ['#FFF4F1', '#E2C1B1', '#DC383B'], at: 1.45, dur: .2, life: .8 }
  ],
  onDone: () => setTimeout(started, 0)
});

/* ---------- 2. the page timeline in the nav: a playhead that follows the scroll ---------- */
const SECS = ['.hero', '#hooks', '#brands', '#range', '#brief'].map(s => $(s));
const tlHead = $('.tlbar-head'), tlBar = $('.tlbar');
let navRaf = 0;
function navHead() {
  navRaf = 0;
  const mid = innerHeight * .45, n = SECS.length;
  let pos = 0;
  SECS.forEach((s, i) => {
    const r = s.getBoundingClientRect();
    if (r.top <= mid) pos = i + Math.min(1, (mid - r.top) / Math.max(1, r.height));
  });
  tlHead.style.transform = `translateX(${(Math.min(pos, n) / n * tlBar.clientWidth).toFixed(1)}px)`;
}
addEventListener('scroll', () => { if (!navRaf) navRaf = requestAnimationFrame(navHead); }, { passive: true });
addEventListener('resize', navHead);
navHead();

/* ---------- 3. hero: her reels cut together, synced to the edit timeline and the now-playing list ---------- */
const POSTERS = ['thesis', 'blocks', 'toters', 'klea', 'amari', 'superbowl', 'salon', 'glam', 'saleh'];
const heroVid = $('#heroVid'), heroList = $('#heroList'), heroTrack = $('#heroTrack'), heroHead = $('#heroHead'), sticker = $('#heroSticker');
heroList.innerHTML = C.cuts.map(c => `<li>${esc(c)}</li>`).join('');
heroTrack.innerHTML = POSTERS.map(p => `<i style="background-image:url(media/hooks/${p}.webp)"></i>`).join('');
const npItems = [...heroList.children], tlItems = [...heroTrack.children];
let heroIdx = -1, heroRaf = 0, heroVis = true;
function heroTick() {
  heroRaf = 0;
  const t = heroVid.currentTime || 0, total = C.cut * C.cuts.length, i = Math.min(C.cuts.length - 1, Math.floor(t / C.cut));
  heroHead.style.transform = `translateX(${(t / total * heroTrack.clientWidth).toFixed(1)}px)`;
  if (i !== heroIdx) {
    heroIdx = i;
    npItems.forEach((li, k) => li.classList.toggle('on', k === i));
    tlItems.forEach((el, k) => el.classList.toggle('on', k === i));
    sticker.textContent = C.cuts[i];
    sticker.classList.remove('pop'); void sticker.offsetWidth; sticker.classList.add('pop');
  }
  if (!heroVid.paused && heroVis) heroRaf = requestAnimationFrame(heroTick);
}
heroVid.addEventListener('play', () => { if (!heroRaf) heroRaf = requestAnimationFrame(heroTick); });
heroVid.addEventListener('seeked', heroTick);
let heroReady = false;
new IntersectionObserver(es => {
  heroVis = es[0].isIntersecting;
  if (!heroReady) return;
  heroVis ? heroVid.play().catch(() => { }) : heroVid.pause();
}, { threshold: .15 }).observe(heroVid);
if (RM()) { heroVid.removeAttribute('loop'); }
heroTick();

function countUp() {
  $$('[data-count]').forEach((el, k) => {
    const to = +el.dataset.count;
    if (RM()) { el.textContent = fmt(to); return; }
    const t0 = performance.now() + k * 120, d = 1100;
    const step = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / d)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0'; requestAnimationFrame(step);
  });
}
function started() {
  heroReady = true;
  if (!RM() && heroVis) heroVid.play().catch(() => { });
  countUp();
}

/* ---------- 4. the hook reel: her openers, stories-style, with sound on demand ---------- */
const H = C.hooks, player = $('#player'), layersEl = $('#layers'), bars = $('#bars'), cap = $('#cap'), hookList = $('#hookList');
const STILL = 4.5;
bars.innerHTML = H.map(() => '<i><b></b></i>').join('');
const barEls = [...bars.children];
hookList.innerHTML = H.map((h, i) => `<li><button class="hookbtn" type="button" data-i="${i}" aria-current="false"><img src="media/hooks/${h.id}.webp" alt="" width="44" height="78" loading="lazy"><span><b>${esc(h.brand)}</b><small>${esc(h.line)}</small></span></button></li>`).join('');
const hookBtns = $$('.hookbtn', hookList);
const hookRail = UI.rail(hookList, $('#hookDots'));
const media = {};
function mediaFor(h) {
  if (media[h.id]) return media[h.id];
  let el;
  if (h.still) {
    el = document.createElement('img'); el.src = `media/hooks/${h.id}.webp`; el.alt = h.line; el.width = 432; el.height = 768;
  } else {
    el = document.createElement('video');
    el.muted = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'auto';
    el.poster = `media/hooks/${h.id}.webp`; el.src = `media/hooks/${h.id}.mp4`;
    el.setAttribute('aria-label', `${h.brand} reel opener`);
    el.addEventListener('ended', () => { if (H[cur] === h) go(cur + 1, 1); });
  }
  return media[h.id] = el;
}
let cur = -1, muted = true, playerVis = false, pRaf = 0, stillT0 = 0, swiped = false;
function capHTML(h) {
  const words = h.line.split(' ').map((w, k) => `<span style="animation-delay:${(k * .045).toFixed(3)}s">${esc(w)}</span>`).join(' ');
  const meta = [];
  if (h.plays) meta.push(`<span>${fmt(h.plays)} plays</span>`);
  if (h.code) meta.push(`<span class="tagcode">${esc(h.code)}</span>`);
  meta.push(`<a href="${IG(h.post)}" target="_blank" rel="noopener">Watch the full reel ↗</a>`);
  return `<div class="cap-top"><p class="cap-brand">${esc(h.brand)}<small>${h.tag ? '@' + esc(h.tag) : 'from my reel'}</small></p><span class="cap-kind">${esc(h.kind)}</span></div>
<p class="cap-line">“${words}”</p>${h.note ? `<p class="cap-meta">${esc(h.note)}</p>` : ''}<p class="cap-meta">${meta.join('')}</p>`;
}
function go(i, dir) {
  i = (i + H.length) % H.length;
  if (i === cur) return;
  const h = H[i], prev = layersEl.lastElementChild, m = mediaFor(h);
  const L = document.createElement('div');
  L.className = 'layer' + (h.still ? ' still' : '');
  L.appendChild(m);
  if (h.still) L.insertAdjacentHTML('beforeend', `<a class="still-go" href="${IG(h.post)}" target="_blank" rel="noopener">Watch it on Instagram ↗</a>`);
  layersEl.appendChild(L);
  if (!RM() && cur >= 0) {
    L.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (prev) {
      const pm = prev.firstElementChild;
      prev.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 28}%) scale(.88)`, opacity: .2 }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' })
        .finished.then(() => { if (pm && pm.pause && pm.parentNode === prev) pm.pause(); prev.remove(); }, () => { });
    }
  } else if (prev) { const pm = prev.firstElementChild; if (pm && pm.pause) pm.pause(); prev.remove(); }
  cur = i;
  barEls.forEach((b, k) => { b.classList.toggle('done', k < i); b.firstChild.style.transform = k < i ? '' : 'scaleX(0)'; });
  cap.innerHTML = capHTML(h);
  hookBtns.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
  if (hookList.scrollWidth > hookList.clientWidth + 2) hookRail.go(i);
  if (h.still) stillT0 = performance.now();
  else { m.muted = muted; try { m.currentTime = 0; } catch (e) { } if (playerVis) m.play().catch(() => { }); }
  const nh = H[(i + 1) % H.length];
  if (!nh.still) mediaFor(nh);
  loop();
}
function loop() {
  cancelAnimationFrame(pRaf);
  if (!playerVis) return;
  const tick = now => {
    const h = H[cur], m = media[h.id];
    let p;
    if (h.still) { p = (now - stillT0) / 1000 / STILL; if (p >= 1) { go(cur + 1, 1); return; } }
    else p = m.duration ? m.currentTime / m.duration : 0;
    barEls[cur].firstChild.style.transform = `scaleX(${Math.min(1, p).toFixed(3)})`;
    pRaf = requestAnimationFrame(tick);
  };
  pRaf = requestAnimationFrame(tick);
}
new IntersectionObserver(es => {
  playerVis = es[0].isIntersecting;
  if (cur < 0) go(0, 1);
  const h = H[cur], m = media[h.id];
  if (playerVis) { if (!h.still) m.play().catch(() => { }); else stillT0 = performance.now(); loop(); }
  else { if (!h.still) m.pause(); cancelAnimationFrame(pRaf); }
}, { threshold: .35 }).observe(player);
$('#prevBtn').addEventListener('click', () => { if (swiped) return; go(cur - 1, -1); });
$('#nextBtn').addEventListener('click', () => { if (swiped) return; go(cur + 1, 1); });
hookBtns.forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; go(i, i > cur ? 1 : -1); }));
player.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, -1); }
});
let px = 0, py = 0;
player.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; swiped = false; }, { passive: true });
player.addEventListener('pointerup', e => {
  const dx = e.clientX - px, dy = e.clientY - py;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped = true; go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); setTimeout(() => { swiped = false; }, 350); }
}, { passive: true });
const soundBtn = $('#soundBtn');
soundBtn.addEventListener('click', () => {
  muted = !muted;
  soundBtn.setAttribute('aria-pressed', String(!muted));
  $('.sound-t', soundBtn).textContent = muted ? 'Sound on' : 'Sound off';
  const h = H[cur], m = media[h.id];
  if (!h.still) { m.muted = muted; if (!muted) m.play().catch(() => { }); }
});

/* ---------- 5. brands as the credits roll, one row at a time ---------- */
const credits = $('#credits');
credits.innerHTML = C.brands.map((b, i) => {
  const inner = `<svg class="credit-tick" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9"/><path d="M5 9.4l2.6 2.5L13 6.4"/></svg>
<span class="brand-name">${esc(b.name)}<small>${b.tag ? '@' + esc(b.tag) : 'on my profile highlights'}</small></span>
<span class="credit-side">${b.code ? `<b>${esc(b.code)}</b>` : ''}${esc(b.where)}</span>`;
  const href = b.post ? IG(b.post) : C.ig;
  return `<li style="--d:${(i % 5 * .07 + Math.floor(i / 5) * .05).toFixed(2)}s"><a class="credit-row" href="${href}" target="_blank" rel="noopener" aria-label="${esc(b.name)}, ${esc(b.where)}${b.post ? ', open the reel' : ', see the highlight on her profile'}">${inner}</a></li>`;
}).join('');
if (RM() || !('IntersectionObserver' in window)) $$('li', credits).forEach(li => li.classList.add('in'));
else {
  const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); cio.unobserve(e.target); } }), { threshold: .3 });
  $$('li', credits).forEach(li => cio.observe(li));
}

/* ---------- 6. what you can book me for: tabs with a sliding ink and a height-eased pane swap ---------- */
const tabs = $$('.tabs [role=tab]'), ink = $('.tabs-ink'), panes = $('#panes');
function placeInk(t) { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft}px)`; }
function selectTab(t, focus) {
  const old = tabs.find(x => x.getAttribute('aria-selected') === 'true');
  if (old === t) return;
  const oldP = $('#' + old.getAttribute('aria-controls')), newP = $('#' + t.getAttribute('aria-controls'));
  const dir = tabs.indexOf(t) > tabs.indexOf(old) ? 1 : -1, h0 = panes.offsetHeight;
  tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
  placeInk(t);
  if (focus) t.focus();
  oldP.hidden = true; newP.hidden = false;
  const h1 = panes.offsetHeight;
  if (!RM()) {
    panes.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 420, easing: 'cubic-bezier(.2,.75,.2,1)' });
    [...newP.children].forEach((c, k) => c.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 90, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }));
  }
  if (newP.id === 'p-model') mRail.go(0);
  lazyVids();
}
tabs.forEach(t => t.addEventListener('click', () => selectTab(t)));
$('.tabs').addEventListener('keydown', e => {
  const i = tabs.findIndex(x => x.getAttribute('aria-selected') === 'true');
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true); }
});
addEventListener('resize', () => placeInk(tabs.find(x => x.getAttribute('aria-selected') === 'true')));
document.fonts && document.fonts.ready.then(() => placeInk(tabs[0]));
placeInk(tabs[0]);
const mRail = UI.rail($('#mrail'), $('#mDots'));
$('#bio').innerHTML = C.bio.map(l => `<li>${esc(l)}</li>`).join('');

/* model reels play only while on screen */
const vio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !RM()) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => { }); } else v.pause();
}), { threshold: .5 }) : null;
function lazyVids() { if (vio) $$('[data-lazyvid]').forEach(v => { vio.unobserve(v); vio.observe(v); }); }
lazyVids();

/* ---------- 7. the brief builder: five steps, a live brief card, then copy + open her DMs ---------- */
const S = { brand: '', link: '', need: [], count: '', product: '', posting: '', when: '', date: '', name: '', contact: '', note: '' };
const NEEDS = ['UGC videos', 'Modelling', 'Social media management', 'Marketing consulting'];
const STEPS = [
  { t: 'Who’s the brand?', f: [{ k: 'brand', type: 'text', label: 'Brand name', req: 1, ac: 'organization' }, { k: 'link', type: 'text', label: 'Instagram or website', opt: 1, ph: '@yourbrand' }] },
  { t: 'What do you need?', f: [{ k: 'need', type: 'multi', label: 'Pick any', opts: NEEDS, req: 1 }, { k: 'count', type: 'choice', label: 'How many videos?', opts: ['1', '2 to 3', '4 or more', 'Not sure yet'], opt: 1, show: () => S.need.includes('UGC videos') }] },
  { t: 'What’s the product?', f: [{ k: 'product', type: 'area', label: 'What is it, and what should the video do?', req: 1, ph: 'A new serum. Show it on oily skin, keep it real.' }, { k: 'posting', type: 'choice', label: 'Who posts it?', opts: ['You post it', 'I post it as a collab', 'Both', 'Not sure'], opt: 1 }] },
  { t: 'When do you need it?', f: [{ k: 'when', type: 'choice', label: 'Timeline', opts: ['This week', 'This month', 'Next month', 'Flexible'], req: 1 }, { k: 'date', type: 'date', label: 'A date, if there is one', opt: 1 }] },
  { t: 'How do I reach you?', f: [{ k: 'name', type: 'text', label: 'Your name', req: 1, ac: 'name' }, { k: 'contact', type: 'text', label: 'Email or WhatsApp', req: 1, ac: 'email' }, { k: 'note', type: 'area', label: 'Anything else', opt: 1 }] }
];
const ROWS = [['Brand', () => S.brand + (S.link ? ' · ' + S.link : '')], ['Need', () => S.need.map(n => n === 'UGC videos' && S.count ? (S.count === 'Not sure yet' ? 'UGC videos (count not set yet)' : `UGC videos (${S.count === '1' ? '1 video' : S.count + ' videos'})`) : n).join(', ')],
  ['Product', () => S.product], ['Posting', () => S.posting], ['When', () => S.when + (S.date ? ', by ' + niceDate(S.date) : '')], ['From', () => S.name + (S.contact ? ' · ' + S.contact : '')]];
function niceDate(d) { const x = new Date(d + 'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
const stepsEl = $('#steps'), host = $('#stepHost'), countEl = $('#stepCount'), backBtn = $('#backBtn'), nextBtn = $('#nextStep'), form = $('#bform');
stepsEl.innerHTML = STEPS.map(() => '<i><b></b></i>').join('');
const cardRows = $('#cardRows');
cardRows.innerHTML = ROWS.map(([k]) => `<div><dt>${k}</dt><dd class="empty">waiting</dd></div>`).join('');
const cardDD = $$('dd', cardRows);
let step = 0, maxDone = 0;
function paintCard(flashKey) {
  ROWS.forEach(([k, fn], i) => {
    const v = fn().trim(), dd = cardDD[i], was = dd.textContent;
    dd.textContent = v || 'waiting'; dd.classList.toggle('empty', !v);
    if (v && v !== was && flashKey === k && !RM()) { dd.classList.remove('flash'); void dd.offsetWidth; dd.classList.add('flash'); }
  });
  $('#cardN').textContent = Math.min(maxDone, 5) + '/5';
}
const ROWKEY = { brand: 'Brand', link: 'Brand', need: 'Need', count: 'Need', product: 'Product', posting: 'Posting', when: 'When', date: 'When', name: 'From', contact: 'From', note: 'From' };
function fieldHTML(f) {
  const id = 'b-' + f.k, lab = `${esc(f.label)}${f.opt ? ' <span class="opt">(optional)</span>' : ''}`;
  if (f.type === 'multi' || f.type === 'choice') {
    const type = f.type === 'multi' ? 'checkbox' : 'radio';
    return `<fieldset class="field" data-k="${f.k}"${f.show && !f.show() ? ' hidden' : ''}><legend>${lab}</legend><div class="chips">${f.opts.map(o => `<label class="chip"><input type="${type}" name="${f.k}" value="${esc(o)}"${(f.type === 'multi' ? S[f.k].includes(o) : S[f.k] === o) ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div><p class="err" id="${id}-e" hidden></p></fieldset>`;
  }
  const attrs = `id="${id}" name="${f.k}" ${f.req ? 'required aria-required="true"' : ''} ${f.ac ? `autocomplete="${f.ac}"` : ''} ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} aria-describedby="${id}-e"`;
  const input = f.type === 'area' ? `<textarea ${attrs}>${esc(S[f.k])}</textarea>` : `<input type="${f.type === 'date' ? 'date' : 'text'}" ${attrs} value="${esc(S[f.k])}">`;
  return `<div class="field" data-k="${f.k}"><label for="${id}">${lab}</label>${input}<p class="err" id="${id}-e" hidden></p></div>`;
}
function message() {
  const L = ['Hi Raya! 🍒 A brief from your website:', '', 'Brand: ' + S.brand + (S.link ? ' (' + S.link + ')' : ''), 'Need: ' + ROWS[1][1]()];
  L.push('Product: ' + S.product);
  if (S.posting) L.push('Who posts it: ' + S.posting);
  L.push('Timeline: ' + ROWS[4][1]());
  L.push('From: ' + S.name + ', ' + S.contact);
  if (S.note) L.push('Note: ' + S.note);
  return L.join('\n');
}
function render(dir) {
  const old = host.firstElementChild, el = document.createElement('div');
  el.className = 'step';
  if (step < STEPS.length) {
    const st = STEPS[step];
    el.innerHTML = `<h3>${esc(st.t)}</h3>${st.f.map(fieldHTML).join('')}`;
    countEl.textContent = `Step ${step + 1} of ${STEPS.length}`;
    nextBtn.textContent = step === STEPS.length - 1 ? 'Review' : 'Next';
    nextBtn.hidden = false;
  } else {
    el.innerHTML = `<h3>Here’s your brief</h3><pre class="msg" id="msg">${esc(message())}</pre>
<div class="send"><a class="btn btn--main" id="sendDm" href="${C.dm}" target="_blank" rel="noopener">Copy it and open my DMs</a><button class="btn" type="button" id="copyBrief">Just copy the brief</button></div>
<p class="send-note">Instagram doesn’t let a link fill in the chat, so the brief is copied for you. Paste it when my DMs open.</p>`;
    countEl.textContent = 'Ready to send';
    nextBtn.hidden = true;
  }
  backBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
  [...stepsEl.children].forEach((b, k) => b.classList.toggle('done', k < Math.max(step, 0) || (step >= STEPS.length && k < STEPS.length)));
  host.appendChild(el);
  if (old) {
    if (!RM() && dir) {
      old.style.position = 'absolute'; old.style.inset = '0 0 auto 0';
      old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 36}px)` }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
      el.animate([{ opacity: 0, transform: `translateX(${dir * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
    } else old.remove();
  }
  wire(el);
}
function wire(el) {
  $$('input, textarea', el).forEach(inp => {
    const k = inp.name;
    const upd = () => {
      if (inp.type === 'checkbox') S[k] = $$(`input[name="${k}"]:checked`, el).map(x => x.value);
      else if (inp.type === 'radio') S[k] = ($(`input[name="${k}"]:checked`, el) || {}).value || '';
      else S[k] = inp.value.trim();
      const e = $('#b-' + k + '-e'); if (e) { e.hidden = true; } inp.removeAttribute('aria-invalid');
      $$('.field[data-k]', el).forEach(fs => { const f = STEPS[step] && STEPS[step].f.find(x => x.k === fs.dataset.k); if (f && f.show) fs.hidden = !f.show(); });
      paintCard(ROWKEY[k]);
    };
    inp.addEventListener(inp.type === 'checkbox' || inp.type === 'radio' ? 'change' : 'input', upd);
  });
  const send = $('#sendDm', el), copyB = $('#copyBrief', el);
  if (send) send.addEventListener('click', () => { copy(message()); UI.toast('Brief copied. Paste it in my DMs.'); });
  if (copyB) copyB.addEventListener('click', () => { copy(message()); UI.toast('Brief copied'); });
}
function copy(text) {
  let ok = false;
  try {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); ta.remove();
  } catch (e) { }
  try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => { }); } catch (e) { }
  window.__copied = text;
  return ok;
}
function validate() {
  const st = STEPS[step]; let first = null;
  st.f.forEach(f => {
    if (!f.req || (f.show && !f.show())) return;
    const v = S[f.k], bad = Array.isArray(v) ? !v.length : !v;
    const e = $('#b-' + f.k + '-e');
    let msg = '';
    if (bad) msg = f.type === 'multi' ? 'Pick at least one' : f.type === 'choice' ? 'Pick one' : 'I need this one';
    else if (f.k === 'contact' && !/@|\d{6,}/.test(v.replace(/[\s()+-]/g, ''))) msg = 'An email or a phone number, please';
    if (e) { e.textContent = msg; e.hidden = !msg; }
    const inp = $('#b-' + f.k);
    if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg && !first) first = inp || $(`input[name="${f.k}"]`, host);
  });
  if (first) { first.focus({ preventScroll: true }); return false; }
  return true;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  if (step >= STEPS.length || !validate()) return;
  step++; maxDone = Math.max(maxDone, step); paintCard(); render(1);
  if (form.getBoundingClientRect().top < 56) form.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
});
backBtn.addEventListener('click', () => { if (step > 0) { step--; render(-1); } });
$$('[data-need]').forEach(a => a.addEventListener('click', () => {
  const n = a.dataset.need;
  if (!S.need.includes(n)) S.need.push(n);
  paintCard('Need');
  if (step === 1) render(0);
}));
render(0); paintCard();

/* ---------- 8. page machinery ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute('href'), t = id === '#top' ? document.body : $(id);
  if (!t) return;
  e.preventDefault();
  if (id === '#top') scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
  else t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
});
$$('.wipe').forEach(h => { h.innerHTML = `<span class="wipe-t">${h.innerHTML}</span>`; });
UI.bar($('.bar'), '#closer, .foot, #bform');
UI.reveal();
if (fine) $$('.fan img').forEach((img, k) => {
  const fan = img.parentNode;
  fan.addEventListener('pointerenter', () => img.style.transform = ['translateX(-78%) rotate(-12deg)', 'translateY(-14px)', 'translateX(78%) rotate(12deg)'][k]);
  fan.addEventListener('pointerleave', () => img.style.transform = '');
});
