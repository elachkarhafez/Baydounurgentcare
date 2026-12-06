/* Patatoi. The page is one potato being turned into the menu, because everything they sell starts as a potato:
   the poffle is a potato waffle, the gnocchi is potato, the burgers sit in a potato bun, the bowls are built on
   roasted potatoes, and dessert is sweet potato truffles. The logo itself is a potato outline, so the drawn potato
   on the page is sampled from their own traced logo and morphs into each form. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const lira = v => Math.round(v).toLocaleString('en-US') + ' LL';

/* nav brand: the PATATOI lettering cut from their traced logo */
(function () {
  const ps = LOGO.parts.filter(p => p.group === 'word');
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  $('.brand').innerHTML = `<svg viewBox="${b[0] - 1} ${b[1] - 1} ${b[2] - b[0] + 2} ${b[3] - b[1] + 2}" aria-hidden="true" fill="currentColor">${ps.map(p => `<path d="${p.d}"/>`).join('')}</svg>`;
})();

/* hero reel state is declared before the intro: on a second visit onDone fires synchronously */
const shots = $$('.reel .shot');
let shotAt = 0, shotT = 0;
function showShot(i) { shotAt = (i + shots.length) % shots.length; shots.forEach((s, j) => s.classList.toggle('is-on', j === shotAt)); }
function startReel() { if (RM() || shotT) return; shotT = setInterval(() => { if (!document.hidden) showShot(shotAt + 1); }, 3000); }

/* 1. the opening: the potato outline draws itself, its eyes pop in, the fat letters bounce in one by one the way the
   lettering looks, steam comes off it (a hot potato), the tagline runs round the top, a shine crosses, then it lifts into the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Patatoi, hearty meets healthy', glow: false, strokeWidth: 1.6 },
  exit: 'lift',
  handoff: { at: 1.58, dur: .45 },
  beats: [
    { type: 'trace', target: 'potato', at: 0, dur: .62, ease: 'cubic-bezier(.5,0,.2,1)' },
    { type: 'fill', target: 'potato', at: .5, dur: .25 },
    { type: 'pop', target: 'specks', at: .42, dur: .24, stagger: .014, order: 'random', seed: 7, over: 1.6 },
    { type: 'pop', target: 'word', at: .56, dur: .34, stagger: .075, order: 'list', from: .2, over: 1.22 },
    { type: 'particles', from: 'word', shape: 'steam', count: 8, color: ['#C9D6BB', '#81A16C'], angle: -90, spread: 30, at: .95, dur: .6, opacity: .7, size: 16, life: .9 },
    { type: 'pop', target: 'shine', at: 1.0, dur: .24, stagger: .05, order: 'x' },
    { type: 'rise', target: 'tag', at: .98, dur: .28, stagger: .012, order: 'list', dy: 22 },
    { type: 'sweep', at: 1.26, dur: .36 }
  ],
  onDone: startReel
});
shots.forEach(s => s.addEventListener('click', e => { e.preventDefault(); pick(s.dataset.go, true); goTo('#forms'); }));

/* 2. the bag and the WhatsApp hand-off to the number in their bio */
const order = Order.create({
  key: 'patatoilb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone },
  greeting: 'Hi Patatoi! I would like to order:'
});
Order.ui(order, {
  channels: ['wa', 'tel'], primary: 'wa',
  labels: { wa: 'Send it on WhatsApp', tel: 'Call ' + C.phoneLabel },
  empty: 'Nothing in here yet. Pick what the potato should be and add a dish.'
});
function add(id, btn) {
  const it = C.menu.find(m => m.id === id); if (!it) return;
  order.add(it, { qty: 1 });
  const bagBtn = innerWidth < 900 ? $('.bar [data-bag]') : $('.nav [data-bag]');
  try { order.fly(btn, bagBtn); } catch (e) {}
  UI.toast(it.name + ' is in your order');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add, b); });

