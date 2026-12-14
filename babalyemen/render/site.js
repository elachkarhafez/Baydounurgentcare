/* Bab Al-Yemen. The page is the gate: the logo's stained-glass fan lights up pane by pane like sun through qamariya
   glass, the curtain splits like a door, the arch doors swing open onto their own footage, and the seven red panes of the
   logo's window become the menu. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const gate = $('.gate'), film = $('.film');

/* 1. the opening */
const sign = $('#sign');
let opened = false;
function openGate() {
  if (opened) return; opened = true;
  gate.classList.add('open');
  if (!RM) { const p = film.play(); p && p.catch(() => {}); }
}
Sign.intro(sign, LOGO, {
  mount: { label: 'Bab Al-Yemen Restaurant', glowColors: { word: '#B69E57', sub: '#B69E57', arabic: '#B69E57' }, hot: false },
  exit: 'split',
  handoff: { at: 1.8, dur: .55 },
  after: '.nav, .doorway, .gate-copy',
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .7 },
    { type: 'trace', target: 'glass', at: .1, dur: .5, stagger: .02, order: 'center' },
    { type: 'fill', target: 'mark', at: .5, dur: .35 },
    // sun through the glass: each pane catches the light in turn, left to right
    { type: 'ignite', target: 'glass', at: .42, dur: .38, stagger: .04, order: 'x' },
    { type: 'particles', from: 'glass', shape: 'dot', count: 26, color: ['#B69E57', '#C21E2F', '#2F3194', '#04A551', '#F3EFEE'], at: 1.15, dur: .6, angle: -90, spread: 170, speed: 120, gravity: -40, life: 1.2, opacity: .85 },
    { type: 'custom', at: 1.2, dur: .9, run: (c, b) => {
      const bx = LOGO.parts.find(p => p.id === 'lattice').bbox, cx = (bx[0] + bx[2]) / 2, cy = bx[3];
      const n = document.createElementNS(NS, 'circle');
      n.setAttribute('cx', cx); n.setAttribute('cy', cy); n.setAttribute('r', (bx[2] - bx[0]) * .55);
      const gid = c.S.id + 'bloom', gr = document.createElementNS(NS, 'radialGradient'); gr.id = gid;
      [[0, '#FFF1C4', .85], [.45, '#B69E57', .35], [1, '#B69E57', 0]].forEach(([o, col, a]) => { const s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', col); s.setAttribute('stop-opacity', a); gr.appendChild(s); });
      c.S.svg.querySelector('defs').appendChild(gr); c.temp(gr);
      n.setAttribute('fill', `url(#${gid})`);
      n.setAttribute('style', 'transform-box:fill-box;transform-origin:50% 50%;mix-blend-mode:screen');
      c.S.svg.insertBefore(n, c.S.svg.querySelector('.pr-part')); c.temp(n);
      c.animate(n, [{ opacity: 0, scale: .3 }, { opacity: .9, scale: 1, offset: .45 }, { opacity: 0, scale: 1.35 }], { at: b.at, dur: b.dur, ease: 'ease-out' });
      return b.at + b.dur;
    } },
    // the mark lights up alone in the centre, then steps left to make room for the name
    { type: 'custom', at: 0, dur: 1.3, run: (c, b) => {
      const L = c.pick(['mark', 'glass']), bx = L.reduce((m, x) => [Math.min(m[0], x.p.bbox[0]), Math.max(m[1], x.p.bbox[2])], [1e9, -1e9]);
      const dx = (c.vb[0] + c.vb[2] / 2 - (bx[0] + bx[1]) / 2).toFixed(1);
      L.forEach(x => c.animate(x.g, [{ translate: dx + 'px 0px' }, { translate: dx + 'px 0px', offset: .62 }, { translate: '0px 0px' }], { at: 0, dur: 1.3, ease: 'cubic-bezier(.65,0,.25,1)' }));
      return 1.3;
    } },
    { type: 'rise', target: 'arabic', at: .95, dur: .45, stagger: .035 },
    { type: 'rise', target: 'sub', at: 1.08, dur: .4, stagger: .022 },
    { type: 'rise', target: 'word', at: 1.18, dur: .45, stagger: .04 },
    { type: 'fill', target: ['arabic', 'sub', 'word'], at: 1.0, dur: .3 },
    { type: 'sweep', at: 1.6, dur: .5 }
  ],
  onDone: () => { setTimeout(openGate, RM ? 0 : 180); }
});
setTimeout(openGate, 5200);
if (RM) film.removeAttribute('loop');
new IntersectionObserver(es => { if (!opened || RM) return; es[0].isIntersecting ? film.play().catch(() => {}) : film.pause(); }).observe(film);

