/* Chai Khana. Concept: the page is a round of chai at a chaikhana, because an Iraqi tea house runs on the istikan
   being filled again and again: you pour your own glass from their winter menu, put it on the tray, and send the round. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

/* 1. the opening: the istikan draws, tea pours in and fills it amber, the lion settles beside it,
   steam lifts, "Chai Khana" writes itself in, a shine crosses, the curtain lifts and the logo lands in the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Chai Khana', glow: false, strokeWidth: 5 },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  stageWidth: Math.min(innerWidth * .56, 280),
  beats: [
    { type: 'trace', target: 'glass', at: 0, dur: .7, ease: 'cubic-bezier(.5,0,.3,1)' },
    { type: 'fill', target: 'glass', at: .62, dur: .35 },
    { type: 'custom', at: .38, run(c) {
      // a thin amber stream drops into the glass, then lifts away
      const s = mk('path', { d: 'M512 0V700', fill: 'none', stroke: '#A45534', 'stroke-width': 16, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 });
      c.S.svg.insertBefore(s, c.S.svg.querySelector('.pr-part')); c.temp(s);
      c.animate(s, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .38, dur: .22, ease: 'cubic-bezier(.5,0,1,1)' });
      c.animate(s, [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { at: 1.12, dur: .26, ease: 'cubic-bezier(.4,0,.6,1)' });
      // the tea rises from the bottom of the glass
      const t = c.S.parts.tea;
      c.animate(t.lit, [{ opacity: 1, clipPath: 'inset(100% 0 0 0)' }, { opacity: 1, clipPath: 'inset(0% 0 0 0)' }], { at: .5, dur: .75, ease: 'cubic-bezier(.3,.2,.2,1)' });
      return 1.38;
    } },
    { type: 'particles', from: [512, 395], shape: 'bubble', count: 10, color: ['#F5EBE1', '#E9C9A5'], angle: -90, spread: 70, speed: 120, gravity: -40, size: 14, life: .7, dur: .4, at: .85 },
    { type: 'trace', target: 'lion', at: .72, dur: .45 },
    { type: 'custom', at: .9, run(c) {
      c.animate(c.S.parts.lion.g, [{ translate: '70px 10px', rotate: '0deg' }, { translate: '-8px 0px', offset: .7 }, { translate: '0px 0px' }], { at: .8, dur: .65, ease: 'cubic-bezier(.2,.8,.3,1)' });
      return 1.45;
    } },
    { type: 'fill', target: 'lion', at: 1.0, dur: .35 },
    { type: 'trace', target: 'steam', at: 1.05, dur: .45, stagger: .1 },
    { type: 'fill', target: 'steam', at: 1.35, dur: .3 },
    { type: 'particles', from: 'steam', shape: 'steam', count: 10, color: ['#D8C3AE', '#E9DCCD'], at: 1.2, dur: .5, life: 1, opacity: .45 },
    { type: 'trace', target: 'word', at: 1.12, dur: .4, stagger: .055, order: 'x' },
    { type: 'fill', target: 'word', at: 1.42, dur: .3, stagger: .045, order: 'x' },
    { type: 'sweep', at: 1.7, dur: .45 }
  ],
  onDone: () => sign.removeAttribute('aria-hidden')
});

/* nav lockup: the traced mark with the traced wordmark set beside it */
(function navMark() {
  const svg = mk('svg', { viewBox: '239 66 3058 938', role: 'img', 'aria-label': 'Chai Khana' });
  const g1 = mk('g', {}, svg), g2 = mk('g', { transform: 'translate(709.8 -2249.2) scale(2.6)' }, svg);
  LOGO.parts.forEach(p => mk('path', { d: p.d, fill: p.fill }, p.group === 'word' ? g2 : g1));
  $('#navmark').appendChild(svg);
})();

