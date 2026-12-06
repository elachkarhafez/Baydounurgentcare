/* Kahwet 60. The page is their old-style qaade: a teal room with the reels in an arched window, the corners of the 60,
   their highlight circles as the menu, and the RUE 60 street sign that flips between the Saida and Gemmayzeh rooftops
   and writes the table request for Instagram or a call. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const BR = Object.fromEntries(C.branches.map(b => [b.id, b]));

/* ---------- 1. the opening: the calligraphy writes itself right to left in red, fills, its dark shadow drops in under it,
   the marks land, a coffee steam curl rises off the qaf, the ٦٠ stamps in with a knock, the subline rises, a shine
   crosses, then the cream curtain lifts and the logo flies into the nav ---------- */
const sign = $('#sign');
const STEAM = (s, col) => {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  g.setAttribute('d', `M0 ${s}C${-s * .5} ${s * .4} ${s * .5} ${-s * .2} 0 ${-s}`);
  g.setAttribute('fill', 'none'); g.setAttribute('stroke', col); g.setAttribute('stroke-width', s * .14); g.setAttribute('stroke-linecap', 'round');
  return g;
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#B64D44', strokeWidth: 7 },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  stageWidth: Math.min(innerWidth * .8, 520),
  beats: [
    { type: 'trace', target: ['dotsQaf', 'qahwa', 'dotsTa'], order: 'list', at: 0, dur: .78, stagger: .1 },
    { type: 'trace', target: 'num', order: 'list', at: .15, dur: .55, stagger: .08 },
    { type: 'fill', target: 'word', at: .62, dur: .4, stagger: .05 },
    { type: 'custom', at: .82, run: c => {
      c.pick(['wshadow', 'marks']).forEach((x, k) => {
        c.animate(x.g, [{ opacity: 0, translate: '-14px -14px' }, { opacity: 1, translate: '0px 0px' }], { at: .82 + k * .012, dur: .35, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      return 1.3;
    } },
    { type: 'particles', from: 'dotsQaf', shape: STEAM, count: 6, color: ['#779EA1', '#9DBCBE'], angle: -90, spread: 18, speed: 150, size: 60, life: 1.3, dur: .7, at: .85, opacity: .75 },
    { type: 'pop', target: 'num', at: 1.08, dur: .32, stagger: .12, from: 2.6, over: .92, ease: 'cubic-bezier(.3,1.4,.5,1)' },
    { type: 'fill', target: 'num', at: 1.08, dur: .12, stagger: .12 },
    { type: 'custom', at: 1.3, run: c => {
      c.pick('nshadow').forEach(x => c.animate(x.g, [{ opacity: 0 }, { opacity: 1 }], { at: 1.3, dur: .2 }));
      c.animate(c.svg, [{ translate: '0px 0px' }, { translate: '5px 3px', offset: .25 }, { translate: '-4px -2px', offset: .55 }, { translate: '0px 0px' }], { at: 1.22, dur: .26, ease: 'linear' });
      return 1.5;
    } },
    { type: 'rise', target: 'sub', order: 'reverse', at: 1.4, dur: .38, stagger: .03, dy: 40 },
    { type: 'sweep', at: 1.6, dur: .5 }
  ]
});

/* ---------- 2. the corners rail: their reels, playing only while on screen ---------- */
const rail = $('#rail');
rail.innerHTML = C.corners.map((c, i) => `
  <article class="card" style="--d:${(i * .08).toFixed(2)}s">
    <div class="clip"><video muted playsinline loop preload="none" poster="media/clips/${c.clip}.jpg" aria-label="${esc(c.alt)}"><source src="media/clips/${c.clip}.mp4" type="video/mp4"></video><span class="num">${'١٢٣٤٥٦'[i]}</span></div>
    <div class="txt"><p class="ar" lang="ar" dir="rtl">${esc(c.ar)}</p><p class="en">${esc(c.en)}</p><a href="https://www.instagram.com/p/${c.post}/" target="_blank" rel="noopener">See the reel</a></div>
  </article>`).join('');
UI.rail(rail, $('#rail-dots'));
const vio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !RM()) { v.preload = 'auto'; const p = v.play(); p && p.catch(() => {}); } else v.pause();
}), { threshold: .55 }) : null;
const watch = v => vio && vio.observe(v);
$$('video', rail).forEach(watch);
const rio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { rail.classList.add('in'); rio.disconnect(); } }), { threshold: .2 }) : null;
rio ? rio.observe(rail) : rail.classList.add('in');

/* hero clip: start after the intro, keep it paused off screen */
const hv = $('.hero-v');
if (hv) { if (RM()) { hv.removeAttribute('autoplay'); hv.pause(); } else watch(hv); }

