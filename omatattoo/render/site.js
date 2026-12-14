/* OMA Tattoo. The page is a session at OMA, stencil to ink: every heading and every piece of their work lands as a
   purple stencil first and is then inked and shaded in black and grey, because that is how every OMA piece starts on skin. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, D = document, H = D.documentElement;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, a, p) => { const e = D.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

/* ---------- 1. the opening ----------
   Centre lines measured off their traced logo (viewBox = source pixels of render/srcimg/lockup.png):
   the ring runs from its open end at bottom left all the way round to the foot of the M, then the M goes up, down, up, down
   in one stroke, then the small peak. */
const RING = 'M292 938A455 455 0 1 0 227 886', EMM = 'M227 886L248 915L333 342L545 632L750 342L852 878', PEAK = 'M452 462L542 200L632 462';
const BODY = 'M248 915L333 342L545 632L750 342L852 878A455 455 0 0 1 248 915Z', PEAKB = 'M452 462L542 200L632 462Z';
const zig = (x0, x1, y0, y1, step) => { let d = `M${x0} ${y0}`, y = y0, r = 1; while (y > y1) { y -= step; d += `L${r ? x1 : x0} ${y}`; r ^= 1; } return d; };
let introDone = false; const afterIntro = [];
const whenIntroDone = fn => introDone ? fn() : afterIntro.push(fn);

const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'OMA Tattoo', glow: false, stroke: false, colors: { mark: '#0e0e0e', word: '#0e0e0e', sub: '#0e0e0e' } },
  stageWidth: Math.min(innerWidth * .9, 760),
  exit: 'split',
  handoff: { at: 2.12, dur: .52 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const svg = c.svg, first = svg.querySelector('.pr-part'), g = mk('g', {}), defs = mk('defs', {}, g);
      svg.insertBefore(g, first); c.temp(g);
      const gr = mk('linearGradient', { id: 'omaG', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 1000, x2: 0, y2: 330 }, defs);
      [[0, '#0e0e0e', .92], [.42, '#585858', .8], [.78, '#a6a5a6', .55], [1, '#e8e8e8', .2]].forEach(([o, col, a]) => mk('stop', { offset: o, 'stop-color': col, 'stop-opacity': a }, gr));
      mk('path', { d: BODY }, mk('clipPath', { id: 'omaB' }, defs));
      mk('path', { d: PEAKB }, mk('clipPath', { id: 'omaP' }, defs));
      const line = (d, cls, w, p) => mk('path', { d, class: cls, 'stroke-width': w, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, p);
      const draw = (n, at, dur, ease) => c.animate(n, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at, dur, ease: ease || 'cubic-bezier(.55,.05,.35,1)' });
      const fade = (n, at, dur) => c.animate(n, [{ opacity: 1 }, { opacity: 0 }], { at, dur });
      // the stencil goes down first: thin purple lines, fast
      const sten = mk('g', {}, g);
      [RING, EMM, PEAK].forEach((d, i) => draw(line(d, 'oma-sten', 7, sten), .02 + i * .1, .42, 'cubic-bezier(.3,0,.3,1)'));
      fade(sten, 1.05, .35);
      // whip shading packs the mountain in black and grey, pass by pass from the bottom up
      const sh = mk('g', { 'clip-path': 'url(#omaB)' }, g), sh2 = mk('g', { 'clip-path': 'url(#omaP)' }, g);
      const z1 = mk('path', { d: zig(170, 910, 1000, 330, 46), fill: 'none', stroke: 'url(#omaG)', 'stroke-width': 58, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, sh);
      const z2 = mk('path', { d: zig(430, 660, 470, 190, 34), fill: 'none', stroke: '#818181', 'stroke-opacity': .55, 'stroke-width': 40, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, sh2);
      draw(z1, 1.08, .55, 'cubic-bezier(.4,0,.6,1)'); draw(z2, 1.3, .3, 'linear');
      fade(sh, 1.95, .3); fade(sh2, 1.95, .3);
      // then the needle: one continuous ink line, ring into M, then the peak
      const ink = mk('g', {}, g);
      draw(line(RING, 'oma-ink', 25, ink), .16, .6);
      draw(line(EMM, 'oma-ink', 25, ink), .72, .5, 'cubic-bezier(.4,0,.5,1)');
      draw(line(PEAK, 'oma-ink', 25, ink), 1.16, .22);
      fade(ink, 1.5, .25);
      return 1.75;
    } },
    // the mark draws centre stage, then the lockup slides over to make room for the wordmark
    { type: 'custom', at: 0, run(c) { c.animate(c.svg, [{ translate: '29.9% 0px' }, { translate: '29.9% 0px', offset: .7, easing: 'cubic-bezier(.6,0,.2,1)' }, { translate: '0% 0px' }], { at: 0, dur: 1.85, ease: 'linear' }); return 1.85; } },
    { type: 'particles', from: [545, 632], shape: 'dot', count: 12, color: ['#0e0e0e', '#585858', '#a6a5a6'], at: 1.1, dur: .3, speed: 380, size: 9, gravity: 500, life: .55, spread: 360, seed: 8 },
    { type: 'fill', target: 'mark', at: 1.36, dur: .25, stagger: 0 },
    { type: 'rise', target: 'word', at: 1.42, dur: .5, stagger: .1, dy: 140 },
    { type: 'rise', target: 'sub', at: 1.66, dur: .42, stagger: .035, dy: 70 },
    { type: 'sweep', at: 1.84, dur: .5 }
  ],
  onDone: () => { introDone = true; afterIntro.splice(0).forEach(f => f()); }
});