/* 2. hero: their bio's three drinks take turns in the headline */
(function swap() {
  const w = $('.swap-w'), words = [['chai', '#A45534'], ['coffee', '#7B361D'], ['matcha', '#5E7A45']];
  let i = 0;
  w.style.color = words[0][1];
  if (RM()) return;
  setInterval(() => {
    if (document.hidden || document.documentElement.classList.contains('pr-intro')) return;
    i = (i + 1) % words.length;
    const a = w.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -.35em' }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => { w.textContent = words[i][0]; w.style.color = words[i][1]; a.cancel(); w.animate([{ opacity: 0, translate: '0 .35em' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  }, 2600);
})();

/* videos play only while on screen */
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !RM()) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .25 });
$$('video').forEach(v => { v.muted = true; vio.observe(v); });

/* 3. links */
$$('[data-tel]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-order]').forEach(a => { a.href = C.orderUrl; a.target = '_blank'; a.rel = 'noopener'; });

/* 4. pour your own glass */
const LOOK = {
  base: {
    chai: { stream: '#A45534', liq: '#C68B5A', top: '#D29E70' },
    latte: { stream: '#5A3420', liq: '#B98A63', top: '#C9A07A' },
    matcha: { stream: '#6F8F4A', liq: '#9DB36F', top: '#B4C68A' }
  },
  flav: {
    banana: { syrup: '#D4A54E', tops: [['crumb', '#C98B47', 9], ['dust', '#8E522A', 16]] },
    cake: { syrup: '#EAD2A0', tops: [['crumb', '#E6C68E', 10], ['dust', '#F7EEDC', 10]] },
    cookie: { syrup: '#B06E33', tops: [['crumb', '#B87436', 12], ['dust', '#8A4F22', 8]] },
    hershey: { syrup: '#3D2216', tops: [['drizzle', '#3D2216', 1], ['crumb', '#4A2618', 6]] },
    pepper: { syrup: '#4A2618', tops: [['crumb', '#C8202A', 7], ['crumb', '#FFFFFF', 7], ['dust', '#4A2618', 8]] }
  },
  pics: { banana: 'media/banana-bread.jpg', cake: 'media/winter-board.jpg', cookie: 'media/cookie-butter.jpg', hershey: 'media/hersheys.jpg', pepper: 'media/winter-board.jpg' }
};
const st = { base: 'chai', flav: null, busy: false, last: null };
const scene = $('#scene'), pot = $('#pot'), stream = $('#stream'), liq = $('#liq'), wave = $('#wave'), foam = $('#foam'), syrup = $('#syrup'), tops = $('#tops'), steam = $('#steam');
const nameOf = (b, f) => { const F = C.flavours.find(x => x.id === f), B = C.bases.find(x => x.id === b); return F.full || (F.name + ' ' + B.name); };

const baseChips = $('#baseChips'), flavChips = $('#flavChips');
baseChips.innerHTML = C.bases.map(b => `<button type="button" class="chip" data-base="${b.id}" aria-pressed="${b.id === st.base}">${UI.esc(b.short)}</button>`).join('');
flavChips.innerHTML = C.flavours.map(f => `<button type="button" class="chip" data-flav="${f.id}" aria-pressed="false">${UI.esc(f.name)}</button>`).join('');
function paintChips() {
  const F = C.flavours.find(x => x.id === st.flav);
  $$('[data-base]', baseChips).forEach(b => { b.setAttribute('aria-pressed', b.dataset.base === st.base); b.disabled = !!F && !F.as.includes(b.dataset.base); });
  $$('[data-flav]', flavChips).forEach(b => b.setAttribute('aria-pressed', b.dataset.flav === st.flav));
  $('#flavNote').textContent = F ? (F.as.length === 1 ? 'Latte only. ' : 'Comes as latte, matcha or chai latte. ') + F.note : '';
}
baseChips.addEventListener('click', e => { const b = e.target.closest('[data-base]'); if (!b || b.disabled) return; st.base = b.dataset.base; paintChips(); if (st.flav) pour(); });
flavChips.addEventListener('click', e => {
  const b = e.target.closest('[data-flav]'); if (!b) return;
  st.flav = b.dataset.flav; const F = C.flavours.find(x => x.id === st.flav);
  if (!F.as.includes(st.base)) st.base = F.as[0];
  paintChips(); pour();
});

