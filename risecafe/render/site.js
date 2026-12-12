/* Rise Cafe. The page is one day of light moving through the café: the sun rises behind the R, rises behind the hero arch,
   and in the middle of the page the visitor moves it across a lattice window themselves. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };

/* 1. the opening: the sun comes up behind the R, the R draws itself in gold and fills, RISE rises letter by letter,
      the rules draw out, BREWED BY / DETROIT PERK settle in, the bean drops, morning dust lifts, a light sweep, then the
      sign glides into the hero and the cream curtain lifts like a blind. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Rise, brewed by Detroit Perk', glow: false, strokeWidth: 1.1 },
  exit: 'lift',
  handoff: { at: 1.6, dur: .5 },
  stageWidth: Math.min(innerWidth * .62, 300),
  beats: [
    { type: 'custom', at: 0, dur: 1.5, run(c) {
      const g = mk('radialGradient', { id: 'riseSun' }, c.svg.querySelector('defs'));
      [['0', '#FFF1CC', 1], ['.5', '#F3D9A0', .7], ['1', '#EBCB8A', 0]].forEach(([o, s, a]) => mk('stop', { offset: o, 'stop-color': s, 'stop-opacity': a }, g));
      const sun = mk('circle', { cx: 84.5, cy: 58, r: 52, fill: 'url(#riseSun)' }); c.svg.insertBefore(sun, c.svg.firstChild.nextSibling); c.temp(sun);
      c.animate(sun, [{ opacity: 0, translate: '0px 70px' }, { opacity: 1, translate: '0px 0px' }], { at: 0, dur: 1, ease: 'cubic-bezier(.2,.7,.2,1)' });
      c.animate(sun, [{ opacity: 1 }, { opacity: 0 }], { at: 1.35, dur: .4 });
      return 1.5;
    } },
    { type: 'trace', target: 'mark', at: .08, dur: .6, stagger: .12 },
    { type: 'fill', target: 'mark', at: .58, stagger: .07 },
    { type: 'particles', from: 'mark', shape: 'dot', count: 18, color: ['#E2C27F', '#F3DDA6', '#C9AD75'], angle: -90, spread: 120, speed: 30, gravity: -8, size: 2.4, life: 1.1, dur: .5, at: .45 },
    { type: 'rise', target: 'word', at: .7, stagger: .07, order: 'x', dy: 16 },
    { type: 'trace', target: 'rules', at: .98, dur: .3 },
    { type: 'fill', target: 'rules', at: 1.15 },
    { type: 'custom', at: 1.02, run(c) {
      $$('.sig-text', c.svg).forEach((t, k) => c.animate(t, [{ opacity: 0, translate: '0px 6px' }, { opacity: 1, translate: '0px 0px' }], { at: 1.02 + k * .08, dur: .35 }));
      return 1.45;
    } },
    { type: 'pop', target: 'beanG', at: 1.18, dur: .35 },
    { type: 'sweep', at: 1.22, dur: .5 }
  ],
  onDone: () => sign.removeAttribute('aria-hidden')
});
// BREWED BY / DETROIT PERK, set in Montserrat between the traced rules (the logo's own small caps are too small in the
// only public copy to trace cleanly; the lettering is Montserrat, so the same family stands in)
(function lockup() {
  const S = sign.__sign; if (!S) return;
  const a = mk('text', { class: 'sig-text', x: 86.6, y: 156.2, 'font-size': 8.2, 'font-weight': 600, 'text-anchor': 'middle', textLength: 70, lengthAdjust: 'spacing' }, S.svg); a.textContent = 'BREWED BY';
  const b = mk('text', { class: 'sig-text', x: 86.8, y: 173.4, 'font-size': 14.2, 'font-weight': 600, 'text-anchor': 'middle', textLength: 147, lengthAdjust: 'spacing' }, S.svg); b.textContent = 'DETROIT PERK';
})();

/* nav mark: the traced R and RISE only */
(function navMark() {
  const keep = LOGO.parts.filter(p => p.group === 'mark' || p.group === 'word');
  const svg = mk('svg', { viewBox: '9 13 156 130', role: 'img', 'aria-label': 'Rise' });
  keep.forEach(p => mk('path', { d: p.d, fill: '#B8954F' }, svg));
  $('.brand-mark').appendChild(svg);
})();

