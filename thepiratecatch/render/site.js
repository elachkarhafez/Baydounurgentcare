/* The Pirate Catch: the page is their table, because everything they serve comes in a bucket and every post tells you to
   bring your crew. The one idea: seat your crew around a drawn table covered in their blue-and-white paper, hand each
   person a bucket, and send the order to us as a DM (they say "DM to order"), a text or a call. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = () => UI.RM ? UI.RM() : matchMedia('(prefers-reduced-motion: reduce)').matches;
const ITEMS = Object.fromEntries(C.menu.map(m => [m.id, m]));
const money = v => '$' + v;
/* state first: the intro's onDone fires straight away when the intro is skipped */
/* a jump (anchor link, scrollbar drag, restore) moves far in one step: nothing animates in then, it is just there */
let lastY = scrollY, jump = performance.now();
addEventListener('scroll', () => { const d = Math.abs(scrollY - lastY); lastY = scrollY; if (d > innerHeight * .5) jump = performance.now(); }, { passive: true });
const T = { n: 4, cur: 'shrimp', seats: ['shrimp', 'shrimp', 'veggie', 'wings'], shown: false, introDone: false };

/* 0. the badge: their avatar is the lettering inside a blue circle, so a circle part goes under the traced letters */
(() => {
  const cx = 304, cy = 250, r = 372;
  LOGO.parts.forEach(p => { p.fill = '#FFFFFF'; });
  LOGO.parts.unshift({ id: 'badge', group: 'badge', fill: '#1E76B5', bbox: [cx - r, cy - r, cx + r, cy + r],
    d: `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z` });
  LOGO.viewBox = [cx - r - 6, cy - r - 6, 2 * r + 12, 2 * r + 12];
})();

/* 1. the opening, one eased timeline (about 2.4 s): a fishing line drops in with its hook and snags the badge, the ring
   draws, the sea washes up inside it and settles as the logo blue, THE / PIRATE / CATCH rise line by line with bubbles and
   a splash off the crest, a light sweeps across, the line reels out and the badge flies into the hero */
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, a, par) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (par) par.appendChild(n); return n; };
const sign = $('#sign');
const ease = 'cubic-bezier(.2,.7,.2,1)';
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 10, strokeColor: '#7CDEFB' },
  exit: 'split',
  handoff: { at: 1.86, dur: .5 },
  stageWidth: Math.min(innerWidth * .74, 360),
  beats: [
    { type: 'custom', at: 0, run: (c) => { // the line and the hook come down, snag the badge, and later reel out
      const [x, y, w] = c.vb, cx = x + w / 2, top = y + 14;
      const g = mk('g', {}, c.svg); c.temp(g);
      const line = mk('path', { d: `M${cx} ${y - 900}V${top - 40}`, stroke: '#EAF6FC', 'stroke-width': 4, fill: 'none', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g);
      const hook = mk('path', { d: `M${cx} ${top - 44}v48a26 26 0 1 1 -52 0l14 -14`, stroke: '#EAF6FC', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g);
      c.animate(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: 0, dur: .42, ease: 'cubic-bezier(.3,0,.2,1)' });
      c.animate(hook, [{ translate: '0px -900px', opacity: 0 }, { translate: '0px 0px', opacity: 1 }], { at: 0, dur: .42, ease: 'cubic-bezier(.3,0,.2,1)' });
      c.animate(hook, [{ rotate: '0deg' }, { rotate: '-14deg', offset: .35 }, { rotate: '8deg', offset: .7 }, { rotate: '0deg' }], { at: .42, dur: .7, ease: 'ease-out' }).effect.target.style.transformOrigin = `${cx}px ${top - 44}px`;
      c.animate(g, [{ translate: '0px 0px' }, { translate: '0px -1100px' }], { at: 1.62, dur: .42, ease: 'cubic-bezier(.6,0,.4,1)' });
      // the badge gives a little when the hook snags it, then lifts as the line reels in
      c.pick('badge').forEach(p => c.animate(p.g, [{ translate: '0px 0px' }, { translate: '0px 26px', offset: .3 }, { translate: '0px -8px', offset: .65 }, { translate: '0px 0px' }], { at: .4, dur: .62, ease: 'ease-in-out' }));
      return 2.04;
    } },
    { type: 'trace', target: 'badge', at: .22, dur: .5, ease: 'cubic-bezier(.5,0,.2,1)' },
    { type: 'custom', at: .5, run: (c, b) => { // the sea washes up inside the ring
      const P = c.S.parts.badge, [x, y, w] = c.vb, r = w / 2 - 6, cx = x + w / 2, cy = y + w / 2;
      const clip = mk('clipPath', { id: 'pcwash' }, c.svg.querySelector('defs') || mk('defs', {}, c.svg));
      mk('circle', { cx, cy, r: r - 2 }, clip); c.temp(clip);
      const g = mk('g', { 'clip-path': 'url(#pcwash)' }); P.g.after(g); c.temp(g);
      const wave = (amp, col, dy) => {
        let d = `M${x - w} ${cy}`;
        for (let i = 0; i < 12; i++) d += `q${w / 8} ${i % 2 ? amp : -amp} ${w / 4} 0`;
        return mk('path', { d: d + `V${y + w * 2}H${x - w}Z`, fill: col, transform: `translate(0 ${dy})` }, g);
      };
      const back = wave(34, '#7CDEFB', -18), front = wave(28, '#1E76B5', 0);
      c.animate(back, [{ translate: `0px ${w * .62}px` }, { translate: `${-w * .5}px ${-w * .62}px` }], { at: b.at, dur: .62, ease: 'cubic-bezier(.3,.1,.2,1)' });
      c.animate(front, [{ translate: `${-w * .25}px ${w * .66}px` }, { translate: `${w * .25}px ${-w * .58}px` }], { at: b.at + .04, dur: .62, ease: 'cubic-bezier(.3,.1,.2,1)' });
      c.animate(g, [{ opacity: 1 }, { opacity: 0 }], { at: b.at + .62, dur: .2, ease: 'linear' });
      return b.at + .82;
    } },
    { type: 'fill', target: 'badge', at: 1.02, dur: .22 },
    { type: 'particles', from: 'badge', shape: 'bubble', count: 14, color: ['#ffffff', '#7CDEFB'], angle: -90, spread: 70, speed: 900, gravity: -200, size: 26, life: .8, at: .62, dur: .3, opacity: .9, seed: 4 },
    { type: 'rise', target: 'line0', order: 'x', at: .86, dur: .44, stagger: .05, dy: 120 },
    { type: 'rise', target: 'line1', order: 'x', at: .96, dur: .46, stagger: .045, dy: 150 },
    { type: 'rise', target: 'line2', order: 'x', at: 1.1, dur: .46, stagger: .045, dy: 150 },
    { type: 'rise', target: 'line3', order: 'x', at: 1.32, dur: .3, stagger: .012, dy: 40 },
    { type: 'particles', from: [304, 560], shape: 'dot', count: 18, color: ['#ffffff', '#7CDEFB', '#EAF6FC'], angle: -90, spread: 120, speed: 1500, gravity: 2600, size: 16, life: .7, at: 1.08, dur: .1, seed: 9 },
    { type: 'sweep', at: 1.46, dur: .4 }
  ],
  onDone: () => { T.introDone = true; }
});