/* ---------- 2. the hero reel and its chapters ---------- */
const reel = $('#reel'), chaps = $$('.chap li'), T = chaps.map(li => +li.dataset.t);
if (RM()) { reel.removeAttribute('autoplay'); reel.pause(); reel.controls = true; }
else whenIntroDone(() => { const p = reel.play(); p && p.catch(() => { }); });
let vis = true;
new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (!RM()) vis ? reel.play().catch(() => { }) : reel.pause(); })).observe(reel);
(function tick() {
  if (vis && reel.duration) {
    const t = reel.currentTime, dur = reel.duration;
    let i = 0; T.forEach((s, k) => { if (t >= s) i = k; });
    const end = i < T.length - 1 ? T[i + 1] : dur;
    chaps.forEach((li, k) => { li.classList.toggle('on', k === i); li.style.setProperty('--p', k < i ? 1 : k === i ? Math.min(1, (t - T[i]) / (end - T[i])).toFixed(3) : 0); });
  }
  requestAnimationFrame(tick);
})();

/* ---------- 3. stencil-then-ink headings ---------- */
const inkIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  inkIO.unobserve(e.target);
  const go = () => e.target.classList.add('in');
  H.classList.contains('pr-intro') ? whenIntroDone(go) : go();
}), { threshold: .35, rootMargin: '0px 0px -6% 0px' });
if (!RM() && 'IntersectionObserver' in window) {
  $$('.st, .closer-m').forEach(el => { el.classList.add('arm'); inkIO.observe(el); });
}

/* ---------- 4. pieces: a stencil that gets inked ---------- */
const pieceIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  pieceIO.unobserve(e.target);
  const go = () => e.target.classList.add('inked');
  H.classList.contains('pr-intro') ? whenIntroDone(go) : requestAnimationFrame(go);
}), { threshold: .35 });
function piece(file, cap, credit, i) {
  const f = D.createElement('figure');
  f.className = 'pc';
  f.style.setProperty('--d', (i % 5) * .12 + 's');
  const src = `media/w/${file}.webp`;
  f.innerHTML = `<div class="fr"><img src="${src}" alt="${UI.esc(cap)}" loading="lazy" width="480" height="640"><div class="sn" aria-hidden="true"><img src="${src}" alt="" loading="lazy"></div><i class="needle" aria-hidden="true"></i></div>` +
    `<figcaption>${UI.esc(cap)}${credit ? ` · <a href="https://www.instagram.com/${credit}/" target="_blank" rel="noopener">@${credit}</a>` : ''}</figcaption>`;
  if (!RM()) { f.classList.add('armed'); pieceIO.observe(f); }
  return f;
}

