/* Hot Chicks: the page runs on the truck's clock, noon to 3 AM. Engine: window.Prime. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const SVGNS = 'http://www.w3.org/2000/svg';

/* 1. the opening: red disc pops, HOT slams in letter by letter with heat shimmer and flame licks,
   "Chicks" writes on, "original" rises, sparks, a light sweep, then the badge glides into the hero. ~2.4 s */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#F8F0E1' },
  exit: 'split',
  handoff: { at: 1.9, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const [x, y, w, h] = c.vb, disc = document.createElementNS(SVGNS, 'circle');
      disc.setAttribute('cx', x + w / 2); disc.setAttribute('cy', y + h / 2); disc.setAttribute('r', w / 1.37); disc.setAttribute('fill', '#E43C33');
      disc.style.transformBox = 'fill-box'; disc.style.transformOrigin = 'center';
      c.svg.insertBefore(disc, c.svg.children[1] || null); c.temp(disc);
      c.animate(disc, [{ scale: 0, opacity: 1 }, { scale: 1.12, offset: .62 }, { scale: .97, offset: .82 }, { scale: 1, opacity: 1 }], { at: 0, dur: .5, ease: 'cubic-bezier(.2,.8,.3,1)' });
      return .5;
    } },
    { type: 'pop', target: 'hot', order: 'x', at: .28, dur: .32, stagger: .1, from: 2.6, over: .9, ease: 'cubic-bezier(.5,0,.2,1)' },
    { type: 'custom', at: .62, run(c) { // heat shimmer: the letters wobble like air over the fryer
      c.pick('hot').forEach((x, k) => {
        x.g.style.transformBox = 'fill-box'; x.g.style.transformOrigin = '50% 100%';
        c.animate(x.g, [{ transform: 'skewX(0deg) scaleY(1)' }, { transform: 'skewX(2.5deg) scaleY(1.02)' }, { transform: 'skewX(-2deg) scaleY(.99)' }, { transform: 'skewX(1.2deg) scaleY(1.01)' }, { transform: 'skewX(0deg) scaleY(1)' }],
          { at: .62 + k * .05, dur: .7, ease: 'ease-in-out' });
      });
      return 1.4;
    } },
    { type: 'particles', from: 'hot', shape: 'steam', count: 16, color: ['#FFC500', '#FF6A00', '#FF0004'], at: .6, dur: .5, life: .85, opacity: .85 },
    { type: 'trace', target: ['C', 'hicks', 'dot'], at: .82, dur: .62, stagger: .06 },
    { type: 'fill', target: 'chicks', at: 1.3, dur: .3 },
    { type: 'rise', target: 'orig', at: 1.25, stagger: .07 },
    { type: 'particles', from: 'chicks', shape: 'spark', count: 22, color: ['#FFC500', '#F8F0E1', '#FF6A00'], at: 1.42, dur: .2, life: .6 },
    { type: 'sweep', at: 1.5, dur: .5 }
  ]
});