/* 2. the hand-off: no WhatsApp is public, so the order goes as a DM (copied first), a text or a call */
const ocfg = {
  key: 'thepiratecatch', name: C.name, currency: C.currency, items: C.menu,
  channels: { ig: C.ig, sms: C.phone, tel: C.phone },
  greeting: 'Hi Pirate Catch! Our order from your website:',
  steps: [
    { id: 'details', title: 'Who is it for', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
      { name: 'how', label: 'How', type: 'choice', options: ['Eat at The Backyard', 'Pick up'], required: true }] },
    { id: 'when', title: 'When', fields: [
      { name: 'day', label: 'Day', type: 'choice', options: ['Today', 'Tomorrow', 'Another day'], required: true },
      { name: 'date', label: 'Date', type: 'date', showIf: { day: 'Another day' }, required: true },
      { name: 'time', label: 'Around what time', placeholder: '8:30 PM', required: true },
      { name: 'note', label: 'Anything else (sauces, allergies)', msgLabel: 'Note', type: 'textarea' }] },
    { id: 'review', title: 'Send it to us', review: true }]
};
const order = Order.create(ocfg);
const sheet = Order.ui(order, { open: '[data-bag-none]', channels: ['ig', 'sms', 'tel'], primary: 'ig',
  labels: { ig: 'Copy it and DM us on Instagram', sms: 'Send it as a text', tel: 'Call 71 988 768 instead' }, bagTitle: 'Your table' });

/* 3. the buckets rail: their own ad photos, whole */
$('#brail').innerHTML = C.menu.map(m => `<article class="bcard">
  <img src="${m.photo}" width="${m.w}" height="${m.h}" loading="lazy" alt="${esc(m.name)}, from our post">
  <div class="bc"><h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p>
  <div class="row"><span class="pr">${money(m.price)}</span><button type="button" data-give="${m.id}">Add to the table</button></div></div></article>`).join('');
UI.rail($('#brail'), $('#bdots'));
UI.rail($('#rrail'), $('#rdots'));

