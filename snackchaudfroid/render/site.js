/* Snack Chaud Froid: the page is their name as a switch. Chaud is the spit, the grill and the fryer; Froid is the
   salads and the cold drinks. Flip it and the whole page goes with you: the colour (their red post backdrop or their
   pale ice one), the photos, the menu tabs and the steam or frost over the switch. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';

/* 1. the opening, about 2.3 s on their white paper. The boy draws himself in red and fills, his face pops on, CHAUD
   rises letter by letter with heat coming off it, FROID drops in with frost, a shine crosses, and the cover splits in
   two (hot one way, cold the other) as the logo settles into the hero disc. */
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
// heat off CHAUD: three red wisps draw upward on the hot (left) side, the same wisps as over the switch
function heat(ctx, b) {
  const g = mk('g', { fill: 'none', stroke: '#EE1C25', 'stroke-width': 13, 'stroke-linecap': 'round' }, ctx.S.fx); ctx.temp(g);
  [[110, 1185, 0], [175, 1165, .07], [240, 1150, .14]].forEach(([x, y, d]) => {
    const w = mk('path', { d: `M${x} ${y}c-28-38 28-66 0-104s28-66 0-104`, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g);
    ctx.animate(w, [{ strokeDashoffset: 1, opacity: 0, transform: 'translateY(0px)' }, { strokeDashoffset: 0, opacity: .9, offset: .55 }, { strokeDashoffset: 0, opacity: 0, transform: 'translateY(-60px)' }], { at: b.at + d, dur: .75, ease: 'ease-out' });
  });
  return b.at + .9;
}
// frost on FROID: three flakes spin open on the cold (right) side, like the ones over the switch
function frost(ctx, b) {
  const g = mk('g', { fill: 'none', stroke: '#1E1C1C', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .6 }, ctx.S.fx); ctx.temp(g);
  [[985, 1000, 40, 0], [1040, 1110, 30, .07], [960, 1160, 24, .14]].forEach(([x, y, r, d]) => {
    const f = mk('g', {}, g); f.style.transformBox = 'fill-box'; f.style.transformOrigin = 'center';
    for (let a = 0; a < 3; a++) { const t = a * Math.PI / 3; mk('path', { d: `M${x - r * Math.cos(t)} ${y - r * Math.sin(t)}L${x + r * Math.cos(t)} ${y + r * Math.sin(t)}` }, f); }
    ctx.animate(f, [{ transform: 'rotate(-60deg) scale(0)', opacity: 0 }, { transform: 'rotate(0deg) scale(1)', opacity: 1, offset: .45 }, { transform: 'rotate(20deg) scale(1)', opacity: 0 }], { at: b.at + d, dur: .8, ease: 'ease-out' });
  });
  return b.at + .95;
}
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  exit: 'split',
  handoff: { at: 1.55, dur: .5 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .7 },
    { type: 'fill', target: 'mark', at: .5 },
    { type: 'pop', target: 'face', at: .72, stagger: .04, dur: .3, from: .2, over: 1.2 },
    { type: 'rise', target: 'chaud', at: .82, stagger: .05, dur: .34, dy: 140 },
    { type: 'custom', at: .98, run: heat },
    { type: 'pop', target: 'froid', at: .98, stagger: .05, dur: .34, from: .4, over: 1.1 },
    { type: 'custom', at: 1.1, run: frost },
    { type: 'sweep', at: 1.3, dur: .4 }
  ]
});

/* 2. the traced CHAUD and FROID from their logo, as the two faces of the switch */
const word = grp => {
  const ps = LOGO.parts.filter(p => p.group === grp);
  const x0 = Math.min(...ps.map(p => p.bbox[0])), y0 = Math.min(...ps.map(p => p.bbox[1]));
  const x1 = Math.max(...ps.map(p => p.bbox[2])), y1 = Math.max(...ps.map(p => p.bbox[3]));
  return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" role="img" aria-label="${grp}" focusable="false">${ps.map(p => `<path d="${p.d}" fill="currentColor"/>`).join('')}</svg>`;
};
$$('[data-word]').forEach(el => { el.innerHTML = word(el.dataset.word); });