let anims = [], waveA = null, steamA = [];
const A = (el, kf, o, fill = 'both') => { const a = el.animate(kf, Object.assign({ fill }, o)); anims.push(a); return a; };
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function drawTops(flav) {
  tops.textContent = '';
  const r = rnd(flav.length * 977 + st.base.length * 31), out = [];
  LOOK.flav[flav].tops.forEach(([kind, col, n]) => {
    if (kind === 'drizzle') {
      const p = mk('path', { d: 'M120 131Q132 126 142 133T164 131T186 133T202 130', fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, tops);
      out.push([p, 'drizzle']); return;
    }
    for (let k = 0; k < n; k++) {
      const x = 128 + r() * 64, s = kind === 'dust' ? 1 + r() * .8 : 1.8 + r() * 2.2;
      const node = kind === 'dust' ? mk('circle', { cx: x, cy: 129 + r() * 3, r: s, fill: col }, tops)
        : mk('polygon', { fill: col, points: [0, 1, 2, 3, 4].map(j => { const a = j / 5 * 6.283 + r(), d = s * (.6 + r() * .5); return (x + Math.cos(a) * d).toFixed(1) + ',' + (129 + r() * 3 + Math.sin(a) * d).toFixed(1); }).join(' ') }, tops);
      out.push([node, kind, r()]);
    }
  });
  return out;
}
function pour() {
  const b = LOOK.base[st.base], f = LOOK.flav[st.flav], nm = nameOf(st.base, st.flav);
  anims.forEach(a => a.cancel()); anims = [];
  scene.style.setProperty('--stream', b.stream); scene.style.setProperty('--liq', b.liq); scene.style.setProperty('--liq-top', b.top);
  document.documentElement.style.setProperty('--syrup', f.syrup);
  const T = drawTops(st.flav);
  $('#pourName').textContent = 'Pouring a ' + nm + '…';
  $('#poured').hidden = true;
  const done = () => {
    $('#pourName').textContent = nm;
    const card = $('#poured'); card.hidden = false; card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    $('#pouredN').textContent = nm;
    $('#pouredQ').textContent = C.flavours.find(x => x.id === st.flav).note;
    const img = $('#pouredImg'); img.src = LOOK.pics[st.flav]; img.alt = nm + ', from their winter menu post';
    st.last = nm;
  };
  if (RM()) {
    liq.style.transform = 'translateY(8px)'; foam.setAttribute('opacity', 1); syrup.setAttribute('opacity', 1); steam.setAttribute('opacity', 1);
    T.forEach(([n, k]) => { if (k === 'drizzle') n.setAttribute('stroke-dashoffset', 0); });
    done(); return;
  }
  steam.setAttribute('opacity', 0);
  A(pot, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(34deg)' }], { duration: 450, easing: 'cubic-bezier(.4,0,.2,1)' }, 'forwards');
  A(stream, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: 300, easing: 'cubic-bezier(.5,0,1,1)' }, 'forwards');
  A(syrup, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 320 });
  A(liq, [{ transform: 'translateY(140px)' }, { transform: 'translateY(8px)' }], { duration: 1300, delay: 380, easing: 'cubic-bezier(.25,.1,.25,1)' });
  A(stream, [{ strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -1, opacity: 0 }], { duration: 260, delay: 1640, easing: 'cubic-bezier(.4,0,.8,.6)' }, 'forwards');
  A(pot, [{ transform: 'rotate(34deg)' }, { transform: 'rotate(0deg)' }], { duration: 520, delay: 1640, easing: 'cubic-bezier(.3,0,.2,1)' }, 'forwards');
  A(foam, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1620 });
  T.forEach(([n, k, r], i) => {
    if (k === 'drizzle') { A(n, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 700, delay: 1950, easing: 'ease-in-out' }); return; }
    A(n, [{ transform: `translateY(${-70 - r * 30}px)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 520 + r * 200, delay: 1850 + i * 22, easing: 'cubic-bezier(.5,0,.8,.4)' });
  });
  const fin = A(steam, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 2300 });
  fin.onfinish = done;
}
// the surface keeps moving, and the steam keeps lifting, only while the stage is on screen
const stageIO = new IntersectionObserver(es => es.forEach(e => {
  if (RM()) return;
  if (e.isIntersecting) {
    if (!waveA) waveA = wave.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-40px)' }], { duration: 1800, iterations: Infinity, easing: 'linear' });
    if (!steamA.length) steamA = $$('path', steam).map((p, i) => p.animate([{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, offset: .5 }, { strokeDashoffset: -1, opacity: 0 }], { duration: 2600, delay: i * 700, iterations: Infinity, easing: 'linear' }));
    waveA.play(); steamA.forEach(a => a.play());
    if (!st.flav) { st.flav = 'cookie'; paintChips(); setTimeout(pour, 300); }
  } else { waveA && waveA.pause(); steamA.forEach(a => a.pause()); }
}), { threshold: .35 });
$$('path', steam).forEach(p => p.style.strokeDasharray = '1');
stageIO.observe($('.stage'));
paintChips();

/* 5. the tray: the round for the table */
const KEY = 'ck-tray';
let tray = [];
try { tray = JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => typeof x === 'string').slice(0, 12); } catch (e) { tray = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tray)); } catch (e) { } };
const glassIcon = col => `<svg viewBox="0 0 18 22" aria-hidden="true"><path d="M2 2C3 8 6 9 5.6 12.5C5 16 3 17.5 3.6 19.4Q4 20.5 5.5 20.5H12.5Q14 20.5 14.4 19.4C15 17.5 13 16 12.4 12.5C12 9 15 8 16 2" fill="none" stroke="#EDD5BE" stroke-width="1.4"/><path d="M4.4 9C5.6 10.4 5.8 11.6 5.6 12.5C5 16 3 17.5 3.6 19.4Q4 20.5 5.5 20.5H12.5Q14 20.5 14.4 19.4C15 17.5 13 16 12.4 12.5C12.2 11.6 12.4 10.4 13.6 9Z" fill="${col}"/></svg>`;
const colourOf = n => /Matcha/.test(n) ? '#9DB36F' : /Chai Latte/.test(n) ? '#C68B5A' : '#B98A63';
function round() {
  const m = new Map(); tray.forEach(n => m.set(n, (m.get(n) || 0) + 1));
  return [...m].map(([n, q]) => q + ' ' + n).join(', ');
}
function message() { return 'Hi Chai Khana! A round for the table: ' + round() + '. (Poured on your website)'; }
function paintTray() {
  $('#trayList').innerHTML = tray.map((n, i) => `<li>${glassIcon(colourOf(n))}<span>${UI.esc(n)}</span><button type="button" data-rm="${i}" aria-label="Take ${UI.esc(n)} off the tray">Remove</button></li>`).join('');
  $('#trayCount').textContent = tray.length ? tray.length + (tray.length === 1 ? ' glass' : ' glasses') : 'Empty for now';
  $('#trayAct').hidden = !tray.length; $('#trayNote').hidden = !tray.length;
  $('#sendOrder').href = C.orderUrl;
  $('#sendCall').href = 'tel:' + C.phone;
}
$('#addTray').addEventListener('click', () => {
  if (!st.last) return;
  if (tray.length >= 12) { UI.toast('That tray is full. Send this round first.'); return; }
  tray.push(st.last); save(); paintTray(); UI.toast(st.last + ' is on the tray');
});
$('#trayList').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; tray.splice(+b.dataset.rm, 1); save(); paintTray(); });
function copy(text) {
  try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text); return true; } } catch (e) { }
  try { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; }
}
$('#sendOrder').addEventListener('click', () => { const ok = copy(message()); UI.toast(ok ? 'Your round is copied. Find it on their menu.' : round()); });
$('#sendCall').addEventListener('click', () => UI.toast('Read them your round: ' + round()));
paintTray();

/* 6. winter menu list + rail */
$('#winterList').innerHTML = C.flavours.map(f => `<li><b>${UI.esc(f.full || f.name)}</b><i>${f.as.map(a => C.bases.find(b => b.id === a).name).join(' • ')}</i></li>`).join('');
UI.rail($('#winterRail'), $('#winterDots'));

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
$('.closer-glass').setAttribute('data-reveal', ''); UI.reveal('.closer-glass');
