/* Bonnie's Donuts. The page is their pink donut and a box of letter donuts, because Bonnie's is the shop that spells
   your name in donuts (and makes a 5 pound cinnamon roll). Engine: kit/prime (Sign, Order, Hours, UI). */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM;
const NS = 'http://www.w3.org/2000/svg';
const LOGO = /*PARTS*/;
const mk = (tag, a = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const BRAND = { pink: '#D94780', ink: '#2B0F14', dough: '#DD7832', choc: '#742819', teal: '#3AB4C7', cream: '#E9F6FA', purple: '#83627E', pinkbg: '#FDB7B7', blue: '#072F9B' };
const SPRINKLES = [BRAND.pink, BRAND.teal, '#ffffff', BRAND.purple, BRAND.blue];

/* ---------- 1. the logo: traced wordmark on a drawn donut (their logo is the wordmark on a big pink donut) ---------- */
const CX = 263, CY = 224, RO = 292, RI = 84;               // the donut's centre sits in the gap where their TikTok badge is
LOGO.viewBox = [CX - 300, CY - 300, 600, 600];
const lum = h => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][k], 0);
const INK = LOGO.parts.reduce((m, p) => lum(p.fill) < lum(m) ? p.fill : m, '#ffffff');   // the outline layer is the darkest colour
const isInk = p => p.fill === INK;
const ids = (pre, f = () => true) => LOGO.parts.filter(p => p.id.startsWith(pre) && f(p)).map(p => p.id);
const wobble = (r0, parts, n = 200) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2, r = r0 + parts.reduce((a, [amp, k, ph]) => a + amp * Math.sin(k * t + ph), 0);
    d += (i ? 'L' : 'M') + (CX + Math.cos(t) * r).toFixed(1) + ' ' + (CY + Math.sin(t) * r).toFixed(1);
  }
  return d + 'Z';
};
const sign = $('#sign');
const SOPT = { label: "Bonnie's Donuts", glow: false, strokeWidth: 3 };
const S = Sign.mount(sign, LOGO, SOPT);
// only the dark outline layer draws itself; the colour layers just fill, so their draw-on strokes go
Object.values(S.parts).forEach(x => { if (!isInk(x.p) && x.stroke) { x.stroke.remove(); x.stroke = null; } });
const ring = mk('g', { class: 'ring' });
S.svg.insertBefore(ring, S.svg.querySelector('.pr-part'));
const dough = mk('path', { d: wobble(RO, []) + wobble(RI, []), 'fill-rule': 'evenodd', fill: BRAND.dough, style: 'transform-box:fill-box;transform-origin:50% 50%' }, ring);
const icing = mk('path', { d: wobble(RO - 24, [[9, 9, 0], [5, 23, 1], [4, 5, 2]]) + wobble(RI + 16, [[5, 7, 1], [3, 13, 0]]), 'fill-rule': 'evenodd', fill: BRAND.pinkbg, stroke: '#E9969A', 'stroke-width': 3, style: 'transform-box:fill-box;transform-origin:50% 50%' }, ring);
const inkO = mk('circle', { cx: CX, cy: CY, r: RO, fill: 'none', stroke: BRAND.ink, 'stroke-width': 7, pathLength: 1, 'stroke-dasharray': '1 1' }, ring);
const inkI = mk('circle', { cx: CX, cy: CY, r: RI, fill: 'none', stroke: BRAND.ink, 'stroke-width': 6, pathLength: 1, 'stroke-dasharray': '1 1' }, ring);
const ringSpr = [];
{
  const r = rng(11);
  for (let i = 0; i < 64; i++) {
    const a = r() * Math.PI * 2, d = RI + 26 + r() * (RO - RI - 70), x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d;
    ringSpr.push(mk('rect', { x: (x - 8).toFixed(1), y: (y - 2.5).toFixed(1), width: 16, height: 5, rx: 2.5, fill: SPRINKLES[i % 5], stroke: 'rgba(43,15,20,.35)', 'stroke-width': .8, transform: `rotate(${(r() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})` }, ring));
  }
}
const sprinkle = (s, col, r) => mk('rect', { x: -s, y: -s * .3, width: s * 2, height: s * .6, rx: s * .3, fill: col, transform: `rotate(${(r() * 180).toFixed(0)})` });