/* 4. the table */
const svg = $('#tbl');
const COL = {
  shrimp: s => `<path d="M-9 -3c-4-8 6-10 6-3M1 -4c-1-9 10-8 6-1M-3 -7c2-6 9-4 6 1" stroke="#F0843A" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="-11" cy="-1" r="2.2" fill="#F5C83A"/><circle cx="10" cy="-1" r="2.2" fill="#F5C83A"/>`,
  mongolian: s => `<circle cx="-7" cy="-3" r="4.2" fill="#6B3A1E"/><circle cx="2" cy="-5" r="4.6" fill="#7A4322"/><circle cx="9" cy="-2" r="3.6" fill="#5E3219"/><circle cx="-2" cy="-1" r="3" fill="#4C8B2B"/><circle cx="6" cy="-7" r="2.4" fill="#4C8B2B"/>`,
  veggie: s => `<circle cx="-8" cy="-3" r="3.6" fill="#5DA03A"/><rect x="-3" y="-8" width="5" height="9" rx="2.4" fill="#F2C230"/><circle cx="6" cy="-4" r="3.4" fill="#D9452B"/><circle cx="10" cy="-1" r="2.6" fill="#5DA03A"/><circle cx="0" cy="-1" r="2.2" fill="#E8D7A8"/>`,
  wings: s => `<path d="M-4 -10l2 10M1 -11l1 11M6 -9l-2 9" stroke="#F2B33D" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="-7" cy="-2" rx="5" ry="3.6" fill="#5A2412"/><ellipse cx="7" cy="-2" rx="5" ry="3.6" fill="#6A2C15"/>`
};
const pail = id => `<g><path d="M-15 -1C-15 -19 15 -19 15 -1" stroke="#C9D3DC" stroke-width="2" fill="none"/>${COL[id]()}<path d="M-15 0L-11 20H11L15 0Z" fill="url(#tin)"/><ellipse cx="0" cy="0" rx="15" ry="4" fill="none" stroke="#E8EEF3" stroke-width="2"/></g>`;
const brush = 'M40 92c40-22 70 10 110-6s70-24 120 0 50 18 60 10M28 142c50-10 80 18 130 4s90-20 140 6M36 196c60 14 90-14 140-4s80 20 130-6M70 236c40 12 80-8 120 2s60 10 90-4M60 60c30 10 60-10 100 0s70 6 120-6';
svg.innerHTML = `<defs><linearGradient id="tin" x1="0" x2="1"><stop offset="0" stop-color="#7E8B99"/><stop offset=".45" stop-color="#EEF3F7"/><stop offset="1" stop-color="#8D99A6"/></linearGradient>
  <clipPath id="tclip"><ellipse cx="180" cy="150" rx="146" ry="98"/></clipPath></defs>
  <ellipse cx="180" cy="160" rx="150" ry="102" fill="rgba(0,0,0,.28)"/>
  <ellipse cx="180" cy="150" rx="150" ry="102" fill="#5C3A22"/>
  <ellipse cx="180" cy="150" rx="146" ry="98" fill="#fff"/>
  <g clip-path="url(#tclip)"><path d="${brush}" stroke="#1E76B5" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
  </g>
  <g id="seats"></g>`;
const seatsG = $('#seats', svg);
const pos = (i, n, rx, ry) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [180 + rx * Math.cos(a), 150 + ry * Math.sin(a), a]; };
function drawSeats(animateIdx = []) {
  const n = T.n, sc = n > 8 ? 1 : n > 6 ? 1.2 : 1.5;
  seatsG.innerHTML = T.seats.map((id, i) => {
    const [cx, cy, a] = pos(i, n, 172, 128), [bx, by] = pos(i, n, n > 6 ? 104 : n > 2 ? 92 : 70, n > 6 ? 60 : n > 2 ? 52 : 40), deg = a * 180 / Math.PI + 90, it = ITEMS[id];
    return `<g class="seat" data-i="${i}" tabindex="0" role="button" aria-label="Seat ${i + 1}: ${esc(it.name)}. Tap to give them the ${esc(ITEMS[T.cur].name)}">
      <rect class="chair" x="-16" y="-11" width="32" height="22" rx="8" fill="#164A8A" stroke="#2F6FB5" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg.toFixed(1)})"/><text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" fill="#7CDEFB" style="font:800 11px 'Plus Jakarta Sans'" text-anchor="middle">${i + 1}</text>
      <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${24 * sc}" fill="transparent"/>
      <g transform="translate(${bx.toFixed(1)} ${(by + 4).toFixed(1)}) scale(${sc})"><g class="bk">${pail(id)}</g></g></g>`;
  }).join('');
  if (!RM()) animateIdx.forEach((i, k) => {
    const bk = seatsG.querySelector(`[data-i="${i}"] .bk`);
    bk && bk.animate([{ translate: '0 -34px', scale: .5, opacity: 0 }, { translate: '0 2px', scale: 1.08, opacity: 1, offset: .65 }, { translate: '0 0', scale: 1, opacity: 1 }],
      { duration: 380, delay: k * 55, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'backwards' });
  });
  tally();
}
function tally() {
  const cnt = {}; T.seats.forEach(id => { cnt[id] = (cnt[id] || 0) + 1; });
  const total = T.seats.reduce((s, id) => s + ITEMS[id].price, 0);
  $('#crewN').textContent = T.n;
  $('#tTotal').textContent = money(total);
  $('#tLine').textContent = Object.entries(cnt).map(([id, q]) => q + ' ' + ITEMS[id].short).join(', ');
}
$('#chips').innerHTML = C.menu.map(m => `<button type="button" class="chip" role="radio" data-id="${m.id}" aria-checked="${m.id === T.cur}">
  <svg viewBox="-18 -20 36 42" aria-hidden="true">${pail(m.id)}</svg>${esc(m.short)} ${money(m.price)}</button>`).join('');
