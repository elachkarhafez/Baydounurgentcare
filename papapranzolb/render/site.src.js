/* Papa Pranzo. The engine (window.Prime) gives the intro plumbing, sheets, rails and reveals; everything below is this site's own. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const W = /*WORDS*/;   // their menu lettering, traced: { key: { w, h, d } }
const NS = 'http://www.w3.org/2000/svg';

/* ---------- lettering: a word or line of their menu type as inline SVG, with the plain text kept for screen readers ---------- */
const kw = key => { const w = W[key]; return w ? `<svg class="k" viewBox="0 0 ${w.w} ${w.h}" aria-hidden="true" focusable="false"><path transform="matrix(1 0 0 -1 0 ${w.h})" d="${w.d}"/></svg>` : esc(key); };
const K = (spec, text) => spec.split('/').map(l => `<span class="kl">${l.trim().split(/\s+/).map(kw).join('')}</span>`).join('') + (text ? `<span class="sr">${esc(text)}</span>` : '');
const price = n => 'p' + n;
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(1));
$$('[data-k]').forEach(el => { el.innerHTML = K(el.dataset.k, el.textContent.trim()); el.classList.add('kd'); });

const IC = {
  phone: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
  chat: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.500a8 8 0 0 1-11.800 7L4 20l1.500-4A8 8 0 1 1 20 11.500Z"/></svg>',
  pin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11Z"/><circle cx="12" cy="10" r="2.500"/></svg>'
};

/* ---------- 1. the opening ----------
   Their check bands tick in, PAPA then PRANZO rise letter by letter, the big blade crosses and leaves the letters' echo lines
   behind it while check squares fly off like crumbs, the tagline rises, a shine, then the orange is cut in four like an
   X-large 4 in 1 and the quarters slide off as the logo flies to the nav. About 2.45 s. */