/* 2. every hand-off is a real link */
const ext = (a, href) => { a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } };
$$('[data-order]').forEach(a => ext(a, C.orderUrl));
$$('[data-reserve]').forEach(a => ext(a, C.reserveUrl));
$$('[data-call]').forEach(a => ext(a, 'tel:' + C.phone));
$$('[data-maps]').forEach(a => ext(a, C.maps));
$$('[data-mail]').forEach(a => ext(a, 'mailto:' + C.email));
$$('[data-ig]').forEach(a => ext(a, 'https://www.instagram.com/' + C.ig + '/'));
$$('[data-party]').forEach(a => ext(a, C.party));
$$('[data-catering]').forEach(a => ext(a, C.catering));
$$('[data-events]').forEach(a => ext(a, C.events));
$('#apps').innerHTML = C.delivery.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(', ');

/* 3. open now, in Boston time */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.parentElement.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('');

/* 4. Mandi or Haneeth: two doors */
const SIDES = {
  mandi: { c: 'var(--red)', title: 'Team Mandi', what: 'Lamb or chicken, slow-cooked in the oven and served over our smoked basmati rice.',
    dl: [['Order it as', 'Lamb Mandi or Chicken Mandi'], ['Like heat?', 'Chicken with Spicy Rice is half a mandi chicken mixed with spicy tomato rice'], ['Add', 'Sahawek, our chili-tomato sauce, and a cup of Marak lamb broth']],
    staff: ['“Of course, Mandi, my brother.”', 'Seif, in our kitchen'] },
  haneeth: { c: 'var(--blue)', title: 'Team Haneeth', what: 'Lamb only. It goes in the oven slow with Yemeni spices and comes out over rice.',
    dl: [['Order it as', 'Lamb Haneeth'], ['Add', 'Tanoor bread from the clay oven and a Zabadi salad'], ['For a crowd', 'Half lamb (15 to 20 lbs) or whole lamb (27 to 30 lbs), cooked Haneeth style, through catering']],
    staff: ['“Haneeth.”', 'Iman, on our team'],
    guest: ['“We tried the haneeth lamb. It is awesome. The lamb was cooked over six hours.”', 'Chen D., Google review'], cater: true },
  both: { c: 'var(--gold)', title: 'Both, obviously', what: 'Order one of each and share, the way a Yemeni table works. For parties, our catering tray puts them together: Lamb Haneeth and Chicken Mandi with one and a half whole chickens over rice and veggie stew.',
    dl: [['Order it as', 'Lamb Haneeth plus Chicken Mandi'], ['Catering', 'Mix Lamb Haneeth & Chicken Mandi tray']],
    guest: ['“The chicken mandi and haneeth lamb were so tender they were literally falling off the bone. We didn\'t even need knives.”', 'Saya N., Google review'], cater: true }
};
const picks = $$('.pick'), verdict = $('#verdict');
function choose(k, quiet) {
  const s = SIDES[k]; if (!s) return;
  picks.forEach(b => b.setAttribute('aria-pressed', k === 'both' || b.dataset.pick === k ? 'true' : 'false'));
  const say = (q, w) => q ? `<p class="say">${esc(q)}<small>${esc(w)}</small></p>` : '';
  verdict.innerHTML = `<article class="card" style="--c:${s.c}">
    <h3>${esc(s.title)}</h3><p class="what">${esc(s.what)}</p>
    <dl>${s.dl.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>
    ${s.staff ? say(s.staff[0], s.staff[1]) : ''}${s.guest ? say(s.guest[0], s.guest[1]) : ''}
    <div class="ctas"><a class="btn gold" href="${esc(C.orderUrl)}" target="_blank" rel="noopener">Order ${k === 'both' ? 'both' : k === 'mandi' ? 'Mandi' : 'Haneeth'}</a>${s.cater ? `<a class="btn line" href="${esc(C.catering)}" target="_blank" rel="noopener">Catering</a>` : ''}</div>
    <span class="mine">You're ${esc(s.title.replace('Both, obviously', 'on both teams'))}. Tell us in the comments on <a href="https://www.instagram.com/${esc(C.ig)}/" target="_blank" rel="noopener">Instagram</a>.</span>
  </article>`;
  try { localStorage.setItem('bay:team', k); } catch (e) { }
}
$$('[data-pick]').forEach(b => b.addEventListener('click', () => choose(b.dataset.pick)));
try { const t = localStorage.getItem('bay:team'); if (t && SIDES[t]) choose(t, true); } catch (e) { }