/* sideways rails: one card plus a peek, dots that follow and jump (rebuilt when the cards change) */
function dots(el, dotsEl) {
  const cards = () => [...el.children].filter(c => !c.classList.contains('out'));
  const paint = () => {
    const L = cards(), x0 = L[0] ? L[0].offsetLeft : 0;
    let best = 0, bd = 1e9;
    L.forEach((c, i) => { const d = Math.abs(c.offsetLeft - x0 - el.scrollLeft); if (d < bd) { bd = d; best = i; } });
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) best = L.length - 1;
    [...dotsEl.children].forEach((b, j) => b.classList.toggle('on', j === best));
    dotsEl.hidden = el.scrollWidth <= el.clientWidth + 2;
  };
  const build = () => {
    const L = cards();
    dotsEl.innerHTML = L.map((_, i) => `<button type="button" aria-label="Show ${i + 1} of ${L.length}"></button>`).join('');
    [...dotsEl.children].forEach((b, i) => b.addEventListener('click', () => el.scrollTo({ left: L[i].offsetLeft - L[0].offsetLeft, behavior: RM() ? 'auto' : 'smooth' })));
    paint();
  };
  if (!el.__dots) { el.addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true }); addEventListener('resize', paint); el.__dots = 1; }
  build();
}

/* ---------- 5. the artist picker ---------- */
const picker = $('.picker'), stage = $('#stage');
picker.innerHTML = C.artists.map((a, i) => `<button type="button" role="tab" class="tab" id="tab-${a.id}" aria-controls="stage" aria-selected="false" tabindex="-1" data-id="${a.id}"><span class="av"><img src="${a.photo}" alt="" width="60" height="60">${a.work ? '<i class="has" title="Work shown here"></i>' : ''}</span>${a.name}</button>`).join('');
const tabs = $$('.tab', picker);
function pick(id, focus) {
  const a = C.artists.find(x => x.id === id);
  tabs.forEach(t => { const on = t.dataset.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  stage.setAttribute('aria-labelledby', 'tab-' + id);
  const book = `<a class="btn ink" href="#consult" data-book="${a.name}">Book with ${a.name}</a>`;
  let html;
  if (a.work) {
    html = `<div class="swap"><div class="st-head"><div><p class="st-name">${a.name}</p><p class="st-line">“${a.line}”</p><p class="st-does">${a.does}</p></div>` +
      `<a class="st-ig" href="https://www.instagram.com/${a.handle}/" target="_blank" rel="noopener">@${a.handle}</a></div>` +
      `<div class="rail" id="artrail"></div><div class="dots" id="artdots" aria-hidden="true" style="color:#fefefe"></div>` +
      `<p class="acts">${book}<a class="btn line" href="https://www.instagram.com/${a.handle}/" target="_blank" rel="noopener">More on Instagram</a></p></div>`;
  } else {
    html = `<div class="swap"><div class="st-head"><div><p class="st-name">${a.name}</p></div></div>` +
      `<div class="none"><img src="${a.photo}" alt="${a.name} in the studio" width="96" height="96"><p>${a.name}'s pieces are saved in the ${a.name} highlight on our Instagram. Have a look, then book with ${a.name} right here.</p></div>` +
      `<p class="acts">${book}<a class="btn line" href="https://www.instagram.com/omatattoo.shop/" target="_blank" rel="noopener">Open the highlight</a></p></div>`;
  }
  stage.innerHTML = html;
  if (a.work) {
    const rail = $('#artrail');
    a.work.forEach(([f, cap], i) => rail.appendChild(piece(f, cap, '', i)));
    dots(rail, $('#artdots'));
  }
}
picker.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) pick(t.dataset.id); });
picker.addEventListener('keydown', e => {
  const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
  if (n == null) return; e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length].dataset.id, true);
});
pick('bee');

/* ---------- 6. fresh off the table ---------- */
const WORK = [
  ['oma-raptor', 'Raptor skeleton in black & grey', 'bg'], ['oma-butterflies', 'Fine line butterflies', 'fl'],
  ['oma-heavysoul', '“heavy soul” in script', 'lt'], ['oma-flames', 'Dark realism, chaos in flames', 'bg'],
  ['oma-wings', 'One fine line butterfly', 'fl'], ['oma-selflove', 'Self love is the foundation of all love', 'lt'],
  ['oma-sword', 'Faith is the armor, strength is the sword', 'bg']
];
const wrail = $('#workrail');
WORK.forEach(([f, cap, tag], i) => { const p = piece(f, cap, '', i); p.dataset.tag = tag; wrail.appendChild(p); });
dots(wrail, $('#workdots'));
$$('.chips button').forEach(b => b.addEventListener('click', () => {
  $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.f;
  [...wrail.children].forEach(p => p.classList.toggle('out', f !== 'all' && p.dataset.tag !== f));
  wrail.scrollTo({ left: 0 });
  dots(wrail, $('#workdots'));
}));

