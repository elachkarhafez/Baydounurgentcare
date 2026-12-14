/* Dream Crepes: the page is one night from 4 PM to 2 AM. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: the whisk stirs, the batter spreads into the folded crepe, the drizzle draws, the DC writes in rose gold,
   sparkles pop, DREAM CREPES rises, a light sweep, then the logo settles into the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 3, strokeColor: '#F4C49F' },
  exit: 'lift',
  handoff: { at: 2.05, dur: .55 },
  beats: [
    { type: 'trace', target: 'whisk', at: 0, dur: .4, stagger: .01 },
    { type: 'fill', target: 'whisk', at: .25, dur: .3 },
    { type: 'custom', at: .1, run: c => {
      const pts = [[0, 0], [10, -6], [0, -12], [-10, -6], [0, 0], [10, -6], [0, -12], [-10, -6], [0, 0]];
      c.pick('whisk').forEach(x => c.animate(x.g, pts.map(([a, b]) => ({ transform: `translate(${a}px,${b}px) rotate(${a / 2}deg)` })), { at: .1, dur: .9, ease: 'linear' }));
      return 1;
    } },
    { type: 'particles', from: 'whisk', shape: 'dot', count: 10, color: ['#EDD8B7', '#F4C49F'], at: .3, dur: .6, angle: 90, spread: 60, speed: 60, gravity: 120, size: 5, life: .8 },
    { type: 'pop', target: 'crepe', at: .45, dur: .55, stagger: .02, order: 'center', from: .1 },
    { type: 'trace', target: ['ring', 'spatula'], at: .55, dur: .6, stagger: .02 },
    { type: 'fill', target: ['ring', 'spatula'], at: 1.0 },
    { type: 'trace', target: ['D', 'C'], at: .7, dur: .7, stagger: .03 },
    { type: 'fill', target: ['D', 'C'], at: 1.2, stagger: .02 },
    { type: 'pop', target: 'spark', at: 1.25, dur: .4, stagger: .03, order: 'random', from: 0, over: 1.6 },
    { type: 'particles', from: 'spark', shape: 'star', count: 14, color: ['#F4C49F', '#EDD8B7', '#AA704A'], at: 1.3, dur: .4, spread: 360, speed: 70, gravity: 0, size: 8, life: .9 },
    { type: 'rise', target: 'word', at: 1.35, stagger: .07, dy: 40 },
    { type: 'rise', target: 'sub', at: 1.6, stagger: .04, dy: 24 },
    { type: 'sweep', at: 1.75 }
  ]
});

/* 2. the night: which hour of the page you're in sets the clock in the nav and how dark the sky gets */
const HOURS = ['4 PM', '7 PM', '10 PM', '12 AM', '2 AM'], clock = $('[data-hour]'), root = document.documentElement;
const setHour = h => {
  const i = Math.max(0, HOURS.indexOf(h)), k = i / (HOURS.length - 1);
  if (clock.textContent !== h) { clock.style.opacity = 0; setTimeout(() => { clock.textContent = h; clock.style.opacity = 1; }, 180); }
  root.style.setProperty('--dusk', (.85 * (1 - k)).toFixed(2));
  root.style.setProperty('--night', Math.min(1, k * 1.4).toFixed(2));
};
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setHour(e.target.dataset.hourMark)), { rootMargin: '-45% 0px -50% 0px' });
$$('[data-hour-mark]').forEach(s => io.observe(s));

/* 3. open now, and tonight's hours as a strip of the night */
Hours.live(s => $$('[data-open-now]').forEach(el => {
  el.textContent = s.open ? 'Open now till 2 AM' : s.text;
  el.closest('.status')?.classList.toggle('is-open', s.open);
}), C.hours, C.tz, C.holidays);
const night = $('#night');
const drawNight = () => {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: C.tz })), h = now.getHours();
  const slots = [16, 18, 20, 22, 0, 2], lab = x => x === 0 ? '12 AM' : x === 12 ? '12 PM' : (x % 12) + (x < 12 ? ' AM' : ' PM');
  const pos = x => x < 12 ? x + 24 : x, hp = h < 4 ? h + 24 : h;
  night.innerHTML = slots.map((x, i) => {
    const a = pos(x), b = i < slots.length - 1 ? pos(slots[i + 1]) : 26;
    const cls = hp >= 16 && hp < 26 ? (hp >= a && hp < b ? 'now' : hp >= b ? 'past' : '') : '';
    const what = ['Doors open', 'Dinner rush', 'Dessert', 'Late crowd', 'Midnight', 'Last call'][i];
    return `<li class="${cls}">${what}<span>${lab(x)}</span></li>`;
  }).join('');
};
drawNight(); setInterval(drawNight, 60000);