/* 3. the potato: outline points sampled from their logo, and the six shapes it turns into (all fully drawn) */
const N = 144, CX = 160, CY = 105;
const sup = (a, b, n) => t => { const c = Math.cos(t), s = Math.sin(t), r = Math.pow(Math.pow(Math.abs(c) / a, n) + Math.pow(Math.abs(s) / b, n), -1 / n); return [r * c, r * s]; };
const split = (top, bot, dy) => t => { const p = (Math.sin(t) < 0 ? top : bot)(t); return [p[0], p[1] + dy]; };
const turn = (f, deg) => t => { const d = deg * Math.PI / 180, p = f(t - d); return [p[0] * Math.cos(d) - p[1] * Math.sin(d), p[0] * Math.sin(d) + p[1] * Math.cos(d)]; };
const wob = (r, k, amt) => t => { const q = r * (1 + amt * Math.cos(k * t)); return [q * Math.cos(t), q * Math.sin(t)]; };
const ell = sup(104, 60, 2.3);
const FN = {
  poffle: sup(74, 74, 7),
  gnocchi: turn(t => { const p = ell(t), k = 1 + .028 * Math.cos(12 * t); return [p[0] * k, p[1] * k]; }, -12),
  bun: split(sup(106, 78, 2.3), sup(106, 36, 4), 22),
  bowl: split(sup(102, 16, 5), sup(102, 92, 2.2), -36),
  mash: wob(72, 16, .024),
  sweet: wob(58, 0, 0)
};
const ring = f => Array.from({ length: N }, (_, i) => { const p = f(-Math.PI / 2 + i / N * 2 * Math.PI); return [CX + p[0], CY + p[1]]; });
function potatoRing() {
  // the outer contour of the logo's potato outline, re-sampled by angle so it can morph point for point
  try {
    const part = LOGO.parts.find(p => p.id === 'potato'), d = part.d.slice(0, part.d.search(/z/i) + 1);
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); path.setAttribute('d', d); svg.appendChild(path); document.body.appendChild(svg);
    const L = path.getTotalLength(), M = 900, S = [];
    for (let i = 0; i < M; i++) { const q = path.getPointAtLength(L * i / M); S.push([q.x, q.y]); }
    svg.remove();
    const xs = S.map(p => p[0]), ys = S.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = 232 / (x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const P = S.map(p => { const x = (p[0] - mx) * k, y = (p[1] - my) * k; return [x, y, Math.atan2(y, x)]; });
    return Array.from({ length: N }, (_, i) => {
      const a = -Math.PI / 2 + i / N * 2 * Math.PI; let best = null, bd = 9;
      P.forEach(p => { let dd = Math.abs(p[2] - a); if (dd > Math.PI) dd = 2 * Math.PI - dd; if (dd < bd) { bd = dd; best = p; } });
      return [CX + best[0], CY + best[1]];
    });
  } catch (e) { return ring(sup(112, 74, 2.2)); }
}
const SHAPES = { potato: potatoRing() };
Object.keys(FN).forEach(k => SHAPES[k] = ring(FN[k]));
const blob = $('#blob');
const dOf = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
let cur = SHAPES.potato.map(p => p.slice()), raf = 0;
blob.setAttribute('d', dOf(cur));
$$('.dt path').forEach(p => p.setAttribute('pathLength', '1'));
function morph(to) {
  cancelAnimationFrame(raf);
  if (RM()) { cur = to.map(p => p.slice()); blob.setAttribute('d', dOf(cur)); return; }
  const from = cur.map(p => p.slice()), t0 = performance.now(), dur = 620;
  const ease = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // settles with a small overshoot, like dough
  (function step(now) {
    const t = Math.min(1, (now - t0) / dur), e = ease(t);
    cur = from.map((p, i) => [p[0] + (to[i][0] - p[0]) * e, p[1] + (to[i][1] - p[1]) * e]);
    blob.setAttribute('d', dOf(cur));
    if (t < 1) raf = requestAnimationFrame(step);
  })(t0);
}