/* 2. facts into the page */
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-ig]').forEach(a => a.href = 'https://www.instagram.com/' + C.ig + '/');
$$('[data-address]').forEach(n => n.textContent = C.address);
$$('[data-place]').forEach(n => n.textContent = C.place);

/* 3. the note you send ahead: Instagram DM is the only public channel, so the note is copied and the DM opens */
const order = Order.create({
  key: 'risecafe', name: 'Rise', currency: C.currency, items: C.menu.concat(C.perk.map(p => Object.assign({ price: null, cat: 'perk' }, p))),
  channels: { ig: C.ig },
  greeting: 'Hi Rise! A note from your website:',
  empty: '(Nothing picked yet. What do you recommend today?)',
  steps: [
    { id: 'details', title: 'Your note', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
      { name: 'when', label: 'When are you coming by', type: 'choice', options: ['In a few minutes', 'Later today', 'Just asking'] },
      { name: 'later', label: 'About what time', showIf: { when: 'Later today' } },
      { name: 'note', label: 'Anything else (milk, sweetness, a question)', type: 'textarea' }] },
    { id: 'review', title: 'Copy it and send it in a DM', review: true }]
});
Order.ui(order, { bagTitle: 'Your note to Rise', open: '[data-bag]', count: '[data-bag-count]', primary: 'ig', empty: 'Nothing in your note yet. Tap + on a drink, or just send us a question.',
  labels: { ig: 'Copy the note and open our Instagram DM' } });

/* 4. the drinks */
const add = (item, btn, note) => {
  order.add(item, note ? { note } : {});
  btn.classList.add('did'); btn.textContent = '✓'; setTimeout(() => { btn.classList.remove('did'); btn.textContent = '+'; }, 1100);
  order.fly(btn, $('.nav [data-bag]'));
  UI.toast(item.name + ' is in your note');
};
$('#rows').innerHTML = C.menu.map((m, k) => `<li class="row" data-reveal style="--d:${(k * .05).toFixed(2)}s"><img src="${esc(m.photo)}" alt="" width="64" height="64" loading="lazy"><div><h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p></div><button class="add" type="button" data-id="${esc(m.id)}" aria-label="Add ${esc(m.name)} to your note">+</button></li>`).join('');
$$('#rows .add').forEach(b => b.addEventListener('click', () => add(C.menu.find(m => m.id === b.dataset.id), b)));
$('#perkRail').innerHTML = C.perk.map(p => `<article class="pcard"><h4>${esc(p.name)}</h4><p>${esc(p.desc)}</p><button class="add" type="button" data-id="${esc(p.id)}" aria-label="Add ${esc(p.name)} to your note">+</button></article>`).join('');
$$('#perkRail .add').forEach(b => b.addEventListener('click', () => add(Object.assign({ price: null }, C.perk.find(p => p.id === b.dataset.id)), b, 'if you have it today')));
UI.rail($('#perkRail'), $('#perkDots'));
UI.rail($('#shots'), $('#shotDots'));