/* 4. build your dream: their menu post, live total, then call or text it in */
const BASES = [
  { id: 'crepe', name: 'Crêpe', price: null, label: '$10+' },        // the menu photo's crepe price is hidden under the pin
  { id: 'waffle', name: 'Waffle', price: 8.99 },
  { id: 'mini', name: 'Mini Pancake', price: 8.99 }
];
const STYLES = [['fold', 'Folded'], ['sushi', 'Crêpe Sushi'], ['fett', 'Crêpe Fettucini']];
const FLAVS = [
  { id: 'nutella', name: 'Nutella & Fruit', price: 1.99, driz: '#4A2414' },
  { id: 'golden', name: 'The Golden', price: .99, driz: '#E0A43A' },
  { id: 'oreo', name: 'Oreo', price: 1.99, driz: '#1E1512' },
  { id: 'biscoff', name: 'Biscoff', price: 2.99, driz: '#B5652A' },
  { id: 'kinder', name: 'Kinder', price: 1.99, driz: '#F3EBDD' },
  { id: 'reeses', name: 'Reese\'s', price: 1.99, driz: '#5A2C16' },
  { id: 'ferrero', name: 'Ferrero Rocher', price: 1.99, driz: '#3E1F12' },
  { id: 'dubai', name: 'Dubai', price: 2.99, driz: '#3A1D10' }
];
const ICE = 1.99, money = n => '$' + n.toFixed(2);
const st = { base: 'crepe', style: 'fold', flavor: 'nutella', ice: false };

const btn = (g, id, html, on) => `<button type="button" data-${g}="${id}" aria-pressed="${on}">${html}</button>`;
$('[data-group=base]').innerHTML = BASES.map(b => btn('base', b.id, `<span>${b.name}</span><b>${b.price ? money(b.price) : b.label}</b>`, b.id === st.base)).join('');
$('[data-group=style]').innerHTML = STYLES.map(([id, n]) => btn('style', id, n, id === st.style)).join('');
$('[data-group=flavor]').innerHTML = FLAVS.map(f => btn('flavor', f.id, `${f.name}<small>+${money(f.price)}</small>`, f.id === st.flavor)).join('');

const svg = $('#plate'), NS = 'http://www.w3.org/2000/svg';
const el = (tag, a, par = svg) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); par.appendChild(n); return n; };
const rnd = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280);

