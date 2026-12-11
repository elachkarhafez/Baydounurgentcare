/* Centro Mall: the page is their building. The pin from their logo drops in, the façade plays, the floors open up. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const MARK = LOGO.parts.filter(p => p.group === 'mark');

/* 1. the opening: the pin falls onto the map and pings, the ring draws, the needle swings in like a compass and settles,
      CENTRO rises letter by letter, "All About You" writes itself, then a light sweep and the sign flies to the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Centro Mall, All About You', glow: false, strokeWidth: 1.1 },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  stageWidth: Math.min(innerWidth * .84, 580),
  beats: [
    { type: 'custom', at: 0, dur: .62, run: (c, b) => {
        c.pick(['edge', 'pin']).forEach(x => c.animate(x.g, [
          { transform: `translateY(${-c.vb[3] * 1.4}px) scaleY(1.08)`, opacity: 0 },
          { transform: 'translateY(0) scaleY(.9)', opacity: 1, offset: .62 },
          { transform: 'translateY(-5px) scaleY(1.02)', offset: .8 },
          { transform: 'translateY(0) scaleY(1)' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.5,0,.6,1)' }));
        return b.at + b.dur; } },
    { type: 'trace', target: ['edge', 'pin'], at: .02, dur: .5 },
    { type: 'fill', target: ['edge', 'pin'], at: .38, dur: .3 },
    { type: 'custom', at: .4, dur: .9, run: (c, b) => {      // the map ping under the tip
        const svg = c.S.svg || sign.querySelector('svg'), tip = [23.5, 57];
        for (let k = 0; k < 2; k++) {
          const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
          e.setAttribute('cx', tip[0]); e.setAttribute('cy', tip[1]); e.setAttribute('rx', 4); e.setAttribute('ry', 1.4);
          e.setAttribute('fill', 'none'); e.setAttribute('stroke', k ? '#1675A9' : '#A71A14'); e.setAttribute('stroke-width', .9);
          e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
          svg.appendChild(e); c.temp(e);
          c.animate(e, [{ transform: 'scale(.3)', opacity: .95 }, { transform: 'scale(5.5)', opacity: 0 }], { at: b.at + k * .2, dur: .75, ease: 'cubic-bezier(.2,.7,.3,1)' });
        }
        return b.at + b.dur; } },
    { type: 'trace', target: 'ring', at: .5, dur: .4 },
    { type: 'fill', target: 'ring', at: .78, dur: .25 },
    { type: 'custom', at: .72, dur: .7, run: (c, b) => {     // needle swings round the ring and settles
        c.pick('needle').forEach(x => {
          x.g.style.transformBox = 'view-box'; x.g.style.transformOrigin = '23px 29px';
          c.animate(x.g, [{ transform: 'rotate(-150deg)', opacity: 0 }, { transform: 'rotate(18deg)', opacity: 1, offset: .65 }, { transform: 'rotate(-6deg)', offset: .85 }, { transform: 'rotate(0deg)' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.6,.3,1)' });
        });
        return b.at + b.dur; } },
    { type: 'fill', target: 'needle', at: .78, dur: .2 },
    { type: 'fill', target: 'word', at: .95, dur: .2, stagger: .055 },
    { type: 'rise', target: 'word', at: .95, dur: .42, stagger: .055, dy: 14 },
    { type: 'custom', at: 0, dur: 1.3, run: (c, b) => {     // the script waits off until its own beat
        c.pick('tag').forEach(x => c.animate(x.g, [{ opacity: 0 }, { opacity: 0, offset: .97 }, { opacity: 1 }], { at: 0, dur: 1.3, ease: 'linear' }));
        return 1.3; } },
    { type: 'trace', target: 'tag', at: 1.28, dur: .38, stagger: .045, order: 'x' },
    { type: 'fill', target: 'tag', at: 1.5, dur: .22, stagger: .035, order: 'x' },
    { type: 'sweep', at: 1.55, dur: .45 }
  ]
});

/* 2. links that render from CONFIG */
const wa = (t = 'Hi Centro Mall, ') => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
$$('[data-wa]').forEach(a => { a.href = wa(); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-call]').forEach(a => a.href = 'tel:' + C.landline);
$$('[data-screen]').forEach(a => a.href = 'tel:+' + C.screenLine);
$$('[data-maps]').forEach(a => { a.href = C.maps; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-ios]').forEach(a => a.href = C.ios);
$$('[data-android]').forEach(a => a.href = C.android);
$('#soc').innerHTML = C.socials.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('');

/* 3. headings rise word by word */
$$('[data-split]').forEach(h => {
  let i = 0;
  h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w"><span style="--i:${i++}">${esc(w)}</span></span>`).join(' ');
});
UI.reveal('[data-reveal], [data-split]');

/* 4. the hero film: five real nights of the LED façade, each holding about six seconds */
(() => {
  const imgs = $$('#slides img'), ticks = $$('#ticks i'), HOLD = 6000;
  if (imgs.length < 2) return;
  let i = 0, timer = 0, visible = true;
  const show = n => {
    imgs[i].classList.remove('on'); i = n % imgs.length;
    imgs[i].classList.remove('on'); void imgs[i].offsetWidth; imgs[i].classList.add('on');
    ticks.forEach((t, k) => { t.classList.toggle('done', k < i); t.classList.remove('run'); });
    if (ticks[i]) { void ticks[i].offsetWidth; ticks[i].style.setProperty('--dur', HOLD + 'ms'); ticks[i].classList.add('run'); }
  };
  const loop = () => { clearTimeout(timer); if (!visible || document.hidden) return; timer = setTimeout(() => { show(i + 1); loop(); }, HOLD); };
  if (RM()) { ticks.forEach(t => t.classList.add('done')); return; }
  show(0);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; loop(); }).observe($('.hero'));
  document.addEventListener('visibilitychange', loop);
})();