const sign = $('#sign'), EE = 'cubic-bezier(.7,0,.2,1)';
const WORDMARK = { viewBox: [46, 80, 2296, 492], parts: LOGO.parts };   // the tagline hangs below this box and only shows in the opening
const square = (s, col) => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', -s / 2); r.setAttribute('y', -s / 2); r.setAttribute('width', s); r.setAttribute('height', s); r.setAttribute('fill', col); return r; };
Sign.intro(sign, WORDMARK, {
  mount: { label: C.name, glow: false, stroke: false },
  exit: 'split', handoff: { at: 1.65, dur: .55 }, stageWidth: Math.min(innerWidth * .84, 520),
  beats: [
    { type: 'custom', at: 0, run(c) {
      const ov = $('.pr-ov'); if (!ov) return 0;
      const quarters = [];
      [...ov.children].forEach(i => { i.innerHTML = '<b></b><b></b>'; quarters.push(...i.children); });
      const add = cls => { const d = document.createElement('div'); d.className = cls; ov.appendChild(d); return d; };
      const top = add('iv-band top'), bot = add('iv-band bot'), v = add('iv-cut v'), h = add('iv-cut h');
      c.animate(top, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { at: 0, dur: .5, ease: 'steps(16)' });
      c.animate(bot, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { at: .06, dur: .5, ease: 'steps(16)' });
      [top, bot].forEach(n => c.animate(n, [{ opacity: 1 }, { opacity: 0 }], { at: 1.4, dur: .2 }));
      c.animate(v, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { at: 1.36, dur: .2, ease: EE });
      c.animate(h, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { at: 1.48, dur: .2, ease: EE });
      // the drawn cut becomes the quarters' own white edges the moment they start to part
      [v, h].forEach(n => c.animate(n, [{ opacity: 1 }, { opacity: 0 }], { at: 1.7, dur: .02 }));
      const bg = getComputedStyle(quarters[0]).backgroundColor;
      c.animate(ov, [{ backgroundColor: bg }, { backgroundColor: 'transparent' }], { at: 1.69, dur: .01 });
      quarters.forEach((q, k) => {
        c.animate(q, [{ borderColor: 'transparent' }, { borderColor: '#fff' }], { at: 1.69, dur: .01 });
        c.animate(q, [{ translate: '0 0' }, { translate: k % 2 ? '0 101%' : '0 -101%' }], { at: 1.705, dur: .55, ease: EE });
      });
      // their six posts land in the order they were posted while the quarters leave
      const tiles = document.querySelectorAll('#mosaic img');
      Array.from(tiles).reverse().forEach((im, k) => c.animate(im, [{ opacity: 0, transform: 'translateY(14px) scale(.94)' }, { opacity: 1, transform: 'none' }], { at: 1.82 + k * .04, dur: .4, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return 2.42;
    } },
    { type: 'rise', target: 'papa', at: .08, stagger: .05, dur: .4, dy: 240 },
    { type: 'rise', target: 'pranzo', at: .26, stagger: .05, dur: .4, dy: 240 },
    { type: 'custom', at: .8, run(c) {
      const [vx, vy, vw, vh] = c.vb, T0 = .8, D = .4, when = x => T0 + D * ((x.p.bbox[0] + x.p.bbox[2]) / 2 - vx) / vw;
      const blade = document.createElementNS(NS, 'rect');
      [['x', vx - 90], ['y', vy - 50], ['width', 24], ['height', vh + 100], ['fill', '#fff'], ['transform', 'skewX(-9)']].forEach(([k, val]) => blade.setAttribute(k, val));
      c.S.fx.appendChild(blade); c.temp(blade);
      c.animate(blade, [{ opacity: 0, translate: '0px 0px' }, { opacity: .95, offset: .12 }, { opacity: .95, offset: .88 }, { opacity: 0, translate: (vw + 260) + 'px 0px' }], { at: T0 - .04, dur: D + .1, ease: 'linear' });
      c.pick(['papa', 'pranzo']).forEach(x => c.animate(x.g, [{ scale: '1 1' }, { scale: '1 .92', offset: .35 }, { scale: '1 1.03', offset: .7 }, { scale: '1 1' }], { at: when(x) - .02, dur: .26, ease: 'ease-out' }));
      c.pick('echo').forEach(x => c.animate(x.g, [{ opacity: 0 }, { opacity: 1 }], { at: when(x) + .03, dur: .1 }));
      return T0 + D + .3;
    } },
    { type: 'particles', shape: square, count: 7, color: ['#fff', '#1BA6C3'], from: [520, 560], at: .88, dur: .08, size: 46, angle: -70, spread: 110, speed: 900, gravity: 2600, life: .55 },
    { type: 'particles', shape: square, count: 7, color: ['#1BA6C3', '#fff'], from: [1250, 560], at: 1.0, dur: .08, size: 46, angle: -90, spread: 120, speed: 900, gravity: 2600, life: .55 },
    { type: 'particles', shape: square, count: 7, color: ['#fff', '#1BA6C3'], from: [2050, 560], at: 1.12, dur: .08, size: 46, angle: -110, spread: 110, speed: 900, gravity: 2600, life: .55 },
    { type: 'rise', target: 'sub', at: 1.0, stagger: .012, dur: .3, dy: 70 },
    { type: 'sweep', at: 1.18, dur: .45 },
    { type: 'custom', at: 1.6, run(c) { c.pick('sub').forEach(x => c.animate(x.g, [{ opacity: 1 }, { opacity: 0 }], { at: 1.6, dur: .18 })); return 1.8; } }
  ],
});

/* ---------- 2. branches: the lists and the one sheet every Call button opens ---------- */
const waLink = (b, text) => 'https://wa.me/' + b.wa + (text ? '?text=' + encodeURIComponent(text) : '');
$('#brlist').innerHTML = C.branches.map(b => `<li>
  <div class="top"><h3>${esc(b.name)}</h3>${b.tag ? `<span class="tag">${esc(b.tag)}</span>` : ''}</div>
  ${b.where ? `<p class="where">${esc(b.where)}</p>` : ''}
  <div class="ac"><a class="call" href="tel:${b.tel}">${IC.phone}Call ${esc(b.label)}</a>
  <a href="${waLink(b)}" target="_blank" rel="noopener" aria-label="WhatsApp the ${esc(b.name)} branch">${IC.chat}</a>
  <a href="${esc(b.maps)}" target="_blank" rel="noopener" aria-label="Directions to the ${esc(b.name)} branch">${IC.pin}</a></div></li>`).join('');
const brSheet = UI.sheet($('#brsheet'));
function openBranches(from, msg) {
  const box = $('#brs-order');
  box.hidden = !msg;
  if (msg) box.innerHTML = `<h3>Your pie</h3><pre>${esc(msg.split('\n').slice(1).join('\n'))}</pre><p>Read it out on the call, or send it on WhatsApp.</p>`;
  $('#brs-h').textContent = msg ? 'Send it to which branch?' : 'Which branch?';
  $('#brs').innerHTML = C.branches.map(b => `<li><h3>${esc(b.name)}${b.where ? `<small>${esc(b.where)}</small>` : ''}</h3>
    <div class="ac"><a class="call" href="tel:${b.tel}" data-autofocus>${IC.phone}Call ${esc(b.label)}</a>
    <a href="${waLink(b, msg)}" target="_blank" rel="noopener">${IC.chat}${msg ? 'WhatsApp it' : 'WhatsApp'}</a></div></li>`).join('');
  brSheet.open(from);
}
document.addEventListener('click', e => { const t = e.target.closest('[data-branches]'); if (t) openBranches(t); });

/* ---------- 3. Mix and Match: their menu diagram, live ---------- */
const PZ = Object.fromEntries(C.pizzas.map(p => [p.id, p])), SZ = Object.fromEntries(C.sizes.map(s => [s.id, s]));
const CUTS = { 1: ['Whole', null], 2: ['2 in 1', '2-in-1'], 4: ['4 in 1', '4-in-1'] };
const GEO = {
  1: { d: [null], at: [[120, 120]], n: [[0, 0]], fs: 13 },
  2: { d: ['M120 8A112 112 0 0 0 120 232Z', 'M120 8A112 112 0 0 1 120 232Z'], at: [[66, 120], [174, 120]], n: [[-5, 0], [5, 0]], fs: 11 },
  4: { d: ['M120 120V8A112 112 0 0 0 8 120Z', 'M120 120H232A112 112 0 0 0 120 8Z', 'M120 120H8A112 112 0 0 0 120 232Z', 'M120 120V232A112 112 0 0 0 232 120Z'],
       at: [[73, 76], [167, 76], [73, 166], [167, 166]], n: [[-4, -4], [4, -4], [-4, 4], [4, 4]], fs: 9.5 }
};
const st = { size: 'l', cut: 2, parts: [{ id: 'hot-honey' }, null], crust: 'regular', stuffed: false };
const partWord = () => st.cut === 1 ? 'the pie' : st.cut === 2 ? 'half' : 'quarter';
const frac = i => st.cut === 1 ? 'All' : (i + 1) + '/' + st.cut;
const fullName = p => { const z = PZ[p.id]; return z.variants ? z.short + ' ' + p.variant : z.name; };
const shortName = p => { const z = PZ[p.id]; return (z.short || z.name) + (z.variants ? ' ' + p.variant : ''); };
const svg = $('#piesvg');

function drawPie(cutting) {
  const g = GEO[st.cut], sc = SZ[st.size].cm / 40, pos = ([x, y]) => [120 + (x - 120) * sc, 120 + (y - 120) * sc];
  let shapes = '', labels = '';
  st.parts.forEach((p, i) => {
    const aria = (st.cut === 1 ? 'Whole pie' : partWord() + ' ' + (i + 1)) + ': ' + (p ? fullName(p) + '. Change it' : 'empty. Pick a pizza');
    shapes += `<g class="wedge${p ? ' full' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(aria)}" style="--nx:${g.n[i][0]}px;--ny:${g.n[i][1]}px">${g.d[i] ? `<path d="${g.d[i]}"/>` : '<circle cx="120" cy="120" r="112"/>'}</g>`;
    const [x, y] = pos(g.at[i]), cls = 'wedge' + (p ? ' full' : '');
    if (p) {
      const lines = shortName(p).toUpperCase().split(' '), lh = g.fs * 1.12, y0 = y - (lines.length - 1) * lh / 2 + g.fs * .36;
      labels += `<g class="${cls}" aria-hidden="true"><text x="${x.toFixed(1)}" y="${y0.toFixed(1)}" style="font-size:${g.fs}px">${lines.map((l, k) => `<tspan x="${x.toFixed(1)}" dy="${k ? lh.toFixed(1) : 0}">${esc(l)}</tspan>`).join('')}</text></g>`;
    } else {
      labels += `<g class="${cls}" aria-hidden="true"><text class="plus" x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}">+</text><text x="${x.toFixed(1)}" y="${(y + 19).toFixed(1)}" style="font-size:8.5px">Pick</text></g>`;
    }
  });
  const lines = (st.cut > 1 ? '<path class="cutline v" pathLength="1" d="M120 8V232"/>' : '') + (st.cut === 4 ? '<path class="cutline h" pathLength="1" d="M8 120H232"/>' : '');
  svg.innerHTML = `<circle class="ring" cx="120" cy="120" r="116"/><g class="pie" style="transform:scale(${sc})">${shapes}${lines}</g>${labels}`;
  if (cutting && !RM()) { svg.classList.remove('cutting'); void svg.getBoundingClientRect(); svg.classList.add('cutting'); }
}
function message() {
  const s = SZ[st.size], pr = pricing(), lines = [C.greeting, `1 ${s.name} pizza (${s.cm} cm)${st.cut > 1 ? ', ' + CUTS[st.cut][0] : ''}`];
  st.parts.forEach((p, i) => lines.push('- ' + (st.cut > 1 ? frac(i) + ' ' : '') + fullName(p)));
  lines.push('Crust: ' + st.crust + (st.stuffed ? ' + stuffed crust' : ''));
  lines.push('Menu price: ' + pr.text + (pr.mixed ? ' (regular and special mixed)' : ''));
  return lines.join('\n');
}
function pricing() {
  const s = SZ[st.size], add = st.stuffed ? s.stuffed : 0, kinds = new Set(st.parts.filter(Boolean).map(p => PZ[p.id].kind));
  const done = st.parts.every(Boolean), mixed = kinds.size > 1, base = kinds.has('spe') ? s.spe : s.reg;
  return { done, mixed, add, text: mixed ? money(s.reg + add) + ' to ' + money(s.spe + add) : money(base + add),
    note: mixed ? 'Regular and special on one pie: the branch tells you the price.' : `${s.name} ${kinds.has('spe') ? 'special' : 'regular'} ${money(base)}${add ? ' + stuffed crust ' + money(add) : ''}` };
}
let lastPrice = '';
function drawPanel() {
  const s = SZ[st.size];
  $$('#sizes button').forEach(b => { const on = b.dataset.size === st.size; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  $$('#cuts button').forEach(b => { const n = +b.dataset.cut, ok = s.cuts.includes(n); b.disabled = !ok; b.setAttribute('aria-checked', n === st.cut); b.title = ok ? '' : 'Not on a ' + s.name.toLowerCase(); });
  $$('#crusts button').forEach(b => b.setAttribute('aria-checked', b.dataset.crust === st.crust));
  $('#stuffed').setAttribute('aria-checked', st.stuffed);
  $('#stuffedp').textContent = '+ ' + money(s.stuffed) + ' on ' + (s.id === 'xl' ? 'an X-large' : 'a ' + s.name.toLowerCase());
  $('#parts').innerHTML = st.parts.map((p, i) => `<li><button type="button" data-part="${i}">
    <span class="no">${frac(i)}</span>${p ? `<img src="media/pz/${p.id}.webp" alt="" width="52" height="39">` : '<span class="ph" aria-hidden="true">+</span>'}
    <span class="nm">${p ? esc(fullName(p)) + `<small>${PZ[p.id].kind === 'spe' ? 'Special' : 'Regular'}</small>` : 'Pick a pizza'}</span><span class="chg">${p ? 'Change' : 'Pick'}</span></button></li>`).join('');
  const pr = pricing(), missing = st.parts.filter(p => !p).length;
  const sum = `${s.name} (${s.cm} cm)${st.cut > 1 ? ', ' + CUTS[st.cut][0] : ''}: ` + (st.parts.filter(Boolean).map(fullName).join(' + ') || 'nothing picked yet') + `. ${st.crust === 'thin' ? 'Thin' : 'Regular'} crust${st.stuffed ? ', stuffed' : ''}.`;
  $('#ticket').innerHTML = `<h3>Your pie</h3><p class="sum">${esc(sum)}</p>
    ${pr.done ? `<p class="price${pr.text !== lastPrice && lastPrice ? ' bump' : ''}"><b>${pr.text}</b><small>${esc(pr.note)}</small></p>` : `<p class="price"><small>Pick ${missing} more ${missing > 1 ? 'pizzas' : 'pizza'} to see the menu price.</small></p>`}
    <button class="btn btn-o" type="button" id="send">${pr.done ? 'Order this pie' : 'Pick ' + (st.cut === 1 ? 'your pizza' : partWord() + ' ' + (st.parts.findIndex(p => !p) + 1))}</button>
    <p class="fine">Prices are from their menu. Starters and drinks: add them on the call.</p>`;
  if (pr.done) lastPrice = pr.text;
}
function draw(cutting) { drawPie(cutting); drawPanel(); }
function setSize(id) {
  st.size = id;
  if (!SZ[id].cuts.includes(st.cut)) setCut(Math.max(...SZ[id].cuts), true); else draw(false);
}
function setCut(n, quiet) {
  const old = st.parts.filter(Boolean);
  st.cut = n; st.parts = Array.from({ length: n }, (_, i) => old[i] || null);
  if (!quiet && old.length > n) UI.toast('Kept ' + fullName(old[0]) + (n > 1 ? ' and ' + fullName(old[1]) : ''));
  draw(n > 1);
}
$('#sizes').innerHTML = C.sizes.map(s => `<button type="button" role="radio" data-size="${s.id}"><span class="kh">${K(s.k, s.name)}</span><small>${s.cm} cm</small></button>`).join('');
$('#cuts').innerHTML = [1, 2, 4].map(n => `<button type="button" role="radio" data-cut="${n}">${CUTS[n][1] ? `<span class="kh">${K(CUTS[n][1], CUTS[n][0])}</span>` : CUTS[n][0]}</button>`).join('');
$('#sizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (b) setSize(b.dataset.size); });
$('#sizes').addEventListener('keydown', e => {
  const i = C.sizes.findIndex(s => s.id === st.size), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return; e.preventDefault(); setSize(C.sizes[(i + d + C.sizes.length) % C.sizes.length].id); $(`#sizes [data-size="${st.size}"]`).focus();
});
$('#cuts').addEventListener('click', e => { const b = e.target.closest('[data-cut]'); if (b && !b.disabled) setCut(+b.dataset.cut); });
$('#crusts').addEventListener('click', e => { const b = e.target.closest('[data-crust]'); if (b) { st.crust = b.dataset.crust; drawPanel(); } });
$('#stuffed').addEventListener('click', () => { st.stuffed = !st.stuffed; drawPanel(); });

/* the picker */
const pick = UI.sheet($('#pick')); let picking = 0;
const pkRow = p => p.variants
  ? `<div class="pk" data-row="${p.id}"><img src="media/pz/${p.id}.webp" alt="" width="72" height="54" loading="lazy"><div><span class="kh">${K(p.k, p.name)}</span><p>${esc(p.desc)}</p><div class="vs">${p.variants.map(v => `<button type="button" data-pick="${p.id}" data-variant="${v}">${v}</button>`).join('')}</div></div></div>`
  : `<button type="button" class="pk" data-row="${p.id}" data-pick="${p.id}"><img src="media/pz/${p.id}.webp" alt="" width="72" height="54" loading="lazy"><span><span class="kh">${K(p.k, p.name)}</span><p>${esc(p.desc)}</p></span></button>`;
$('#pick-list').innerHTML = [['reg', 'Regular pizzas'], ['spe', 'Special pizzas']].map(([k, t]) => `<h3 class="pk-h ${k}">${t}</h3>` + C.pizzas.filter(p => p.kind === k).map(pkRow).join('')).join('');
function openPicker(i, from, focusId) {
  picking = i;
  $('#pick-h').textContent = st.cut === 1 ? 'Pick your pizza' : 'Pick a pizza for ' + partWord() + ' ' + (i + 1);
  pick.open(from);
  if (focusId) setTimeout(() => { const r = $(`#pick-list [data-row="${focusId}"]`); if (r) r.scrollIntoView({ block: 'center' }); }, 80);
}
$('#pick-list').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  st.parts[picking] = { id: b.dataset.pick, variant: b.dataset.variant };
  pick.close(); draw(false);
  UI.toast(fullName(st.parts[picking]) + (st.cut === 1 ? ' it is' : ' is on ' + partWord() + ' ' + (picking + 1)));
});
svg.addEventListener('click', e => { const w = e.target.closest('.wedge[data-i]'); if (w) openPicker(+w.dataset.i, w); });
svg.addEventListener('keydown', e => { const w = e.target.closest('.wedge[data-i]'); if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPicker(+w.dataset.i, w); } });
$('#parts').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) openPicker(+b.dataset.part, b); });
$('#ticket').addEventListener('click', e => {
  const b = e.target.closest('#send'); if (!b) return;
  const empty = st.parts.findIndex(p => !p);
  empty >= 0 ? openPicker(empty, b) : openBranches(b, message());
});
function go(el) { el.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); }
function put(id, from) {     // "Put it on my pie" from a menu card
  let i = st.parts.findIndex(p => !p); if (i < 0) i = st.parts.length - 1;
  if (PZ[id].variants) { openPicker(i, from, id); return; }
  st.parts[i] = { id }; draw(false); go($('#pie'));
  UI.toast(PZ[id].name + (st.cut === 1 ? ' it is' : ' is on ' + partWord() + ' ' + (i + 1)));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-put]'); if (b) put(b.dataset.put, b); });