const ink = new Set(LOGO.parts.filter(isInk).map(p => p.id));
const beats = [
  { type: 'custom', at: 0, run(c) {
    c.animate(inkO, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .02, dur: .55, ease: 'cubic-bezier(.5,0,.3,1)' });
    c.animate(inkI, [{ strokeDashoffset: -1 }, { strokeDashoffset: 0 }], { at: .12, dur: .45, ease: 'cubic-bezier(.5,0,.3,1)' });
    c.animate(dough, [{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { at: .36, dur: .3 });
    c.animate(icing, [{ opacity: 0, scale: .55 }, { opacity: 1, scale: 1.04, offset: .7 }, { opacity: 1, scale: 1 }], { at: .46, dur: .42, ease: 'cubic-bezier(.3,.9,.4,1)' });
    const r = rng(5);
    ringSpr.forEach(n => c.animate(n, [{ opacity: 0 }, { opacity: 1 }], { at: .72 + r() * .45, dur: .12 }));
    return 1.2;
  } },
  { type: 'particles', shape: sprinkle, from: [CX, CY - 250], count: 36, color: SPRINKLES, angle: 90, spread: 160, speed: 260, gravity: 900, size: 9, life: .9, dur: .45, at: .62, seed: 3 },
  { type: 'trace', target: ids('b', p => ink.has(p.id)), order: 'x', at: .72, dur: .42, stagger: .045 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ type: 'fill', target: 'b' + i + '*', at: .9 + i * .065, dur: .28, stagger: 0 })),
  ...[0, 1, 2, 3, 4, 5].map(i => ({ type: 'rise', target: 'd' + i + '*', at: 1.34 + i * .075, dur: .48, stagger: 0, dy: -150, ease: 'cubic-bezier(.3,1.55,.55,1)' })),
  { type: 'sweep', at: 1.84, dur: .5 },
  { type: 'particles', shape: 'star', from: ids('b5'), count: 6, color: ['#fff', BRAND.cream], speed: 120, gravity: 0, size: 12, life: .6, at: 1.95, seed: 9 }
];
Sign.intro(sign, LOGO, { mount: SOPT, beats, exit: 'split', handoff: { at: 2.08, dur: .5 } });

/* the nav and the box lid reuse the traced "Bonnie's" paths (no second copy of the path data) */
function word(parent, attrs) {
  const g = mk('g', attrs, parent);
  LOGO.parts.filter(p => p.id[0] === 'b').forEach(p => mk('use', { href: '#' + S.id + '-' + p.id, fill: p.fill }, g));
  return g;
}
{
  const nv = mk('svg', { viewBox: '-8 -12 548 196', width: 92, height: 32, 'aria-hidden': 'true' });
  word(nv, {}); $('.brand-word').appendChild(nv);
  word($('#lidword'), { transform: 'translate(58 30) scale(.52)' });
}

/* ---------- 2. letter donuts ---------- */
const ICING = [['pink', 'Strawberry', BRAND.pink], ['choc', 'Chocolate', BRAND.choc], ['blue', 'Blue', BRAND.teal], ['vanilla', 'Vanilla', BRAND.cream], ['purple', 'Purple', BRAND.purple]];
const TOPS = [['sprinkles', 'Sprinkles'], ['chips', 'Choc chips'], ['rings', 'Fruity rings'], ['drizzle', 'Drizzle'], ['plain', 'Plain']];
const st = { msg: '', icing: 'pink', top: 'sprinkles', closed: false };
const box = $('#box'), dz = $('#dz'), msgIn = $('#msg');
let uid = 0, shown = [];