/* 5. the floors: the signature. A drawn stack of the five levels; the logo's own pin drops where the shop is. */
const S = C.stores.map(([name, floor, cat, label, hours, phone]) => ({ name, floor, cat, label, hours, phone }));
const FLOORS = C.floors.map(([id, name, desc]) => ({ id, name, desc }));
const NS = 'http://www.w3.org/2000/svg';
const W = 138, H = 34, T = 9, CX = 214, GAP = 58, TOP = 52, COMPACT = 16;
const stack = $('#stack');
stack.setAttribute('viewBox', '0 0 400 352');
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const spot = (name, k) => { // a stable spot on the floor plate for each shop
  const u = .14 + .72 * hash(name + 'u'), v = .14 + .72 * hash(name + 'v');
  return [CX - W + u * W + v * W, -u * H + v * H];
};
let html = '<defs><linearGradient id="side" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d8dde4"/><stop offset="1" stop-color="#c3cad3"/></linearGradient></defs>';
FLOORS.forEach((f, k) => {
  html += `<g class="slab" data-f="${f.id}" role="button" tabindex="-1" aria-label="${esc(f.name)}">
    <path class="side" d="M${CX - W} 0 L${CX} ${H} L${CX + W} 0 L${CX + W} ${T} L${CX} ${H + T} L${CX - W} ${T} Z" fill="url(#side)"/>
    <path class="top edge" d="M${CX - W} 0 L${CX} ${-H} L${CX + W} 0 L${CX} ${H} Z" fill="#F7F8FA" stroke="#B9C2CD" stroke-width="1.2"/>
    <g class="dots-${f.id}"></g>
    <text x="10" y="4">${f.id}</text><text class="count" x="10" y="18"></text>
  </g>`;
});
html += `<g id="pin" style="opacity:0"><g id="pinIn">${MARK.map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('')}</g></g><ellipse id="ripple" rx="2" ry=".8" fill="none" stroke="#A71A14" stroke-width="1.6" style="opacity:0"/>`;
stack.innerHTML = html;
const slabs = $$('.slab', stack), pin = $('#pin', stack), pinIn = $('#pinIn', stack), ripple = $('#ripple', stack);
const yOf = (k, gap) => TOP + k * gap;
let state = { floor: null, cat: 'all', q: '', sel: null, showAll: false }, opened = false, touched = false;
const place = gap => slabs.forEach((g, k) => {
  const on = g.dataset.f === state.floor;
  g.style.transform = `translate(${on ? 14 : 0}px, ${yOf(k, gap) - (on ? 4 : 0)}px)`;
});
slabs.forEach((g, k) => { g.style.transform = `translate(0px, ${yOf(k, COMPACT) + 60}px)`; });