function toppings(g, f, area, r) {
  // drawn toppings for each flavour, scattered over the given area [cx, cy, rx, ry]
  const [cx, cy, rx, ry] = area, R = rnd(f.id.length * 97 + 13), at = () => [cx + (R() - .5) * 2 * rx, cy + (R() - .5) * 2 * ry];
  const n = 6, d = i => `animation-delay:${.35 + i * .06}s`;
  for (let i = 0; i < n; i++) {
    const [x, y] = at(), s = `style="${d(i)}"`;
    const grp = el('g', { class: 'drop', style: d(i) }, g);
    if (f.id === 'nutella') { if (i % 2) { el('path', { d: `M${x - 9} ${y} a9 9 0 0 1 18 0z`, fill: '#D8343E' }, grp); el('path', { d: `M${x - 6} ${y - 1} a6 6 0 0 1 12 0`, fill: 'none', stroke: '#F6B9A8', 'stroke-width': 1.2 }, grp); } else { el('circle', { cx: x, cy: y, r: 7, fill: '#F3DFA2' }, grp); el('circle', { cx: x, cy: y, r: 2.5, fill: '#D9BD72' }, grp); } }
    else if (f.id === 'golden') el('path', { d: `M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2}z`, fill: '#F2C14E' }, grp);
    else if (f.id === 'oreo') { el('circle', { cx: x, cy: y, r: 9, fill: '#1C1412' }, grp); el('circle', { cx: x, cy: y, r: 6, fill: 'none', stroke: '#3A2C27', 'stroke-width': 1 }, grp); }
    else if (f.id === 'biscoff') { el('rect', { x: x - 10, y: y - 6, width: 20, height: 12, rx: 2, fill: '#B9692C', transform: `rotate(${(R() - .5) * 50} ${x} ${y})` }, grp); }
    else if (f.id === 'kinder') { el('rect', { x: x - 9, y: y - 5, width: 18, height: 10, rx: 2, fill: '#5B3020' }, grp); el('rect', { x: x - 7, y: y - 3, width: 14, height: 6, rx: 1.5, fill: '#F4EEE2' }, grp); }
    else if (f.id === 'reeses') { el('path', { d: `M${x - 9} ${y - 4} L${x + 9} ${y - 4} L${x + 7} ${y + 6} L${x - 7} ${y + 6}z`, fill: '#E8792B' }, grp); el('ellipse', { cx: x, cy: y - 4, rx: 9, ry: 3, fill: '#5A2C16' }, grp); }
    else if (f.id === 'ferrero') { el('circle', { cx: x, cy: y, r: 8, fill: '#C9962F' }, grp); el('circle', { cx: x - 3, cy: y - 3, r: 2.5, fill: '#F7DC8A' }, grp); }
    else if (f.id === 'dubai') { for (let k = 0; k < 4; k++) el('circle', { cx: x + (R() - .5) * 14, cy: y + (R() - .5) * 10, r: 2.2 + R() * 2, fill: k % 2 ? '#7FA548' : '#A6C46A' }, grp); }
  }
}
function drizzle(g, f, x0, x1, y0, y1) {
  let d = `M${x0} ${y0}`; const steps = 4, w = (x1 - x0);
  for (let i = 0; i < steps; i++) { const ya = y0 + (y1 - y0) * (i + .5) / steps, yb = y0 + (y1 - y0) * (i + 1) / steps; d += ` Q ${i % 2 ? x0 - 6 : x1 + 6} ${ya} ${i % 2 ? x1 : x0} ${yb}`; }
  el('path', { d, fill: 'none', stroke: f.driz, 'stroke-width': 7, 'stroke-linecap': 'round', class: 'driz', style: 'animation-delay:.25s' }, g);
  if (f.id === 'dubai') el('path', { d, fill: 'none', stroke: '#8DB255', 'stroke-width': 2.5, 'stroke-linecap': 'round', class: 'driz', style: 'animation-delay:.5s' }, g);
}
function scoop(g, x, y) {
  const s = el('g', { class: 'drop', style: 'animation-delay:.6s' }, g);
  el('path', { d: `M${x - 30} ${y + 6} q -2 -34 30 -36 q 32 2 30 36 q -6 8 -10 2 q -5 10 -10 1 q -5 9 -10 0 q -5 10 -10 0 q -6 8 -10 1 q -6 6 -10 -4z`, fill: '#FBF3E5' }, s);
  el('path', { d: `M${x - 18} ${y - 18} q 10 -12 26 -8`, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }, s);
}
function draw() {
  svg.innerHTML = '<title>Your order</title>';
  const f = FLAVS.find(x => x.id === st.flavor), A = !RM;
  el('ellipse', { cx: 150, cy: 214, rx: 128, ry: 26, fill: '#120B08' });
  el('ellipse', { cx: 150, cy: 210, rx: 118, ry: 21, fill: '#2A1B15', stroke: 'rgba(244,196,159,.35)', 'stroke-width': 1.5 });
  const g = el('g', {});
  if (st.base === 'crepe' && st.style === 'fold') {
    // the folded cone from their logo
    const c = el('g', { class: A ? 'spread' : '' }, g);
    el('path', { d: 'M86 84 Q150 60 214 84 L156 206 Q150 214 144 206Z', fill: '#E3A35C' }, c);
    el('path', { d: 'M86 84 Q120 70 160 74 Q130 96 150 206 L144 206Z', fill: '#C98642' }, c);
    el('path', { d: 'M86 84 Q150 60 214 84 Q190 98 150 96 Q110 98 86 84Z', fill: '#F0C58C' }, c);
    for (let i = 0; i < 18; i++) el('circle', { cx: 120 + (i * 37) % 70, cy: 100 + (i * 23) % 80, r: 1.6, fill: '#B87436', opacity: .7 }, c);
    drizzle(g, f, 120, 182, 108, 176);
    toppings(g, f, [150, 86, 46, 6]);
    if (st.ice) scoop(g, 150, 80);
  } else if (st.base === 'crepe' && st.style === 'sushi') {
    const c = el('g', {}, g);
    [[96, 176], [150, 172], [204, 176]].forEach(([x, y], i) => {
      const s = el('g', { class: A ? 'pop' : '', style: `animation-delay:${i * .1}s` }, c);
      el('ellipse', { cx: x, cy: y, rx: 27, ry: 24, fill: '#E3A35C' }, s);
      el('path', { d: `M${x} ${y} m-2 0 a3 3 0 1 1 5 1 a7 7 0 1 1 -12 -2 a12 12 0 1 1 20 4 a17 17 0 1 1 -28 -6`, fill: 'none', stroke: f.driz, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, s);
    });
    drizzle(g, f, 76, 224, 140, 156);
    toppings(g, f, [150, 140, 70, 8]);
    if (st.ice) scoop(g, 150, 138);
  } else if (st.base === 'crepe') {
    const c = el('g', {}, g);
    for (let i = 0; i < 9; i++) {
      const y = 150 + (i % 3) * 14, x = 74 + i * 18;
      el('path', { d: `M${x} ${y + 30} q 18 -50 40 -20 q 16 22 34 -14`, fill: 'none', stroke: i % 2 ? '#E3A35C' : '#D08C46', 'stroke-width': 13, 'stroke-linecap': 'round', class: A ? 'pop' : '', style: `animation-delay:${i * .04}s` }, c);
    }
    drizzle(g, f, 100, 200, 138, 170);
    toppings(g, f, [150, 146, 60, 10]);
    if (st.ice) scoop(g, 150, 140);
  } else if (st.base === 'waffle') {
    const c = el('g', { class: A ? 'spread' : '' }, g);
    el('rect', { x: 78, y: 104, width: 144, height: 98, rx: 14, fill: '#D99A4E' }, c);
    for (let i = 1; i < 6; i++) el('line', { x1: 78 + i * 24, y1: 108, x2: 78 + i * 24, y2: 198, stroke: '#B97834', 'stroke-width': 5 }, c);
    for (let i = 1; i < 4; i++) el('line', { x1: 82, y1: 104 + i * 24.5, x2: 218, y2: 104 + i * 24.5, stroke: '#B97834', 'stroke-width': 5 }, c);
    drizzle(g, f, 96, 204, 116, 190);
    toppings(g, f, [150, 150, 56, 34]);
    if (st.ice) scoop(g, 150, 116);
  } else {
    const c = el('g', {}, g);
    const pts = [[104, 184], [136, 190], [168, 190], [198, 184], [118, 162], [150, 166], [182, 162], [134, 140], [166, 140], [150, 118]];
    pts.forEach(([x, y], i) => {
      const s = el('g', { class: A ? 'drop' : '', style: `animation-delay:${i * .04}s` }, c);
      el('ellipse', { cx: x, cy: y + 4, rx: 19, ry: 8, fill: '#B97834' }, s);
      el('ellipse', { cx: x, cy: y, rx: 19, ry: 8, fill: '#E7AC64' }, s);
    });
    drizzle(g, f, 110, 190, 120, 186);
    toppings(g, f, [150, 150, 50, 30]);
    if (st.ice) scoop(g, 150, 112);
  }
  if (RM) $$('.driz,.drop,.pop,.spread', svg).forEach(n => n.setAttribute('class', ''));
  // the total and the order line
  const b = BASES.find(x => x.id === st.base), add = f.price + (st.ice ? ICE : 0);
  $('[data-total]').textContent = b.price ? money(b.price + add) : 'from ' + money(10 + add);
  $('[data-total-note]').textContent = b.price ? '' : 'crêpe price at the counter';
  const name = b.id === 'crepe' ? (st.style === 'fold' ? 'Crêpe' : STYLES.find(s => s[0] === st.style)[1]) : b.name;
  const line = `${name}, ${f.name}${st.ice ? ', with ice cream on top' : ''}`;
  $('[data-line]').textContent = line;
  const msg = `Hi Dream Crepes! I'd like a ${line}. (from your website)`;
  $('[data-text-order]').href = 'sms:' + C.phone + '?&body=' + encodeURIComponent(msg);
}
$('#menu-card').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  for (const g of ['base', 'style', 'flavor']) if (t.dataset[g]) {
    st[g] = t.dataset[g];
    $$(`[data-${g}]`).forEach(x => x.setAttribute('aria-pressed', x === t));
  }
  $('[data-styles]').hidden = st.base !== 'crepe';
  draw();
});
$('[data-ice]').addEventListener('change', e => { st.ice = e.target.checked; draw(); });
$('[data-styles]').hidden = false;
draw();

/* 5. the case rail dots, the Pizookie clip plays only while on screen */
const rail = $('.rail'), dots = $('.dots');
dots.innerHTML = [...rail.children].map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
rail.addEventListener('scroll', () => { const i = Math.round(rail.scrollLeft / (rail.children[0].offsetWidth + 12)); [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
const clip = $('#pizookie video');
new IntersectionObserver(([e]) => { if (e.isIntersecting && !RM) clip.play().catch(() => {}); else clip.pause(); }, { threshold: .3 }).observe(clip);

UI.bar($('.bar'), '#closer, footer');
UI.reveal();
