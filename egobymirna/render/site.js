/* Ego by Mirna: the page is Mirna's swatch ring. Every EGO post is a shade on someone's head, so you pick a strand,
   watch her reel of it, look through the results, then book that shade (or video call her about it first).
   v2: one easing curve, motion on transform/opacity, content visible by default (animations only run when something enters). */
const { UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM;
const EASE = 'cubic-bezier(.16,1,.3,1)';
const NS = 'http://www.w3.org/2000/svg';
const H = document.documentElement;

/* ---------- data: every shade and result is one of their reels (post code kept for the owner) ---------- */
const SHADES = [
  { id: 'ash', name: '3D Ash Brown', ar: '', line: 'Soft brown with cool ash running through it. The name is on our reel.', svc: 'colour', clip: 'media/s-ash', c: ['#3c2424', '#6c5454', '#b7a993'], src: 'DgkAWmluCjd' },
  { id: 'caramel', name: 'Caramel blonde', ar: 'ألوان شتاء 2026 · كرميل بلوند', line: 'One of our winter 2026 colours: caramel blonde.', svc: 'highlights', clip: 'media/s-caramel', c: ['#5a2f1f', '#a97b5d', '#e1b39e'], src: 'DgioPi2ulgg' },
  { id: 'plum', name: 'Deep wine', ar: '', line: 'One deep colour from root to end, glossy all the way.', svc: 'single', clip: 'media/s-plum', c: ['#240c24', '#4e262e', '#7f5448'], src: 'DgkAgjkuJ_K' },
  { id: 'burgundy', name: 'Burgundy extensions', ar: 'تركيب اكستنشن برغندي', line: 'Burgundy extensions, fitted strand by strand.', svc: 'extensions', clip: 'media/s-burgundy', c: ['#240c24', '#54243c', '#8a3a55'], src: 'DgdA7HruSKA' },
  { id: 'golden', name: 'Golden waves', ar: 'نتيجة وااو رائعه', line: 'A wow result. Her face says it.', svc: 'colour', clip: 'media/s-golden', c: ['#543c24', '#925a41', '#d1a181'], src: 'Dgat7BsOEuS' },
  { id: 'curls', name: 'Lit curls', ar: '', line: 'Highlights through curls, so every ringlet catches light.', svc: 'highlights', clip: 'media/s-curls', c: ['#543c24', '#8b705b', '#e4b49c'], src: 'Dgk11SzO7y5' },
  { id: 'highlight', name: 'Ash highlights', ar: 'هايلايت مطبّق فعليًا في الدورة التدريبيه مع مدام ميرنا', line: 'Highlights done for real in Madame Mirna’s training course.', svc: 'highlights', clip: 'media/s-highlight', c: ['#3c3c3c', '#9c846c', '#dfdee2'], src: 'DSp-eleCELy' },
  { id: 'ashext', name: 'Ash brown extensions', ar: '', line: 'Our EGO extensions in, then waved. That’s our comb in the reel.', svc: 'extensions', clip: 'media/s-ashext', c: ['#2d1a14', '#615152', '#b7a993'], src: 'DgHtEzaIqHC' }
];
const SERVICES = [
  { id: 'colour', name: 'Colour change', ar: 'صبغة', line: 'A new shade, worked out with you first.', pic: 'media/g-golden.jpg', alt: 'Golden waves after a colour at Ego' },
  { id: 'single', name: 'Single-colour dye', ar: 'صبغة لون واحد', line: 'One colour, root to end. It has its own highlight on our Instagram.', pic: 'media/g-plum.jpg', alt: 'Deep wine hair, one colour all over' },
  { id: 'highlights', name: 'Highlights & balayage', ar: 'هايلايت', line: 'Ash, caramel, golden. Placed by hand.', pic: 'media/g-caramel.jpg', alt: 'Caramel blonde balayage on long waves' },
  { id: 'extensions', name: 'Extensions', ar: 'اكستنشن', line: 'Our own EGO extensions, matched to your colour.', pic: 'media/g-tags.jpg', alt: 'Dark and blonde EGO extension samples on their tags' },
  { id: 'keratin', name: 'Nano keratin', ar: 'نانو كيراتين', line: 'Smooth, frizz-free hair. See the highlight on our Instagram.', draw: 'comb' },
  { id: 'waterfall', name: 'Waterfall head spa', ar: 'شلال مائي', line: 'Our water cascade wash. Lie back and switch off.', draw: 'water' },
  { id: 'hairloss', name: 'Thinning hair cover', ar: 'تغطية الصلع', line: 'We cover thinning and bald patches so nobody can tell.', draw: 'strands' }
];
const SVC_LABEL = Object.fromEntries(SERVICES.map(s => [s.id, s.name]));
const RESULTS = [
  { id: 'golden', pics: ['g-golden-before', 'g-golden'], t: 'Golden waves', ar: 'نتيجة وااو رائعه', l: 'Before and after, same chair, same day.', svc: 'colour', tags: ['colour', 'ba'], labels: ['Before', 'After'] },
  { id: 'burgundy', pics: ['g-wefts', 'g-burgundy'], t: 'Burgundy extensions', ar: 'تركيب اكستنشن برغندي', l: 'The wefts, then the finished length.', svc: 'extensions', tags: ['extensions', 'ba'], labels: ['The wefts', 'Finished'] },
  { id: 'ash', pics: ['g-ash'], t: '3D Ash Brown', ar: '', l: 'Soft brown with cool ash through it.', svc: 'colour', tags: ['colour'] },
  { id: 'caramel', pics: ['g-caramel'], t: 'Caramel blonde', ar: 'ألوان شتاء 2026 · كرميل بلوند', l: 'One of our winter 2026 colours.', svc: 'highlights', tags: ['highlights'] },
  { id: 'plum', pics: ['g-plum'], t: 'Deep wine', ar: '', l: 'One colour, root to end.', svc: 'single', tags: ['colour'] },
  { id: 'curls', pics: ['g-curls'], t: 'Lit curls', ar: '', l: 'Highlights through curls.', svc: 'highlights', tags: ['highlights'] },
  { id: 'highlight', pics: ['g-highlight'], t: 'Ash highlights', ar: 'هايلايت مطبّق فعليًا في الدورة التدريبيه مع مدام ميرنا', l: 'Done for real in Madame Mirna’s course.', svc: 'highlights', tags: ['highlights'] },
  { id: 'ashext', pics: ['g-ashext'], t: 'Ash brown extensions', ar: '', l: 'EGO extensions in, then waved.', svc: 'extensions', tags: ['extensions'] },
  { id: 'tags', pics: ['g-tags'], t: 'Our EGO extensions', ar: '', l: 'Every shade comes on its own EGO tag.', svc: 'extensions', tags: ['extensions'] },
  { id: 'studio', pics: ['g-studio'], t: 'The extension wall', ar: 'الاكستنشن في ايجو غير', l: 'Extensions at Ego are something else.', svc: 'extensions', tags: ['extensions'] }
];
const FILTERS = [['all', 'All'], ['ba', 'Before & after'], ['colour', 'Colour'], ['highlights', 'Highlights'], ['extensions', 'Extensions']];

/* ---------- motion helpers ---------- */
/* run fn once when el is about to scroll in from below (a little before it is on screen, so nothing pops in late).
   If a jump (anchor, restore, fast fling) lands with el already on screen, a reveal that starts hidden is skipped and
   el simply stays as it is: nothing ever sits as an empty box. safe=true runs anyway (motion that never hides content). */
function onEnter(els, fn, margin = '0px 0px 8% 0px', safe = false) {
  els = [].concat(els).filter(Boolean);
  if (RM() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (safe || e.boundingClientRect.top > innerHeight * .9) fn(e.target);
  }), { rootMargin: margin });
  els.forEach(el => io.observe(el));
}
/* WAAPI with fill:backwards only: before it starts and after it ends, the element is exactly as the CSS says */
const anim = (el, kf, o) => el.animate(kf, Object.assign({ easing: EASE, fill: 'backwards' }, o));
const rise = (el, d = 0, dy = 18) => anim(el, [{ opacity: 0, transform: `translate3d(0,${dy}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 900, delay: d });
/* masked lines: split into rows, slide each row up inside its own mask, then put the text back as it was */
function lines(el, delay = 0, step = 90) {
  if (RM()) return;
  const html = el.innerHTML, words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  const rows = []; let top = null;
  $$('.w', el).forEach(w => { const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { rows.push([]); top = t; } rows[rows.length - 1].push(w.textContent); });
  el.innerHTML = rows.map(r => `<span class="ln"><span>${esc(r.join(' '))}</span></span>`).join('');
  const as = $$('.ln>span', el).map((s, i) => anim(s, [{ transform: 'translate3d(0,108%,0)' }, { transform: 'none' }], { duration: 1100, delay: delay + i * step }));
  const last = as[as.length - 1];
  if (last) last.finished.then(() => { el.innerHTML = html; }, () => { el.innerHTML = html; });
}

/* ---------- the logo as inline SVG (nav and closer), same paths as the opening ---------- */
const [VX, VY, VW, VH] = LOGO.viewBox;
const paths = ps => ps.map(p => `<path d="${p.d}"/>`).join('');
const logoSVG = label => `<svg viewBox="${VX} ${VY} ${VW} ${VH}" role="img" aria-label="${label}"><g fill="#0a0a0a" fill-rule="evenodd">${paths(LOGO.parts)}</g></svg>`;
const sign = $('#sign');
sign.innerHTML = logoSVG('Ego by Mirna');

/* ---------- the swatch ring ---------- */
const ring = $('#ring'), frame = $('.frame'), vids = [$('#shadevid'), $('#shadevid2')], cap = $('#player figcaption');
const strandSVG = (s, i) => {
  const g = 'sg' + i, wave = `M17 18 C ${10 + (i % 3)} 44, ${24 - (i % 2) * 4} 70, ${15 + (i % 3)} 112`;
  return `<svg viewBox="0 0 34 118" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${s.c[0]}"/><stop offset=".45" stop-color="${s.c[1]}"/><stop offset="1" stop-color="${s.c[2]}"/></linearGradient></defs>
<path d="M11 17 C 9 46, 13 78, 12 104 Q 16 118 17 116 Q 19 118 23 104 C 22 78, 26 46, 23 17 Z" fill="url(#${g})"/>
<path d="${wave}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".6"/>
<path d="M14 20 C 12 50, 16 80, 14 106" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".5"/>
<path d="M20 20 C 22 52, 19 82, 21 104" fill="none" stroke="rgba(255,255,255,.2)" stroke-width=".5"/>
<g class="tag"><rect x="6" y="5" width="22" height="13" rx="1"/><text x="17" y="14.2" text-anchor="middle">EGO</text></g>
<circle cx="17" cy="4" r="2.2" fill="none" stroke="#0a0a0a" stroke-width="1"/></svg>`;
};
ring.innerHTML = SHADES.map((s, i) => `<button type="button" class="strand" role="radio" aria-checked="false" aria-label="${esc(s.name)}" data-i="${i}" style="--g:${s.c[2]}"><span class="glow"></span><span class="sw">${strandSVG(s, i)}</span></button>`).join('');
const shadeState = { i: -1, held: false, timer: null, front: 0, vis: false };
function showShade(i, user) {
  const s = SHADES[i], first = shadeState.i < 0; shadeState.i = i;
  $$('.strand', ring).forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
  ring.classList.add('picked');
  const text = () => {
    $('#shadename').textContent = s.name;
    const ar = $('#shadear'); ar.textContent = s.ar; ar.hidden = !s.ar;
    $('#shadeline').textContent = s.line;
    $('#shadecount').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(SHADES.length).padStart(2, '0');
    $('#shadebook').dataset.svc = s.svc;
  };
  /* the caption fades out and back in with the new words */
  if (first || RM()) text(); else { cap.classList.add('out'); setTimeout(() => { text(); cap.classList.remove('out'); }, 260); }
  /* the reel crossfades: the next one loads in the back video and fades over the current one once it has a frame */
  const front = vids[shadeState.front], back = first ? front : vids[1 - shadeState.front];
  back.poster = s.clip + '.jpg'; back.src = s.clip + '.mp4'; back.preload = 'auto';
  back.setAttribute('aria-label', s.name + ', from our Instagram reel'); back.removeAttribute('aria-hidden');
  if (!first) {
    front.setAttribute('aria-hidden', 'true'); front.removeAttribute('aria-label');
    let swapped = false;
    const swap = () => {
      if (swapped) return; swapped = true;
      back.classList.add('on'); front.classList.remove('on'); shadeState.front = 1 - shadeState.front;
      setTimeout(() => { if (!front.classList.contains('on')) front.pause(); }, 800);
    };
    back.addEventListener('loadeddata', swap, { once: true }); setTimeout(swap, 700);
  }
  if (!RM() && (shadeState.vis || user)) { const p = back.play(); if (p) p.catch(() => {}); }
  if (user) hold();
}
function hold() { shadeState.held = true; clearInterval(shadeState.timer); }
ring.addEventListener('click', e => { const b = e.target.closest('.strand'); if (b && +b.dataset.i !== shadeState.i) showShade(+b.dataset.i, true); else if (b) hold(); });
ring.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
  e.preventDefault(); const n = (shadeState.i + d + SHADES.length) % SHADES.length; showShade(n, true); $$('.strand', ring)[n].focus();
});
frame.addEventListener('click', () => showShade((shadeState.i + 1) % SHADES.length, true));
showShade(0);

/* strands hang from the ring on springs: a slow breeze, and a finger or pointer dragged along the ring brushes them */
const springs = $$('.strand .sw', ring).map((el, i) => ({ el, i, a: 0, v: 0 }));
let ringRaf = 0, ringT = 0, lastPX = null, lastPT = 0;
function ringTick(now) {
  ringRaf = 0;
  const dt = Math.min(.034, ringT ? (now - ringT) / 1000 : .016); ringT = now;
  springs.forEach(s => {
    const breeze = Math.sin(now / 1000 * 1.25 + s.i * .75) * 1.8 + Math.sin(now / 1000 * .53 + s.i * 1.9) * .9;
    s.v += (-36 * (s.a - breeze) - 4.2 * s.v) * dt; s.a += s.v * dt;
    s.a = Math.max(-28, Math.min(28, s.a));
    s.el.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
  });
  if (shadeState.vis && !document.hidden) ringRaf = requestAnimationFrame(ringTick);
}
const ringGo = () => { if (!ringRaf && !RM()) { ringT = 0; ringRaf = requestAnimationFrame(ringTick); } };
ring.addEventListener('pointermove', e => {
  if (RM()) return;
  const now = performance.now(), x = e.clientX;
  if (lastPX !== null && now - lastPT < 120) {
    const vx = (x - lastPX) / Math.max(8, now - lastPT); /* px per ms */
    springs.forEach(s => {
      const r = s.el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x), reach = 54;
      if (d < reach) s.v += vx * 260 * (1 - d / reach);
    });
    ringGo();
  }
  lastPX = x; lastPT = now;
});
ring.addEventListener('pointerleave', () => { lastPX = null; });

if ('IntersectionObserver' in window) {
  /* plays, sways and turns to the next strand on its own while on screen, until someone touches it */
  new IntersectionObserver(es => es.forEach(e => {
    shadeState.vis = e.isIntersecting;
    const v = vids[shadeState.front];
    if (e.isIntersecting) {
      ringGo();
      if (RM()) return;
      const p = v.play(); if (p) p.catch(() => {});
      if (!shadeState.held && !shadeState.timer) shadeState.timer = setInterval(() => { if (!shadeState.held && !document.hidden) showShade((shadeState.i + 1) % SHADES.length); }, 5600);
    } else { vids.forEach(x => x.pause()); clearInterval(shadeState.timer); shadeState.timer = null; }
  }), { threshold: .2 }).observe($('.ring-wrap'));
}

/* ---------- results collage: single tiles, and before/after pairs you drag across ---------- */
const collage = $('#collage');
collage.innerHTML = RESULTS.map((r, i) => {
  if (r.pics.length > 1) {
    const [b, a] = r.pics, [lb, la] = r.labels;
    return `<div class="tile ba" data-r="${i}" data-tags="${r.tags.join(' ')}">
<div class="ba-view" role="slider" tabindex="0" aria-label="${esc(r.t)}: drag to compare ${esc(lb.toLowerCase())} and ${esc(la.toLowerCase())}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" style="--x:50%">
<img src="media/${b}.jpg" width="720" height="960" loading="lazy" decoding="async" alt="${esc(r.t)}, ${esc(lb.toLowerCase())}">
<div class="ba-after"><img src="media/${a}.jpg" width="720" height="960" loading="lazy" decoding="async" alt="${esc(r.t)}, ${esc(la.toLowerCase())}"></div>
<span class="ba-line"><i></i></span><span class="ba-tag b">${esc(lb)}</span><span class="ba-tag a">${esc(la)}</span></div>
<p class="ba-cap"><b>${esc(r.t)}</b><button type="button" data-open="${i}">See both whole</button></p></div>`;
  }
  return `<button type="button" class="tile" data-r="${i}" data-open="${i}" data-tags="${r.tags.join(' ')}"><span class="ph"><img src="media/${r.pics[0]}.jpg" width="720" height="960" loading="lazy" decoding="async" alt="${esc(r.t)}"></span><span class="t">${esc(r.t)}</span></button>`;
}).join('');

/* the slider: the "after" layer and its image move in opposite directions (transform only), so the line reveals it */
$$('.ba-view', collage).forEach(v => {
  let w = 0, x = .5, drag = false, raf = 0;
  const set = f => {
    x = Math.max(0, Math.min(1, f));
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; w = v.clientWidth; v.style.setProperty('--x', (x * w).toFixed(1) + 'px'); v.setAttribute('aria-valuenow', Math.round(x * 100)); });
  };
  const at = e => { const r = v.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  v.addEventListener('pointerdown', e => { drag = true; v.setPointerCapture(e.pointerId); set(at(e)); v.__hinting && v.__hinting.cancel(); });
  v.addEventListener('pointermove', e => { if (drag) set(at(e)); });
  ['pointerup', 'pointercancel'].forEach(t => v.addEventListener(t, () => { drag = false; }));
  v.addEventListener('keydown', e => {
    const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05 }[e.key]; if (d == null) return;
    e.preventDefault(); set(x + d);
  });
  addEventListener('resize', () => set(x));
  set(.5);
  v.__set = set; v.__x = () => x;
});
/* when a pair first comes on screen, the line glides across once to show it moves */
onEnter($$('.ba-view', collage), v => {
  const from = v.__x(), path = [from, .22, .78, .5], t0 = performance.now() + 450, dur = 2200;
  let stop = false; v.__hinting = { cancel: () => { stop = true; } };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = now => {
    if (stop) return;
    const t = Math.min(1, Math.max(0, (now - t0) / dur)), seg = Math.min(2, Math.floor(t * 3)), u = ease(t * 3 - seg);
    v.__set(path[seg] + (path[seg + 1] - path[seg]) * u);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, '0px 0px -25% 0px', true);

$('#filters').innerHTML = FILTERS.map(([id, l], i) => `<button type="button" role="tab" aria-selected="${!i}" data-f="${id}">${l}</button>`).join('');
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  $$('#filters [data-f]').forEach(x => x.setAttribute('aria-selected', x === b));
  const f = b.dataset.f, shown = [];
  $$('.tile', collage).forEach(t => { const on = f === 'all' || t.dataset.tags.split(' ').includes(f); t.hidden = !on; if (on) shown.push(t); });
  if (!RM()) shown.forEach((t, k) => anim(t, [{ opacity: 0, transform: 'translate3d(0,16px,0) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: k * 60 }));
});
/* staggered masked reveals: the frame opens upward while the photo settles from a slight zoom */
onEnter($$('.tile', collage), t => {
  const k = [...collage.children].filter(x => !x.hidden).indexOf(t), d = (k % 2) * 90 + (t.classList.contains('ba') ? 0 : 40);
  const box = t.classList.contains('ba') ? $('.ba-view', t) : $('.ph', t), img = $('img', box);
  anim(box, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1100, delay: d });
  if (!t.classList.contains('ba')) anim(img, [{ transform: 'scale(1.2)' }, { transform: 'none' }], { duration: 1500, delay: d });
  const lbl = $('.t', t) || $('.ba-cap', t); if (lbl) rise(lbl, d + 300, 10);
});

/* lightbox: the photo you tapped grows into the full frame (FLIP), the card fades in around it */
const lb = $('#lb'); let lbLast = null, lbFrom = null;
function openLB(i, from) {
  const r = RESULTS[i]; lbLast = document.activeElement; lbFrom = from;
  $('#lb-imgs').className = 'lb-imgs' + (r.pics.length > 1 ? ' two' : '');
  $('#lb-imgs').innerHTML = r.pics.map((p, k) => `<img src="media/${p}-full.jpg" width="720" height="1280" alt="${esc(r.t)}${r.pics.length > 1 ? ', ' + r.labels[k].toLowerCase() : ''}, the whole frame from our reel">`).join('');
  $('#lb-t').textContent = r.t; const ar = $('#lb-ar'); ar.textContent = r.ar; ar.hidden = !r.ar;
  $('#lb-l').textContent = r.l; $('#lb-book').dataset.svc = r.svc;
  lb.hidden = false; H.classList.add('pr-modal'); $('#lb-x').focus({ preventScroll: true });
  if (RM()) return;
  anim(lb, [{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
  anim($('.lb-cap', lb), [{ opacity: 0, transform: 'translate3d(0,12px,0)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 220 });
  const src = from && from.getBoundingClientRect(), imgs = $$('#lb-imgs img');
  imgs.forEach((im, k) => {
    const d = im.getBoundingClientRect();
    if (!src || !d.width) return;
    const sw = src.width / imgs.length, sx = src.left + sw * k, s = sw / d.width;
    const dx = sx + sw / 2 - (d.left + d.width / 2), dy = src.top + src.height / 2 - (d.top + d.height / 2);
    anim(im, [{ transform: `translate3d(${dx}px,${dy}px,0) scale(${s})` }, { transform: 'none' }], { duration: 750 });
  });
  anim($('.lb-in', lb), [{ backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: '#fff' }], { duration: 500, delay: 120 });
}
function closeLB() {
  const done = () => { lb.hidden = true; H.classList.remove('pr-modal'); if (lbLast) lbLast.focus({ preventScroll: true }); };
  if (RM()) return done();
  lb.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: EASE }).finished.then(done, done);
}
collage.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (!o) return;
  const tile = o.closest('.tile');
  openLB(+o.dataset.open, tile.classList.contains('ba') ? $('.ba-view', tile) : $('.ph', tile));
});
$('#lb-x').addEventListener('click', closeLB);
lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });
$('#lb-book').addEventListener('click', () => closeLB());

/* ---------- services rail ---------- */
const DRAW = {
  comb: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#0a0a0a"/><g fill="none" stroke="#fff" stroke-width="1.2"><rect x="30" y="40" width="100" height="16" rx="2"/>${Array.from({ length: 19 }, (_, k) => `<path d="M${36 + k * 5} 56 V82"/>`).join('')}</g><text x="80" y="52" text-anchor="middle" fill="#fff" font-family="Cormorant,serif" font-size="11" letter-spacing="1">EGO</text></svg>`,
  water: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#0a0a0a"/><g fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round">${Array.from({ length: 9 }, (_, k) => `<path d="M${44 + k * 9} 22 C ${40 + k * 9} 50, ${50 + k * 9} 70, ${44 + k * 9} 100" opacity="${.35 + (k % 3) * .2}"/>`).join('')}<path d="M34 22 H126"/></g></svg>`,
  strands: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#0a0a0a"/><g fill="none" stroke-width="1" stroke-linecap="round">${Array.from({ length: 14 }, (_, k) => `<path d="M${40 + k * 6} 26 C ${34 + k * 6} 56, ${48 + k * 6} 78, ${40 + k * 6} 100" stroke="${['#b7a993', '#cfa08a', '#fff'][k % 3]}"/>`).join('')}</g></svg>`
};
$('#rail').innerHTML = SERVICES.map(s => `<article class="svc"><div class="pic">${s.pic ? `<img src="${s.pic}" width="720" height="960" loading="lazy" decoding="async" alt="${esc(s.alt)}">` : DRAW[s.draw]}</div>
<div class="body"><h3>${esc(s.name)}</h3><span class="ar" lang="ar" dir="rtl">${s.ar}</span><p>${esc(s.line)}</p><a class="cta small ghost" href="#book" data-svc="${s.id}">Book this</a></div></article>`).join('');
UI.rail($('#rail'), $('#dots'));
onEnter($('#rail'), r => [...r.children].slice(0, 4).forEach((c, k) => anim(c, [{ opacity: 0, transform: 'translate3d(40px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: k * 90 })));

/* ---------- reviews: the real Google rating, counted up, stars filling one after another ---------- */
const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';
$('#rating').textContent = C.rating.toFixed(1);
$('#stars').innerHTML = Array.from({ length: 5 }, (_, k) => {
  const f = Math.max(0, Math.min(1, C.rating - k)), id = 'stc' + k;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="${id}"><path d="${STAR}"/></clipPath></defs><path d="${STAR}" fill="rgba(255,255,255,.16)"/><g clip-path="url(#${id})"><rect class="sf" x="0" y="0" width="${(24 * f).toFixed(2)}" height="24" fill="${'#d1a181'}"/></g></svg>`;
}).join('');
onEnter($('.score'), sc => {
  const n = $('#rating'), t0 = performance.now() + 150, dur = 1400;
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - t, 4);
    n.textContent = (C.rating * e).toFixed(1);
    if (t < 1) requestAnimationFrame(step); else n.textContent = C.rating.toFixed(1);
  };
  requestAnimationFrame(step);
  anim($('.big', sc), [{ opacity: 0, transform: 'translate3d(0,30px,0)' }, { opacity: 1, transform: 'none' }], { duration: 1200 });
  $$('.stars svg', sc).forEach((s, k) => {
    anim(s, [{ opacity: 0, transform: 'scale(.4) rotate(-40deg)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 300 + k * 110 });
    anim($('.sf', s), [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 900, delay: 500 + k * 110 });
  });
});

/* ---------- Jeddah time and the week ---------- */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function jeddahToday() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const g = t => +p.find(x => x.type === t).value;
  return new Date(Date.UTC(g('year'), g('month') - 1, g('day')));
}
const TODAY = jeddahToday();
$('#addr').textContent = C.address + '. Open every day except Sunday.';
$('#week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === C.closed ? 'off' : ''}"${d === TODAY.getUTCDay() ? ' aria-current="date"' : ''}>${DAYS[d]}<small>${d === C.closed ? 'Closed' : 'Open'}</small></li>`).join('');
$('#opens2').textContent = C.opensNote + '. Call to check before you come.';
$('#opensnote').textContent = C.opensNote + ', so pick the part of the day that suits you and we’ll give you an exact time.';
onEnter($('#week'), w => [...w.children].forEach((li, k) => rise(li, k * 50, 12)));

/* ---------- links ---------- */
const WA = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-rate]').forEach(a => { a.href = C.rate; });
$$('[data-wa]').forEach(a => { a.href = WA('Hi Ego by Mirna! I’d like to book an appointment.'); });

/* ---------- booking and the video consultation ---------- */
const form = $('#bookform');
const B = { mode: 'visit', svc: '', day: null, slot: '', how: 'room', photos: [], room: '', month: 0 };
const SLOTS = { visit: [['afternoon', 'Afternoon'], ['evening', 'Evening'], ['any', 'Any time']], consult: [['afternoon', 'Afternoon'], ['evening', 'Evening']] };
const HOW = [['room', 'Video link (no app)'], ['wa', 'WhatsApp video call']];
const SLOT_T = { afternoon: 'afternoon', evening: 'evening', any: 'any time that day' };
const rid = () => { const a = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint8Array(10); crypto.getRandomValues(r); return Array.from(r, x => a[x % a.length]).join(''); };
B.room = C.room + rid();

function chips(el, list, val, key) {
  el.innerHTML = list.map(([id, l]) => `<button type="button" class="chip" role="radio" data-v="${id}" aria-checked="${id === val}">${esc(l)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; B[key] = B[key] === b.dataset.v && key === 'svc' && B.mode === 'consult' ? '' : b.dataset.v; paint(); };
}
const SVC_CHIPS = SERVICES.map(s => [s.id, s.name]).concat([['unsure', 'Not sure yet']]);
SVC_LABEL.unsure = 'Not sure yet';

let calShown = '';
function cal() {
  const base = new Date(Date.UTC(TODAY.getUTCFullYear(), TODAY.getUTCMonth() + B.month, 1));
  const last = new Date(TODAY.getTime() + 90 * 864e5), y = base.getUTCFullYear(), m = base.getUTCMonth();
  const n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), lead = base.getUTCDay();
  const name = base.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let cells = DAYS.map(d => `<span>${d.slice(0, 2)}</span>`).join('') + '<i></i>'.repeat(lead);
  for (let d = 1; d <= n; d++) {
    const dt = new Date(Date.UTC(y, m, d)), sun = dt.getUTCDay() === C.closed, past = dt < TODAY, far = dt > last;
    const iso = dt.toISOString().slice(0, 10), on = B.day === iso;
    const lab = dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) + (sun ? ', closed' : '');
    cells += `<button type="button" data-d="${iso}" class="${sun ? 'sun' : ''}${+dt === +TODAY ? ' today' : ''}" aria-pressed="${on}" aria-label="${lab}"${sun || past || far ? ' disabled' : ''}>${d}</button>`;
  }
  $('#cal').innerHTML = `<div class="cal-h"><button type="button" data-m="-1" aria-label="Previous month"${B.month <= 0 ? ' disabled' : ''}>‹</button><b>${name}</b><button type="button" data-m="1" aria-label="Next month"${B.month >= 2 ? ' disabled' : ''}>›</button></div><div class="cal-g">${cells}</div>`;
  const key = y + '-' + m;
  if (calShown && calShown !== key) calIn(calShown < key ? 1 : -1);
  calShown = key;
}
/* the days stagger in, row by row, from the side you moved toward */
function calIn(dir = 0) {
  if (RM()) return;
  anim($('.cal-h b'), [{ opacity: 0, transform: `translate3d(${dir * 16}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 600 });
  $$('#cal .cal-g button').forEach((b, k) => anim(b, [{ opacity: 0, transform: `translate3d(${dir * 10}px,${dir ? 0 : 8}px,0) scale(.9)` }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 40 + k * 14 }));
}
$('#cal').addEventListener('click', e => {
  const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]');
  if (m && !m.disabled) { B.month += +m.dataset.m; cal(); return; }
  if (d && !d.disabled) { B.day = d.dataset.d; paint(); }
});
onEnter($('#cal'), () => calIn(0));
const dayText = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

function message() {
  const name = $('#fname').value.trim(), phone = $('#fphone').value.trim(), note = $('#fnote').value.trim();
  const when = (B.day ? dayText(B.day) : '(day)') + ', ' + (B.slot ? SLOT_T[B.slot] : '(time)');
  const L = [];
  if (B.mode === 'visit') {
    L.push('Hi Ego by Mirna! I’d like to book a visit.', '', 'Service: ' + (SVC_LABEL[B.svc] || '(service)'), 'Day: ' + when);
  } else {
    L.push('Hi Ego by Mirna! I’d like a free video consultation about my hair before I book (or please tell me if there’s a fee).', '');
    if (B.svc) L.push('About: ' + SVC_LABEL[B.svc]);
    L.push('When: ' + when);
    if (B.how === 'room') L.push('Video link: ' + B.room, '(it opens in any browser, no app or account needed. Please join at our time.)');
    else L.push('Please video call me on WhatsApp at that time.');
  }
  L.push('Name: ' + (name || '(name)'), 'Phone: ' + (phone || '(phone)'));
  if (note) L.push('Note: ' + note);
  if (B.photos.length) L.push('', 'I have ' + B.photos.length + ' photo' + (B.photos.length > 1 ? 's' : '') + ' to send you' + (B.mode === 'visit' ? ' for inspiration.' : ' of my hair now.'));
  L.push('', 'Please confirm the time. Thank you!');
  return L.join('\n');
}
function errors() {
  const e = [];
  if (B.mode === 'visit' && !B.svc) e.push('Pick a service.');
  if (!B.day) e.push('Pick a day.');
  if (!B.slot) e.push('Pick a time of day.');
  if (!$('#fname').value.trim()) e.push('Add your name.');
  if ($('#fphone').value.replace(/\D/g, '').length < 9) e.push('Add your phone number.');
  return e;
}
/* the four steps along the top fill in as each part is done */
function steps() {
  const ok = { svc: B.mode === 'consult' || !!B.svc, day: !!B.day, slot: !!B.slot, you: !!$('#fname').value.trim() && $('#fphone').value.replace(/\D/g, '').length >= 9 };
  const lis = $$('#steps li'); let p = 0;
  lis.forEach(li => { const v = ok[li.dataset.s]; li.classList.toggle('ok', v); if (v) p++; });
  $('#steps').style.setProperty('--p', (p / lis.length).toFixed(2));
}
function paint() {
  form.classList.toggle('consult', B.mode === 'consult');
  $('.tabs').classList.toggle('consult', B.mode === 'consult');
  $$('.tabs [role=tab]').forEach(t => t.setAttribute('aria-selected', t.dataset.mode === B.mode));
  chips($('#svc'), SVC_CHIPS, B.svc, 'svc');
  if (!SLOTS[B.mode].some(s => s[0] === B.slot)) B.slot = '';
  chips($('#slots'), SLOTS[B.mode], B.slot, 'slot');
  chips($('#how'), HOW, B.how, 'how');
  cal();
  $('#msg').textContent = message();
  $('#send').href = WA(message());
  $('#send').textContent = B.mode === 'visit' ? 'Send on WhatsApp' : 'Request on WhatsApp';
  steps();
}
form.addEventListener('input', () => { $('#msg').textContent = message(); $('#send').href = WA(message()); steps(); });
function setMode(m) {
  const was = B.mode; B.mode = m; $('#after').hidden = true; paint();
  /* switching tabs slides the form over from the side of the tab you picked and crossfades it in */
  if (was !== m && !RM()) {
    const dir = m === 'consult' ? 1 : -1;
    anim($('.bf-body'), [{ opacity: 0, transform: `translate3d(${dir * 28}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 800 });
    if (m === 'consult') {
      anim($('.consult-card'), [{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 800 });
      anim($('.callart'), [{ transform: 'translate3d(-14px,0,0) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 80 });
    }
  }
}
$$('.tabs [role=tab]').forEach(t => t.addEventListener('click', () => setMode(t.dataset.mode)));
/* every "book" link elsewhere on the page can preselect a service or the tab */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#book"]'); if (!a) return;
  if (a.dataset.tab) setMode(a.dataset.tab);
  if (a.dataset.svc) { B.svc = a.dataset.svc; paint(); }
});

/* photos: thumbnails, remove, and they never leave the phone */
const pickIn = $('#fphotos');
function thumbs() {
  $('#thumbs').innerHTML = B.photos.map((f, i) => `<li><img src="${f.url}" alt="Your photo ${i + 1}"><button type="button" data-x="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
  if (!RM()) $$('#thumbs li').slice(-1).forEach(li => anim(li, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 500 }));
  $('#msg').textContent = message(); $('#send').href = WA(message());
}
pickIn.addEventListener('change', () => {
  [...pickIn.files].forEach(f => { if (/^image\//.test(f.type) && B.photos.length < 8) B.photos.push({ file: f, url: URL.createObjectURL(f) }); });
  pickIn.value = ''; thumbs();
});
$('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const [x] = B.photos.splice(+b.dataset.x, 1); URL.revokeObjectURL(x.url); thumbs(); });

/* the .ics for the consultation: the part of the day becomes a 30 minute hold (Jeddah is UTC+3 all year) */
function ics() {
  const h = B.slot === 'evening' ? 18 : 15, d = B.day.replace(/-/g, '');
  const pad = n => String(n).padStart(2, '0'), st = `${d}T${pad(h - 3)}0000Z`, en = `${d}T${pad(h - 3)}3000Z`;
  const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const desc = (B.how === 'room' ? 'Join: ' + B.room + '\\n' : 'Ego will video call you on WhatsApp.\\n') + 'Ego by Mirna confirms the exact time by message.';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ego by Mirna//Consultation//EN', 'BEGIN:VEVENT', 'UID:' + B.room.split('-').pop() + '@egobymirna', 'DTSTAMP:' + now,
    'DTSTART:' + st, 'DTEND:' + en, 'SUMMARY:Hair consultation with Ego by Mirna (time to be confirmed)', 'DESCRIPTION:' + desc,
    'LOCATION:' + (B.how === 'room' ? B.room : 'WhatsApp video call'), 'URL:' + (B.how === 'room' ? B.room : 'https://wa.me/' + C.whatsapp), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
$('#send').addEventListener('click', e => {
  const errs = errors();
  $('#fname').setAttribute('aria-invalid', !$('#fname').value.trim());
  $('#fphone').setAttribute('aria-invalid', $('#fphone').value.replace(/\D/g, '').length < 9);
  if (errs.length) {
    e.preventDefault(); $('#errs').innerHTML = errs.map(esc).join(' ');
    if (!RM()) $('#errs').animate([{ transform: 'translate3d(-6px,0,0)' }, { transform: 'translate3d(5px,0,0)' }, { transform: 'translate3d(-3px,0,0)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    $('#errs').scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); return;
  }
  $('#errs').textContent = '';
  $('#send').href = WA(message());
  setTimeout(after, 300);
});
function after() {
  const box = $('#after'), acts = $('#after-acts'), files = B.photos.map(p => p.file), consult = B.mode === 'consult';
  const canShare = files.length && navigator.canShare && navigator.canShare({ files });
  $('#after-h').textContent = consult ? 'Your consultation request is in' : 'Your booking request is in';
  let p = 'WhatsApp opened with your message. Hit send there and we’ll confirm your slot by message.';
  if (consult && B.how === 'room') p += ' At our confirmed time, open your link and we’ll join you.';
  if (consult && B.how === 'wa') p += ' We’ll video call you on WhatsApp at the time we confirm.';
  if (files.length) p += canShare ? ' Tap “Send the photos” to share them into the same chat.' : ' Attach your photos in the WhatsApp chat that opened.';
  $('#after-p').textContent = p;
  let h = '';
  if (consult && B.how === 'room') h += `<a class="cta" href="${B.room}" target="_blank" rel="noopener">Join your consultation</a>`;
  if (consult) h += `<a class="cta ghost" id="icsdl" href="#" download="ego-consultation.ics">Add to calendar</a>`;
  if (canShare) h += `<button type="button" class="cta ghost" id="sharep">Send the photos</button>`;
  h += `<a class="cta ghost" href="${$('#send').href}" target="_blank" rel="noopener">Open WhatsApp again</a>`;
  acts.innerHTML = h; box.hidden = false;
  if (!RM()) anim(box, [{ opacity: 0, transform: 'translate3d(0,16px,0)' }, { opacity: 1, transform: 'none' }], { duration: 800 });
  const dl = $('#icsdl'); if (dl) dl.href = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar' }));
  const sp = $('#sharep'); if (sp) sp.addEventListener('click', () => navigator.share({ files, text: 'Photos for my Ego by Mirna ' + (consult ? 'consultation' : 'booking') + ', ' + $('#fname').value.trim() }).catch(() => {}));
}
paint();

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '.hero .acts, #book, #closer, footer');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
});
const hv = $('#herovid'); if (RM()) { hv.removeAttribute('autoplay'); hv.pause(); }
$('#closerlogo').innerHTML = logoSVG('');
$('#closerlogo svg').setAttribute('aria-hidden', 'true');

/* section openings: a hairline draws in, the heading rises out of its own mask line by line, the lead follows */
$$('.sec .wrap > h2, .score h2, .duo-txt h2, #closer h2').forEach(h => {
  const r = document.createElement('i'); r.className = 'rule'; r.setAttribute('aria-hidden', 'true');
  (h.closest('.score') && h.parentNode.querySelector('.big') ? h.parentNode.querySelector('.big') : h).before(r);
  onEnter(h, el => {
    anim(r, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1200 });
    lines(el, 120);
    const next = el.nextElementSibling; if (next && next.matches('.lead')) rise(next, 320);
  });
});
onEnter($$('.ph-frame .ph, .joy .ph'), f => {
  anim(f, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1300 });
});
onEnter($$('.duo-txt .note, .duo-txt .link, .joy figcaption, #closer .acts, #closerlogo, .player figcaption'), el => rise(el, 200));
onEnter($('.frame'), f => anim(f, [{ clipPath: 'inset(8% 8% 8% 8%)', opacity: .4 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 1200 }));
onEnter($('#ring'), r => $$('.strand svg', r).forEach((s, k) => anim(s, [{ opacity: 0, transform: 'translate3d(0,-26px,0)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: k * 60 })));

/* parallax: photos drift slower than the page inside their frames (transform only, only while on screen) */
if (!RM() && 'IntersectionObserver' in window) {
  const px = $$('[data-px]'), on = new Set();
  let ticking = false;
  const upd = () => {
    ticking = false;
    on.forEach(el => {
      const r = el.getBoundingClientRect(), p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.firstElementChild.style.transform = `translate3d(0,${(p * -7).toFixed(2)}%,0) scale(1.12)`;
    });
  };
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); upd(); });
  px.forEach(el => io.observe(el));
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
}

/* the hero arrives: headline line by line out of its mask, then the Arabic line, the sub and the buttons */
function heroIn(delay = 0) {
  if (RM()) return;
  lines($('#hero-h'), delay, 110);
  [$('.hero-ar'), $('.hero .sub'), $('.hero .acts'), $('.navbook')].forEach((el, k) => rise(el, delay + 260 + k * 110, 14));
  anim($('.hero-film'), [{ opacity: .3 }, { opacity: 1 }], { duration: 1400, delay: Math.max(0, delay - 200) });
}

/* ---------- the opening (last, so everything it touches exists even when it is skipped and finishes at once) ----------
   On white, like the logo. One timeline, about 2.5 s:
   EGO draws its outlines at a hand's uneven speed, then a soft ink wipe fills it; "by Mirna" writes itself along a pen path;
   behind it a fan of fine hair strands in their shades grows and sways, and a light sweeps through strands and ink together;
   then the logo glides into the nav (FLIP) while the white veil fades. Transform and opacity drive the motion, the canvas is
   DPR-capped, it plays once per visit, a tap or key skips it, reduced motion skips it. */
/* the pen path for "by Mirna", one entry per stroke in writing order, traced over the logo's script by eye.
   [d, pace]: pace > 1 slows the pen (the M is written carefully, the joins run quick) */
const PEN = [
  ['M34.6 79.6C33 85 30.5 92 28.6 98.8', 1], ['M29 97C30.5 92 33 88.6 35.6 88.4C38.6 88.3 38.6 92 36.6 95.2C35 97.8 32 100.2 29.4 100', 1],
  ['M40.2 91.2C41 88.8 43.4 88.6 43.8 91C44.2 93 45.2 95 46.4 94.6C48.4 93.8 50.6 90.6 52.4 88.6', .9], ['M51.4 89.4C49.6 95 46.6 102 41.6 105.6C39.4 107.2 37 106.8 37.4 104.6', .9],
  ['M56.6 100.5L61.8 100.5', 1.2], ['M58.4 100C61 93.6 63.6 86 65.8 80.4C66.2 87 66.4 93 66.6 99.6C70.6 93.6 75.8 86 82.2 80.4', 1.35], ['M80.4 82C78.4 88 76.2 94.6 74.6 99.6L78.6 100.4', 1.3],
  ['M86.4 88.6C85.6 92 84.6 96 84.2 99.2C84.4 100.6 86.4 99.8 87.8 98', .85], ['M89.1 81.8L89.2 82.4', 3],
  ['M92.6 88.6C92.2 92 91.6 96 91.2 99.6', .8], ['M91.8 95C92.6 91.6 94.4 88.6 96.6 88.6C98 88.6 98.4 90.6 100.2 90.8', .8],
  ['M103.4 88.6C103 92 102.6 96 102.2 99.6', .8], ['M102.8 95C104 91.4 106.8 88.8 109.6 88.8C111.8 88.8 111.8 91 111.2 94C110.6 96.6 110 99.4 111.2 99.6C112.4 99.6 113.4 98.6 114 98', .8],
  ['M126.4 88.8C123 87.8 119.8 89 117.8 92.6C116 96 116.2 100.4 119 100.4C121.6 100.4 124.8 95 126.6 89.6', .85], ['M127.6 88.6C126.8 92 125.8 96 125.6 99.2C125.8 100.6 127.8 99.8 128.8 98.4', .75]
];
const TONES = ['#b7a993', '#cfa08a', '#925a41', '#4e262e', '#e1b39e', '#897265', '#d1a181', '#6c5454', '#a97b5d', '#8a3a55'];
function introSVG() {
  const ego = LOGO.parts.filter(p => p.group === 'ego'), script = LOGO.parts.filter(p => p.group !== 'ego');
  const cx = VX + VW / 2, cy = VY + VH / 2, sk = a => `translate(${cx} ${cy}) skewX(${a}) translate(${-cx} ${-cy})`;
  const M = `maskUnits="userSpaceOnUse" x="${VX - 30}" y="${VY - 30}" width="${VW + 60}" height="${VH + 60}"`;
  return `<svg viewBox="${VX} ${VY} ${VW} ${VH}">
<defs>
<linearGradient id="iwg" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="iwm" ${M}><g transform="${sk(-16)}"><rect class="i-wipe" x="${VX - VW - 150}" y="${VY - 30}" width="${VW + 130}" height="${VH + 60}" fill="url(#iwg)"/></g></mask>
<mask id="penm" ${M}><g fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">${PEN.map(([d, k]) => `<path class="i-pen" d="${d}" data-k="${k}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1.05"/>`).join('')}</g></mask>
<clipPath id="lgc">${paths(LOGO.parts)}</clipPath>
<linearGradient id="shg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff8ee" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g class="i-fill" fill="#0a0a0a" fill-rule="evenodd" mask="url(#iwm)">${paths(ego)}</g>
<g class="i-line" fill="none" stroke="#0a0a0a" stroke-width=".32" stroke-linejoin="round">${ego.map(p => `<path d="${p.d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`).join('')}</g>
<g class="i-script" fill="#0a0a0a" fill-rule="evenodd" mask="url(#penm)">${paths(script)}</g>
<g class="i-solid" fill="#0a0a0a" fill-rule="evenodd" opacity="0">${paths(script)}</g>
<g clip-path="url(#lgc)"><g transform="${sk(-20)}"><rect class="i-shine" x="${VX - 34}" y="${VY - 30}" width="26" height="${VH + 60}" fill="url(#shg)"/></g></g>
</svg>`;
}
function playIntro() {
  const key = H.dataset.introKey || 'pr:egobymirna';
  const finish = () => { H.classList.remove('pr-intro', 'pr-lock', 'pr-run'); try { sessionStorage.setItem(key, '1'); } catch (e) { } };
  let seen = false; try { seen = !!sessionStorage.getItem(key); } catch (e) { }
  if (/[?&]nointro\b/.test(location.search) || RM() || seen || !document.body.animate) { finish(); heroIn(80); return; }
  H.classList.add('pr-intro', 'pr-lock', 'pr-run');
  try { history.scrollRestoration = 'manual'; } catch (e) { }
  scrollTo(0, 0);

  const ov = document.createElement('div'); ov.className = 'ov'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<div class="ov-veil"></div><canvas class="ov-hair"></canvas><div class="ov-stage">${introSVG()}</div>`;
  const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'pr-skip'; skip.textContent = 'Skip';
  document.body.append(ov, skip);
  const veil = $('.ov-veil', ov), cv = $('.ov-hair', ov), stage = $('.ov-stage', ov), svg = $('svg', stage);

  /* the stage: centred, as wide as the phone allows; the glide target is the nav logo */
  const W = Math.min(innerWidth * .66, 400), Hh = W * VH / VW;
  const L = (innerWidth - W) / 2, T = (innerHeight - Hh) / 2 - innerHeight * .03;
  Object.assign(stage.style, { width: W + 'px', left: L + 'px', top: T + 'px' });
  const nr = sign.getBoundingClientRect();
  const fx = nr.left - L, fy = nr.top - T, fs = nr.width / W;

  /* timeline (s) */
  const TL = { glide: 1.92, glideDur: .62, end: 2.56 };
  const anims = [];
  const A = (el, kf, at, dur, ease = EASE, fill = 'both') => { const a = el.animate(kf, { delay: at * 1000, duration: dur * 1000, easing: ease, fill }); a.pause(); anims.push(a); return a; };
  /* EGO outlines: fast start, a slower middle, a soft landing, like a hand */
  $$('.i-line path', svg).forEach((p, k) => A(p, [
    { strokeDashoffset: 1, easing: 'cubic-bezier(.5,0,.3,1)' }, { strokeDashoffset: .5, offset: .38, easing: 'cubic-bezier(.4,0,.6,1)' },
    { strokeDashoffset: .3, offset: .62, easing: 'cubic-bezier(.16,1,.3,1)' }, { strokeDashoffset: 0 }], .04 + k * .12, .82, 'linear'));
  A($('.i-wipe', svg), [{ transform: 'translateX(0px)' }, { transform: `translateX(${VW + 90}px)` }], .6, .78, 'cubic-bezier(.45,.05,.2,1)');
  A($('.i-line', svg), [{ opacity: 1 }, { opacity: 0 }], 1.02, .4);
  /* "by Mirna": stroke after stroke along the pen path, each one easing in and out like a hand, slower through the M */
  const pens = $$('.i-pen', svg), cost = pens.map(p => p.getTotalLength() * +p.dataset.k), sum = cost.reduce((a, b) => a + b, 0);
  let pt = .9;
  pens.forEach((p, k) => { const d = .84 * cost[k] / sum; A(p, [{ strokeDashoffset: 1.05 }, { strokeDashoffset: 0 }], pt, Math.max(.03, d), 'cubic-bezier(.45,.05,.5,1)'); pt += d; });
  A($('.i-solid', svg), [{ opacity: 0 }, { opacity: 1 }], 1.7, .22);
  A($('.i-shine', svg), [{ transform: 'translateX(0px)' }, { transform: `translateX(${VW + 70}px)` }], 1.3, .6, 'cubic-bezier(.45,0,.25,1)');
  /* a slow push in, then the glide into the nav */
  A(svg, [{ transform: 'scale(.965)' }, { transform: 'none' }], 0, TL.glide, 'cubic-bezier(.3,0,.2,1)');
  A(stage, [{ transform: 'none' }, { transform: `translate3d(${fx}px,${fy}px,0) scale(${fs})` }], TL.glide, TL.glideDur, 'cubic-bezier(.65,0,.15,1)');
  A(veil, [{ opacity: 1 }, { opacity: 0 }], TL.glide + .08, .54, 'cubic-bezier(.4,0,.2,1)');
  A(cv, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.08) translate3d(0,-2%,0)' }], TL.glide - .02, .5, 'cubic-bezier(.4,0,.2,1)');
  const clock = skip.animate([{ opacity: .7 }, { opacity: .7 }], { duration: TL.end * 1000, fill: 'both' }); clock.pause(); anims.push(clock);

  /* the hair: a fan of fine strands from below, each a gentle S-curve, growing out, swaying, a light passing through */
  const dpr = Math.min(1.5, devicePixelRatio || 1), cw = innerWidth, ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = 'round';
  /* locks of hair fan out from a parting above the screen and fall behind the logo, like a swatch fan held up:
     each lock is a few fine near-parallel hairs in one shade with one long S-curve, fading in from the root and swaying */
  const mob = cw < 700, LOCKS = mob ? 9 : 13, PER = mob ? 5 : 6, maxA = mob ? .78 : 1.02, ox = cw / 2, oy = -ch * .1, R = Math.max(cw * .5, ch * 1.02);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* each lock is drawn as two batched strokes (fine hairs, then slightly fuller ones) with one root-to-tip fade,
     so a frame is about 20 strokes whatever the hair count */
  const LK = [];
  for (let l = 0; l < LOCKS; l++) {
    const a0 = -maxA + 2 * maxA * (l + .5) / LOCKS + (rnd() - .5) * .06, amp = (26 + rnd() * 30) * (rnd() < .5 ? -1 : 1), ph = rnd() * 6.28, len = R * (.72 + rnd() * .26);
    const hairs = Array.from({ length: PER }, (_, h) => ({ a: a0 + (h - PER / 2) * .012, len: len * (.9 + rnd() * .12), amp: amp * (.7 + rnd() * .6), k: .42 + rnd() * .16, ph: ph + (rnd() - .5) * .5, spread: (h - PER / 2) * (1.6 + rnd()), fine: h % 2 === 0 }));
    LK.push({ a0, len, ph, hairs, col: TONES[(l * 3) % TONES.length], al: .42 + rnd() * .3, d: Math.abs(a0) / maxA * .28 + rnd() * .06 });
  }
  const easeOut = t => 1 - Math.pow(1 - t, 3), clamp = t => Math.max(0, Math.min(1, t)), n = 24;
  function hairPath(s, grow, t) {
    const a = s.a + Math.sin(t * 1.1 + s.ph) * .018, dx = -Math.sin(a), dy = Math.cos(a), px = -dy, py = dx, Ls = s.len * grow;
    for (let k = 0; k <= n; k++) {
      const u = k / n, along = Ls * u, off = Math.sin(u * s.k * 6.283 + s.ph + t * .9) * s.amp * u + s.spread * u * 6;
      const x = ox + dx * along + px * off, y = oy + dy * along + py * off;
      k ? g.lineTo(x, y) : g.moveTo(x, y);
    }
  }
  function draw(t) {
    g.clearRect(0, 0, cw, ch);
    const sw = clamp((t - 1.12) / .8), sweep = -maxA - .3 + (2 * maxA + .6) * (sw < .5 ? 2 * sw * sw : 1 - Math.pow(-2 * sw + 2, 2) / 2);
    for (const L of LK) {
      const grow = easeOut(clamp((t - L.d) / 1.15)); if (grow <= .01) continue;



      g.strokeStyle = L.col; g.globalAlpha = L.al;
      for (const fine of [true, false]) {
        g.beginPath(); L.hairs.forEach(s => { if (s.fine === fine) hairPath(s, grow, t); });
        g.lineWidth = fine ? .55 : 1.05; g.stroke();
      }
      const near = 1 - Math.abs(-L.a0 - sweep) / .2;
      if (near > 0 && sw > 0 && sw < 1) {
        g.beginPath(); L.hairs.forEach(s => hairPath(s, grow, t));
        g.globalAlpha = near * .9; g.strokeStyle = '#e8c39a'; g.lineWidth = 1.8; g.stroke();
      }
    }
    g.globalAlpha = 1;
  }

  let done = false, raf = 0, safety = 0;
  const now = () => (clock.currentTime || 0) / 1000;
  const loop = () => { raf = 0; if (done) return; draw(now()); raf = requestAnimationFrame(loop); };
  const onKey = e => { if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) stop(); };
  const onPtr = () => {
    const eat = e => { e.preventDefault(); e.stopPropagation(); };
    addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 600);
    stop();
  };
  let heroed = false;
  const hero = d => { if (!heroed) { heroed = true; heroIn(d); } };
  const heroTimer = () => setTimeout(() => { if (!done) hero(0); }, (TL.glide + .05 - now()) * 1000);
  function stop() {
    if (done) return; done = true;
    cancelAnimationFrame(raf); clearTimeout(safety); clearTimeout(ht);
    anims.forEach(a => a.cancel()); ov.remove(); skip.remove();
    removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPtr, true);
    scrollTo(0, 0); finish(); hero(0); ctl.done = true;
  }
  let ht = 0;
  const ctl = {
    duration: TL.end, done: false,
    get time() { return now(); },
    play() { const tl = document.timeline.currentTime, c = clock.currentTime || 0; anims.forEach(a => { a.startTime = tl - c; }); if (!raf) raf = requestAnimationFrame(loop); ht = heroTimer(); },
    pause() { anims.forEach(a => a.pause()); cancelAnimationFrame(raf); raf = 0; },
    seek(s) { anims.forEach(a => { a.currentTime = Math.max(0, s) * 1000; }); draw(s); },
    finish: stop
  };
  clock.finished.then(stop, () => { });
  addEventListener('keydown', onKey); addEventListener('pointerdown', onPtr, true);
  window.__intro = ctl;
  draw(0);
  if (!window.__qaPause) { ctl.play(); safety = setTimeout(() => { if (!window.__qaPause) stop(); }, (TL.end + 4) * 1000); }
}
playIntro();