// dots: every shop on its floor, shops outside the chosen type fade back
FLOORS.forEach(f => {
  $(`.dots-${f.id}`, stack).innerHTML = S.filter(s => s.floor === f.id).map(s => { const [x, y] = spot(s.name); return `<circle class="dotp" data-n="${esc(s.name)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#1675A9"/>`; }).join('');
});

const chips = $('#chips'), ftabs = $('#ftabs'), list = $('#list'), result = $('#result'), q = $('#q');
chips.innerHTML = C.cats.map(([id, n]) => `<button type="button" class="chip" data-c="${id}" aria-pressed="${id === 'all'}">${esc(n)}</button>`).join('');
ftabs.innerHTML = FLOORS.map(f => `<button type="button" data-f="${f.id}" aria-pressed="false" aria-label="${esc(f.name)}">${f.id}</button>`).join('');

const matchCat = s => state.cat === 'all' || s.cat === state.cat;
function render() {
  slabs.forEach(g => {
    const f = g.dataset.f, n = S.filter(s => s.floor === f && matchCat(s)).length;
    g.classList.toggle('on', f === state.floor);
    g.classList.toggle('dim', !!state.floor && f !== state.floor);
    $('.count', g).textContent = n + (n === 1 ? ' place' : ' places');
    $$('.dotp', g).forEach(d => { const s = S.find(x => x.name === d.dataset.n); d.style.opacity = matchCat(s) ? 1 : .15; });
  });
  if (opened) place(GAP);
  $$('button', ftabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === state.floor));
  $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === state.cat));
  let rows;
  const term = state.q.trim().toLowerCase();
  if (term) rows = S.filter(s => s.name.toLowerCase().includes(term) || s.label.toLowerCase().includes(term));
  else if (state.floor) rows = S.filter(s => s.floor === state.floor && matchCat(s));
  else rows = S.filter(matchCat);
  const cap = state.showAll ? rows.length : 8;
  list.innerHTML = rows.length ? rows.slice(0, cap).map(s => `<li><button type="button" data-n="${esc(s.name)}"${state.sel && state.sel.name === s.name ? ' aria-current="true"' : ''}>${esc(s.name)}<span>${esc(s.label)} · ${s.floor}</span></button></li>`).join('')
    + (rows.length > cap ? `<li><button type="button" class="more" data-more>Show all ${rows.length}</button></li>` : '')
    : `<li class="none">Nothing called that in the directory. Ask the concierge on WhatsApp, <a href="${wa('Hi Centro Mall, is there a shop that sells ')}" target="_blank" rel="noopener">03 092 444</a>.</li>`;
  if (state.sel) {
    const s = state.sel, f = FLOORS.find(x => x.id === s.floor);
    result.innerHTML = `<b>${esc(s.name)}</b><span class="where">${esc(f.name)}</span><span class="meta">${esc(s.label)}${s.hours ? ' · ' + esc(s.hours) : ''}${s.phone ? ` · <a href="tel:${esc(s.phone)}">Call</a>` : ''}</span>`;
  } else if (state.floor) {
    const f = FLOORS.find(x => x.id === state.floor);
    result.innerHTML = `<b>${esc(f.name)}</b><span class="meta">${esc(f.desc)}</span>`;
  } else result.innerHTML = `<b>Five floors, P1 up to Level 2</b><span class="meta">Pick a floor or search for a shop.</span>`;
}
function dropPin(s) {
  const k = FLOORS.findIndex(f => f.id === s.floor), [x, y] = spot(s.name);
  const px = x + 14, py = yOf(k, GAP) - 4 + y, sc = .82;
  pin.setAttribute('transform', `translate(${(px - 23.5 * sc).toFixed(1)} ${(py - 57 * sc).toFixed(1)}) scale(${sc})`);
  pin.style.opacity = 1;
  ripple.setAttribute('cx', px); ripple.setAttribute('cy', py);
  if (RM()) return;
  pinIn.animate([{ transform: 'translateY(-150px)', opacity: 0 }, { transform: 'translateY(0) scaleY(.88)', opacity: 1, offset: .6 }, { transform: 'translateY(-10px)', offset: .8 }, { transform: 'translateY(0)' }], { duration: 640, easing: 'cubic-bezier(.5,0,.6,1)' });
  ripple.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(9)', opacity: 0 }], { duration: 800, delay: 380, easing: 'ease-out' });
  ripple.style.transformBox = 'fill-box'; ripple.style.transformOrigin = 'center';
}
function pick(s) { state.sel = s; state.floor = s.floor; render(); dropPin(s); }
function setFloor(f) { state.floor = f; state.sel = null; state.showAll = false; pin.style.opacity = 0; render(); }
const user = () => { touched = true; };
ftabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; user(); state.q = ''; q.value = ''; setFloor(b.dataset.f); });
stack.addEventListener('click', e => { const g = e.target.closest('.slab'); if (!g) return; user(); state.q = ''; q.value = ''; setFloor(g.dataset.f); });
chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; user(); state.cat = b.dataset.c; state.sel = null; state.showAll = false; pin.style.opacity = 0; render(); });
list.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; user();
  if (b.dataset.more !== undefined) { state.showAll = true; render(); return; }
  const s = S.find(x => x.name === b.dataset.n); if (s) { pick(s); if (innerWidth < 960) stack.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' }); }
});
q.addEventListener('input', () => { user(); state.q = q.value; state.showAll = false; const t = q.value.trim().toLowerCase(); const exact = t && S.find(s => s.name.toLowerCase().startsWith(t)); if (exact) pick(exact); else { state.sel = null; render(); } });
q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const t = q.value.trim().toLowerCase(); const s = S.find(x => x.name.toLowerCase().includes(t)); if (s) pick(s); q.blur(); } });
render();