/* 5. the signature: move the sun, the window's light walks across the floor */
(function day() {
  const scene = $('#scene'), dial = $('#dial'), hour = $('#hour'), stops = $('#stops');
  const sun = $('#sun'), patch = $('#patch'), patchFill = $('#patchFill'), skyA = $('#skyA'), skyB = $('#skyB'), winSun = $('#winSun'), glow = $('#wallGlow');
  const D = C.day;
  // sky and light keyframes over the day (t 0..1): top, bottom, light colour, light strength
  const K = [
    [0, '#E7BE95', '#F7E2C2', '#FFE7C2', .55],
    [.37, '#BFD6E2', '#F3EFE3', '#FFF6DE', .85],
    [.64, '#E2C995', '#F8E8C8', '#FFEFC9', .9],
    [1, '#B9784A', '#E9B783', '#FFD7A0', .6]];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, f) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * f).toString(16).padStart(2, '0')).join('');
  const at = t => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return [mix(a[1], b[1], f), mix(a[2], b[2], f), mix(a[3], b[3], f), a[4] + (b[4] - a[4]) * f]; };
  stops.innerHTML = D.map((d, k) => `<li><button type="button" data-k="${k}" aria-pressed="false">${esc(d.label)}</button></li>`).join('');
  let cur = -1, t = D[0].t, anim;
  function card(k, first) {
    if (k === cur) return; cur = k; const d = D[k];
    hour.innerHTML = `<img src="${esc(d.photo)}" alt="${esc(d.alt)}" width="112" height="112"><div class="txt"><span class="lbl">${esc(d.label)}</span><q>${esc(d.line)}</q><small>From our post on Instagram</small></div>`;
    if (!first && !RM()) { hour.classList.remove('swap'); void hour.offsetWidth; hour.classList.add('swap'); }
    $$('button', stops).forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    dial.setAttribute('aria-valuetext', d.label);
  }
  function draw(v) {
    t = Math.min(1, Math.max(0, v));
    const a = Math.PI * (1 - (.06 + t * .88)), x = 180 + 166 * Math.cos(a), y = 214 - 166 * Math.sin(a), h = Math.sin(Math.PI * (.06 + t * .88));
    sun.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    // the window's light lands on the floor: flipped, skewed away from the sun, longer when the sun is low
    const k = (t - .5) * 1.7, sy = -(.3 + (1 - h) * .38);
    patch.setAttribute('transform', `matrix(1 0 ${k.toFixed(3)} ${sy.toFixed(3)} ${(-k * 205).toFixed(2)} ${(205 - sy * 205).toFixed(2)})`);
    const [top, bot, light, s] = at(t);
    skyA.setAttribute('stop-color', top); skyB.setAttribute('stop-color', bot);
    patchFill.setAttribute('fill', light); patch.setAttribute('opacity', s.toFixed(2));
    winSun.setAttribute('cx', (150 + t * 60).toFixed(1)); winSun.setAttribute('cy', (175 - h * 70).toFixed(1));
    glow.setAttribute('opacity', (.06 + (1 - h) * .22).toFixed(2)); glow.setAttribute('fill', light);
    dial.value = Math.round(t * 1000);
    let best = 0; D.forEach((d, i) => { if (Math.abs(d.t - t) < Math.abs(D[best].t - t)) best = i; });
    card(best);
  }
  function glide(to, ms = 700) {
    cancelAnimationFrame(anim); if (RM()) return draw(to);
    const from = t, t0 = performance.now(), ease = p => 1 - Math.pow(1 - p, 3);
    const step = now => { const p = Math.min(1, (now - t0) / ms); draw(from + (to - from) * ease(p)); if (p < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }
  const snap = () => { let best = 0; D.forEach((d, i) => { if (Math.abs(d.t - t) < Math.abs(D[best].t - t)) best = i; }); glide(D[best].t, 420); };
  dial.addEventListener('input', () => { cancelAnimationFrame(anim); draw(dial.value / 1000); });
  dial.addEventListener('change', snap);
  stops.addEventListener('click', e => { const b = e.target.closest('button'); if (b) glide(D[+b.dataset.k].t); });
  // drag anywhere on the drawn scene: left is morning, right is evening
  let drag = null;
  const tx = e => { const r = scene.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  scene.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, live: e.pointerType === 'mouse' }; if (drag.live) { scene.setPointerCapture(e.pointerId); scene.classList.add('drag'); cancelAnimationFrame(anim); draw((tx(e) - .06) / .88); } });
  scene.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.live) { const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y); if (dx > 8 && dx > dy) { drag.live = true; scene.setPointerCapture(e.pointerId); scene.classList.add('drag'); } else if (dy > 10) { drag = null; return; } }
    if (drag.live) { cancelAnimationFrame(anim); draw((tx(e) - .06) / .88); }
  });
  const end = e => { if (!drag) return; const was = drag.live; drag = null; scene.classList.remove('drag'); if (was) snap(); else if (e.type === 'pointerup') glide((tx(e) - .06) / .88); };
  scene.addEventListener('pointerup', end); scene.addEventListener('pointercancel', end);
  scene.style.touchAction = 'pan-y';
  draw(0);
  // it shows itself once: when the section arrives, the sun climbs from first light to mid-morning
  if ('IntersectionObserver' in window && !RM()) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => glide(D[1].t, 1600), 350); } }, { threshold: .45 });
    io.observe(scene);
  } else draw(D[0].t);
})();

/* 6. the hero clip only plays while it's on screen */
(function clip() {
  const v = $('.arch-media'); if (!v) return;
  if (RM()) { v.removeAttribute('autoplay'); v.pause(); return; }
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => { }) : v.pause()), { threshold: .1 });
  io.observe(v);
})();

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
