/* Le Chinois: the page is their round table with a lazy Susan, because Chinese food is ordered for the middle and passed around.
   Their menu sits on the turntable; spin it and the section that stops at your chopsticks opens with every dish and price. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const esc = UI.esc;
/* aspect ratios of their traced menu headings (render/heads.svg) */
const AR = { Appetizers: 4.12, Salads: 3.83, Soup: 2.25, Vegetables: 4.2, Beef: 2.19, Chicken: 4.32, Duck: 2.99, Fish: 2.47, Noodles: 4.59, Rice: 2.45, Shrimp: 2.82, Sizzling: 2.93, SushiSalads: 4.84, Sashimi: 5.69, Sushi: 4.36, UraMaki: 6.17, Dessert: 4.17 };

/* state the intro's onDone uses (it fires at once on a second visit) */
let ready = false;

/* their menu's flowing line art, drawn (not copied): bundles of thin lines that fan out and bend */
function waves(svg, { w = 400, h = 260, n = 26, color = '#ED1C22', color2 = '#D9B088', amp = 40, seed = 1 } = {}) {
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let d = '';
    for (let x = -10; x <= w + 10; x += 10) {
      const u = x / w;
      const y = h * .18 + t * h * (.25 + .5 * Math.sin(u * Math.PI * .9 + seed)) + amp * Math.sin(u * 5.2 + seed * 2 + t * 1.6) * (.4 + u);
      d += (x === -10 ? 'M' : 'L') + x + ',' + y.toFixed(1);
    }
    out += `<path d="${d}" stroke="${i % 9 > 5 ? color2 : color}" stroke-opacity="${(.35 + .55 * (1 - Math.abs(t - .5) * 2)).toFixed(2)}"/>`;
  }
  svg.innerHTML = out;
}
$$('[data-waves="hero"]').forEach(s => waves(s, { seed: 1.2 }));
$$('[data-waves="close"]').forEach(s => waves(s, { w: 520, h: 260, seed: 2.6, amp: 30 }));

/* 1. the opening: the pagoda builds up tier by tier from its base, the roofs fill red, LE CHINOIS rises letter by letter,
      the straw hat drops onto the O, the tagline stamps in, and their red wave lines sweep through the corners.
      Then the sign settles into the hero. */
const sweepLines = (ctx, b) => {
  const [x, y, w, h] = ctx.vb, g = document.createElementNS(NS, 'g');
  const bundle = (ox, oy, sw, sh, flip, col) => {
    for (let i = 0; i < 9; i++) {
      let d = '';
      for (let k = 0; k <= 24; k++) {
        const u = k / 24, xx = ox + (flip ? 1 - u : u) * sw;
        const yy = oy + i * sh * .055 + Math.sin(u * 4.4 + i * .18) * sh * .22 * (1 - u * .4);
        d += (k ? 'L' : 'M') + xx.toFixed(1) + ',' + yy.toFixed(1);
      }
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('pathLength', '1');
      p.setAttribute('style', `fill:none;stroke:${col};stroke-width:3;stroke-dasharray:1;stroke-dashoffset:1;opacity:.55`);
      g.appendChild(p);
      ctx.animate(p, [{ strokeDashoffset: 1, opacity: .55 }, { strokeDashoffset: 0, opacity: .55 }], { at: b.at + i * .025, dur: .7, ease: 'cubic-bezier(.4,0,.2,1)' });
      ctx.animate(p, [{ opacity: .55 }, { opacity: 0 }], { at: b.at + 1.05, dur: .35 });
    }
  };
  bundle(x, y + h * .02, w * .36, h * .62, false, '#ED1C22');
  bundle(x + w * .64, y + h * .06, w * .36, h * .62, true, '#ED1C22');
  ctx.S.fx.appendChild(g); ctx.temp(g);
  return b.at + 1.4;
};
const hatDrop = (ctx, b) => {
  ['hat', 'rib1', 'rib2'].forEach((id, k) => {
    const P = ctx.S.parts[id]; if (!P) return;
    ctx.animate(P.g, [
      { opacity: 0, translate: '0px -260px', rotate: '-16deg' },
      { opacity: 1, translate: '0px 10px', rotate: (k ? 8 : 3) + 'deg', offset: .68 },
      { opacity: 1, translate: '0px 0px', rotate: '0deg' }
    ], { at: b.at + k * .04, dur: b.dur, ease: 'cubic-bezier(.3,.6,.3,1)' });
  });
  return b.at + b.dur + .08;
};
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Le Chinois', glow: false, strokeWidth: 4, strokeColor: '#ED1C22' },
  exit: 'fade',
  handoff: { at: 1.58, dur: .45 },
  beats: [
    { type: 'custom', at: .02, run: sweepLines },
    { type: 'trace', target: 'mark', at: 0, dur: .45, stagger: .05 },
    { type: 'rise', target: 'mark', at: 0, dur: .45, stagger: .06, dy: 50 },
    { type: 'fill', target: 'mark', at: .42, dur: .3, stagger: .03 },
    { type: 'rise', target: 'word', at: .6, dur: .36, stagger: .04, dy: 70 },
    { type: 'custom', at: .96, dur: .42, run: hatDrop },
    { type: 'pop', target: 'tag', at: 1.06, dur: .24, stagger: .012, order: 'x', from: .2, over: 1.3 },
    { type: 'sweep', at: 1.12, dur: .42 }
  ],
  onDone: () => { ready = true; document.documentElement.classList.add('ready'); }
});

