/* Kyma. The page follows one catch from the boat to the ice to the table, because that is how they tell it themselves:
   "It all starts out on the water", then "Take a look at the fresh catch before you decide what's for dinner".
   At the ice you say how you want it (raw, grilled or fried: the three ways their menu serves the catch of the day),
   and the cut-paper fish from their printed menu swim the whole way down. */
const { Sign, UI } = Prime, C = CONFIG, D = DECOR, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

/* drawn pieces, all traced from their own artwork */
const logoSvg = () => `<svg viewBox="${LOGO.viewBox.join(' ')}" fill="currentColor" aria-hidden="true">${LOGO.parts.map(p => `<path d="${p.d}"/>`).join('')}</svg>`;
const shoalSvg = () => `<svg viewBox="${D.fish.vb.join(' ')}" fill="currentColor">${D.fish.parts.map(p => `<g><path d="${p.d}"/></g>`).join('')}</svg>`;
const BIG = D.fish.parts[1], bb = BIG.bbox;
const fishSvg = () => `<svg viewBox="${bb[0] - 4} ${bb[1] - 4} ${bb[2] - bb[0] + 8} ${bb[3] - bb[1] + 8}" fill="currentColor"><path d="${BIG.d}"/></svg>`;
const wordSvg = k => `<svg viewBox="${D[k].vb.join(' ')}" fill="currentColor" role="img" aria-label="${k}"><path d="${D[k].d}"/></svg>`;

$('.brand').innerHTML = logoSvg();
$('.closer-logo').innerHTML = logoSvg();
$$('.shoal').forEach(el => { el.innerHTML = shoalSvg(); });
$$('.fish-b').forEach(el => { el.innerHTML = fishSvg(); });
$$('.star').forEach(el => { el.innerHTML = `<svg viewBox="${D.star.vb.join(' ')}" fill="currentColor"><path d="${D.star.d}"/></svg>`; });

/* 1. the opening, on their menu-cover coral: the K is drawn, the Y is cast like a line and loops, M and A come up,
   the accent leaps out of the loop like a fish and lands, the menu's three paper fish swim past underneath, bubbles rise,
   a shine crosses and the logo settles onto the cover. */
const sign = $('#sign');
function leap(ctx, b) {
  const t = ctx.S.parts.accent;
  ctx.animate(t.g, [
    { opacity: 0, translate: '46px 190px', rotate: '-50deg' },
    { opacity: 1, translate: '34px 90px', rotate: '-30deg', offset: .3 },
    { opacity: 1, translate: '6px -46px', rotate: '8deg', offset: .68 },
    { opacity: 1, translate: '0px 6px', rotate: '-3deg', offset: .88 },
    { opacity: 1, translate: '0px 0px', rotate: '0deg' }
  ], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.6,.4,1)' });
  return b.at + b.dur;
}
function swimPast(ctx, b) {
  const [vx, vy, vw, vh] = ctx.vb, y = vy + vh + 26, s = .52;
  D.fish.parts.forEach((p, k) => {
    const n = document.createElementNS(NS, 'path'); n.setAttribute('d', p.d); n.setAttribute('fill', '#A0D4E8');
    ctx.S.fx.appendChild(n); ctx.temp(n);
    const x0 = vx - 330 - k * 30, x1 = vx + vw + 60, at = b.at + k * .07, kf = [];
    for (let j = 0; j <= 8; j++) {
      const u = j / 8, x = x0 + (x1 - x0) * u, dy = Math.sin(u * 6.3 + k * 1.7) * 12;
      kf.push({ transform: `translate(${x.toFixed(1)}px,${(y + dy).toFixed(1)}px) scale(${s})`, opacity: j === 0 || j === 8 ? 0 : 1 });
    }
    ctx.animate(n, kf, { at, dur: b.dur, ease: 'cubic-bezier(.4,.1,.6,.9)' });
  });
  return b.at + b.dur + .14;
}
Sign.intro(sign, LOGO, {
  mount: { label: 'Kyma', glow: false, strokeWidth: 5, strokeColor: '#fff' },
  exit: 'fade',
  handoff: { at: 1.5, dur: .5 },
  beats: [
    { type: 'trace', target: 'K', at: 0, dur: .45 },
    { type: 'trace', target: 'Y', at: .08, dur: .56 },
    { type: 'fill', target: 'K', at: .34, dur: .25 },
    { type: 'fill', target: 'Y', at: .54, dur: .25 },
    { type: 'rise', target: ['M', 'A'], at: .4, stagger: .1, dy: 150, dur: .5 },
    { type: 'custom', at: .2, dur: 1.2, run: swimPast },
    { type: 'custom', at: .7, dur: .42, run: leap },
    { type: 'particles', shape: 'bubble', from: [300, 230], count: 9, color: ['#A0D4E8', '#ffffff'], size: 17, speed: 170, spread: 60, life: .8, at: .68, dur: .3, seed: 4 },
    { type: 'sweep', at: 1.05, dur: .42 }
  ]
});
new IntersectionObserver(([e]) => $('.nav').classList.toggle('past', !e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);

/* 2. facts into the page */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-phone]').forEach(el => { el.textContent = C.phoneLabel; });
$$('[data-address]').forEach(el => { el.textContent = C.address; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-menus]').forEach(a => { a.href = C.menus; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$$('[data-wa]').forEach(a => { a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Hello Kyma, I would like to reserve a table.'); });

