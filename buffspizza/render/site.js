/* Buff's Pizza. Concept: the page runs on the late shift at 10413 Ford Rd. The live Dearborn clock and open-now status sit in the
   hero, the hours are drawn as the night they cover, and the one interactive idea is building tonight's pie off the real board prices. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = n => '$' + n.toFixed(2);

/* ---------- 1. the opening: the slice cuts in, the cheese pulls off the crust, BUFF'S PIZZA slams down, SUBS & WINGS rises ---------- */
const CHEESE = '#F6B955';
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: "Buff's Pizza, Subs and Wings", glow: false, strokeWidth: 1.1 },
  exit: 'split',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'trace', target: 'crust', at: 0, dur: .42 },
    { type: 'fill', target: 'crust', at: .3, dur: .2 },
    { type: 'fill', target: ['slice', 'pep1', 'pep2'], at: .08, dur: .14, stagger: 0 },
    { type: 'custom', at: .08, run(c) {
      // the slice cuts in along its own edge, sits, gets pulled away from the crust, then springs back
      c.pick(['slice', 'pep1', 'pep2']).forEach(x => c.animate(x.g, [
        { translate: '-62px -76px', opacity: 0 }, { translate: '0px 0px', opacity: 1, offset: .38 }, { translate: '0px 0px', offset: .5 },
        { translate: '9px 11px', offset: .78 }, { translate: '-1.5px -2px', offset: .92 }, { translate: '0px 0px' }], { at: .08, dur: 1.05, ease: 'cubic-bezier(.3,.7,.3,1)' }));
      return 1.13;
    } },
    { type: 'pop', target: ['pep1', 'pep2'], at: .42, dur: .3, from: 0, over: 1.35 },
    { type: 'custom', at: .62, run(c) {
      // cheese strands stretch between crust and slice while it pulls, then snap
      const NS = 'http://www.w3.org/2000/svg', L = 19;
      [[26, 41, 1.5], [40, 33.5, 1.2], [54, 26.5, 1.6], [68, 19.5, 1.3]].forEach(([x, y, w], k) => {
        const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${x} ${y}) rotate(-40)`);
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', `M${-2.4 * w} 0C${-.5 * w} ${L * .4} ${-.5 * w} ${L * .6} ${-2.2 * w} ${L}L${2.2 * w} ${L}C${.5 * w} ${L * .6} ${.5 * w} ${L * .4} ${2.4 * w} 0Z`);
        p.setAttribute('fill', k % 2 ? '#FBD77E' : CHEESE);
        g.appendChild(p); c.S.fx.appendChild(g); c.temp(g);
        c.animate(p, [{ scale: '1 0', opacity: 1 }, { scale: '1 1', opacity: 1, offset: .62 }, { scale: '.25 1.12', opacity: 1, offset: .82 }, { scale: '0 1.2', opacity: 0 }], { at: .58 + k * .02, dur: .5, ease: 'cubic-bezier(.3,.6,.4,1)' });
      });
      return 1.1;
    } },
    { type: 'particles', from: [60, 30], shape: 'dot', count: 7, color: [CHEESE, '#FBD77E'], at: .98, dur: .06, speed: 40, spread: 120, angle: 50, gravity: 160, size: 2.2, life: .5 },
    { type: 'custom', at: .86, run(c) { c.pick('bar').forEach(x => c.animate(x.g, [{ scale: '0 1', opacity: 0 }, { scale: '1 1', opacity: 1 }], { at: .86, dur: .3, ease: 'cubic-bezier(.2,.9,.2,1)' })); return 1.16; } },
    { type: 'pop', target: 'buffs', order: 'x', at: .95, dur: .26, stagger: .04, from: 2.8, over: .9, ease: 'cubic-bezier(.55,0,.75,.6)' },
    { type: 'pop', target: 'pizza', order: 'x', at: 1.16, dur: .26, stagger: .05, from: 2.8, over: .9, ease: 'cubic-bezier(.55,0,.75,.6)' },
    { type: 'custom', at: 1.2, run(c) {
      const shake = at => c.animate(c.svg, [{ translate: '0px 0px' }, { translate: '0px 3px' }, { translate: '-2px -1px' }, { translate: '1px 1px' }, { translate: '0px 0px' }], { at, dur: .2, ease: 'linear' });
      shake(1.17); shake(1.42); return 1.62;
    } },
    { type: 'particles', from: 'pizza', shape: 'crumb', count: 16, color: ['#EC3738', '#F9F9F9', CHEESE], at: 1.38, dur: .08, spread: 160, angle: -90, speed: 120, gravity: 420, size: 3.2, life: .7 },
    { type: 'rise', target: 'sub', order: 'x', at: 1.45, dur: .38, stagger: .06, dy: 12 },
    { type: 'sweep', at: 1.62, dur: .5 }
  ]
});

/* ---------- 2. live clock + open now, in Dearborn time ---------- */
const clockFmt = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, hour: 'numeric', minute: '2-digit' });
const localParts = () => { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value); return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m: (+p.hour % 24) * 60 + +p.minute }; };
function tickClock() { $$('[data-clock]').forEach(el => el.textContent = clockFmt.format(new Date())); }
function paintStatus() {
  const s = Hours.openNow(C.hours, C.tz, C.holidays);
  const txt = s.open ? s.text.replace('Open now until', 'Open till') + (s.soon ? '. Last call soon.' : '.') : s.text + '.';
  $$('[data-open-now]').forEach(el => el.textContent = txt);
  $$('.clockline').forEach(el => el.classList.toggle('is-open', s.open));
  const sh = $('[data-status-short]');
  if (sh) { sh.textContent = s.open ? s.text.replace('Open now until', 'Open till') : s.text.replace('Closed now, opens at', 'Opens').replace('Closed today, opens', 'Opens'); sh.classList.toggle('is-open', s.open); }
  const L = localParts(), lunch = L.wd >= 1 && L.wd <= 5 && L.m >= 660 && L.m < 840;
  $$('[data-lunch-now]').forEach(el => el.hidden = !lunch);
  paintNight(L);
}
tickClock(); setInterval(tickClock, 1000);

/* ---------- 3. the hero reel: their own menu photos, cut like a story ---------- */
(function reel() {
  const fig = $('.reel'), stage = $('.reel-stage', fig), bars = $('.reel-bars', fig), cap = $('.reel-cap', fig), name = $('.reel-name', fig), price = $('.reel-price', fig);
  const R = C.reel, T = 2.6;
  stage.innerHTML = R.map(([id, n], k) => `<img src="media/menu/${id}-lg.webp" alt="${esc(n)}" width="900" height="900" ${k ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('');
  bars.innerHTML = R.map(() => '<i><b></b></i>').join('');
  const imgs = [...stage.children], B = [...bars.children];
  let i = -1, timer = 0, vis = true;
  function show(n) {
    i = (n + R.length) % R.length;
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    B.forEach((b, k) => { b.classList.toggle('done', k < i); b.classList.remove('run'); });
    void bars.offsetWidth; B[i].classList.add('run'); B[i].style.setProperty('--t', T + 's');
    name.textContent = R[i][1]; price.textContent = R[i][2];
    cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap');
    fig.setAttribute('aria-label', 'Off our menu: ' + R[i][1] + ', ' + R[i][2]);
    clearTimeout(timer); if (!RM && vis && !document.hidden) timer = setTimeout(() => show(i + 1), T * 1000);
  }
  $('.reel-next', fig).addEventListener('click', () => show(i + 1));
  new IntersectionObserver(es => { vis = es[0].isIntersecting; clearTimeout(timer); if (vis && !RM) timer = setTimeout(() => show(i + 1), 1200); }).observe(fig);
  document.addEventListener('visibilitychange', () => { clearTimeout(timer); if (!document.hidden && vis && !RM) timer = setTimeout(() => show(i + 1), 1200); });
  show(0);
})();

/* ---------- 4. build your pie (the board's own prices) ---------- */
const TOP = {
  pepperoni: ['#B5261E', 11, (r) => `<circle r="14" fill="#B5261E"/><circle r="14" fill="none" stroke="#8E1A14" stroke-width="2"/><circle cx="-4" cy="-3" r="2.2" fill="#8E1A14"/><circle cx="5" cy="4" r="1.8" fill="#8E1A14"/><circle cx="3" cy="-6" r="1.4" fill="#D9543F"/>`],
  bacon: ['#A63A2A', 8, () => `<path d="M-16 -3 q4 -5 8 0 t8 0 t8 0 t8 0 v7 q-4 -5 -8 0 t-8 0 t-8 0 t-8 0z" fill="#A63A2A"/><path d="M-16 0 q4 -5 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#F0B49A" stroke-width="1.6"/>`],
  steak: ['#6B3A22', 10, (r) => `<path d="M-9 -5 L4 -8 L10 -1 L6 7 L-6 8 L-11 1Z" fill="#6B3A22" transform="scale(${(.85 + r() * .4).toFixed(2)})"/><path d="M-5 -3 L5 -4" stroke="#8F5434" stroke-width="1.5"/>`],
  turkeyham: ['#E79A93', 9, () => `<rect x="-9" y="-9" width="18" height="18" rx="3" fill="#E79A93"/><rect x="-9" y="-9" width="18" height="18" rx="3" fill="none" stroke="#D07C74" stroke-width="1.5"/>`],
  beef: ['#6E3B24', 12, (r) => [0, 1, 2, 3].map(k => `<circle cx="${(r() * 14 - 7).toFixed(1)}" cy="${(r() * 14 - 7).toFixed(1)}" r="${(2.5 + r() * 2).toFixed(1)}" fill="${k % 2 ? '#6E3B24' : '#87492C'}"/>`).join('')],
  sausage: ['#8A4528', 10, () => `<circle r="9" fill="#8A4528"/><circle cx="-3" cy="-2" r="1.5" fill="#C47A4A"/><circle cx="3" cy="3" r="1.2" fill="#5E2C17"/><circle cx="2" cy="-4" r="1" fill="#C47A4A"/>`],
  grilledch: ['#E2B77A', 9, () => `<rect x="-12" y="-5" width="24" height="10" rx="4" fill="#E2B77A"/><path d="M-6 -5 L-8 5 M0 -5 L-2 5 M6 -5 L4 5" stroke="#9A6A3A" stroke-width="1.6"/>`],
  crispych: ['#D79A3E', 8, () => `<path d="M-10 -2 q0 -8 8 -8 q6 -2 9 3 q5 4 2 10 q-2 6 -9 5 q-7 2 -9 -4 q-3 -3 -1 -6z" fill="#D79A3E"/><circle cx="-3" cy="-2" r="1.4" fill="#B5762A"/><circle cx="4" cy="2" r="1.2" fill="#B5762A"/>`],
  pineapple: ['#F7D046', 10, () => `<path d="M-8 6 L0 -9 L8 6Z" fill="#F7D046" stroke="#E2B32A" stroke-width="1.5" stroke-linejoin="round"/>`],
  garlic: ['#F3EBD3', 16, (r) => [0, 1, 2].map(() => `<circle cx="${(r() * 10 - 5).toFixed(1)}" cy="${(r() * 10 - 5).toFixed(1)}" r="1.6" fill="#F3EBD3"/>`).join('')],
  banana: ['#E8D44D', 10, () => `<circle r="8" fill="none" stroke="#E8D44D" stroke-width="4"/><circle r="8" fill="none" stroke="#C9B230" stroke-width="1" stroke-dasharray="2 3"/>`],
  spinach: ['#2F7D32', 8, () => `<path d="M-12 0 Q0 -12 12 0 Q0 12 -12 0Z" fill="#2F7D32"/><path d="M-10 0 H10" stroke="#4E9D4F" stroke-width="1.2"/>`],
  basil: ['#3E9B3A', 7, () => `<path d="M-10 2 Q-2 -12 10 -2 Q2 10 -10 2Z" fill="#3E9B3A"/><path d="M-8 1 Q0 -2 8 -2" stroke="#7CC56F" stroke-width="1.2" fill="none"/>`],
  feta: ['#FAF7EF', 12, () => `<rect x="-5" y="-5" width="10" height="10" rx="1.5" fill="#FAF7EF"/>`],
  xcheese: ['#FFE08A', 9, () => `<path d="M-14 0 q2 -10 12 -9 q10 -1 14 6 q2 8 -8 10 q-10 4 -16 -2z" fill="#FFE08A"/>`],
  ricotta: ['#FFFDF5', 8, () => `<path d="M-9 2 q-2 -9 6 -10 q8 -2 10 5 q3 7 -5 9 q-9 3 -11 -4z" fill="#FFFDF5"/>`],
  mushroom: ['#C9B49A', 9, () => `<path d="M-11 0 Q-11 -11 0 -11 Q11 -11 11 0 Z" fill="#C9B49A"/><rect x="-3.5" y="-1" width="7" height="9" rx="2" fill="#E3D5C2"/><path d="M-8 -2 H8" stroke="#A8916F" stroke-width="1.2"/>`],
  onion: ['#F1ECF4', 9, () => `<path d="M-11 4 Q0 -14 11 4" fill="none" stroke="#F1ECF4" stroke-width="3.2" stroke-linecap="round"/>`],
  redonion: ['#9B4F96', 9, () => `<path d="M-11 4 Q0 -14 11 4" fill="none" stroke="#9B4F96" stroke-width="3.2" stroke-linecap="round"/><path d="M-8 4 Q0 -8 8 4" fill="none" stroke="#E6CDE4" stroke-width="1.4" stroke-linecap="round"/>`],
  tomato: ['#D6402E', 12, () => `<rect x="-6" y="-6" width="12" height="12" rx="2.5" fill="#D6402E"/><circle cx="1" cy="1" r="2" fill="#F08A6E"/>`],
  greenpep: ['#3C9A3C', 9, () => `<path d="M-12 3 Q0 -12 12 3" fill="none" stroke="#3C9A3C" stroke-width="4" stroke-linecap="round"/>`],
  blackolive: ['#2A2626', 12, () => `<circle r="6.5" fill="none" stroke="#2A2626" stroke-width="4"/>`],
  greenolive: ['#8AA43A', 11, () => `<circle r="6.5" fill="#8AA43A"/><circle r="2.6" fill="#C8432F"/>`],
  jalapeno: ['#4C9A2A', 11, () => `<circle r="8" fill="#4C9A2A"/><circle r="5.5" fill="#BFE08F"/><circle cx="-2" cy="-1" r="1" fill="#F3F0D0"/><circle cx="2" cy="1" r="1" fill="#F3F0D0"/><circle cx="0" cy="-3" r="1" fill="#F3F0D0"/>`]
};
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const hash = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
(function builder() {
  const pie = $('.pie'), scaleG = $('.pie-scale', pie), topsG = $('.tops', pie), sizesEl = $('.sizes');
  // drawn cheese edge, blisters and slice cuts
  const r0 = rng(42), pts = [];
  for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, rr = 156 + (r0() - .5) * 9; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  $('.cheese', pie).setAttribute('d', 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + 'Z');
  $('.blisters', pie).innerHTML = Array.from({ length: 16 }, () => { const a = r0() * 6.28, d = 30 + r0() * 115; return `<ellipse cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" rx="${(5 + r0() * 7).toFixed(1)}" ry="${(3 + r0() * 4).toFixed(1)}" fill="#E39A3B" opacity=".45"/>`; }).join('');
  $('.cuts', pie).innerHTML = [0, 1, 2, 3].map(k => { const a = k * Math.PI / 4 + .2; return `<line x1="${(Math.cos(a) * 168).toFixed(1)}" y1="${(Math.sin(a) * 168).toFixed(1)}" x2="${(-Math.cos(a) * 168).toFixed(1)}" y2="${(-Math.sin(a) * 168).toFixed(1)}"/>`; }).join('');

  const state = { size: 1, on: new Set() };
  sizesEl.innerHTML = C.sizes.map(([n, inch, p], k) => `<button type="button" class="size" role="radio" aria-checked="${k === state.size}" data-k="${k}"><b>${inch}"</b><small>${n}<br>${money(p)}</small></button>`).join('');
  const chip = ([id, label]) => `<button type="button" class="chip" aria-pressed="false" data-top="${id}"><svg viewBox="-16 -16 32 32" aria-hidden="true">${TOP[id][2](rng(3))}</svg>${esc(label)}</button>`;
  $('[data-group=veg]').innerHTML = C.veggies.map(chip).join('');
  $('[data-group=meat]').innerHTML = C.meats.map(chip).join('');
  const isMeat = id => C.meats.some(m => m[0] === id), label = id => (C.veggies.concat(C.meats).find(t => t[0] === id) || [, id])[1];

  function place(id) {
    const [, n, draw] = TOP[id], r = rng(hash(id)), g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'tg'); g.dataset.top = id;
    let html = '';
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r() * .9, d = k % 3 === 0 ? 30 + r() * 40 : 70 + r() * 75, x = Math.cos(a) * d, y = Math.sin(a) * d;
      html += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r() * 360).toFixed(0)}) scale(1.3)"><g class="t${RM ? '' : ' drop'}" style="animation-delay:${(k * .03).toFixed(2)}s">${draw(r)}</g></g>`;
    }
    g.innerHTML = html; topsG.appendChild(g);
  }
  function unplace(id) {
    const g = topsG.querySelector(`[data-top="${id}"]`); if (!g) return;
    if (RM) return g.remove();
    g.querySelectorAll('.t').forEach(t => { t.classList.remove('drop'); t.classList.add('lift'); });
    setTimeout(() => g.remove(), 260);
  }
  function toggle(id, force) {
    const on = force != null ? force : !state.on.has(id);
    if (on === state.on.has(id)) return;
    on ? (state.on.add(id), place(id)) : (state.on.delete(id), unplace(id));
    const b = $(`.chip[data-top="${id}"]`); if (b) b.setAttribute('aria-pressed', on);
    paint();
  }
  function paint() {
    const k = state.size, [nm, inch, base] = C.sizes[k], vp = C.veggiePrice[k], mp = C.meatPrice[k];
    scaleG.style.transform = `scale(${(.62 + (inch - 10) / 8 * .38).toFixed(3)})`;
    $$('.size').forEach(b => b.setAttribute('aria-checked', +b.dataset.k === k));
    $('[data-vp]').textContent = money(vp) + ' each'; $('[data-mp]').textContent = money(mp) + ' each';
    const ids = [...state.on], veg = ids.filter(i => !isMeat(i)), meat = ids.filter(isMeat), total = base + veg.length * vp + meat.length * mp;
    $('.pie-size').textContent = `${nm}, ${inch} inch` + (ids.length ? `, ${ids.length} topping${ids.length > 1 ? 's' : ''}` : ', cheese');
    $('.ticket-lines').innerHTML = `<div><span>${nm} ${inch}" cheese</span><span>${money(base)}</span></div>` +
      (veg.length ? `<div><span>${veg.length} veggie${veg.length > 1 ? 's' : ''}: ${esc(veg.map(label).join(', '))}</span><span>${money(veg.length * vp)}</span></div>` : '') +
      (meat.length ? `<div><span>${meat.length} meat${meat.length > 1 ? 's' : ''}: ${esc(meat.map(label).join(', '))}</span><span>${money(meat.length * mp)}</span></div>` : '');
    $('[data-total]').textContent = money(total);
    // the honest tip: if your build contains a whole specialty pie, the specialty price is usually cheaper
    let tip = '';
    for (const [name, need] of C.combos) {
      if (!need.every(n => state.on.has(n))) continue;
      const extra = ids.filter(i => !need.includes(i)), ev = extra.filter(i => !isMeat(i)).length, em = extra.length - ev;
      const sp = C.specialtyPrice[k] + ev * vp + em * mp;
      if (sp < total - .005) { tip = `That's our ${name}${extra.length ? ' plus ' + extra.map(label).join(', ').toLowerCase() : ''}. Order it that way and it's ${money(sp)}, not ${money(total)}.`; break; }
    }
    const t = $('.ticket-tip'); t.hidden = !tip; t.textContent = tip;
    state.text = `${nm} ${inch}" pizza` + (ids.length ? ': ' + ids.map(label).join(', ') : ', cheese') + ` (${money(total)} on the menu board)`;
  }
  sizesEl.addEventListener('click', e => { const b = e.target.closest('.size'); if (b) { state.size = +b.dataset.k; paint(); } });
  sizesEl.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault();
    state.size = (state.size + (e.key === 'ArrowRight' ? 1 : 3)) % 4; paint(); $(`.size[data-k="${state.size}"]`).focus();
  });
  $$('.chips').forEach(el => el.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) toggle(b.dataset.top); }));
  $('[data-order-build]').addEventListener('click', () => {
    try { navigator.clipboard && navigator.clipboard.writeText(state.text); } catch (e) { }
    UI.toast('Copied your build. Pick the same on our order page.');
  });
  paint();
  // it shows itself first: the first time the pie comes on screen, pepperoni and mushrooms drop on
  let demoed = false;
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting || demoed) return; demoed = true; io.disconnect();
    if (state.on.size) return;
    setTimeout(() => toggle('pepperoni', true), 250); setTimeout(() => toggle('mushroom', true), 750);
  }, { threshold: .5 }).observe(pie);
})();

