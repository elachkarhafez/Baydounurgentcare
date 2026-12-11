/* Beelo's: the black-and-gold trifold. Opening: a thin gold ring from their avatar draws, the traced script writes itself
   (B, then eelo's, the apostrophe, the swash flicks under), fills with the menu's gold, the small caps of the avatar rise
   letter by letter, gold sizzle and a few red-hot embers come off the swash, a shine crosses, and the curtain opens
   like a trifold while the script glides into the hero. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

/* 1. the opening */
const sign = $('#sign');
const [vx, vy, vw, vh] = LOGO.viewBox;
const ringBeat = {
  type: 'custom', at: 0, dur: .7,
  run(c) {
    // the thin gold ring of their avatar, drawn around the script, then it opens out and fades before the hand-off
    const cx = vx + vw / 2, cy = vy + vh * .52, r = vw * .56;
    const ring = mk('circle', { cx, cy, r, fill: 'none', stroke: '#DEBD61', 'stroke-width': vw * .004, pathLength: 1, 'stroke-dasharray': 1, transform: `rotate(-90 ${cx} ${cy})` }, c.S.fx);
    c.temp(ring);
    c.animate(ring, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { at: 0, dur: .8, ease: 'cubic-bezier(.5,0,.2,1)' });
    c.animate(ring, [{ opacity: 1 }, { opacity: 0 }], { at: 1.55, dur: .35 });
    return .8;
  }
};
const capsBeat = {
  type: 'custom', at: 1.05,
  run(c) {
    // BURGERS | TACOS | NASHVILLE CHICKEN, the avatar's small caps, rise one letter at a time under the swash
    const txt = 'BURGERS  |  TACOS  |  NASHVILLE CHICKEN', fs = vw * .03, y = vy + vh + fs * 1.6;
    const t = mk('text', { x: vx + vw / 2, y, 'text-anchor': 'middle', fill: '#E9DFC6', 'font-family': "'Brygada 1918', Georgia, serif", 'font-weight': 500, 'font-size': fs, 'letter-spacing': fs * .2 }, c.S.fx);
    c.temp(t);
    let k = 0, end = 1.05;
    [...txt].forEach(ch => {
      const s = mk('tspan', {}, t); s.textContent = ch;
      if (ch.trim()) { const at = 1.05 + k++ * .018; c.animate(s, [{ opacity: 0 }, { opacity: 1 }], { at, dur: .3 }); end = at + .3; }
    });
    c.animate(t, [{ opacity: 1 }, { opacity: 0 }], { at: 1.8, dur: .25 });
    return end;
  }
};
if (!RM()) Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#F2D27A', strokeWidth: vw * .0035 },
  exit: 'split',
  handoff: { at: 1.85, dur: .55 },
  stageWidth: Math.min(innerWidth * .7, 420),
  beats: [
    ringBeat,
    { type: 'trace', target: 'B', at: .12, dur: .62 },
    { type: 'trace', target: 'eelos', at: .45, dur: .7 },
    { type: 'trace', target: 'apos', at: 1.0, dur: .2 },
    { type: 'trace', target: 'swash', at: .95, dur: .32, ease: 'cubic-bezier(.7,0,.3,1)' },
    { type: 'fill', target: ['B', 'eelos', 'apos', 'swash'], order: 'x', at: .78, dur: .45, stagger: .1 },
    { type: 'rise', target: 'word', order: 'x', at: .1, dur: .6, stagger: .2, dy: vh * .08 },
    capsBeat,
    { type: 'particles', from: 'swash', shape: 'spark', count: 18, color: ['#F2D27A', '#FECE43', '#DEBD61'], angle: -70, spread: 120, at: 1.12, dur: .3 },
    { type: 'particles', from: 'swash', shape: 'dot', count: 10, color: ['#DD4B32', '#E78743', '#BE2D2C'], angle: -90, spread: 70, speed: vw * .25, gravity: -vw * .05, life: 1, at: 1.2, dur: .4 },
    { type: 'sweep', at: 1.45, dur: .5 }
  ]
});
else Sign.mount(sign, LOGO, { label: C.name, glow: false, stroke: false });
// the menu's gold gradient on the script
(function gild() {
  const S = sign.__sign; if (!S) return;
  const g = mk('linearGradient', { id: 'bgold', gradientUnits: 'userSpaceOnUse', x1: 0, y1: vy, x2: 0, y2: vy + vh }, S.svg.querySelector('defs'));
  [[0, '#F7DC7D'], [.38, '#E2B850'], [.7, '#C99439'], [1, '#A26A35']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, g));
  S.svg.querySelectorAll('.pr-core').forEach(u => u.setAttribute('fill', 'url(#bgold)'));
})();