/* ---------- 7. the free consult: photos stay on the phone, the message goes to their DMs ---------- */
const form = $('#cform'), sel = $('#f-artist'), fileIn = $('#f-photos'), thumbs = $('#thumbs'), err = $('#f-err');
C.artists.forEach(a => sel.insertAdjacentHTML('beforeend', `<option value="${a.name}">${a.name}</option>`));
D.addEventListener('click', e => {
  const b = e.target.closest('[data-book]'); if (!b) return;
  sel.value = b.dataset.book;
  setTimeout(() => $('#f-idea').focus({ preventScroll: true }), 700);
});
let files = [];
const drawThumbs = () => {
  thumbs.querySelectorAll('img').forEach(im => URL.revokeObjectURL(im.src));
  thumbs.innerHTML = files.map((f, i) => `<li><img src="${URL.createObjectURL(f)}" alt="Photo ${i + 1}"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
};
fileIn.addEventListener('change', () => {
  files = files.concat([...fileIn.files].filter(f => /^image\//.test(f.type))).slice(0, 10);
  fileIn.value = ''; drawThumbs();
});
thumbs.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; files.splice(+b.dataset.rm, 1); drawThumbs(); });
let msg = '';
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = n => (form.elements[n] && form.elements[n].value || '').trim();
  const missing = [['idea', 'your idea'], ['name', 'your name'], ['contact', 'a way to reach you']].filter(([n]) => !v(n));
  if (missing.length) { err.textContent = 'Add ' + missing.map(m => m[1]).join(', ') + ' and send it again.'; form.elements[missing[0][0]].focus(); return; }
  err.textContent = '';
  const opt = (label, n) => v(n) ? label + v(n) : null;
  msg = ['Hi OMA Tattoo! Free consult request from your website:', '',
    'Artist: ' + (v('artist') || 'No preference'), 'Idea: ' + v('idea'),
    opt('Placement: ', 'placement'), opt('Size: ', 'size'), 'Ink: ' + (v('ink') || 'Not sure'),
    opt('Budget: ', 'budget'), 'Name: ' + v('name'), 'Reach me at: ' + v('contact'),
    files.length ? `\nI'm attaching ${files.length} photo${files.length > 1 ? 's' : ''} (reference and the spot).` : null
  ].filter(x => x !== null).join('\n');
  $('#msg').textContent = msg;
  const canShare = files.length && navigator.canShare && matchMedia('(pointer:coarse)').matches && (() => { try { return navigator.canShare({ files }); } catch (x) { return false; } })();
  $('#go-share').hidden = !canShare;
  $('#sent-note').textContent = files.length
    ? (canShare ? 'Tap "Share photos to Instagram" to send the pictures, or paste the message in our DMs and attach them there. Instagram links can\'t carry pictures.' : 'Paste the message in the chat, then attach your photos there. Instagram links can\'t carry pictures.')
    : 'Paste the message in the chat and we\'ll take it from there.';
  const s = $('#sent'); s.hidden = false; s.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'nearest' });
});
function copy(t) {
  try { navigator.clipboard.writeText(t).catch(() => fallback(t)); } catch (x) { fallback(t); }
  function fallback(s) { const a = D.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); } catch (y) { } a.remove(); }
}
$('#go-dm').addEventListener('click', () => { copy(msg); UI.toast('Message copied. Paste it in the chat.'); });
$('#go-share').addEventListener('click', () => { copy(msg); navigator.share({ files, text: msg }).catch(() => { }); });

/* ---------- 8. page machinery ---------- */
D.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = D.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', a.getAttribute('href'));
});
$$('[data-maps]').forEach(a => a.href = C.maps);
dots($('#studiorail'), $('#studiodots'));
UI.bar($('.bar'), '#closer, .foot');
UI.reveal();