/* 5. the window menu: their logo's lattice, the seven red panes are the seven sections */
const svg = $('#pane-svg'), tabs = $('.tabs'), list = $('#menu-list');
const MARK = LOGO.parts.filter(p => p.group === 'mark' || p.group === 'glass');
const bb = MARK.reduce((b, p) => [Math.min(b[0], p.bbox[0]), Math.min(b[1], p.bbox[1]), Math.max(b[2], p.bbox[2]), Math.max(b[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
const REDS = LOGO.parts.filter(p => p.group === 'glass' && /^#c2/i.test(p.fill || '')).sort((a, b) => (a.bbox[0] + a.bbox[2]) - (b.bbox[0] + b.bbox[2]));
function drawMark(host, { panes = false, blur = 12 } = {}) {
  host.setAttribute('viewBox', [bb[0] - 20, bb[1] - 20, bb[2] - bb[0] + 40, bb[3] - bb[1] + 40].join(' '));
  const fid = host.id + 'f';
  let s = `<defs><filter id="${fid}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>`;
  LOGO.parts.filter(p => p.group === 'glass' && !REDS.includes(p)).forEach(p => s += `<path class="deco" d="${p.d}" fill="${p.fill}"/>`);
  REDS.forEach((p, i) => s += `<g class="pane" data-i="${i}"><path class="lit" d="${p.d}" fill="#ff5a6a" filter="url(#${fid})"/><path class="core" d="${p.d}" fill="${p.fill}"/><path class="lit" d="${p.d}" fill="#ff8d97" opacity=".55"/></g>`);
  const lat = LOGO.parts.find(p => p.id === 'lattice');
  s += `<path d="${lat.d}" fill="#B69E57"/>`;
  host.innerHTML = s;
}
drawMark(svg);
const paneEls = $$('.pane', svg);
tabs.innerHTML = C.menu.map((m, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="menu-list" aria-selected="false" tabindex="-1">${esc(m.cat)}</button>`).join('');
const tabEls = $$('button', tabs);
let cur = -1;
function show(i, focus) {
  if (i === cur) return; cur = i;
  paneEls.forEach((g, j) => g.classList.toggle('on', j === i));
  tabEls.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
  list.setAttribute('aria-labelledby', 'tab-' + i);
  const m = C.menu[i];
  list.innerHTML = `<ul>${m.items.map(([n, d, tag], k) => `<li style="--i:${k}"><b>${esc(n)}</b>${tag ? `<em>${esc(tag)}</em>` : ''}${d ? `<span>${esc(d)}</span>` : ''}</li>`).join('')}</ul>`;
  // the beam falls from the lit pane
  const p = REDS[i], cx = ((p.bbox[0] + p.bbox[2]) / 2 - (bb[0] - 20)) / (bb[2] - bb[0] + 40);
  $('.beam').style.setProperty('--bx', (cx * 100).toFixed(1) + '%');
  const tb = tabEls[i]; tabs.scrollTo({ left: tb.offsetLeft - (tabs.clientWidth - tb.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' });
  if (focus) tabEls[i].focus();
}
paneEls.forEach((g, i) => g.addEventListener('click', () => show(i)));
tabEls.forEach((t, i) => {
  t.addEventListener('click', () => show(i));
  t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); show((cur + d + tabEls.length) % tabEls.length, true); } });
});
// first visit to the window: the light walks across the panes once, then settles on Lamb
let shown = false;
const lamb = C.menu.findIndex(m => m.cat === 'Lamb');
show(lamb);
if (!RM) new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting || shown) return; shown = true; io.disconnect();
  const seq = [0, 1, 2, 3, 4, 5, 6, lamb]; let k = 0; cur = -1;
  paneEls.forEach(g => g.classList.remove('on'));
  const step = () => { if (k >= seq.length) return; const i = seq[k++];
    if (k === seq.length) show(i); else { paneEls.forEach((g, j) => g.classList.toggle('on', j === i)); }
    setTimeout(step, k === seq.length ? 0 : 150); };
  setTimeout(step, 250);
}, { threshold: .5 }).observe($('.win-wrap'));

/* 6. the closing window lights up when you reach it */
const mini = $('#mini-mark');
drawMark(mini, { blur: 10 });
$$('.pane', mini).forEach((g, i) => g.style.setProperty('--dl', (i * .09).toFixed(2) + 's'));
new IntersectionObserver(es => es.forEach(e => $$('.pane', mini).forEach(g => g.classList.toggle('on', e.isIntersecting))), { threshold: .6 }).observe(mini);

/* 7. reveals: only what starts below the fold is hidden, so nothing is ever invisible without JS */
if (!RM && 'IntersectionObserver' in window) {
  // a clipped element never intersects, so the glass wipes watch their parent instead
  const map = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (map.get(e.target) || []).forEach(t => { t.classList.remove('rv-pre'); t.classList.add('rv-in'); }); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('[data-rv]').forEach(el => { if (el.getBoundingClientRect().top > innerHeight * .9) {
    el.classList.add('rv-pre'); const w = el.dataset.rv === 'glass' ? el.parentElement : el;
    map.set(w, (map.get(w) || []).concat(el)); io.observe(w); } });
}

/* 8. page machinery */
UI.rail($('#rail'), $('#rail-dots'));
UI.bar($('.bar'), '.gate .ctas, #closer, footer');