/* 3. the menu, set like their printed pages */
const money = p => p === '' ? '<span class="p ask">ask us</span>' : typeof p === 'number' ? `<span class="p">$${p}</span>` : `<span class="p wide">${esc(p)}</span>`;
const tabs = $('.tabs'), panel = $('.panel');
const tabLabel = c => c[1] && c[2] ? c[1] + ' ' + c[2] : c[1] || c[2][0].toUpperCase() + c[2].slice(1);
tabs.innerHTML = C.cats.map((c, i) => `<button type="button" role="tab" id="tab-${c[0]}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-cat="${c[0]}">${esc(tabLabel(c))}</button>`).join('');
function setTab(id, focus) {
  const c = C.cats.find(x => x[0] === id) || C.cats[0];
  $$('button', tabs).forEach(b => { const on = b.dataset.cat === c[0]; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { focus && b.focus(); tabs.scrollTo({ left: b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2, behavior: RM ? 'auto' : 'smooth' }); } });
  panel.setAttribute('aria-labelledby', 'tab-' + c[0]);
  panel.innerHTML = `<h3 class="cat" aria-label="${esc(tabLabel(c))}">${c[1] ? `<span>${esc(c[1])}</span>` : ''}${c[2] ? wordSvg(c[2]) : ''}</h3>` +
    (c[3] ? `<p class="note">${esc(c[3])}</p>` : '') +
    `<ul class="rows">${C.menu.filter(m => m[0] === c[0]).map(m => `<li><span class="n">${esc(m[1])}</span>${money(m[3])}${m[2] ? `<span class="d">${esc(m[2])}</span>` : ''}</li>`).join('')}</ul>`;
  panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.cat); });
tabs.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const L = C.cats.map(c => c[0]), i = L.indexOf($('[aria-selected=true]', tabs).dataset.cat);
  setTab(L[(i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length], true); e.preventDefault();
});
setTab(C.cats[0][0]);