/* 2. open now, in Detroit time (12 PM to 3 AM wraps past midnight) */
Hours.live(s => $$('[data-open-now]').forEach(el => {
  el.textContent = s.text;
  const host = el.closest('.clockline, .open-big') || el; host.classList.toggle('is-open', s.open);
}), C.hours, C.tz, C.holidays);
const hoursEl = $('#hours');
if (hoursEl) hoursEl.innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${esc(d.day)}</span> <span>${esc(d.text)}</span></li>`).join('');

/* 3. the clock dial: what we'd hand you at each hour */
const dial = $('#dialEl'), hand = $('#dHand'), ticks = $('#dTicks'), arc = $('#dArc');
const ANG = h => -150 + h * 20, LBL = ['12P', '', '', '3P', '', '', '6P', '', '', '9P', '', '', '12A', '', '', '3A'];
const fmt = h => { const t = (12 + h) % 24, hr = t % 12 || 12; return hr + (t >= 12 && t < 24 && h < 12 ? ' PM' : ' AM'); };
const pol = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
let tk = '';
for (let h = 0; h <= 15; h++) {
  const a = ANG(h), big = h % 3 === 0, [x1, y1] = pol(big ? 118 : 124, a), [x2, y2] = pol(140, a), [lx, ly] = pol(100, a), [hx, hy] = pol(128, a);
  tk += `<line class="d-tick${big ? ' big' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  if (big) tk += `<text class="d-lab" data-h="${h}" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${LBL[h]}</text>`;
  tk += `<circle class="d-hit" data-h="${h}" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="15"/>`;
}
ticks.innerHTML = tk;
const arcTo = a => { const [x0, y0] = pol(132, -150), [x1, y1] = pol(132, a), large = a + 150 > 180 ? 1 : 0; arc.setAttribute('d', a <= -149.5 ? '' : `M${x0.toFixed(1)} ${y0.toFixed(1)}A132 132 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`); };
const slot = h => C.dial.find(d => h >= d.from && h < d.to) || C.dial[C.dial.length - 1];
let cur = -1, curSlot = null;
const pick = $('#pick');
let sweeping = false;
function show(d) {
  if (sweeping || d === curSlot) return; curSlot = d;
  const apply = () => {
    $('#pImg').src = d.photo; $('#pImg').alt = d.name;
    $('#pWhen').textContent = d.when; $('#pName').textContent = d.name; $('#pLine').textContent = d.line; $('#pPrice').textContent = d.price;
    $('#pGo').href = C.item(d.slug); $('#pGo').textContent = 'Order this';
    requestAnimationFrame(() => pick.classList.remove('swap'));
  };
  if (UI.RM()) return apply();
  pick.classList.add('swap'); setTimeout(apply, 230);
}
function setH(h, rot) {
  h = Math.max(0, Math.min(15, Math.round(h)));
  const a = rot != null ? rot : ANG(h);
  hand.style.transform = `rotate(${a}deg)`; arcTo(a);
  if (h === cur) return; cur = h;
  $('#dTime').textContent = fmt(h); const d = slot(h); $('#dWhen').textContent = d.when;
  dial.setAttribute('aria-valuenow', h); dial.setAttribute('aria-valuetext', fmt(h) + ', ' + d.name);
  $$('.d-lab').forEach(l => l.classList.toggle('on', +l.dataset.h === h));
  show(d);
}
function nowH() {
  let hr = 12;
  try { hr = +new Intl.DateTimeFormat('en-US', { timeZone: C.tz, hour: 'numeric', hourCycle: 'h23' }).format(new Date()); } catch (e) { }
  return hr >= 12 ? hr - 12 : hr < 3 ? hr + 12 : 0;
}
const angleAt = e => { const r = dial.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); let a = Math.atan2(dx, -dy) * 180 / Math.PI; return Math.max(-150, Math.min(150, a)); };
let dragging = false;
dial.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-h]');
  if (t) { setH(+t.dataset.h); return; }
  dragging = true; dial.classList.add('dragging'); dial.setPointerCapture(e.pointerId);
  const a = angleAt(e); setH((a + 150) / 20, a);
});
dial.addEventListener('pointermove', e => { if (!dragging) return; const a = angleAt(e); setH((a + 150) / 20, a); });
const end = () => { if (!dragging) return; dragging = false; dial.classList.remove('dragging'); const h = cur; cur = -1; setH(h); };
dial.addEventListener('pointerup', end); dial.addEventListener('pointercancel', end);
dial.addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (k) { e.preventDefault(); setH(cur + k); } else if (e.key === 'Home') setH(0); else if (e.key === 'End') setH(15);
});
$('#dPrev').addEventListener('click', () => setH(cur - 1));
$('#dNext').addEventListener('click', () => setH(cur + 1));
$('#dNow').addEventListener('click', () => setH(nowH()));
setH(nowH());
/* it shows itself once: when the dial comes on screen the hand sweeps from noon to now */
if (!UI.RM() && 'IntersectionObserver' in window) {
  const target = nowH();
  const io = new IntersectionObserver(es => {
    if (!es.some(x => x.isIntersecting)) return; io.disconnect();
    let h = 0; sweeping = true; setH(0);
    const fin = () => { sweeping = false; cur = -1; setH(target); };
    const step = () => { h++; if (h <= Math.max(target, 4)) { setH(h); setTimeout(step, 110); } else setTimeout(fin, target < 4 ? 250 : 0); };
    setTimeout(step, 400);
  }, { threshold: .5 });
  io.observe(dial);
}

/* 4. menu rails, every card deep-links to that item on their own ordering site */
const card = ([name, price, desc, img, slug]) => `<a href="${esc(C.item(slug))}" target="_blank" rel="noopener">
  <div class="ph"><img src="media/menu/${esc(img)}.webp" alt="${esc(name)}" width="640" height="480" loading="lazy"></div>
  <div class="tx"><h3>${esc(name)}</h3><p>${esc(desc)}</p><div class="row"><b>${esc(price)}</b><span>Order</span></div></div></a>`;
const menuRail = $('#menuRail');
function renderMenu(cat) {
  menuRail.innerHTML = C.menu[cat].map(card).join(''); menuRail.scrollLeft = 0;
  UI.rail(menuRail, $('#menuDots'));
}
renderMenu('sandos');
$$('.tabs [data-cat]').forEach(b => b.addEventListener('click', () => {
  $$('.tabs [data-cat]').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
  if (UI.RM()) return renderMenu(b.dataset.cat);
  menuRail.classList.add('swap'); setTimeout(() => { renderMenu(b.dataset.cat); menuRail.classList.remove('swap'); }, 220);
}));
$('#trayRail').innerHTML = C.menu.trays.map(card).join('');
UI.rail($('#trayRail'), $('#trayDots'));
UI.rail($('#pastRail'), $('#pastDots'));
UI.rail($('#rvRail'), $('#rvDots'));

/* 5. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
/* a jump-scroll must never land on blank boxes: anything above the fold line is shown at once */
const showPassed = () => $$('[data-reveal]:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
addEventListener('scroll', () => requestAnimationFrame(showPassed), { passive: true }); showPassed();