// the floors open up when the section arrives, then the pin shows how it works once, on a real shop
new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect();
  slabs.forEach((g, k) => { g.style.transitionDelay = (RM() ? 0 : (FLOORS.length - k) * 70) + 'ms'; });
  opened = true; place(GAP);
  setTimeout(() => { slabs.forEach(g => g.style.transitionDelay = ''); if (!touched) { const demo = S.find(s => s.name === 'Koton'); if (demo) pick(demo); } }, RM() ? 0 : 900);
}, { threshold: .3 }).observe($('.stack-wrap'));

/* 6. food: who else is upstairs */
const eat = S.filter(s => s.cat === 'food' && !/Cozy/.test(s.name));
$('#eatlist').innerHTML = `<b>Also in the mall:</b> ${eat.map(s => `${esc(s.name)} (${s.floor})`).join(', ')}.`;

/* 7. services */
const I = {
  car: '<path d="M4 15h16l-1.5-5h-13zM6 15v3M18 15v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="15" r="1.2"/><circle cx="16" cy="15" r="1.2"/>',
  wifi: '<path d="M3 9a13 13 0 0 1 18 0M6 12.5a8.5 8.5 0 0 1 12 0M9 16a4 4 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="19" r="1.3"/>',
  pray: '<path d="M12 3c-3 4-5 6-5 9a5 5 0 0 0 10 0c0-3-2-5-5-9zM5 21h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  baby: '<circle cx="12" cy="7" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  wheel: '<circle cx="10" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 4v6h6l2 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="3" r="1.2"/>',
  bolt: '<path d="M13 3 6 13h5l-1 8 7-10h-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  chat: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  find: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  chair: '<path d="M7 4v9h10V4M5 13h14v3H5zM7 16v4M17 16v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  stroller: '<path d="M4 5h3l2 8h9l2-6H8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'
};
const SVC = [
  ['car', 'Free parking', 'Easy and free, every visit'],
  ['wifi', 'Free Wi-Fi', 'Any time during opening hours'],
  ['chat', 'Digital concierge', `WhatsApp <a href="${wa()}" target="_blank" rel="noopener">03 092 444</a> for shops, offers and events`],
  ['pray', 'Prayer rooms', 'On P1, separate rooms for men and women'],
  ['baby', 'Nursing room', 'A private space for mothers and babies'],
  ['stroller', 'Strollers', 'Ask at any Customer Service desk'],
  ['wheel', 'Wheelchairs', 'A dedicated wheelchair accessibility section'],
  ['bolt', 'EV charging', 'Charge your car while you shop'],
  ['bag', 'Hands-free shopping', 'Leave your bags at the desks on LG, GF or L1 and pick them up on the way out'],
  ['find', 'Lost and found', 'Report or find a misplaced item'],
  ['chair', 'Massage chairs', 'On Level 1'],
  ['money', 'OMT and Car Woosh', 'Money transfer, and a car wash on P1 while you shop']
];
$('#svc').innerHTML = SVC.map(([i, t, d], k) => `<li data-reveal style="--d:${(k % 4) * .05}s"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${I[i]}</svg><span><b>${esc(t)}</b>${d}</span></li>`).join('');
UI.reveal('#svc [data-reveal]');