/* 2. the order: a bag that ends in a text, a call or an Instagram DM */
const order = Order.create({
  key: 'beelos', name: C.name, currency: C.currency, items: C.menu,
  channels: { sms: C.phone, tel: C.phone, ig: C.ig },
  greeting: "Hi Beelo's! Order from your website:",
  steps: [
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'when', title: 'Pickup', fields: [
      { name: 'time', label: 'When', type: 'choice', options: ["As soon as it's ready", 'Later today'], required: true },
      { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true },
      { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'Sauce on the side, extra pickles...' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
Order.ui(order, { primary: 'sms', channels: ['sms', 'tel', 'ig'], labels: { sms: 'Text it to Beelo\'s', tel: 'Call 313.395.2274 instead', ig: 'Copy it and DM us on Instagram' },
  note: 'Nothing is sent until you press send in your own app.' });
const bagBtn = $('.nav [data-bag]');
const addToBag = (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast(o.qty + ' x ' + item.name + (o.opts.length ? ' (' + o.opts.map(x => x.label).join(', ') + ')' : '') + ' in your order'); };

/* 3. the menu: Nashville items carry the five spice levels from their printed bar */
const items = C.menu.map(i => i.heat ? Object.assign({}, i, { options: [{ name: 'Spice level', choices: C.heat.map(h => [h.name, 0]) }] }) : i);
Menu.create($('#menu'), { items, cats: C.cats, money: v => '$' + v, addLabel: 'Add to my order', onAdd: addToBag });

/* 4. the hero trifold: three of their reels, the open panel plays */
(function trifold() {
  const P = $$('.tri .panel'), V = P.map(p => $('video', p)), bars = P.map(p => $('.panel-bar b', p));
  let cur = 0, auto = !RM(), vis = true, raf = 0, t0 = 0;
  const HOLD = 5200;
  function set(i, user) {
    cur = i; if (user) auto = false;
    P.forEach((p, k) => { p.classList.toggle('is-on', k === i); p.setAttribute('aria-pressed', k === i); });
    V.forEach((v, k) => { if (k === i && vis && !RM()) { v.currentTime = 0; v.play().catch(() => { }); } else v.pause(); });
    t0 = performance.now();
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!vis) return;
    const p = Math.min(1, (now - t0) / HOLD);
    bars.forEach((b, k) => b.style.transform = `scaleX(${k === cur ? (auto ? p : 1) : 0})`);
    if (auto && p >= 1) set((cur + 1) % P.length);
  }
  P.forEach((p, k) => p.addEventListener('click', () => set(k, true)));
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (!vis) V.forEach(v => v.pause()); else set(cur); }, { threshold: .2 }).observe($('.tri'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) V.forEach(v => v.pause()); });
  if (!RM()) raf = requestAnimationFrame(tick);
})();

/* 5. Pick your heat: their five-step spice bar, tap or drag; the section heats up and embers rise */
(function heat() {
  const sec = $('#heat'), bar = $('.heat-bar', sec), knob = $('.heat-knob', sec), name = $('.heat-name', sec), line = $('.heat-line', sec);
  const chips = $('.chips', sec), add = $('.heat-add', sec), NASH = C.menu.filter(i => i.heat);
  let lvl = 2, pick = NASH[0], touched = false;
  bar.insertAdjacentHTML('afterbegin', C.heat.map((h, k) => `<button type="button" class="heat-seg" role="radio" aria-checked="false" data-k="${k}" style="--c:${h.color}">${UI.esc(h.name)}</button>`).join(''));
  const segs = $$('.heat-seg', bar);
  chips.innerHTML = NASH.map((i, k) => `<button type="button" class="chip" role="radio" aria-checked="${k ? 'false' : 'true'}" data-id="${i.id}"><b>${UI.esc(i.name)}</b><small>${UI.esc(i.desc)}</small><em>$${i.price}</em></button>`).join('');
  chips.setAttribute('role', 'radiogroup'); chips.setAttribute('aria-label', 'Nashville order');
  const paintAdd = () => { add.textContent = `Add ${pick.name}, ${C.heat[lvl].name} · $${pick.price}`; };
  function setLvl(k, user) {
    lvl = Math.max(0, Math.min(4, k)); if (user) touched = true;
    const h = C.heat[lvl];
    segs.forEach((s, j) => { s.setAttribute('aria-checked', j === lvl); s.tabIndex = j === lvl ? 0 : -1; });
    knob.style.setProperty('--k', lvl);
    sec.style.setProperty('--heat', h.color);
    name.textContent = h.name; line.textContent = h.line; paintAdd();
  }
  bar.addEventListener('click', e => { const s = e.target.closest('.heat-seg'); if (s) setLvl(+s.dataset.k, true); });
  bar.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
    e.preventDefault(); setLvl(lvl + d, true); segs[lvl].focus();
  });
  // drag across the bar
  const at = x => { const r = bar.getBoundingClientRect(); return Math.floor(Math.max(0, Math.min(.999, (x - r.left) / r.width)) * 5); };
  let drag = false;
  bar.addEventListener('pointerdown', e => { drag = true; bar.setPointerCapture(e.pointerId); setLvl(at(e.clientX), true); });
  bar.addEventListener('pointermove', e => { if (drag) { const k = at(e.clientX); if (k !== lvl) setLvl(k, true); } });
  ['pointerup', 'pointercancel'].forEach(t => bar.addEventListener(t, () => { drag = false; }));
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    pick = NASH.find(i => i.id === b.dataset.id);
    $$('.chip', chips).forEach(c => c.setAttribute('aria-checked', c === b)); paintAdd();
  });
  add.addEventListener('click', () => addToBag(pick, { qty: 1, opts: [{ group: 'Spice level', label: C.heat[lvl].name, price: 0 }] }, add));
  setLvl(2);

  // it shows itself: the first time the bar comes into view the knob walks up to Reaper and settles back on Medium
  if (!RM()) {
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; io.disconnect();
      [0, 1, 2, 3, 4, 3, 2].forEach((k, j) => setTimeout(() => { if (!touched) setLvl(k); }, 500 + j * 330));
    }, { threshold: .6 });
    io.observe(bar);
  }

  // embers: count and colour follow the level, paused off screen
  const cv = $('.embers', sec), cx = cv.getContext('2d'), P = [];
  let W = 0, Hh = 0, dpr = 1, on = false, last = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = sec.clientWidth; Hh = sec.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  function frame(now) {
    if (!on) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const want = [4, 10, 20, 36, 60][lvl], col = hex(C.heat[lvl].color);
    if (P.length < want && Math.random() < .5) P.push({ x: Math.random() * W, y: Hh + 6, v: 20 + Math.random() * 40 + lvl * 14, s: .8 + Math.random() * (1.2 + lvl * .35), w: Math.random() * 6.28, life: 0, max: 2.5 + Math.random() * 3 });
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, Hh);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt; p.y -= p.v * dt; p.x += Math.sin(p.w + p.life * 2) * 12 * dt;
      if (p.life > p.max || p.y < -10 || P.length > want + 8) { P.splice(i, 1); continue; }
      const a = Math.min(1, p.life * 2) * (1 - p.life / p.max);
      cx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(a * .8).toFixed(3)})`;
      cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill();
    }
  }
  if (!RM()) {
    new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !on) { on = true; size(); last = 0; requestAnimationFrame(frame); } else if (!v) on = false; }).observe(sec);
    addEventListener('resize', () => on && size());
  }
})();

/* 6. off the pass: one reel, three plates you can jump to */
(function pass() {
  const v = $('.pass-v'), B = $$('.chapters button');
  B.forEach(b => b.addEventListener('click', () => { v.currentTime = +b.dataset.t + .05; v.play().catch(() => { }); }));
  const paint = () => {
    const t = v.currentTime;
    B.forEach(b => { const a = +b.dataset.t, e = +b.dataset.e, on = t >= a && t < e; b.setAttribute('aria-current', on); b.style.setProperty('--p', on ? ((t - a) / (e - a)).toFixed(3) : 0); });
  };
  v.addEventListener('timeupdate', paint);
  if (!RM()) new IntersectionObserver(es => { es[0].isIntersecting ? v.play().catch(() => { }) : v.pause(); }, { threshold: .35 }).observe(v);
  paint();
})();

/* 7. ribbons, links, page machinery */
const sym = $('#rib');
$$('.ribbon').forEach(s => { s.innerHTML = sym.innerHTML; $$('path', s).forEach(p => p.setAttribute('pathLength', 1)); });
if (RM() || !('IntersectionObserver' in window)) $$('.ribbon').forEach(s => s.classList.add('in'));
else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('in'), $('html').classList.contains('pr-intro') ? 2300 : 0); io.unobserve(e.target); } }), { threshold: .2 }); $$('.ribbon').forEach(s => io.observe(s)); }
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-maps]').forEach(a => a.href = C.maps);
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