/* 4. the decision at the ice: raw, grilled or fried. The fish is their menu's own paper fish, redrawn three ways. */
const fishbox = $('.fishbox'), wayEl = $('.way'), waysEl = $('.ways');
(function drawFish() {
  const x0 = bb[0], x1 = bb[2], y0 = bb[1] - 6, y1 = bb[3] + 6, n = 6, w = (x1 - x0) / n, lean = 16;
  let defs = `<clipPath id="fc"><path d="${BIG.d}"/></clipPath>`, sl = '', ch = '', cr = '';
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, b = a + w;
    defs += `<clipPath id="fs${i}"><polygon points="${a + lean},${y0} ${b + lean},${y0} ${b - lean},${y1} ${a - lean},${y1}"/></clipPath>`;
    sl += `<g class="sl" data-i="${i}"><path d="${BIG.d}" clip-path="url(#fs${i})"/></g>`;
  }
  for (let i = 0; i < 6; i++) { const x = x0 + 70 + i * 46; ch += `<path class="char" pathLength="1" style="transition-delay:${i * .06}s" d="M${x + 26} ${y0}L${x - 26} ${y1}"/>`; }
  [[52, 98], [96, 212], [150, 84], [205, 222], [262, 92], [318, 214], [372, 110], [392, 190], [126, 150], [236, 160], [330, 150], [70, 170]].forEach(([x, y], i) => {
    cr += `<circle class="crumb" style="transition-delay:${i * .03}s" cx="${x}" cy="${y}" r="${i % 3 ? 4.5 : 6.5}"/>`;
  });
  fishbox.innerHTML = `<svg viewBox="${x0 - 30} ${y0 - 16} ${x1 - x0 + 60} ${y1 - y0 + 44}"><defs>${defs}</defs>` +
    `<ellipse class="ice" cx="${(x0 + x1) / 2}" cy="${y1 + 10}" rx="${(x1 - x0) / 2 + 10}" ry="13"/><path class="whole sl0" d="${BIG.d}"/>${sl}<g clip-path="url(#fc)">${ch}</g>${cr}</svg>`;
})();
waysEl.innerHTML = C.ways.map(w => `<button type="button" role="radio" aria-checked="false" data-way="${w.id}">${esc(w.label)}</button>`).join('');
let way = null;
function setWay(id) {
  const w = C.ways.find(x => x.id === id); if (!w || way === id) return; way = id;
  $$('button', waysEl).forEach(b => b.setAttribute('aria-checked', b.dataset.way === id));
  fishbox.dataset.way = id;
  $$('.sl', fishbox).forEach(g => { const i = +g.dataset.i; g.style.translate = id === 'raw' ? `${(i - 2.5) * 9}px ${i % 2 ? 5 : -5}px` : '0px 0px'; });
  const tab = C.cats.find(c => c[0] === w.tab);
  wayEl.innerHTML = `<h4>${esc(w.title)}</h4><p>${esc(w.line)}</p><p class="ask">Ask us what came in today and what it costs.</p>` +
    `<ul>${w.also.map(a => `<li><span>${esc(a[0])}</span><b>$${a[1]}</b></li>`).join('')}</ul>` +
    `<a class="more" href="#menu-sec" data-tab="${w.tab}">See all of ${esc(tabLabel(tab))}</a>`;
  wayEl.classList.remove('swap'); void wayEl.offsetWidth; wayEl.classList.add('swap');
}
let touched = false, demo = [];
const stopDemo = () => { touched = true; demo.forEach(clearTimeout); };
waysEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stopDemo(); setWay(b.dataset.way); } });
waysEl.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const L = C.ways.map(w => w.id), n = L[(L.indexOf(way) + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length];
  stopDemo(); setWay(n); $(`[data-way=${n}]`, waysEl).focus(); e.preventDefault();
});
setWay('raw');
/* shows itself once when it scrolls into view: raw, grilled, fried, back to raw. Any tap takes over. */
if (!RM) new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect();
  ['grilled', 'fried', 'raw'].forEach((id, k) => demo.push(setTimeout(() => { if (!touched) setWay(id); }, 1300 + k * 1500)));
}, { threshold: .6 }).observe($('.slab'));

/* 5. links: jump to a menu tab, smooth scroll for in-page links only */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  if (a.dataset.tab) setTab(a.dataset.tab);
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});

/* 6. page machinery */
UI.rail($('#icerail'), $('#icedots'));
UI.rail($('#tablerail'), $('#tabledots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