/* ---------- 5. lunch specials ---------- */
$('.lunch-rail').innerHTML = C.lunch.map(([code, label]) => `<figure class="lunch-card"><img src="media/posts/${code}.webp" alt="Lunch special: ${esc(label)}, $9.99" loading="lazy" width="720" height="960"><p>${esc(label)} · $9.99</p></figure>`).join('');
UI.rail($('.lunch-rail'), $('[data-dots=lunch]'));

/* ---------- 6. the menu ---------- */
(function menu() {
  const tabs = $('.tabs'), body = $('.menu-body');
  tabs.innerHTML = C.cats.map(([id, n], k) => `<button type="button" class="tab" role="tab" id="tab-${id}" aria-controls="menu-panel" aria-selected="${!k}" data-cat="${id}">${esc(n)}</button>`).join('');
  const dflt = { pizza: 'from $10.99', subs: '$8.99 / $12.99' };
  function show(id) {
    const M = C.menu[id];
    $$('.tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.cat === id));
    const rows = M.items.map(([ph, n, d, p], k) => {
      const price = p != null ? p : dflt[id] || '', img = ph ? `<img src="media/menu/${ph}.webp" alt="" loading="lazy" width="56" height="56">` : `<span class="ph" aria-hidden="true">B</span>`;
      return `<div class="row${price ? '' : ' wide'}${RM ? '' : ' in'}" style="--d:${Math.min(k * .03, .3).toFixed(2)}s">${img}<div><h3>${esc(n)}</h3>${d ? `<p>${esc(d)}</p>` : ''}</div>${price ? `<span class="pr">${esc(price)}</span>` : ''}</div>`;
    }).join('');
    const sauces = M.sauces ? `<div class="sauces"><h3>Sauces</h3><ul>${M.sauces.map(s => `<li>${esc(s)}</li>`).join('')}</ul><h3 style="margin-top:12px">Dry rubs</h3><ul>${M.rubs.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : '';
    body.innerHTML = `<div id="menu-panel" role="tabpanel" aria-labelledby="tab-${id}"><p class="menu-note">${esc(M.note)}</p><div class="rows">${rows}</div>${sauces}<p class="menu-cta"><a class="btn btn-red" href="${C.orderUrl}" target="_blank" rel="noopener">Order ${esc(C.cats.find(c => c[0] === id)[1].toLowerCase())} online</a></p></div>`;
  }
  tabs.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) show(t.dataset.cat); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const T = $$('.tab', tabs), i = T.findIndex(t => t.getAttribute('aria-selected') === 'true'), n = T[(i + (e.key === 'ArrowRight' ? 1 : T.length - 1)) % T.length];
    show(n.dataset.cat); n.focus();
  });
  show('pizza');
  const dlg = $('.zoom');
  $$('[data-board]').forEach(b => b.addEventListener('click', () => { $('img', dlg).src = b.dataset.board; $('img', dlg).alt = $('img', b).alt; dlg.showModal ? dlg.showModal() : window.open(b.dataset.board); }));
  $('.zoom-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

/* ---------- 7. the late shift: each night drawn on a 10 AM to 4 AM axis ---------- */
const AX0 = 600, AXW = 1080, KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const toM = t => { const [h, m] = t.split(':'); return +h * 60 + +m; };
const short = m => { m %= 1440; const h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? 'a' : 'p'); };
const pct = m => ((m - AX0) / AXW * 100).toFixed(2) + '%';
$('.night-axis').innerHTML = [[720, 'Noon'], [1080, '6 PM'], [1440, 'Midnight'], [1620, '3 AM']].map(([m, l]) => `<span style="left:${pct(m)}">${l}</span>`).join('');
const rowsEl = $('.night-rows');
rowsEl.innerHTML = KEYS.map((k, i) => {
  const [o, c] = C.hours[k], om = toM(o), cm = toM(c) + (toM(c) <= om ? 1440 : 0);
  return `<li data-k="${k}"><span class="d">${DN[i]}</span><div class="track" role="img" aria-label="${DN[i]}: ${Hours.fmt(om)} to ${Hours.fmt(cm)}"><span class="span" style="left:${pct(om)};width:${((cm - om) / AXW * 100).toFixed(2)}%;--d:${(i * .07).toFixed(2)}s"><em>${short(om)}</em>${short(cm)}</span></div></li>`;
}).join('');
function paintNight(L) {
  // after midnight, the night still belongs to yesterday's row
  let wd = L.wd, m = L.m;
  if (m < AX0 - 360) { wd = (wd + 6) % 7; m += 1440; }
  const key = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][wd];
  $$('li', rowsEl).forEach(li => { const cur = li.dataset.k === key; li.toggleAttribute('aria-current', cur); const n = $('.now', li); if (n) n.remove(); if (cur && m >= AX0 && m <= AX0 + AXW) $('.track', li).insertAdjacentHTML('beforeend', `<i class="now" style="left:${pct(m)}" aria-hidden="true"></i>`); });
}
paintStatus(); setInterval(paintStatus, 30000);

/* ---------- 8. page machinery ---------- */
UI.bar($('.bar'), '#closer, .foot');
UI.reveal();
const nav = $('.nav');
new IntersectionObserver(es => nav.classList.toggle('show-brand', !es[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);