draw(false);
if (!RM() && 'IntersectionObserver' in window) {     // the diagram shows what it does the first time it scrolls in
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); drawPie(true); } }, { threshold: .6 });
  io.observe(svg);
}

/* ---------- 4. the menu, in their panels ---------- */
const bar = (k, cmk, p, text) => `<li><span class="sz"><span class="kh">${K(k)}</span><span class="kh cm">${K(cmk)}</span></span><span class="kh pp">${K(price(p))}</span><span class="sr">${esc(text)}</span></li>`;
$('#bars-reg').innerHTML = C.sizes.map(s => bar(s.k, s.ck, s.reg, `${s.name} ${s.cm} cm ${money(s.reg)}`)).join('');
$('#bars-spe').innerHTML = C.sizes.map(s => bar(s.k, s.ck, s.spe, `${s.name} ${s.cm} cm ${money(s.spe)}`)).join('');
$('#bars-don').innerHTML = bar('small', '25-cm', 8, 'Small 25 cm $8') + bar('large', '35-cm', 15, 'Large 35 cm $15');
const card = p => `<article class="pz"><img src="media/pz/${p.id}.webp" alt="${esc(p.name)} pizza, from their menu" width="520" height="390" loading="lazy">
  <h3 class="kh">${K(p.k, p.name)}</h3><p>${esc(p.desc)}</p><button type="button" class="put" data-put="${p.id}">Put it on my pie</button></article>`;
