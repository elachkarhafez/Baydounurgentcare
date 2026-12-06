/* Joy Mukbangs. The page is her thumbnail system come alive: every reel is her cover rebuilt in live type that builds
   itself the way her covers look (script that writes on, ribbons that unfurl, puffy letters that pop, stickers), and
   every cover opens into the real reel with what she ordered and where to find it. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const H = document.documentElement, R = C.reels;
const icon = (id, cls) => `<svg class="${cls || ''}" aria-hidden="true"><use href="#${id}"/></svg>`;
const statIcon = r => icon(r.stat[1] === 'plays' ? 'play' : 'heart');
const onEnter = (el, fn, th) => {
  if (!el) return;
  if (RM() || !('IntersectionObserver' in window)) { fn(el); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: th || .25 });
  io.observe(el);
};

/* ---------- her cover lettering as live type ---------- */
const splitCh = s => [...s].map(c => `<span class="ch">${esc(c)}</span>`).join('');
function titleHTML(r) {
  return '<div class="ct" aria-hidden="true">' + r.title.map(([t, cls, fx]) => {
    if (cls === 'sparks') return `<div class="ct-l sparks" data-fx="sticker">${icon('spark').repeat(4)}</div>`;
    const ps = t.split('|'), stack = /arabic|sticker/.test(cls);
    const inner = ps.map((p, i) => `<span class="p${i}">${fx === 'pop' && !stack ? splitCh(p) : esc(p)}</span>`).join(stack ? '' : ' ');
    return `<div class="ct-l ${cls}" data-fx="${fx}"><span class="ct-in">${inner}</span>${/withflag/.test(cls) ? icon('flag', 'flag') : ''}</div>`;
  }).join('') + '</div>';
}
function buildTitle(ct, at) {
  if (!ct) return 0;
  ct.getAnimations({ subtree: true }).forEach(a => a.cancel());
  if (RM()) return 0;
  let t = at || 0;
  const A = (el, kf, dur, d, ease) => el.animate(kf, { duration: dur, delay: d * 1000, fill: 'both', easing: ease || 'cubic-bezier(.2,.8,.2,1)' });
  $$('.ct-l', ct).forEach(l => {
    const fx = l.dataset.fx;
    if (fx === 'write') { A(l, [{ clipPath: 'inset(-30% 100% -30% -8%)', translate: '-.15em 0' }, { clipPath: 'inset(-30% -8% -30% -8%)', translate: '0 0' }], 600, t); t += .34; }
    else if (fx === 'unfurl') { A(l, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1.07)', opacity: 1, offset: .7 }, { transform: 'scaleX(1)', opacity: 1 }], 520, t); A($('.ct-in', l), [{ opacity: 0, translate: '0 .3em' }, { opacity: 1, translate: '0 0' }], 360, t + .26); t += .34; }
    else if (fx === 'pop') { const chs = $$('.ch', l); chs.forEach((c, k) => A(c, [{ transform: 'translateY(.45em) scale(0)', opacity: 0 }, { transform: 'translateY(-.08em) scale(1.25)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 440, t + k * .035, 'ease-out')); t += .18 + chs.length * .035; }
    else if (fx === 'slide') { A(l, [{ clipPath: 'inset(-30% -8% -30% 100%)' }, { clipPath: 'inset(-30% -8% -30% -8%)' }], 760, t); t += .5; }
    else if (fx === 'sticker') { A(l, [{ transform: 'scale(0) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.18) rotate(4deg)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], 540, t); t += .2; }
  });
  return t;
}

/* ---------- the opening: the lollipop swirls in, Joy writes itself, Mukbangs pops up, sprinkles and sparkles ---------- */
const sign = $('#sign');
let started = false;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 5 },
  exit: 'split',
  handoff: { at: 1.6, dur: .6 },
  stageWidth: Math.min(innerWidth * .88, 560),
  beats: [
    { type: 'custom', at: 0, run(c) {
      const drop = [{ opacity: 0, translate: '0px -170px', scale: .7 }, { opacity: 1, translate: '0px 0px', scale: 1.1, offset: .5 }, { opacity: 1, translate: '0px -16px', scale: .97, offset: .72 }, { opacity: 1, translate: '0px 0px', scale: 1 }];
      c.pick('candy').forEach(x => c.animate(x.g, drop, { at: 0, dur: .6, ease: 'cubic-bezier(.3,.6,.4,1)' }));
      c.pick('swirl').forEach(x => c.animate(x.g, [{ opacity: 0, translate: '0px -170px', rotate: '-720deg', scale: .5 }, { opacity: 1, translate: '0px 0px', rotate: '-330deg', scale: 1.1, offset: .22 }, { translate: '0px -16px', rotate: '-210deg', scale: .97, offset: .32 }, { translate: '0px 0px', rotate: '-140deg', scale: 1, offset: .44 }, { opacity: 1, translate: '0px 0px', rotate: '0deg', scale: 1 }], { at: 0, dur: 1.4, ease: 'cubic-bezier(.3,.6,.3,1)' }));
      return 1.4;
    } },
    { type: 'custom', at: .3, run(c) {
      const d = LOGO.parts.find(p => p.id === 'disc').bbox, cx = (d[0] + d[2]) / 2, cy = (d[1] + d[3]) / 2, r0 = (d[2] - d[0]) / 2;
      ['#F0699B', '#D71C22', '#FDE30A'].forEach((col, k) => {
        const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', r0); ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', col); ring.setAttribute('stroke-width', 5);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = '50% 50%';
        c.S.fx.appendChild(ring); c.temp(ring);
        c.animate(ring, [{ scale: .9, opacity: 0 }, { scale: 1.05, opacity: .95, offset: .1 }, { scale: 2.9 + k * .5, opacity: 0 }], { at: .3 + k * .08, dur: .75, ease: 'cubic-bezier(.2,.7,.3,1)' });
      });
      return 1.2;
    } },
    { type: 'rise', target: 'stick', at: .42, dur: .45, dy: 34 },
    { type: 'pop', target: 'bow', at: .62, dur: .45, from: 0, over: 1.3 },
    { type: 'trace', target: 'joy', at: .32, dur: .62, stagger: .14 },
    { type: 'fill', target: 'joy', at: .82, dur: .3, stagger: .1 },
    { type: 'rise', target: 'muk', at: .82, dur: .45, stagger: .05, dy: 46 },
    { type: 'particles', from: 'candy', shape: 'star', count: 14, color: ['#FDE30A', '#FFFFFF', '#F0699B'], at: .98, dur: .2, life: .85 },
    { type: 'particles', from: 'candy', shape: 'dot', count: 16, color: ['#D71C22', '#F0699B', '#FDE30A', '#185319'], at: 1.08, dur: .25, life: .8 },
    { type: 'particles', from: 'muk', shape: (s, col) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M0 ${s * .9}C${-s * 1.6} ${-s * .2} ${-s * .6} ${-s * 1.3} 0 ${-s * .45}C${s * .6} ${-s * 1.3} ${s * 1.6} ${-s * .2} 0 ${s * .9}Z`); p.setAttribute('fill', col); return p; }, count: 9, color: ['#F0699B', '#D71C22', '#FDC5DC'], at: 1.15, dur: .25, angle: -90, spread: 120, life: .9, size: 9 },
    { type: 'pop', target: 'gloss', at: 1.22, dur: .35 },
    { type: 'sweep', at: 1.3, dur: .5 }
  ],
  onDone: () => setTimeout(() => { if (!started) { started = true; startDeck(); } }, 0)
});
const brand = $('.brand');
const spin = () => { brand.classList.remove('spin'); void brand.offsetWidth; brand.classList.add('spin'); };
brand.addEventListener('animationend', () => brand.classList.remove('spin'));
if (matchMedia('(hover: hover) and (pointer: fine)').matches) brand.addEventListener('pointerenter', spin);
brand.addEventListener('click', spin);

/* ---------- hero: a deck of her covers, the front one live ---------- */
const deck = $('#deck'), N = R.length;
deck.innerHTML = R.map((r, i) => `<div class="card" data-i="${i}" role="group" aria-roledescription="slide" aria-label="${esc(r.place)}, ${i + 1} of ${N}">
<div class="card-in"><img src="media/clips/${r.code}.jpg" alt="Joy with ${esc(r.place)}" width="480" height="640"${i > 1 && i < N - 1 ? ' loading="lazy"' : ''}>
<video muted playsinline loop preload="none" data-src="media/clips/${r.code}.mp4" aria-hidden="true"></video>${titleHTML(r)}
<span class="chip">${statIcon(r)}${esc(r.stat[0])} ${esc(r.stat[1])}</span><span class="tapme">${icon('play')}Watch</span></div></div>`).join('');
const cards = $$('.card', deck), ddots = $('#deckDots');
ddots.innerHTML = R.map((r, i) => `<button type="button" aria-label="Show ${esc(r.place)}"></button>`).join('');
let front = 0, heroOn = true, lastTouch = 0, timer = 0;
function place(i, build) {
  front = (i + N) % N;
  cards.forEach((c, k) => {
    let d = ((k - front) % N + N) % N; if (d > N / 2) d -= N;
    c.dataset.pos = Math.abs(d) <= 2 ? d : 'far';
    c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
    const v = $('video', c);
    if (d === 0) {
      if (!v.src) v.src = v.dataset.src;
      if (heroOn && !RM()) v.play().catch(() => { });
    } else { v.pause(); c.classList.remove('playing'); }
  });
  $$('button', ddots).forEach((b, k) => { b.classList.toggle('on', k === front); b.setAttribute('aria-current', k === front ? 'true' : 'false'); });
  if (build !== false) buildTitle($('.ct', cards[front]), .28);
}
cards.forEach(c => $('video', c).addEventListener('playing', () => c.classList.add('playing')));
function startDeck() {
  place(0);
  schedule();
}
function schedule() {
  clearTimeout(timer);
  if (RM()) return;
  timer = setTimeout(() => { if (heroOn && !document.hidden && Date.now() - lastTouch > 7000 && !V.open) place(front + 1); schedule(); }, 5200);
}
place(0, false);
$$('[data-deck]').forEach(b => b.addEventListener('click', () => { lastTouch = Date.now(); place(front + +b.dataset.deck); }));
$$('button', ddots).forEach((b, k) => b.addEventListener('click', () => { lastTouch = Date.now(); place(k); }));
let px = null, py = 0, swiped = false;
deck.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; swiped = false; });
deck.addEventListener('pointerup', e => {
  if (px == null) return;
  const dx = e.clientX - px, dy = e.clientY - py; px = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; lastTouch = Date.now(); place(front + (dx < 0 ? 1 : -1)); }
});
deck.addEventListener('click', e => {
  const c = e.target.closest('.card'); if (!c || swiped) return;
  lastTouch = Date.now();
  const i = +c.dataset.i;
  if (i === front) openViewer(i, c); else place(i);
});
deck.tabIndex = 0;
deck.setAttribute('aria-describedby', 'hero-h');
deck.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); lastTouch = Date.now(); place(front + (e.key === 'ArrowRight' ? 1 : -1)); }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(front, cards[front]); }
});
if ('IntersectionObserver' in window) new IntersectionObserver(es => {
  heroOn = es[0].isIntersecting;
  const v = $('video', cards[front]);
  if (heroOn && !RM() && v.src) v.play().catch(() => { }); else v.pause();
}, { threshold: .2 }).observe(deck);

/* ---------- the covers she posted ---------- */
const rail = $('#coverRail');
rail.innerHTML = R.map((r, i) => `<button class="cov deal" type="button" data-i="${i}" style="transition-delay:${(i * .08).toFixed(2)}s">
<span class="cov-img"><img src="media/covers/${r.code}.jpg" alt="Her cover for ${esc(r.place)}" width="540" height="960" loading="lazy"><span class="cov-play">${statIcon(r)}${esc(r.stat[0])} ${esc(r.stat[1])}</span></span>
<b>${esc(r.place)}</b><small>@${esc(r.handle)}</small></button>`).join('');
UI.rail(rail, $('#coverDots'));
onEnter(rail, () => { $$('.cov', rail).forEach(c => c.classList.remove('deal')); setTimeout(() => $$('.cov', rail).forEach(c => c.style.transitionDelay = ''), 1200); }, .15);
rail.addEventListener('click', e => { const c = e.target.closest('.cov'); if (c) openViewer(+c.dataset.i, c); });

/* ---------- headings pop in word by word, like her titles ---------- */
$$('[data-build]').forEach(h => {
  h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  const ws = $$('.w', h);
  if (!RM()) ws.forEach(w => w.style.opacity = 0);
  onEnter(h, () => ws.forEach((w, k) => {
    w.style.opacity = '';
    w.animate([{ opacity: 0, transform: 'translateY(.5em) scale(.6) rotate(-6deg)' }, { opacity: 1, transform: 'translateY(-.06em) scale(1.08) rotate(1deg)', offset: .65 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 70, easing: 'ease-out', fill: 'backwards' });
  }), .4);
});

/* ---------- the numbers as her stickers ---------- */
const burst = (() => { let p = []; for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2, r = k % 2 ? 41 : 50; p.push((52 + r * Math.cos(a)).toFixed(1) + ',' + (52 + r * Math.sin(a)).toFixed(1)); } return `<svg viewBox="0 0 104 104" aria-hidden="true"><polygon points="${p.join(' ')}" fill="#FDE30A" stroke="#0D0909" stroke-width="3" stroke-linejoin="round"/></svg>`; })();
const stk = $('#stickers');
stk.innerHTML = C.stats.map(s => `<div class="stk ${s.kind} wait"><div class="stk-b">${s.kind === 'burst' ? burst : s.kind === 'heart' ? '<svg viewBox="-1 -1 26 24" aria-hidden="true"><use href="#heart" fill="#F0699B" stroke="#C04471" stroke-width="1"/></svg>' : ''}<span data-n="${s.n}" data-suf="${esc(s.suf)}">${s.n}${esc(s.suf)}</span></div><p>${esc(s.label)}</p></div>`).join('');
const fmt = (v, n) => (String(n).includes('.') ? v.toFixed(1) : Math.round(v).toString());
onEnter(stk, () => $$('.stk', stk).forEach((s, k) => setTimeout(() => {
  s.classList.remove('wait');
  const sp = $('span', s), n = +sp.dataset.n, suf = sp.dataset.suf, t0 = performance.now();
  if (RM()) return;
  const tick = now => { const p = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - p, 3); sp.textContent = fmt(n * e, n) + suf; if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}, k * 120)), .3);

/* ---------- places she's covered ---------- */
const bw = $('#brandwall');
bw.innerHTML = C.brands.map((b, i) => {
  const inner = `<span class="bwn">${esc(b.name)}${b.note ? ` <small>${esc(b.note)}</small>` : ''}</span>`;
  return `<li class="bw ${b.style} wait" style="transition-delay:${(i * .08).toFixed(2)}s">${b.ig ? `<a href="https://www.instagram.com/${esc(b.ig)}/" target="_blank" rel="noopener" aria-label="${esc(b.name)} on Instagram">${inner}</a>` : `<span class="bwl">${inner}</span>`}</li>`;
}).join('');
onEnter(bw, () => { $$('.bw', bw).forEach(b => b.classList.remove('wait')); setTimeout(() => $$('.bw', bw).forEach(b => b.style.transitionDelay = ''), 1400); }, .2);

/* ---------- the reel viewer: the cover flies up, peels off, the reel plays ---------- */
const V = { el: $('#viewer'), open: false, i: 0, from: null, last: null }, vm = $('#vmedia'), vid = $('#vvid'), vcov = $('#vcover'), vinfo = $('#vinfo'), vbar = $('#vprog'), vsound = $('#vsound'), vend = $('#vend');
const telHref = n => { let d = n.replace(/[^\d+]/g, ''); if (d[0] === '+') return d; if (d[0] === '0') d = d.slice(1); return '+961' + d; };
function infoHTML(r) {
  const where = r.where.map(([a, n]) => `<li>${esc(a)}${n ? ` · <a href="tel:${telHref(n)}">${esc(n)}</a>` : ''}</li>`).join('');
  return `<div class="v-head"><h3 id="v-place">${esc(r.place)}</h3><a href="https://www.instagram.com/${esc(r.handle)}/" target="_blank" rel="noopener">@${esc(r.handle)}</a></div>
<p class="v-stat">${statIcon(r)}${esc(r.stat[0])} ${esc(r.stat[1])} on Instagram</p>
${r.ar ? `<div class="v-ar"><p lang="ar" dir="rtl">${esc(r.ar)}</p><p>${esc(r.gloss)}</p></div>` : ''}
<div class="v-sec"><h4>What I tried</h4><ul>${r.tried.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
${where ? `<div class="v-sec"><h4>Where to find them</h4><ul>${where}</ul></div>` : ''}
<div class="v-acts"><a class="btn btn-white" href="https://www.instagram.com/reel/${esc(r.code)}/" target="_blank" rel="noopener">Full reel on Instagram</a><a class="btn btn-outline-w" href="#collab" data-vclose>Get a reel like this</a></div>`;
}
let raf = 0;
const prog = () => { if (vid.duration) vbar.style.transform = `scaleX(${(vid.currentTime / vid.duration).toFixed(4)})`; if (!vid.paused) raf = requestAnimationFrame(prog); };
vid.addEventListener('play', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(prog); });
vid.addEventListener('ended', () => { vend.hidden = false; vbar.style.transform = 'scaleX(1)'; });
function fill(i) {
  const r = R[(i + N) % N]; V.i = (i + N) % N;
  vid.pause(); vid.src = `media/reels/${r.code}.mp4`; vid.poster = `media/covers/${r.code}.jpg`;
  vcov.src = `media/covers/${r.code}.jpg`; vcov.alt = `Her cover for ${r.place}`; vcov.getAnimations().forEach(a => a.cancel()); vcov.style.visibility = '';
  vend.hidden = true; vbar.style.transform = 'scaleX(0)'; $('#vfull').href = `https://www.instagram.com/reel/${r.code}/`;
  vinfo.innerHTML = infoHTML(r);
}
function peel(now) {
  const go = () => {
    vid.muted = vsound.getAttribute('aria-pressed') !== 'true';
    vid.play().catch(() => { vid.controls = true; });
    if (RM()) { vcov.style.visibility = 'hidden'; return; }
    vcov.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-6%) rotate(-4deg) scale(1.02)', opacity: 1, offset: .3 }, { transform: 'translateY(-60%) rotate(-12deg) scale(.86)', opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  };
  now ? go() : setTimeout(() => V.open && go(), 650);
}
function fly(src, done) {
  const img = $('img', src), a = img.getBoundingClientRect(), b = vm.getBoundingClientRect();
  if (!a.width || !b.width) { done(); return; }
  const f = new Image(); f.src = vcov.src; f.alt = ''; f.className = 'flyer';
  Object.assign(f.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  document.body.appendChild(f); vm.style.visibility = 'hidden';
  const k = a.width / b.width, hk = b.height * k, cy = Math.max(0, (hk - a.height) / 2) / k;
  f.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top - Math.max(0, (hk - a.height) / 2)}px) scale(${k})`, clipPath: `inset(${cy}px 0 ${cy}px 0 round ${16 / k}px)` },
    { transform: 'none', clipPath: 'inset(0 0 0 0 round 18px)' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' })
    .finished.then(() => { vm.style.visibility = ''; f.remove(); done(); }, () => { vm.style.visibility = ''; f.remove(); done(); });
}
function openViewer(i, src) {
  if (V.open) return;
  V.open = true; V.last = document.activeElement; V.from = src;
  $('video', cards[front]).pause();
  fill(i);
  V.el.hidden = false; H.classList.add('pr-modal');
  requestAnimationFrame(() => {
    V.el.classList.add('open');
    if (src && !RM()) fly(src, () => peel()); else peel(true);
    setTimeout(() => $('.v-x', V.el).focus({ preventScroll: true }), 80);
  });
}
function closeViewer() {
  if (!V.open) return;
  V.open = false; vid.pause(); cancelAnimationFrame(raf);
  V.el.classList.remove('open');
  const box = $('.v-box', V.el);
  const end = () => { V.el.hidden = true; H.classList.remove('pr-modal'); vid.removeAttribute('src'); vid.load(); if (V.last && V.last.focus) V.last.focus({ preventScroll: true }); if (heroOn) place(front, false); };
  if (RM()) end(); else box.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px) scale(.97)' }], { duration: 260, easing: 'ease-in' }).finished.then(end, end);
}
function stepViewer(d) {
  if (!V.open) return;
  if (RM()) { fill(V.i + d); peel(true); return; }
  vid.pause();
  vm.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 45}%) rotate(${-d * 5}deg)`, opacity: 0 }], { duration: 240, easing: 'ease-in' }).finished.then(() => {
    fill(V.i + d);
    vm.animate([{ transform: `translateX(${d * 45}%) rotate(${d * 5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    peel();
  });
}
V.el.addEventListener('click', e => { if (e.target.closest('[data-vclose]')) closeViewer(); });
$$('[data-vstep]').forEach(b => b.addEventListener('click', () => stepViewer(+b.dataset.vstep)));
vsound.addEventListener('click', () => { const on = vsound.getAttribute('aria-pressed') !== 'true'; vsound.setAttribute('aria-pressed', on); vsound.textContent = on ? 'Sound off' : 'Sound on'; vid.muted = !on; if (on && vid.paused) vid.play().catch(() => { }); });
$('#vreplay').addEventListener('click', () => { vend.hidden = true; vid.currentTime = 0; vid.play().catch(() => { }); });
let vx = null;
vm.addEventListener('pointerdown', e => { vx = e.clientX; });
vm.addEventListener('pointerup', e => { if (vx == null) return; const dx = e.clientX - vx; vx = null; if (Math.abs(dx) > 50) stepViewer(dx < 0 ? 1 : -1); });
document.addEventListener('keydown', e => {
  if (!V.open) return;
  if (e.key === 'Escape') { e.preventDefault(); closeViewer(); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (!/INPUT|TEXTAREA/.test(document.activeElement.tagName)) stepViewer(e.key === 'ArrowRight' ? 1 : -1); }
  else if (e.key === 'Tab') {
    const f = $$('a[href],button:not([hidden])', V.el).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    else if (!V.el.contains(document.activeElement)) { e.preventDefault(); f[0].focus(); }
  }
});
$$('[data-watch]').forEach(b => b.addEventListener('click', () => openViewer(front, null)));

/* ---------- collab: three steps, then copy and open her DMs ---------- */
const STEPS = [
  { title: 'Who are you?', hint: 'So I know who I am talking to.', fields: [
    { name: 'type', label: 'You are a', type: 'choice', options: ['Restaurant', 'Café', 'Bakery or sweets', 'Brand or product', 'Event or opening'], required: true },
    { name: 'place', label: 'Name of the place or brand', type: 'text', required: true, placeholder: 'Your place', autocomplete: 'organization' },
    { name: 'handle', label: 'Your Instagram (optional)', type: 'text', placeholder: '@yourplace' }] },
  { title: 'What should I try?', hint: 'Pick everything that fits.', fields: [
    { name: 'what', label: 'What is it', type: 'multi', options: ['New menu', 'Christmas or seasonal', 'A viral item', 'An opening', 'A giveaway'], required: true },
    { name: 'dish', label: 'The dish or the idea (optional)', type: 'textarea', placeholder: 'What do you want people to see?' },
    { name: 'area', label: 'Where are you?', type: 'text', required: true, placeholder: 'Mar Mikhael, Beirut' }] },
  { title: 'When, and who do I ask for?', hint: '', fields: [
    { name: 'when', label: 'Timing', type: 'choice', options: ['This week', 'This month', "I'm flexible"], required: true },
    { name: 'name', label: 'Your name', type: 'text', required: true, autocomplete: 'name' },
    { name: 'phone', label: 'WhatsApp or phone (optional)', type: 'tel', autocomplete: 'tel', placeholder: '+961' }] },
  { title: 'Ready to send', review: true }
];
const KEY = 'joymukbangs:collab';
let F = {}; try { F = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { F = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(F)); } catch (e) { } };
let step = 0;
const cstage = $('#cstage'), cprog = $('#cprog'), cnext = $('#cnext'), cback = $('#cback');
cprog.innerHTML = ['You', 'The idea', 'Timing'].map(t => `<li>${icon('lolly')}<span>${t}</span></li>`).join('');
function message() {
  const L = ['Hi Joy! Collab request from your website:', `Place: ${F.place || ''}${F.type ? ' (' + F.type + ')' : ''}`];
  if (F.handle) L.push('Instagram: ' + (F.handle[0] === '@' ? F.handle : '@' + F.handle));
  L.push('What: ' + (F.what || []).join(', '));
  if (F.dish) L.push('The idea: ' + F.dish);
  L.push('Where: ' + (F.area || ''), 'Timing: ' + (F.when || ''), 'Contact: ' + (F.name || '') + (F.phone ? ', ' + F.phone : ''));
  return L.join('\n');
}
function fieldHTML(f) {
  const id = 'f-' + f.name;
  if (f.type === 'choice' || f.type === 'multi') {
    const sel = [].concat(F[f.name] || []);
    return `<fieldset class="fld" data-f="${f.name}"><legend>${esc(f.label)}</legend><div class="chips">${f.options.map(o => `<label class="chip-i"><input type="${f.type === 'multi' ? 'checkbox' : 'radio'}" name="${f.name}" value="${esc(o)}"${sel.includes(o) ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div><p class="err" hidden></p></fieldset>`;
  }
  const at = `id="${id}" name="${f.name}"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ''}${f.autocomplete ? ` autocomplete="${f.autocomplete}"` : ''}${f.required ? ' required' : ''}`;
  const input = f.type === 'textarea' ? `<textarea ${at}>${esc(F[f.name] || '')}</textarea>` : `<input type="${f.type}" ${at} value="${esc(F[f.name] || '')}">`;
  return `<label class="fld" data-f="${f.name}"><span>${esc(f.label)}</span>${input}<p class="err" hidden></p></label>`;
}
function stepHTML(s) {
  if (s.review) return `<div class="cstep"><h3>${esc(s.title)}</h3><div class="dm"><p class="dm-to"><i>${icon('lolly')}</i>To @${esc(C.ig)}</p><p class="dm-msg">${esc(message())}</p></div>
<p class="dm-note">Instagram can't fill in a DM from a link, so this copies your message first. Paste it in the chat that opens.</p>
<div class="dm-acts"><a class="btn btn-red" id="sendIG" href="https://ig.me/m/${esc(C.ig)}" target="_blank" rel="noopener">Copy it and open my DMs</a><a class="btn btn-line" id="sendTT" href="https://www.tiktok.com/@${esc(C.tiktok)}" target="_blank" rel="noopener">Copy it and open my TikTok</a></div></div>`;
  return `<div class="cstep"><h3>${esc(s.title)}</h3>${s.hint ? `<p class="hint">${esc(s.hint)}</p>` : ''}${s.fields.map(fieldHTML).join('')}</div>`;
}
function readStep() {
  const s = STEPS[step]; if (s.review) return;
  s.fields.forEach(f => {
    if (f.type === 'multi') F[f.name] = $$(`input[name="${f.name}"]:checked`, cstage).map(x => x.value);
    else if (f.type === 'choice') { const c = $(`input[name="${f.name}"]:checked`, cstage); F[f.name] = c ? c.value : ''; }
    else F[f.name] = ($(`[name="${f.name}"]`, cstage).value || '').trim();
  });
  save();
}
function validate() {
  const s = STEPS[step]; let first = null;
  if (s.review) return true;
  s.fields.forEach(f => {
    const v = F[f.name], bad = f.required && (!v || (Array.isArray(v) && !v.length)), box = $(`[data-f="${f.name}"]`, cstage), er = $('.err', box);
    er.hidden = !bad; er.textContent = bad ? (f.type === 'text' ? 'Fill this in so I know where to go.' : 'Pick one so I know what to expect.') : '';
    $$('input,textarea', box).forEach(x => bad ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid'));
    if (bad && !first) first = $('input,textarea', box);
  });
  if (first) first.focus();
  return !first;
}
function renderStep(dir) {
  const s = STEPS[step], old = $('.cstep', cstage);
  const html = stepHTML(s);
  const show = () => {
    cstage.innerHTML = html;
    const now = $('.cstep', cstage);
    if (!RM() && dir) {
      now.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      $('h3', now).animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.06)', offset: .7 }, { transform: 'scaleX(1)' }], { duration: 480, easing: 'ease-out' });
    }
    if (s.review) {
      const send = () => () => { const ok = Order.copy(message()); UI.toast(ok ? 'Copied. Paste it in the chat.' : 'Opening it now'); };
      $('#sendIG').addEventListener('click', send()); $('#sendTT').addEventListener('click', send());
    }
  };
  if (old && !RM() && dir) old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 40}px)` }], { duration: 180, easing: 'ease-in' }).finished.then(show, show); else show();
  $$('li', cprog).forEach((li, k) => { li.classList.toggle('on', k === step); li.classList.toggle('done', k < step); });
  cback.style.visibility = step ? 'visible' : 'hidden';
  cnext.hidden = !!s.review;
  cnext.textContent = step === STEPS.length - 2 ? 'See my message' : 'Next';
}
$('#cform').addEventListener('submit', e => { e.preventDefault(); readStep(); if (!validate()) return; step = Math.min(STEPS.length - 1, step + 1); renderStep(1); });
cback.addEventListener('click', () => { readStep(); step = Math.max(0, step - 1); renderStep(-1); });
cstage.addEventListener('input', e => { const b = e.target.closest('[data-f]'); if (b) { $('.err', b).hidden = true; $$('[aria-invalid]', b).forEach(x => x.removeAttribute('aria-invalid')); } });
renderStep(0);

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '#collab, #closer, footer');
UI.reveal();
const nav = $('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 4), { passive: true });
document.addEventListener('visibilitychange', () => { const v = $('video', cards[front]); if (document.hidden) v.pause(); else if (heroOn && !RM() && v.src && !V.open) v.play().catch(() => { }); });