/* 4. chips, the line that goes with each form, and its rail of real dishes */
const chips = $('#chips'), rails = $('#rails'), say = $('.say');
chips.innerHTML = C.forms.map(f => `<button class="chip" type="button" role="tab" aria-selected="false" data-k="${f.k}">${f.chip}</button>`).join('');
const card = (it, i) => `<article class="card${it.photo ? '' : ' nopic'}" style="--i:${i}">` +
  (it.photo ? `<figure><img src="${it.photo}" alt="${UI.esc(it.name)}" width="760" height="507" loading="lazy" decoding="async"></figure>` : '') +
  `<div class="card-b"><h4>${UI.esc(it.name)}${it.pop ? '<small>Popular</small>' : ''}</h4>${it.desc ? `<p>${UI.esc(it.desc)}</p>` : ''}` +
  `<div class="card-f"><span class="price">${lira(it.price)}</span><button class="add" type="button" data-add="${it.id}" aria-label="Add ${UI.esc(it.name)} to your order">Add</button></div></div></article>`;
rails.innerHTML = C.forms.map(f => `<div class="rail" id="rail-${f.k}" hidden role="tabpanel" aria-label="${UI.esc(f.title)}">${C.menu.filter(m => m.cat === f.k).map(card).join('')}</div><div class="dots" id="dots-${f.k}" hidden></div>`).join('');
C.forms.forEach(f => UI.rail($('#rail-' + f.k), $('#dots-' + f.k)));
let now = '';
function pick(k, quiet) {
  const f = C.forms.find(x => x.k === k); if (!f || k === now) return;
  now = k;
  $$('.chip').forEach(c => { const on = c.dataset.k === k; c.setAttribute('aria-selected', on); if (on && !quiet) c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM() ? 'auto' : 'smooth' }); });
  $$('.dt').forEach(g => g.classList.toggle('is-on', g.dataset.k === k));
  morph(SHAPES[k]);
  $('#f-title').textContent = f.title; $('#f-line').textContent = f.line;
  say.classList.remove('swap'); void say.offsetWidth; say.classList.add('swap');
  C.forms.forEach(x => { const r = $('#rail-' + x.k), d = $('#dots-' + x.k), on = x.k === k; r.hidden = !on; d.hidden = !on; if (on) { r.scrollLeft = 0; r.classList.remove('swap'); void r.offsetWidth; r.classList.add('swap'); r.dispatchEvent(new Event('scroll')); } });
}
chips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) pick(c.dataset.k); });
chips.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const i = C.forms.findIndex(f => f.k === now), n = C.forms[(i + (e.key === 'ArrowRight' ? 1 : -1) + C.forms.length) % C.forms.length];
  pick(n.k); $(`.chip[data-k="${n.k}"]`).focus(); e.preventDefault();
});
/* it shows itself once: the potato sits there, then turns into a poffle when the section comes into view */
$('.dt[data-k="potato"]').classList.add('is-on');
if ('IntersectionObserver' in window && !RM()) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => { if (!now) pick('poffle', true); }, 650); } }, { threshold: .55 });
  io.observe($('.stage'));
} else pick('poffle', true);

/* 5. the rest of the menu as plain lists */
$('#lists').innerHTML = C.lists.map((g, gi) => `<details class="grp"${gi === 0 || (gi === 1 && innerWidth >= 760) ? ' open' : ''}><summary>${g.title}</summary><ul>` +
  C.menu.filter(m => m.cat === g.k).map(it => `<li><b>${UI.esc(it.name)}</b><span class="price">${lira(it.price)}</span>` +
    `<button class="plus" type="button" data-add="${it.id}" aria-label="Add ${UI.esc(it.name)} to your order">+</button>${it.desc ? `<p>${UI.esc(it.desc)}</p>` : ''}</li>`).join('') + '</ul></details>').join('');

/* 6. page machinery. Smooth scrolling is done here on in-page links only (never scroll-behavior on html). */
function goTo(sel) { const el = $(sel); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 56, behavior: RM() ? 'auto' : 'smooth' }); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('shot')) return;
  const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); goTo(id); }
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