/* ---------- 3. the table: their highlight circles open each part of the menu ---------- */
const LL = n => n.toLocaleString('en-US') + ' LL';
const hl = $('.hl'), panel = $('#tabpanel');
hl.innerHTML = C.tabs.map((t, i) => `<button type="button" role="tab" class="${t.tone}" data-t="${t.id}" aria-selected="${i ? 'false' : 'true'}" aria-controls="tabpanel"><span class="ring"><span class="disc" lang="ar">${esc(t.ar)}</span></span>${esc(t.en)}</button>`).join('');
function photo(src, alt, ar, en, post, cls) {
  return `<figure class="tp-photo ${cls || ''}"><img src="${src}" alt="${esc(alt)}" loading="lazy" width="512" height="640"><figcaption><span class="ar" lang="ar" dir="rtl">${esc(ar)}</span><small>${esc(en)}</small></figcaption></figure>`;
}
function showTab(id, anim) {
  const t = C.tabs.find(x => x.id === id);
  $$('button', hl).forEach(b => b.setAttribute('aria-selected', b.dataset.t === id ? 'true' : 'false'));
  const media = t.clip
    ? `<figure class="tp-photo"><video muted playsinline loop preload="none" poster="${t.poster}" aria-label="${esc(t.alt)}"><source src="${t.clip}" type="video/mp4"></video><figcaption><span class="ar" lang="ar" dir="rtl">${esc(t.capAr)}</span><small>${esc(t.capEn)}</small></figcaption></figure>`
    : photo(t.photo, t.alt, t.capAr, t.capEn, t.post) + (t.photo2 ? photo(t.photo2, t.alt2, t.cap2Ar, t.cap2En, t.post2, 'second') : '');
  panel.innerHTML = `<div class="tp-photos">${media}</div><ul class="rows">${t.items.map((it, i) => `<li style="--i:${i}"><span><b>${esc(it[0])}</b>${it[2] ? `<em>${esc(it[2])}</em>` : ''}</span><span class="dot"></span><span class="p">${LL(it[1])}</span></li>`).join('')}</ul>`;
  panel.setAttribute('aria-label', t.en);
  $$('video', panel).forEach(watch);
  if (anim && !RM()) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
}
hl.addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) showTab(b.dataset.t, true); });
showTab(C.tabs[0].id, false);

/* ---------- 4. pick your roof: the street sign flips, the rooftop changes, the table request rewrites itself ---------- */
const scene = $('.scene'), enamel = $('.enamel'), branchEl = $('#branch');
const state = { b: 'saida', people: '2', day: 'today', what: 'breakfast' };
try { const s = localStorage.getItem('k60-roof'); if (BR[s]) state.b = s; } catch (e) {}
function message() {
  const b = BR[state.b];
  const ppl = state.people === '8+' ? '8 or more of us' : state.people + ' of us';
  return `Hi Kahwet 60! I'd like a table on the ${b.name} roof for ${ppl}, ${state.day}, for ${state.what}. Can you tell me what's available? Thank you!`;
}
function paint(anim) {
  const b = BR[state.b];
  $$('.pick button').forEach(x => x.setAttribute('aria-selected', x.dataset.b === state.b ? 'true' : 'false'));
  scene.dataset.b = state.b;
  const fill = () => {
    $('b', enamel).textContent = b.street; $('i', enamel).textContent = b.streetEn;
  };
  if (anim && !RM()) {
    enamel.classList.remove('flip'); void enamel.offsetWidth; enamel.classList.add('flip'); setTimeout(fill, 320);
    scene.classList.remove('go'); void scene.offsetWidth; scene.classList.add('go');
    branchEl.classList.remove('swap'); void branchEl.offsetWidth; branchEl.classList.add('swap');
  } else fill();
  $$('[data-f]').forEach(el => { const k = el.dataset.f; if (k in b) el.textContent = b[k]; });
  $$('[data-a=tel]').forEach(a => a.href = 'tel:' + b.tel);
  $$('[data-a=maps]').forEach(a => a.href = b.maps);
  $$('[data-a=menu]').forEach(a => a.href = b.menu);
  $('#callbook').href = 'tel:' + b.tel; $('#callbook').textContent = 'Or call ' + b.show;
  $('#msg').textContent = message();
}
$('.pick').addEventListener('click', e => {
  const x = e.target.closest('button[data-b]'); if (!x || x.dataset.b === state.b) return;
  state.b = x.dataset.b; try { localStorage.setItem('k60-roof', state.b); } catch (er) {}
  paint(true);
});
$$('.chips').forEach(g => g.addEventListener('click', e => {
  const x = e.target.closest('button'); if (!x) return;
  $$('button', g).forEach(y => y.classList.toggle('on', y === x));
  state[g.dataset.k] = x.dataset.v; $('#msg').textContent = message();
}));
function copy(text) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(() => fallback(text)); } catch (e) {}
  fallback(text);
}
function fallback(text) {
  const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
  document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove();
}
$('#dm').addEventListener('click', () => { copy(message()); UI.toast('Message copied. Paste it in the chat with Kahwet 60.'); });
$('#ticket').addEventListener('submit', e => e.preventDefault());
paint(false);

/* ---------- 5. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
/* never leave a section blank: whatever hasn't revealed a few seconds after load shows anyway */
addEventListener('load', () => setTimeout(() => { $$('[data-reveal]').forEach(e => e.classList.add('in')); rail.classList.add('in'); }, 3500));