/* 3. the photos for each side, shown whole */
const money = n => n.toLocaleString('en-US');
$('#rail-chaud').innerHTML = C.photos.chaud.map(p => `<figure class="shot"><img src="${p.img}" alt="${esc(p.alt)}" width="512" height="640" loading="lazy" decoding="async"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('');
const coldList = (title, cat, n) => `<div class="coldcard"><h3>${title}</h3><ul>${C.menu.filter(r => r[0] === cat && !/coffee/i.test(r[1])).slice(0, n).map(r => `<li><span>${esc(r[1])}</span><span>${money(r[2])}</span></li>`).join('')}</ul><p class="lbp">Prices in LBP</p></div>`;
$('#rail-froid').innerHTML = C.photos.froid.map(p => `<figure class="shot"><img src="${p.img}" alt="${esc(p.alt)}" width="512" height="640" loading="lazy" decoding="async"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')
  + coldList('Salads', 'salads', 8) + coldList('Cold drinks', 'drinks', 8);
$$('#rail-chaud img')[0].loading = 'eager';
const rails = { chaud: UI.rail($('#rail-chaud'), $('#dots-chaud')), froid: null };

/* 4. the menu, from their own menu page, filtered by the side you're on */
const tabs = $('#tabs'), rows = $('#rows'), more = $('#more');
const SUBS = {
  chaud: n => `${n} things off the spit, the grill and the fryer. Tap a section.`,
  froid: n => `${n} salads and cold drinks. Tap a section.`
};
let side = 'chaud', cat = null, showAll = false;
function drawTabs() {
  const cats = C.sides[side].cats;
  tabs.innerHTML = cats.map(([id, label]) => `<button type="button" role="tab" data-cat="${id}" aria-selected="${id === cat}" aria-controls="rows">${esc(label)}</button>`).join('');
}
function drawRows() {
  const list = C.menu.filter(r => r[0] === cat), cap = 8, show = showAll ? list : list.slice(0, cap);
  rows.innerHTML = show.map(r => `<li><h3>${esc(r[1])}</h3><span class="price">${money(r[2])}<small>LBP</small></span>${r[3] ? `<p>${esc(r[3])}</p>` : ''}</li>`).join('');
  more.hidden = list.length <= cap;
  more.textContent = showAll ? 'Show fewer' : `Show all ${list.length}`;
}
tabs.addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b || b.dataset.cat === cat) return;
  cat = b.dataset.cat; showAll = false;
  $$('[data-cat]', tabs).forEach(t => t.setAttribute('aria-selected', t === b));
  drawRows();
});
more.addEventListener('click', () => {
  showAll = !showAll; drawRows();
  if (!showAll) scrollTo({ top: $('.sheet').getBoundingClientRect().top + scrollY - 70, behavior: RM() ? 'auto' : 'smooth' });
});

/* 5. the switch itself */
const other = $('#other');
function setSide(s, quiet) {
  side = s; cat = C.sides[s].cats[0][0]; showAll = false;
  document.body.dataset.side = s;
  $$('[data-side-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sideBtn === s));
  $$('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== s; });
  if (s === 'froid' && !rails.froid) rails.froid = UI.rail($('#rail-froid'), $('#dots-froid'));
  dispatchEvent(new Event('resize'));
  const n = C.menu.filter(r => C.sides[s].cats.some(c => c[0] === r[0])).length;
  $('#menu-h').textContent = C.sides[s].title;
  $('#menu-sub').textContent = SUBS[s](n);
  other.textContent = s === 'chaud' ? 'Now show me the cold side' : 'Back to the hot side';
  drawTabs(); drawRows();
  if (!quiet) try { localStorage.setItem('scf:side', s); } catch (e) {}
}
$('#flip').addEventListener('click', e => { const b = e.target.closest('[data-side-btn]'); if (b && b.dataset.sideBtn !== side) setSide(b.dataset.sideBtn); });
other.addEventListener('click', () => {
  setSide(side === 'chaud' ? 'froid' : 'chaud');
  scrollTo({ top: $('#menu-sec').getBoundingClientRect().top + scrollY - 60, behavior: RM() ? 'auto' : 'smooth' });
});
let saved = 'chaud'; try { saved = localStorage.getItem('scf:side') === 'froid' ? 'froid' : 'chaud'; } catch (e) {}
setSide(saved, true);

/* 6. the two shops, the closer and the phone bar: every number from their Instagram bio */
const call = (sh, k = 0) => `tel:${sh.phones[k][0]}`;
$('#shop-grid').innerHTML = C.shops.map((sh, k) => `<div class="shop" data-reveal style="--d:${(.08 + k * .08).toFixed(2)}s">
<h3>${esc(sh.name)}</h3>${sh.where !== sh.name ? `<p class="where">${esc(sh.where)}</p>` : ''}
<p class="phones">${sh.phones.map(([t, l]) => `<a href="tel:${t}">${esc(l)}</a>`).join('')}</p>
<p class="meta"><a href="${sh.maps}" target="_blank" rel="noopener">Find it on Google Maps</a> · Hours: <span class="ph">owner to confirm</span></p></div>`).join('');
$('#closer-cta').innerHTML = C.shops.map((sh, k) => `<a class="cta${k ? '' : ' red'}" href="${call(sh)}">Call ${esc(sh.short)}</a>`).join('');
$('#hero-calls').innerHTML = C.shops.map((sh, k) => `<a class="cta${k ? '' : ' red'}" href="${call(sh)}">Call ${esc(sh.short)}</a>`).join('');
$('#bar').innerHTML = C.shops.map(sh => `<a class="cta" href="${call(sh)}">Call ${esc(sh.short)}</a>`).join('');
$('#line').textContent = C.line;
$('#menu-link').href = C.menuUrl;
$('#ig-link').href = 'https://www.instagram.com/' + C.ig + '/';

/* 7. page machinery: smooth scrolling for in-page links only (never on html in CSS) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), t = a && a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
  if (t) { e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: RM() ? 'auto' : 'smooth' }); }
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