const pick = id => { T.cur = id; $$('#chips .chip').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === id))); };
$('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) pick(b.dataset.id); });
const giveSeat = i => { T.seats[i] = T.cur; drawSeats([i]); };
seatsG.addEventListener('click', e => { const s = e.target.closest('.seat'); if (s) giveSeat(+s.dataset.i); });
seatsG.addEventListener('keydown', e => { const s = e.target.closest('.seat'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); giveSeat(+s.dataset.i); requestAnimationFrame(() => { const n = seatsG.querySelector(`[data-i="${s.dataset.i}"]`); n && n.focus(); }); } });
$$('[data-crew]').forEach(b => b.addEventListener('click', () => {
  const d = +b.dataset.crew, n = Math.max(1, Math.min(12, T.n + d));
  if (n === T.n) return;
  T.n = n;
  if (d > 0) T.seats.push(T.cur); else T.seats.pop();
  drawSeats(d > 0 ? [n - 1] : []);
}));
$('#same').addEventListener('click', () => { T.seats = T.seats.map(() => T.cur); drawSeats(T.seats.map((_, i) => i)); UI.toast('Everyone gets the ' + ITEMS[T.cur].name); });
// from the buckets rail: pick that bucket, add a seat for it and scroll to the table
$('#brail').addEventListener('click', e => {
  const b = e.target.closest('[data-give]'); if (!b) return;
  pick(b.dataset.give);
  if (T.n < 12) { T.n++; T.seats.push(T.cur); drawSeats([T.n - 1]); } else { T.seats[T.n - 1] = T.cur; drawSeats([T.n - 1]); }
  UI.toast(ITEMS[T.cur].name + ' is on the table');
  $('#table').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
});
$('#sendTable').addEventListener('click', e => {
  order.clear();
  const cnt = {}; T.seats.forEach(id => { cnt[id] = (cnt[id] || 0) + 1; });
  Object.entries(cnt).forEach(([id, q]) => order.add(ITEMS[id], { qty: q }));
  ocfg.greeting = `Hi Pirate Catch! A table for ${T.n} from your website:`;
  sheet.open(1, e.currentTarget);
});
drawSeats();
// the table shows how it works once: the buckets land seat by seat when it first comes on screen
new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect();
  if (performance.now() - jump > 400) drawSeats(T.seats.map((_, i) => i));
}, { threshold: .35 }).observe(svg);

/* 5. reels play only while on screen */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; if (e.isIntersecting && !RM()) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: .4 });
$$('.reel video').forEach(v => vio.observe(v));
const hv = $('.hero-vid');
if (RM()) { hv.removeAttribute('autoplay'); hv.pause(); }
new IntersectionObserver(es => { if (es[0].isIntersecting && !RM()) hv.play().catch(() => {}); else hv.pause(); }).observe(hv);

/* 6. links, bar, reveals that never hide content: only things scrolling up from below get a rise */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$('#mapsA').href = C.maps;
UI.bar($('.bar'), '#closer, footer');
if (!RM() && 'IntersectionObserver' in window) {
  // a jump (anchor link, scrollbar drag, restore) moves far in one step: nothing animates in then, it is just there
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; rio.unobserve(e.target);
    if (performance.now() - jump > 400 && e.boundingClientRect.top > innerHeight * .55) e.target.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }), { threshold: 0 });
  $$('.rv, .bcard, .reel, .board, .vlist, .closer > *').forEach(n => rio.observe(n));
}