function chips(el, list, key, swatch) {
  el.innerHTML = list.map(([k, t, c]) => `<button type="button" class="chip" role="radio" data-k="${k}" aria-checked="${st[key] === k}">${swatch ? `<i style="--c:${c}"></i>` : `<i style="--c:${topSwatch(k)}"></i>`}${UI.esc(t)}</button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st[key] = b.dataset.k; $$('.chip', el).forEach(x => x.setAttribute('aria-checked', x === b));
    render(true); update();
  });
}
function topSwatch(k) {
  return { sprinkles: `conic-gradient(${BRAND.pink} 0 20%,${BRAND.teal} 0 40%,#fff 0 60%,${BRAND.purple} 0 80%,${BRAND.blue} 0)`, chips: `radial-gradient(circle at 35% 40%,${BRAND.choc} 0 3px,transparent 4px),radial-gradient(circle at 65% 65%,${BRAND.choc} 0 3px,transparent 4px),${BRAND.cream}`, rings: `radial-gradient(circle,${BRAND.cream} 0 3px,${BRAND.dough} 4px 7px,${BRAND.pink} 8px)`, drizzle: `repeating-linear-gradient(135deg,#fff 0 3px,${BRAND.pink} 3px 7px)`, plain: BRAND.dough }[k];
}

let ctx2d;
const adv = (ch, size) => { ctx2d = ctx2d || document.createElement('canvas').getContext('2d'); ctx2d.font = `${size}px "Titan One"`; return ctx2d.measureText(ch).width; };
const clean = s => s.toUpperCase().replace(/[^A-Z0-9&! ]/g, '').replace(/\s+/g, ' ').replace(/^ /, '').slice(0, 24);

function layout(msg) {
  const words = msg.trim().split(' ').filter(Boolean);
  if (!words.length) return { size: 0, items: [] };
  const W = 332, H = 222;
  for (let size = 96; size >= 18; size -= 2) {
    const gap = size * .1, sp = size * .42, ww = w => [...w].reduce((a, ch) => a + adv(ch, size), 0) + gap * (w.length - 1);
    const rows = []; let row = [], rw = 0, ok = true;
    for (const w of words) {
      const x = ww(w);
      if (x > W) { ok = false; break; }
      if (row.length && rw + sp + x > W) { rows.push([row, rw]); row = [w]; rw = x; } else { rw += (row.length ? sp : 0) + x; row.push(w); }
    }
    if (!ok) continue;
    rows.push([row, rw]);
    const lh = size * 1.08;
    if (rows.length * lh > H) continue;
    const items = []; let y = 150 - rows.length * lh / 2 + size * .82, k = 0;
    rows.forEach(([ws, w]) => {
      let x = 200 - w / 2;
      ws.forEach((wd, wi) => {
        [...wd].forEach((ch, ci) => { const a = adv(ch, size); items.push({ ch, x: x + a / 2, y, i: k++ }); x += a + (ci < wd.length - 1 ? gap : 0); });
        if (wi < ws.length - 1) x += sp;
      });
      y += lh;
    });
    return { size, items };
  }
  return { size: 0, items: [] };
}

function letter(it, size) {
  const g = mk('g', { class: 'ld' }), id = 'lc' + (++uid), ic = ICING.find(x => x[0] === st.icing)[2];
  const T = (a, p = g) => { const t = mk('text', Object.assign({ x: it.x.toFixed(1), y: it.y.toFixed(1), 'font-size': size }, a), p); t.textContent = it.ch; return t; };
  T({ fill: 'none' }, mk('clipPath', { id }, g));
  T({ fill: BRAND.ink, stroke: BRAND.ink, 'stroke-width': size * .2, 'stroke-linejoin': 'round', transform: `translate(0 ${size * .05})` });
  T({ fill: BRAND.dough, stroke: BRAND.dough, 'stroke-width': size * .13, 'stroke-linejoin': 'round' });
  T({ fill: '#B85A1E', stroke: '#B85A1E', 'stroke-width': size * .04, 'stroke-linejoin': 'round', transform: `translate(0 ${size * .015})`, opacity: .6 });
  T({ fill: ic, stroke: ic, 'stroke-width': size * .035, 'stroke-linejoin': 'round', transform: `translate(0 ${-size * .02})` });
  const top = mk('g', { 'clip-path': `url(#${id})` }, g), r = rng(it.i * 7 + 3 + st.top.length), x0 = it.x - size * .5, y0 = it.y - size * .85, w = size, h = size * .9;
  mk('ellipse', { cx: it.x - size * .14, cy: it.y - size * .62, rx: size * .12, ry: size * .05, fill: '#fff', opacity: .45, transform: `rotate(-25 ${it.x - size * .14} ${it.y - size * .62})` }, top);
  if (st.top === 'sprinkles') for (let k = 0; k < 16; k++) {
    const x = x0 + r() * w, y = y0 + r() * h, l = size * .1;
    mk('rect', { x: x - l / 2, y: y - l * .15, width: l, height: l * .3, rx: l * .15, fill: SPRINKLES[k % 5], transform: `rotate(${(r() * 180) | 0} ${x.toFixed(1)} ${y.toFixed(1)})` }, top);
  }
  if (st.top === 'chips') for (let k = 0; k < 11; k++) mk('circle', { cx: x0 + r() * w, cy: y0 + r() * h, r: size * (.025 + r() * .02), fill: st.icing === 'choc' ? BRAND.cream : BRAND.choc }, top);
  if (st.top === 'rings') for (let k = 0; k < 6; k++) mk('circle', { cx: x0 + r() * w, cy: y0 + r() * h, r: size * .055, fill: 'none', stroke: [BRAND.dough, BRAND.pink, '#9BCB5A', BRAND.teal, '#F2C14E', BRAND.purple][k], 'stroke-width': size * .035 }, top);
  if (st.top === 'drizzle') {
    let d = ''; for (let k = 0; k < 6; k++) { const y = y0 + (k + .5) * h / 6; d += `M${(x0 - 4).toFixed(1)} ${(y + size * .1).toFixed(1)}L${(x0 + w + 4).toFixed(1)} ${(y - size * .12).toFixed(1)}`; }
    mk('path', { d, stroke: st.icing === 'vanilla' ? BRAND.choc : '#fff', 'stroke-width': size * .045, 'stroke-linecap': 'round', fill: 'none' }, top);
  }
  return g;
}

function render(reice) {
  const L = layout(st.msg), prev = shown;
  const keep = []; for (let i = 0; i < Math.min(prev.length, L.items.length) && prev[i].ch === L.items[i].ch; i++) keep.push(i);
  dz.textContent = ''; shown = [];
  let born = 0;
  L.items.forEach((it, i) => {
    const g = letter(it, L.size); dz.appendChild(g); shown.push({ ch: it.ch, x: it.x, y: it.y, size: L.size });
    if (RM()) return;
    if (i < keep.length) {
      const o = prev[i], dx = o.x - it.x, dy = o.y - it.y, s = o.size / L.size;
      if (reice) g.animate([{ scale: 1 }, { scale: '1.12 .86' }, { scale: 1 }], { duration: 380, delay: i * 25, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      else if (Math.abs(dx) + Math.abs(dy) > .5 || Math.abs(s - 1) > .01) g.animate([{ translate: `${dx}px ${dy}px`, scale: s }, { translate: '0 0', scale: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else {
      g.animate([{ translate: '0 -260px', scale: '.9 1.15', opacity: 0 }, { translate: '0 0', scale: '1.15 .82', opacity: 1, offset: .62 }, { translate: '0 -8px', scale: '.96 1.04', offset: .82 }, { translate: '0 0', scale: 1 }],
        { duration: 560, delay: born++ * 70, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' });
    }
  });
  $('#count').textContent = L.items.length;
}

chips($('#icing'), ICING, 'icing', true);
chips($('#tops'), TOPS, 'top', false);
let typing = null;
msgIn.addEventListener('input', () => {
  clearInterval(typing);
  const v = clean(msgIn.value); if (v !== msgIn.value) msgIn.value = v;
  st.msg = v; if (st.closed) openBox(); render(); update();
});

/* box it up: lid flips over, ribbon wraps, bow pops, tag gets the name */
const lid = $('#lid'), rib = $('#ribbon');
function closeBox() {
  if (!shown.length) { UI.toast('Type something first'); msgIn.focus(); return; }
  st.closed = true; box.classList.add('closed'); $('#close').textContent = 'Open the box';
  const last = st.msg.trim().split(' ').pop() || '';
  $('#tagtxt').textContent = /^\d+$/.test(last) ? 'Age ' + last : last.charAt(0) + last.slice(1).toLowerCase();
  if (RM()) return;
  lid.animate([{ transform: 'scaleY(-.42)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1.15)', fill: 'backwards' });
  rib.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: 480, fill: 'backwards' });
  $$('.rb,.rb-edge', rib).forEach((p, i) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, delay: 500 + i * 120, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' }));
  $('.bow', rib).animate([{ scale: 0, rotate: '-30deg' }, { scale: 1.2, rotate: '6deg', offset: .65 }, { scale: 1, rotate: '0deg' }], { duration: 480, delay: 860, easing: 'ease-out', fill: 'backwards' });
  $('.tag', rib).animate([{ opacity: 0, translate: '30px -20px', rotate: '18deg' }, { opacity: 1, translate: '0 0', rotate: '-4deg', offset: .7 }, { rotate: '0deg' }], { duration: 560, delay: 1050, easing: 'ease-out', fill: 'backwards' });
  setTimeout(() => UI.toast('Boxed! Pick a pickup day below and text it to us.'), 1400);
}
function openBox() {
  st.closed = false; box.classList.remove('closed'); $('#close').textContent = 'Box it up';
}
$('#close').addEventListener('click', () => st.closed ? openBox() : closeBox());
$('#again').addEventListener('click', () => {
  clearInterval(typing); openBox();
  if (!RM()) $$('.ld', dz).forEach((g, i) => g.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -120px', opacity: 0 }], { duration: 300, delay: i * 30, fill: 'forwards' }));
  setTimeout(() => { msgIn.value = st.msg = ''; render(); update(); msgIn.focus(); }, RM() ? 0 : 300 + shown.length * 30);
});

/* it teaches itself: the first time the box scrolls into view an example types in, letter by letter */
const DEMO = 'HAPPY BDAY SARA';
new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect();
  if (st.msg) return;
  if (RM()) { msgIn.value = st.msg = DEMO; render(); update(); return; }
  let k = 0;
  typing = setInterval(() => {
    if (document.activeElement === msgIn && k > 0 && msgIn.value !== DEMO.slice(0, k)) { clearInterval(typing); return; }
    msgIn.value = st.msg = DEMO.slice(0, ++k); render(); update();
    if (k >= DEMO.length) clearInterval(typing);
  }, 110);
}, { threshold: .45 }).observe(box);

/* ---------- 3. the order request: real rules (2 days notice, prepayment, closed Mondays) ---------- */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const iso = d => d.toISOString().slice(0, 10);
const todayTX = () => { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value); return new Date(Date.UTC(+p.year, p.month - 1, +p.day)); };
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
const nice = d => DAYS[d.getUTCDay()] + ', ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
function earliest() { let d = addDays(todayTX(), C.noticeDays); if (d.getUTCDay() === 1) d = addDays(d, 1); return d; }
const dayIn = $('#day'), timeIn = $('#time'), who = $('#who'), note = $('#note');
dayIn.min = iso(earliest()); dayIn.max = iso(addDays(todayTX(), 120)); dayIn.value = dayIn.min;
for (let m = 300; m <= 690; m += 30) timeIn.add(new Option(Hours.fmt(m).replace(' ', ':00 ').replace(/:(\d\d):00/, ':$1'), Hours.fmt(m)));
timeIn.value = Hours.fmt(420);
function checkDay() {
  const err = $('#day-err'), min = earliest();
  let d = dayIn.value ? new Date(dayIn.value + 'T00:00:00Z') : null, msg = '';
  if (!d || isNaN(d)) { d = min; msg = 'Pick a day. The earliest we can do is ' + nice(min) + '.'; }
  else if (d < min) { msg = 'We need 2 days\' notice, so the earliest is ' + nice(min) + '. We moved it there.'; d = min; }
  else if (d.getUTCDay() === 1) { d = addDays(d, 1); msg = 'We\'re closed Mondays. We moved it to ' + nice(d) + '.'; }
  dayIn.value = iso(d); err.textContent = msg;
  return d;
}
dayIn.addEventListener('change', () => { checkDay(); update(); });
[timeIn, who, note].forEach(el => el.addEventListener('input', () => { if (el === who && who.value.trim()) $('#who-err').textContent = ''; update(); }));

const ICN = () => ICING.find(x => x[0] === st.icing)[1], TPN = () => TOPS.find(x => x[0] === st.top)[1];
const order = Order.create({
  key: 'bonniesdonuts', name: C.name, channels: { sms: C.phone, tel: C.phone },
  format: () => {
    const n = st.msg.replace(/ /g, '').length, d = dayIn.value ? new Date(dayIn.value + 'T00:00:00Z') : earliest();
    return [`Hi Bonnie's! I'd like a custom letter donut order (from your website):`,
      `Letters: ${st.msg.trim() || '(not decided yet)'}${n ? ` (${n} donut${n > 1 ? 's' : ''})` : ''}`,
      `Icing: ${ICN()}, topping: ${TPN()}`,
      `Pickup: ${nice(d)} at ${timeIn.value}`,
      `Name: ${who.value.trim() || '-'}`].concat(note.value.trim() ? ['Note: ' + note.value.trim()] : [])
      .concat(['I know you need 2 days notice and prepayment. How much will it be and how do I pay?']).join('\n');
  }
});
function update() { $('#pre').textContent = order.message(); $('#sms').href = order.link('sms'); }
$('#sms').addEventListener('click', e => {
  checkDay();
  if (!who.value.trim()) { e.preventDefault(); $('#who-err').textContent = 'Add your name so we know whose box it is.'; who.focus(); return; }
  if (!shown.length) { e.preventDefault(); UI.toast('Type your letters in the box first'); msgIn.focus(); return; }
  update(); order.send('sms', true);
});
checkDay(); render(); update();

/* ---------- 4. the 5 lb roll: swirls in, gets iced, the scale reads 5.0 LB ---------- */
const RX = 160, RY = 118;
const spiral = (r1, turns, off) => { let d = ''; for (let i = 0; i <= 240; i++) { const t = i / 240, a = t * turns * Math.PI * 2 + off, r = 6 + t * r1; d += (i ? 'L' : 'M') + (RX + Math.cos(a) * r).toFixed(1) + ' ' + (RY + Math.sin(a) * r).toFixed(1); } return d; };
$('#swirl').setAttribute('d', spiral(90, 3.6, 0));
$('#swirl2').setAttribute('d', spiral(84, 3.6, .55));
{
  let d = ''; const n = 160;
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, drip = Math.max(0, Math.sin(t * 6 + .4)) ** 3 * 11, r = 64 + 4 * Math.sin(t * 11) + drip; d += (i ? 'L' : 'M') + (RX + Math.cos(t) * r).toFixed(1) + ' ' + (RY + Math.sin(t) * r).toFixed(1); }
  $('#rollice').setAttribute('d', d + 'Z');
}
const lb = $('#lb'), rollg = $('#rollg');
let weighRun = 0;
function weigh() {
  const run = ++weighRun;
  if (RM()) { lb.textContent = '5.0 LB'; return; }
  rollg.animate([{ translate: '0 -60px', rotate: '-160deg', scale: .55, opacity: 0 }, { translate: '0 0', rotate: '0deg', scale: 1, opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  ['#swirl', '#swirl2'].forEach((s, i) => $(s).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, delay: 120 + i * 120, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' }));
  $('#rollice').animate([{ scale: 0, opacity: 0 }, { scale: 1.08, opacity: 1, offset: .7 }, { scale: 1, opacity: 1 }], { duration: 600, delay: 1050, easing: 'ease-out', fill: 'backwards' });
  $('.scale', $('#cin')).animate([{ translate: '0 0' }, { translate: '0 6px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 500, delay: 820 });
  const t0 = performance.now() + 820;
  const tick = now => {
    if (run !== weighRun) return;
    const p = Math.min(1, Math.max(0, (now - t0) / 1300)), e = 1 - Math.pow(1 - p, 3);
    lb.textContent = (5 * e).toFixed(1) + ' LB';
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
$('#rollice').style.cssText = 'transform-box:fill-box;transform-origin:50% 50%';
lb.textContent = '5.0 LB';
new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); weigh(); } }, { threshold: .5 }).observe($('#cin'));
$('#weigh').addEventListener('click', weigh);

/* ---------- 5. open now, in League City time ---------- */
const say = s => {
  if (s.open) return 'Open now till noon';
  return s.text.replace('Closed now, opens', 'Opens').replace('Closed today, opens', 'Closed Mondays. Opens').replace(/ at (\d+ [AP]M)/, ' at $1');
};
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = say(s); el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text.replace('12 PM', 'noon')}</span></li>`).join('');
$$('[data-call]').forEach(a => a.href = 'tel:' + C.phone);
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-fb]').forEach(a => a.href = C.facebook);
$$('[data-addr]').forEach(a => a.textContent = C.address);
$$('[data-city]').forEach(a => a.textContent = C.city);

/* ---------- 6. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.rail($('#rail'), $('#dots'));
$$('.head,.controls,.req,.rollcopy,.visitgrid>*,.closer>*').forEach((e, i) => { e.setAttribute('data-reveal', ''); e.style.setProperty('--d', (i % 3) * .06 + 's'); });
UI.reveal();