$('#rail-reg').innerHTML = C.pizzas.filter(p => p.kind === 'reg').map(card).join('');
$('#rail-spe').innerHTML = C.pizzas.filter(p => p.kind === 'spe').map(card).join('');
$('#rail-don').innerHTML = C.donuts.map(p => `<article class="pz"><img src="media/dn/${p.id}.webp" alt="${esc(p.name)} donut pizza, from their menu" width="520" height="390" loading="lazy"><h3 class="kh">${K(p.k, p.name)}</h3></article>`).join('');
$('#rail-deals').innerHTML = C.deals.map(d => `<article class="deal"><h3 class="kh">${K(d.k, d.name)}</h3>
  <img src="media/deal/${d.id}.webp" alt="${esc(d.name)}, as pictured on their menu" width="600" height="450" loading="lazy">
  <ul>${d.rows.map(r => `<li><span><b>${esc(r[0])}</b>${r[1] ? `<small>${esc(r[1])}</small>` : ''}</span><span class="kh">${K(price(r[2]), money(r[2]))}</span></li>`).join('')}</ul></article>`).join('');
[['reg', 0], ['spe', 0], ['don', 0], ['deals', 0]].forEach(([k]) => UI.rail($('#rail-' + k), $('#dots-' + k)));

/* starters, wraps, dips, drinks */
const row = (it, s) => `<li><div class="r"><span class="kh nm">${K(it.k, it.name)}</span><span class="pb ${s.bar}">${it.p != null ? `<span class="kh">${K(price(it.p), money(it.p))}</span>` : '<em>Ask the branch</em>'}</span></div>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}</li>`;
$('#tabs').innerHTML = C.sides.map((s, i) => `<button type="button" role="tab" id="tab-${s.id}" aria-controls="tp-${s.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(s.tab)}</button>`).join('');
$('#tabpanels').innerHTML = C.sides.map((s, i) => `<div class="tp t-${s.id}" id="tp-${s.id}" role="tabpanel" aria-labelledby="tab-${s.id}"${i ? ' hidden' : ''}>
  ${s.each ? `<div class="each"><h3 class="kh">${K(s.k, s.tab)}</h3><span class="rows"><span class="pb ${s.bar}"><span class="kh">${K(price(s.each), money(s.each) + ' each')}</span></span></span><span class="ea" aria-hidden="true">each</span></div>` : `<h3 class="kh">${K(s.k, s.tab)}</h3>`}
  ${s.cups ? `<ul class="cups">${s.cups.map(c => `<li><img src="media/sc/${c[0]}.webp" alt="" width="144" height="144" loading="lazy">${esc(c[1])}</li>`).join('')}</ul>` : `<div class="tp-grid"><ul class="rows">${s.items.map(it => row(it, s)).join('')}</ul>${s.photo ? `<div class="tp-photo"><img src="${s.photo}" alt="${esc(s.alt)}" width="720" height="405" loading="lazy"></div>` : ''}</div>`}
</div>`).join('');
const tabs = $$('#tabs [role=tab]');
function showTab(t, focus) {
  tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
  if (focus) t.focus();
}
$('#tabs').addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) showTab(t); });
$('#tabs').addEventListener('keydown', e => {
  const i = tabs.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i < 0 || !d) return;
  e.preventDefault(); showTab(tabs[(i + d + tabs.length) % tabs.length], true);
});

/* ---------- 5. page machinery ---------- */
document.addEventListener('click', e => {     // smooth scrolling only on in-page links (never html{scroll-behavior})
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); go(t);
});
const vids = $$('video[data-auto]');     // their reels play muted while on screen; the poster frame stands in otherwise
if (!RM() && 'IntersectionObserver' in window) {
  const vio = new IntersectionObserver(es => es.forEach(en => { const v = en.target; if (en.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => { }); } else v.pause(); }), { threshold: .35 });
  vids.forEach(v => vio.observe(v));
}
UI.bar($('nav.bar'), '#pie, #closer, footer');
UI.reveal();