/* 8. the big screen: a dot-matrix preview on a drawing of the building, scrolling the visitor's own words */
(() => {
  const cv = $('#led'), ctx = cv.getContext('2d'), input = $('#msg'), book = $('#ledbook');
  const COLS = 112, ROWS = 36, P = cv.width / COLS; cv.height = Math.round(P * ROWS);
  let color = '#FFFFFF', bits = null, bw = 0, off = 0, raf = 0, on = false, last = 0;
  const base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
  const b = base.getContext('2d'); b.fillStyle = '#0a1230'; b.fillRect(0, 0, base.width, base.height); b.fillStyle = 'rgba(161,187,221,.13)';
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { b.beginPath(); b.arc(x * P + P / 2, y * P + P / 2, P * .3, 0, 7); b.fill(); }
  function text() {
    const t = (input.value.trim() || 'CENTRO MALL').toUpperCase(), c = document.createElement('canvas'), g = c.getContext('2d');
    const fs = Math.round(ROWS * .62); g.font = `800 ${fs}px Montserrat, Arial, sans-serif`;
    bw = Math.ceil(g.measureText(t).width) + COLS; c.width = bw; c.height = ROWS;
    g.font = `800 ${fs}px Montserrat, Arial, sans-serif`; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(t, COLS * .5, ROWS / 2 + 1);
    const d = g.getImageData(0, 0, bw, ROWS).data; bits = new Uint8Array(bw * ROWS);
    for (let i = 0; i < bits.length; i++) bits[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    book.href = wa(`Hi Centro Mall, I'd like to put a message on the LED screen on the front of the mall: "${t}". Which dates are free and what does it cost?`);
  }
  function frame(ts) {
    raf = on ? requestAnimationFrame(frame) : 0;
    const dt = Math.max(0, Math.min(64, ts - (last || ts))); last = ts;
    off = (off + dt * .022) % bw;
    ctx.drawImage(base, 0, 0);
    const o = Math.floor(off);
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 0;
    for (let x = 0; x < COLS; x++) { const sx = (x + o) % bw; for (let y = 0; y < ROWS; y++) if (bits[y * bw + sx]) { ctx.globalAlpha = .28; ctx.beginPath(); ctx.arc(x * P + P / 2, y * P + P / 2, P * .62, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x * P + P / 2, y * P + P / 2, P * .36, 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }
  const still = () => { off = 0; frame(0); off = bw * .0; };
  const go = () => { if (RM()) { off = Math.max(0, COLS * .5 - COLS * .05); frame(0); return; } if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } };
  text(); still();
  (document.fonts ? document.fonts.load('800 22px Montserrat') : Promise.resolve()).then(() => { text(); go(); });
  input.addEventListener('input', () => { text(); off = 0; if (RM()) go(); });
  $$('.swatches button').forEach(btn => { btn.style.setProperty('--c', btn.dataset.c); btn.addEventListener('click', () => { color = btn.dataset.c; $$('.swatches button').forEach(x => x.setAttribute('aria-checked', x === btn)); if (RM()) go(); }); });
  $('#ledform').addEventListener('submit', e => e.preventDefault());
  new IntersectionObserver(es => { on = es[0].isIntersecting && !document.hidden; on ? go() : (cancelAnimationFrame(raf), raf = 0); }).observe(cv);
  document.addEventListener('visibilitychange', () => { on = !document.hidden && cv.getBoundingClientRect().top < innerHeight; on ? go() : (cancelAnimationFrame(raf), raf = 0); });
})();

/* 9. the Christmas clip plays only while it's on screen */
(() => {
  const v = $('#xmas'); if (!v) return;
  if (RM()) { v.controls = true; return; }
  new IntersectionObserver(es => { if (es[0].isIntersecting) { v.preload = 'auto'; v.play().catch(() => { v.controls = true; }); } else v.pause(); }, { threshold: .35 }).observe(v);
})();

/* 10. page machinery */
if (innerWidth < 960) { UI.rail($('#foodrail'), $('#fooddots')); UI.rail($('#playrail'), $('#playdots')); }
UI.bar($('.bar'), '#visit, footer');
