const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* 1. opening: the seal stamps down, the eagle spreads, the blackletter writes in, stars twinkle, then it settles into the hero */
const sign = $('#sign');
const spread = (ctx, b) => {
  for (const id of ['egt', 'egk', 'eg']) {
    const g = ctx.S.parts[id] && ctx.S.parts[id].g; if (!g) continue;
    g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 85%';
    ctx.animate(g, [{ transform: 'scale(.15,.6)', opacity: 0 }, { transform: 'scale(1.08,1.02)', opacity: 1, offset: .7 }, { transform: 'scale(1,1)', opacity: 1 }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.2,.8,.2,1)' });
  }
  return b.at + b.dur;
};
const stamp = (ctx, b) => {
  const svg = ctx.svg;
  svg.style.transformOrigin = '50% 50%';
  ctx.animate(svg, [{ transform: 'scale(1.5) rotate(-8deg)', opacity: 0 }, { transform: 'scale(.94) rotate(1deg)', opacity: 1, offset: .55 }, { transform: 'scale(1.02)', offset: .8 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.7,.2,1)' });
  return b.at + b.dur;
};
Sign.intro(sign, LOGO, {
  mount: { label: 'Old World Pizzeria, Saginaw MI', glow: false, strokeColor: '#efe8df', strokeWidth: 1.1 },
  exit: 'split',
  handoff: { at: 2.05, dur: .5 },
  beats: [
    { type: 'custom', at: 0, dur: .5, run: stamp },
    { type: 'fill', target: 'disc', at: 0 },
    { type: 'particles', from: 'seal', shape: 'crumb', count: 14, color: ['#efe8df', '#a79283'], at: .28, spread: 360, speed: 1.2, life: .6 },
    { type: 'pop', target: 'field', at: .3, stagger: .05, from: .6 },
    { type: 'custom', at: .45, dur: .6, run: spread },
    { type: 'pop', target: 'pie', at: .8, stagger: .06 },
    { type: 'rise', target: 'banner', at: .95, stagger: .05 },
    { type: 'trace', target: 'word', at: .9, dur: .7, stagger: .1, order: 'x' },
    { type: 'fill', target: 'word', at: 1.45, stagger: .06 },
    { type: 'particles', from: 'eagle', shape: 'star', count: 12, color: ['#fff', '#efe8df'], at: 1.25, spread: 360, speed: .9, size: 5, life: .9 },
    { type: 'sweep', at: 1.6 }
  ]
});

/* 2. the pie counter: one drawn wedge per real pie from their posts */
const PIES = [
  { id: 'pep', name: 'Pepperoni', desc: 'The classic. Cupped pepperoni edge to edge on a big thin pie. "Put that pep back into your step."', media: ['img', 'media/v/owner.jpg', 'The owner holding a whole pepperoni pie'], tops: [['#a3261b', 'cup', 16]] },
  { id: 'sop', name: 'The Soprano', desc: 'Red onion, marinated artichokes, vinegar peppers and Incontro coppa. Aka gabagool.', media: ['img', 'media/p/soprano.webp', 'The Soprano pie'], tops: [['#7a2140', 'blob', 6], ['#8f9a4a', 'blob', 5], ['#e0661c', 'strip', 5]] },
  { id: 'bur', name: 'Burrata & basil', desc: 'Red sauce, torn burrata and fresh basil on a thin, blistered crust.', media: ['img', 'media/p/margherita.webp', 'Burrata and basil pie in the box'], tops: [['#f7f3ea', 'blob', 5], ['#3f7a2e', 'leaf', 4]] },
  { id: 'pch', name: 'Michigan peach', desc: 'Michigan peaches, local roasted tomatoes, arugula, olive oil and aged balsamic.', media: ['vid', 'media/v/peach.mp4', 'Michigan peach pie on the counter', 'media/v/peach.jpg'], tops: [['#e9973a', 'strip', 6], ['#4d7f2c', 'leaf', 6], ['#b8321f', 'dot', 4]] },
  { id: 'krn', name: 'Korean corn', desc: 'Sweet corn and cheese, finished at the counter. Yes, it works.', media: ['vid', 'media/v/corn.mp4', 'Korean corn pie getting finished at the counter', 'media/v/corn.jpg'], tops: [['#f2c230', 'dot', 22], ['#5d8a35', 'dot', 5]] }
];
const pie = $('#pie'), NS = 'http://www.w3.org/2000/svg', N = PIES.length, R = 100, CR = 86;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
PIES.forEach((p, i) => {
  const a0 = -Math.PI / 2 + i * 2 * Math.PI / N, a1 = a0 + 2 * Math.PI / N, mid = (a0 + a1) / 2;
  const g = el('g', { class: 'slice', tabindex: 0, role: 'button', 'aria-label': p.name, 'data-i': i }, pie);
  p.dx = Math.cos(mid) * 12; p.dy = Math.sin(mid) * 12; p.g = g;
  const wedge = r => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M0 0L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z`; };
  el('path', { d: wedge(R), fill: '#c98a4b', stroke: '#2e2324', 'stroke-width': 1.4 }, g);
  el('path', { d: wedge(CR), fill: '#b8371f' }, g);
  el('path', { d: wedge(CR - 4), fill: '#f0cf8a', opacity: .9 }, g);
  const clip = el('clipPath', { id: 'c' + i }, pie); el('path', { d: wedge(CR - 3) }, clip);
  const tg = el('g', { 'clip-path': `url(#c${i})` }, g);
  for (const [col, shape, n] of p.tops) for (let k = 0; k < n; k++) {
    const a = a0 + .08 + rnd() * (a1 - a0 - .16), r = 14 + rnd() * (CR - 22), [x, y] = pt(a, r), s = 4 + rnd() * 4, rot = rnd() * 180;
    if (shape === 'cup') { el('circle', { cx: x, cy: y, r: s + 2, fill: col }, tg); el('circle', { cx: x - 1, cy: y - 1, r: s - 1, fill: '#7c1a12', opacity: .6 }, tg); }
    else if (shape === 'dot') el('circle', { cx: x, cy: y, r: s * .45, fill: col }, tg);
    else if (shape === 'blob') el('ellipse', { cx: x, cy: y, rx: s * 1.1, ry: s * .8, fill: col, transform: `rotate(${rot} ${x} ${y})` }, tg);
    else if (shape === 'strip') el('rect', { x: x - s, y: y - 1.6, width: s * 2.2, height: 3.2, rx: 1.6, fill: col, transform: `rotate(${rot} ${x} ${y})` }, tg);
    else el('ellipse', { cx: x, cy: y, rx: s * .9, ry: s * .4, fill: col, transform: `rotate(${rot} ${x} ${y})` }, tg);
  }
  const [lx, ly] = pt(mid, R + 0); // label sits on the crust
  const t = el('text', { x: pt(mid, 58)[0], y: pt(mid, 58)[1], class: 'slabel', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g); t.textContent = p.name.replace('The ', '');
});
let cur = -1;
function pick(i) {
  if (i === cur) return; cur = i;
  PIES.forEach((p, k) => { p.g.style.transform = k === i ? `translate(${p.dx}px,${p.dy}px)` : ''; p.g.classList.toggle('on', k === i); p.g.setAttribute('aria-pressed', k === i); });
  const p = PIES[i], m = $('#cmedia'), card = $('#card');
  card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  m.innerHTML = p.media[0] === 'vid'
    ? `<video src="${p.media[1]}" poster="${p.media[3]}" autoplay muted loop playsinline aria-label="${p.media[2]}"></video>`
    : `<img src="${p.media[1]}" alt="${p.media[2]}">`;
  $('#cname').textContent = p.name; $('#cdesc').textContent = p.desc;
  $('#corder').textContent = 'Order ' + p.name.replace('The ', 'the ');
}
pie.addEventListener('click', e => { const g = e.target.closest('.slice'); if (g) pick(+g.dataset.i); });
pie.addEventListener('keydown', e => { const g = e.target.closest('.slice'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+g.dataset.i); } });
pick(1);
/* the tray turns slowly until someone picks */
let spin = 0, touched = false, raf;
pie.addEventListener('pointerdown', () => touched = true, { once: true });
const turn = () => { if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) { pie.style.transform = ''; return; } spin += .04; pie.style.transform = `rotate(${spin}deg)`; raf = requestAnimationFrame(turn); };
new IntersectionObserver(es => es.forEach(e => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(turn); })).observe(pie);

/* 3. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