/* 2. the order: "your table", sent on WhatsApp or called in */
const byId = {}; C.menu.forEach(i => byId[i.id] = i);
const order = Order.create({
  key: 'lechinoislb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone },
  steps: [
    { id: 'details', title: 'How you want it', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
      { name: 'mode', label: 'This is for', type: 'choice', options: ['Booking a table', 'Takeaway'], required: true },
      { name: 'guests', label: 'How many people', type: 'choice', options: ['2', '3 to 4', '5 to 8', 'More than 8'], showIf: { mode: 'Booking a table' }, required: true },
      { name: 'day', label: 'Day', type: 'date', showIf: { mode: 'Booking a table' }, required: true },
      { name: 'time', label: 'Time', type: 'time', required: true },
      { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'Less spicy, a birthday, a high chair...' }] },
    { id: 'review', title: 'Send it to Le Chinois', review: true }],
  format: o => {
    const v = o.values || {}, out = ['Hi Le Chinois! My table from your website:'];
    if (!o.lines.length) out.push('(No dishes picked yet.)');
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}: ${o.money(l.total)}`));
    if (o.lines.length) out.push('Total on the menu: ' + o.money(o.subtotal));
    [['Name', v.name], ['For', v.mode], ['People', v.mode === 'Booking a table' ? v.guests : ''], ['Day', v.mode === 'Booking a table' ? v.day : ''], ['Time', v.time], ['Note', v.note]]
      .forEach(([k, x]) => { if (x) out.push(k + ': ' + x); });
    return out.join('\n');
  }
});
Order.ui(order, {
  open: '[data-bag]', count: '[data-bag-count]', channels: ['wa', 'tel'], primary: 'wa', bagTitle: 'Your table',
  labels: { wa: 'Send on WhatsApp', tel: 'Call ' + C.phoneLabel },
  empty: 'Nothing on your table yet. Spin the lazy Susan and tap + on a dish.',
  note: 'Demo page. Your table opens in WhatsApp for you to send, and Le Chinois confirms the booking, the time and the price.'
});

/* 3. the lazy Susan */
const disk = $('#disk'), seat = $('#seat'), N = C.cats.length, STEP = 360 / N, CX = 200, CY = 200;
const R_TABLE = 198, R_LAZY = 160, R_IN = 60, R_OUT = 150, LBL_H = 23;
function markPaths(size) {
  const mk = LOGO.parts.filter(p => p.group === 'mark');
  const b = mk.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  const s = size / Math.max(b[2] - b[0], b[3] - b[1]);
  return `<g class="hubmark" transform="translate(${CX - (b[2] - b[0]) * s / 2} ${CY - (b[3] - b[1]) * s / 2 - 2}) scale(${s.toFixed(4)}) translate(${-b[0]} ${-b[1]})">${mk.map(p => `<path d="${p.d}"/>`).join('')}</g>`;
}
(function drawDisk() {
  let grain = '';
  for (let r = R_LAZY + 6; r < R_TABLE; r += 7) grain += `<circle class="grain" cx="${CX}" cy="${CY}" r="${r}"/>`;
  let dw = '';
  for (let i = 0; i < 16; i++) {
    let d = '';
    for (let x = 30; x <= 370; x += 10) { const u = (x - 30) / 340; d += (x === 30 ? 'M' : 'L') + x + ',' + (60 + i * 18 + Math.sin(u * 5 + i * .2) * 22).toFixed(1); }
    dw += `<path class="dwave" d="${d}"/>`;
  }
  let spokes = '', labels = '';
  C.cats.forEach(([k, name, h], i) => {
    const a = i * STEP, a2 = a + STEP / 2, rad = a2 * Math.PI / 180;
    spokes += `<line class="spoke" x1="${(CX + Math.cos(rad) * (R_IN + 4)).toFixed(1)}" y1="${(CY + Math.sin(rad) * (R_IN + 4)).toFixed(1)}" x2="${(CX + Math.cos(rad) * (R_LAZY - 6)).toFixed(1)}" y2="${(CY + Math.sin(rad) * (R_LAZY - 6)).toFixed(1)}"/>`;
    const ar = AR[h], len = R_OUT - R_IN - 6, w = Math.min(len, LBL_H * ar), hh = w / ar;
    labels += `<g class="lbl" data-i="${i}" transform="rotate(${a} ${CX} ${CY})" role="button" aria-label="Turn to ${esc(name)}"><rect x="${CX + R_IN}" y="${CY - 14}" width="${R_OUT - R_IN}" height="28" fill="transparent"/><use href="#h-${h}" x="${CX + R_IN + 6}" y="${(CY - hh / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}"/></g>`;
  });
  disk.innerHTML = `<defs><clipPath id="lzc"><circle cx="${CX}" cy="${CY}" r="${R_LAZY - 2}"/></clipPath>
      <radialGradient id="sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FAF4DE" stop-opacity=".22"/><stop offset="1" stop-color="#FAF4DE" stop-opacity="0"/></radialGradient></defs>
    <circle class="table" cx="${CX}" cy="${CY}" r="${R_TABLE}"/>${grain}
    <ellipse class="seatglow" cx="${CX + R_LAZY + 6}" cy="${CY}" rx="60" ry="46"/>
    <g id="lazy"><circle class="lazy" cx="${CX}" cy="${CY}" r="${R_LAZY}"/><g clip-path="url(#lzc)">${dw}</g>
      <circle class="lazy-edge" cx="${CX}" cy="${CY}" r="${R_LAZY - 1.5}"/>${spokes}${labels}</g>
    <circle class="hub" cx="${CX}" cy="${CY}" r="${R_IN - 6}"/>${markPaths(64)}
    <g class="setting" aria-hidden="true">
      <rect class="rest" x="${CX + 172}" y="${CY - 22}" width="9" height="44" rx="4"/>
      <path class="chop" d="M${CX + 166},${CY - 9} L${CX + 246},${CY - 15} L${CX + 246},${CY - 10.5} Z"/>
      <path class="chop" d="M${CX + 166},${CY + 9} L${CX + 246},${CY + 15} L${CX + 246},${CY + 10.5} Z"/>
      <path class="chop2" d="M${CX + 214},${CY - 12.5} L${CX + 246},${CY - 15} L${CX + 246},${CY - 10.5} L${CX + 214},${CY - 9.8} Z"/>
      <path class="chop2" d="M${CX + 214},${CY + 12.5} L${CX + 246},${CY + 15} L${CX + 246},${CY + 10.5} L${CX + 214},${CY + 9.8} Z"/>
    </g>`;
  disk.setAttribute('tabindex', '0');
})();
const lazy = $('#lazy'), lbls = $$('.lbl', disk);
let rot = 0, active = -1, raf = 0;
const idxOf = r => ((Math.round(-r / STEP) % N) + N) % N;
function setRot(r) {
  rot = r; lazy.setAttribute('transform', `rotate(${r.toFixed(2)} ${CX} ${CY})`);
  const i = idxOf(r);
  if (i !== active) { lbls.forEach((l, j) => l.classList.toggle('on', j === i)); $('#seat-name').textContent = C.cats[i][1]; }
  return i;
}
function count(k) { return C.menu.filter(m => m.cat === k).length; }
const CHILI = '<svg class="hot" viewBox="0 0 24 24" aria-label="spicy" role="img"><path d="M15.6 3.2c.5-.9 1.7-1.1 2.3-.4-.7.3-1.1.8-1.2 1.4 2.2.6 3.6 2.9 2.9 5.7C18.4 15.6 12 21 5 21.6c-1.3.1-1.9-1.3-.9-2C10 15.8 12.9 11 13.6 6.2c.2-1.4 1-2.4 2-3Z"/></svg>';
const price = p => { const [a, b] = p.toFixed(2).split('.'); return `${a}<sup>.${b}</sup>`; };
const qtyOf = id => order.lines.filter(l => l.id === id).reduce((a, l) => a + l.qty, 0);
const rowsOf = list => `<ul class="rows">${list.map(m => `<li class="row"><div><h3>${esc(m.name)}${m.hot ? CHILI : ''}</h3>${m.desc ? `<p>${esc(m.desc)}</p>` : ''}</div>
  <span class="pr" aria-label="${order.money(m.price)}">${price(m.price)}</span>
  <button type="button" class="plus${qtyOf(m.id) ? ' has' : ''}" data-add="${m.id}" aria-label="Add ${esc(m.name)} to your table">+<i>${qtyOf(m.id) || ''}</i></button></li>`).join('')}</ul>`;
const hd = (h, cls) => `<svg class="${cls}" style="aspect-ratio:${AR[h]}" aria-hidden="true"><use href="#h-${h}" width="100%" height="100%"/></svg>`;
function paintSeat(i, anim) {
  active = i;
  const [k, name, h] = C.cats[i], list = C.menu.filter(m => m.cat === k);
  $('#seat-count').textContent = list.length + ' dishes';
  let body;
  if (k === 'sushi') body = Object.keys(C.subs).map(s => { const [sh, sn, pcs] = C.subs[s]; return `<div class="sub">${hd(sh, '')}<span class="sr">${esc(sn)}</span>${pcs ? `<small>${pcs}</small>` : ''}</div>${rowsOf(list.filter(m => m.sub === s))}`; }).join('');
  else body = rowsOf(list);
  seat.innerHTML = `<h3 class="sr-only">${esc(name)}</h3>${hd(h, 'hd')}${body}`;
  if (anim && !RM) { seat.classList.remove('swap'); void seat.offsetWidth; seat.classList.add('swap'); }
}
function spinTo(target, ms) {
  cancelAnimationFrame(raf);
  const from = rot, d = target - from;
  if (RM || !ms || Math.abs(d) < .01) { setRot(target); settle(); return; }
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    setRot(from + d * e);
    if (p < 1) raf = requestAnimationFrame(tick); else settle();
  };
  raf = requestAnimationFrame(tick);
}
function settle() { const i = idxOf(rot); if (i !== active) paintSeat(i, true); }
function turnBy(n) { const snapped = Math.round(rot / STEP) * STEP; spinTo(snapped - n * STEP, 520); }
function turnToIndex(i) {
  const cur = idxOf(rot); let diff = i - cur;
  if (diff > N / 2) diff -= N; if (diff < -N / 2) diff += N;
  if (diff) turnBy(diff);
}
$$('[data-turn]').forEach(b => b.addEventListener('click', () => turnBy(+b.dataset.turn)));
disk.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (d) { e.preventDefault(); turnBy(d); }
});

/* drag to spin: the angle under your finger follows it, then the table coasts and stops on a section */
let drag = null;
function angleAt(e) {
  const pt = disk.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(disk.getScreenCTM().inverse());
  return { a: Math.atan2(p.y - CY, p.x - CX) * 180 / Math.PI, r: Math.hypot(p.x - CX, p.y - CY) };
}
disk.addEventListener('pointerdown', e => {
  const { a, r } = angleAt(e); if (r > R_TABLE || r < 20) return;
  cancelAnimationFrame(raf);
  drag = { id: e.pointerId, last: a, moved: 0, v: 0, t: performance.now(), target: e.target.closest('.lbl') };
});
disk.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const { a } = angleAt(e); let d = a - drag.last; if (d > 180) d -= 360; if (d < -180) d += 360;
  drag.last = a; drag.moved += Math.abs(d);
  if (drag.moved > 4 && !drag.cap) { drag.cap = true; try { disk.setPointerCapture(e.pointerId); } catch (_) { } disk.classList.add('drag'); }
  if (drag.cap) {
    const now = performance.now(), dt = Math.max(8, now - drag.t);
    drag.v = drag.v * .6 + (d / dt) * .4; drag.t = now;
    setRot(rot + d);
  }
});
function endDrag(e) {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const D = drag; drag = null; disk.classList.remove('drag');
  if (!D.cap) { if (D.target) turnToIndex(+D.target.dataset.i); return; }
  const coast = Math.max(-140, Math.min(140, D.v * 260));
  const target = Math.round((rot + coast) / STEP) * STEP;
  spinTo(target, Math.min(1100, 420 + Math.abs(target - rot) * 4));
}
disk.addEventListener('pointerup', endDrag);
disk.addEventListener('pointercancel', endDrag);
setRot(0); paintSeat(0, false);

/* adding a dish */
function refreshPluses() { $$('.plus', seat).forEach(b => { const q = qtyOf(b.dataset.add); b.classList.toggle('has', !!q); $('i', b).textContent = q || ''; }); }
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (!a) return;
  const it = byId[a.dataset.add]; if (!it) return;
  order.add(it, { qty: 1 });
  refreshPluses();
  const tb = $('.tablebtn'); tb.classList.remove('bump'); void tb.offsetWidth; tb.classList.add('bump');
  UI.toast(it.name + ' is on your table');
});
order.on('change', refreshPluses);

/* smooth scrolling for in-page links only (no scroll-behavior on html) */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));

/* 4. page machinery */
const nav = $('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
