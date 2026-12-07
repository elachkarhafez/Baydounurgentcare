/* Furon Bayroot: the page is their brick oven. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

/* 1. the opening: the oven arch lays itself brick by brick and glows, the flame catches, FURON and BAYROOT stamp in
   with a puff of flour, the tagline rises, the cedar pops, a shine crosses, then the badge flies into the nav */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glass: false, hot: false, glowColors: { bricks: '#ff6a1a', fire: '#ffb020', sides: '#ff6a1a' } },
  exit: 'split',
  handoff: { at: 2.05, dur: .5 },
  beats: [
    { type: 'trace', target: 'bricks', at: 0, dur: .45, stagger: .035, order: 'x' },
    { type: 'fill', target: 'bricks', at: .28, stagger: .035, order: 'x' },
    { type: 'pop', target: 'sides', at: .5, from: .2 },
    { type: 'pop', target: 'fire', at: .38, from: .1, over: 1.25 },
    { type: 'custom', at: .6, run: (c, b) => {
      c.pick('fire').forEach(p => c.animate(p.g, [
        { transform: 'scale(1,1)' }, { transform: 'scale(.94,1.12) skewX(-4deg)' }, { transform: 'scale(1.04,.92)' },
        { transform: 'scale(.96,1.1) skewX(3deg)' }, { transform: 'scale(1,1)' }], { at: b.at, dur: 1.2, ease: 'ease-in-out' }));
      return b.at + 1.2;
    } },
    { type: 'particles', from: 'fire', shape: 'spark', count: 16, color: ['#F8BF15', '#ff8a2a', '#fff3c4'], angle: -90, spread: 70, at: .45, dur: .9 },
    { type: 'pop', target: 'furon', at: .72, from: 1.9, stagger: .07, order: 'x' },
    { type: 'particles', from: 'furon', shape: 'dot', count: 26, color: ['#ffffff', '#efe6d8'], spread: 360, speed: .5, gravity: .25, opacity: .75, at: .82, dur: .4 },
    { type: 'pop', target: 'bayroot', at: 1.08, from: 1.7, stagger: .05, order: 'x' },
    { type: 'trace', target: 'rays', at: 1.12, dur: .3 },
    { type: 'fill', target: 'rays', at: 1.3 },
    { type: 'rise', target: 'tag', at: 1.38, stagger: .025, order: 'x' },
    { type: 'pop', target: 'tree', at: 1.7, from: .2, over: 1.2 },
    { type: 'sweep', at: 1.72 }
  ]
});

/* 2. drawn brick arches, shaped like the one on their badge */
function arch(svg, cx, cy, r1, r2, bottom, n) {
  if (!svg) return;
  const P = (r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  const gap = .035, step = Math.PI / n;
  let h = '';
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI - i * step - gap / 2, a1 = Math.PI - (i + 1) * step + gap / 2;
    const [x0, y0] = P(r1, a0), [x1, y1] = P(r2, a0), [x2, y2] = P(r2, a1), [x3, y3] = P(r1, a1);
    h += `<path class="b${i % 3 === 1 ? ' hot' : ''}" d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}A${r2} ${r2} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}A${r1} ${r1} 0 0 0 ${x0.toFixed(1)} ${y0.toFixed(1)}Z"/>`;
  }
  const w = r2 - r1, rows = Math.max(1, Math.round((bottom - cy) / (w * .9))), rh = (bottom - cy) / rows;
  for (let k = 0; k < rows; k++) {
    const y = cy + 3 + k * rh;
    h += `<rect class="b${k % 2 ? ' hot' : ''}" x="${(cx - r2).toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${(rh - 5).toFixed(1)}" rx="2"/>`;
    h += `<rect class="b${k % 2 ? '' : ' hot'}" x="${(cx + r1).toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${(rh - 5).toFixed(1)}" rx="2"/>`;
  }
  svg.innerHTML = h;
}
arch($('.mouth .bricks'), 160, 160, 126, 160, 300, 11);
arch($('.ovenbricks'), 160, 193, 98, 132, 290, 9);
arch($('.closer .bricks'), 160, 170, 104, 142, 290, 9);

/* 3. embers rising out of the hero oven, only while it is on screen */
(function embers() {
  const cv = $('.embers'); if (!cv || RM()) return;
  const x = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), ps = [];
  let W = 0, H = 0, on = false, raf = 0;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const spawn = () => ({ x: W * (.3 + Math.random() * .4), y: H * (.75 + Math.random() * .2), vx: (Math.random() - .5) * .5, vy: -(.5 + Math.random() * 1.1), r: .8 + Math.random() * 1.8, life: 0, max: 90 + Math.random() * 90, c: Math.random() < .5 ? '248,191,21' : '255,120,40' });
  const tick = () => {
    x.clearRect(0, 0, W, H);
    if (ps.length < 34) ps.push(spawn());
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.life++; p.x += p.vx + Math.sin((p.life + i * 9) / 14) * .35; p.y += p.vy;
      const a = Math.max(0, 1 - p.life / p.max);
      if (a <= 0 || p.y < -10) { ps.splice(i, 1); continue; }
      x.beginPath(); x.fillStyle = `rgba(${p.c},${(a * .9).toFixed(2)})`; x.arc(p.x, p.y, p.r, 0, 6.283); x.fill();
    }
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  size(); addEventListener('resize', size);
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(cv);
})();

/* 4. their clips play only while on screen */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); p && p.catch(() => {}); } else v.pause();
}), { threshold: .25 });
$$('video').forEach(v => { if (RM()) { v.removeAttribute('autoplay'); v.pause(); return; } vio.observe(v); });
$$('[data-rail]').forEach((r, i) => UI.rail(r, $$('[data-dots]')[i]));

/* 5. the peel: the real menu (DoorDash prices) in sections, tap + to load the peel, fire it, the order comes out as a ticket */
const TOK = {
  man: '<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="#E9B970"/><circle cx="23" cy="23" r="16" fill="#C99A4F"/><g fill="#5E6B2E"><circle cx="17" cy="18" r="1.6"/><circle cx="27" cy="15" r="1.3"/><circle cx="29" cy="25" r="1.7"/><circle cx="20" cy="28" r="1.4"/><circle cx="24" cy="22" r="1.2"/><circle cx="15" cy="24" r="1.1"/><circle cx="31" cy="19" r="1"/><circle cx="25" cy="31" r="1.2"/></g><circle cx="23" cy="23" r="20" fill="none" stroke="#B98443" stroke-width="1.5"/></svg>',
  lahm: '<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="#E6B26A"/><circle cx="23" cy="23" r="16.5" fill="#9A3B22"/><g fill="#6E2414"><circle cx="17" cy="19" r="2.4"/><circle cx="28" cy="17" r="2"/><circle cx="29" cy="28" r="2.6"/><circle cx="18" cy="29" r="2.1"/><circle cx="23" cy="23" r="1.8"/></g><g fill="#D2603A"><circle cx="22" cy="15" r="1.4"/><circle cx="31" cy="22" r="1.2"/><circle cx="15" cy="24" r="1.3"/></g></svg>',
  pies: '<svg viewBox="0 0 46 46"><path d="M8 36 L23 9 L38 36 Z" fill="#E7A84A" stroke="#B9782C" stroke-width="2" stroke-linejoin="round"/><path d="M14 33 L23 17 L32 33" fill="none" stroke="#F6CB7A" stroke-width="1.6" stroke-linecap="round"/></svg>',
  titanic: '<svg viewBox="0 0 86 46"><path d="M4 23 C10 9 76 9 82 23 C76 37 10 37 4 23Z" fill="#E7B46A" stroke="#B9843F" stroke-width="1.5"/><path d="M14 15 h14 v16 h-14z" fill="#F4EBDC"/><path d="M28 14 h14 v18 h-14z" fill="#E8812E"/><path d="M42 14 h14 v18 h-14z" fill="#8A3A22"/><path d="M56 15 h14 v16 h-14z" fill="#B8202E"/></svg>',
  tray: '<svg viewBox="0 0 46 46"><rect x="4" y="10" width="38" height="28" rx="3" fill="#C9CDD3" stroke="#9399A2" stroke-width="1.5"/><g fill="#E7A84A" stroke="#B9782C" stroke-width="1"><path d="M9 33 L14 22 L19 33Z"/><path d="M20 33 L25 22 L30 33Z"/><path d="M31 33 L36 22 L41 33Z" transform="translate(-3 0)"/><circle cx="13" cy="17" r="4"/><circle cx="23" cy="17" r="4"/><circle cx="33" cy="17" r="4"/></g></svg>',
  kaak: '<svg viewBox="0 0 46 46"><ellipse cx="23" cy="25" rx="19" ry="15" fill="#C98A3E" stroke="#94602A" stroke-width="1.5"/><ellipse cx="23" cy="25" rx="8" ry="5.5" fill="#7a5530"/><g fill="#F6E7C2"><circle cx="12" cy="20" r="1"/><circle cx="17" cy="15" r="1"/><circle cx="25" cy="13" r="1"/><circle cx="33" cy="16" r="1"/><circle cx="37" cy="23" r="1"/><circle cx="33" cy="32" r="1"/><circle cx="24" cy="36" r="1"/><circle cx="14" cy="32" r="1"/><circle cx="9" cy="26" r="1"/></g></svg>',
  wrap: '<svg viewBox="0 0 46 46"><rect x="6" y="15" width="34" height="16" rx="8" fill="#EBC98E" stroke="#B98A4A" stroke-width="1.5" transform="rotate(-20 23 23)"/><path d="M10 30 l26 -10" stroke="#C99A4F" stroke-width="1.4" stroke-dasharray="3 3"/><ellipse cx="39" cy="17" rx="3" ry="7" fill="#9A3B22" transform="rotate(-20 39 17)"/><ellipse cx="39" cy="17" rx="1.6" ry="4.2" fill="#5E6B2E" transform="rotate(-20 39 17)"/></svg>',
  crois: '<svg viewBox="0 0 46 46"><path d="M5 30 C9 16 37 16 41 30 C36 26 33 25 30 26 C28 20 18 20 16 26 C13 25 10 26 5 30Z" fill="#E3A24A" stroke="#A8692A" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 26 C18 22 28 22 30 26" fill="none" stroke="#A8692A" stroke-width="1.3"/><path d="M11 27 C13 23 15 22 18 21 M35 27 C33 23 31 22 28 21" fill="none" stroke="#A8692A" stroke-width="1.2"/></svg>',
  drink: '<svg viewBox="0 0 46 46"><path d="M19 6 h8 v6 c0 3 5 5 5 11 v15 c0 2 -1 3 -3 3 h-12 c-2 0 -3 -1 -3 -3 v-15 c0 -6 5 -8 5 -11z" fill="#3a2a20" stroke="#14151a" stroke-width="1.5"/><rect x="14" y="22" width="18" height="10" fill="#C8102F"/><rect x="18" y="4" width="10" height="4" rx="1" fill="#C9CDD3"/></svg>'
};
const ITEMS = {}; C.menu.forEach(c => c.items.forEach(it => ITEMS[it.id] = it));
const counts = {};            // key: id, or id|L for a large
const sizeOf = {};            // the size each sized row is set to
const money = c => '$' + (c / 100).toFixed(2);
const keyOf = it => it.l != null && sizeOf[it.id] === 'L' ? it.id + '|L' : it.id;
const unit = k => { const [id, L] = k.split('|'), it = ITEMS[id]; return it.p == null ? null : it.p + (L ? it.l : 0); };
const label = k => { const [id, L] = k.split('|'), it = ITEMS[id]; return it.n + (it.l != null ? (L ? ' (large)' : ' (regular)') : ''); };
const picks = $('[data-picks]'), cats = $('[data-cats]');
let cat = 0;
cats.innerHTML = C.menu.map((c, i) => `<button type="button" aria-pressed="${i === 0}" data-cat="${i}">${c.name}</button>`).join('');
function row(it) {
  const k = keyOf(it), sized = it.l != null;
  const meta = it.p == null ? it.note : sized ? `${money(it.p)} · Large ${money(it.p + it.l)}` : money(it.p);
  return `<li class="${it.img ? '' : 'nopic'}">` +
    (it.img ? `<img class="th" src="${it.img}" alt="${it.n}" loading="lazy" width="72" height="72">` : '') +
    `<div class="tx"><b>${it.n}</b><small>${meta}${it.top ? ` <em>${it.top} most ordered</em>` : ''}</small>` +
    (sized ? `<span class="sz" role="group" aria-label="${it.n} size"><button type="button" data-size="${it.id}|R" aria-pressed="${sizeOf[it.id] !== 'L'}">Regular</button><button type="button" data-size="${it.id}|L" aria-pressed="${sizeOf[it.id] === 'L'}">Large</button></span>` : '') +
    `</div><span class="step"><button type="button" data-dec="${it.id}" aria-label="One less ${it.n}">&minus;</button><output data-n="${it.id}" aria-live="polite">${counts[k] || 0}</output><button type="button" class="add" data-inc="${it.id}" aria-label="Put a ${it.n} on the peel">+</button></span></li>`;
}
function paintList() {
  picks.innerHTML = C.menu[cat].items.map(row).join('');
  $$('[data-cat]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cat === cat)));
}
cats.addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  cat = +b.dataset.cat; paintList();
  cats.scrollTo({ left: b.offsetLeft - (cats.clientWidth - b.offsetWidth) / 2, behavior: RM() ? 'auto' : 'smooth' });
});
const total = () => Object.values(counts).reduce((a, b) => a + b, 0);
const sumOf = () => Object.keys(counts).reduce((a, k) => a + (unit(k) || 0) * counts[k], 0);
function paintPeel(dropKey) {
  const load = $('[data-load]'), toks = [];
  Object.keys(counts).forEach(k => { for (let i = 0; i < counts[k]; i++) toks.push(k); });
  const cap = 7, show = toks.slice(0, cap);
  load.innerHTML = show.map((k, i) => { const t = ITEMS[k.split('|')[0]].tok; return TOK[t].replace('<svg', `<svg class="${t === 'titanic' ? 'long' : ''}" style="animation-duration:${dropKey && i === show.lastIndexOf(dropKey) ? '.45s' : '0s'}"`); }).join('') + (toks.length > cap ? `<span class="more">+${toks.length - cap}</span>` : '');
  $('[data-empty]').hidden = toks.length > 0;
  $$('[data-n]').forEach(o => { o.textContent = counts[keyOf(ITEMS[o.dataset.n])] || 0; });
  const n = total(), sum = sumOf();
  $('[data-sum]').textContent = n ? `${n} on the peel${sum ? ' · ' + money(sum) : ''}` : 'Nothing on the peel yet';
  $('[data-fire]').disabled = !n;
}
picks.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), sz = e.target.closest('[data-size]');
  if (sz) { const [id, s] = sz.dataset.size.split('|'); sizeOf[id] = s; sz.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === sz))); paintPeel(); return; }
  if (inc) { const k = keyOf(ITEMS[inc.dataset.inc]); counts[k] = Math.min(20, (counts[k] || 0) + 1); paintPeel(k); resetOven(); }
  if (dec) { const k = keyOf(ITEMS[dec.dataset.dec]); if (counts[k] > 0) { if (!--counts[k]) delete counts[k]; paintPeel(); resetOven(); } }
});
let when = "When it's ready";
$('[data-when]').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('[data-when] button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); when = b.textContent;
});
function message() {
  const keys = Object.keys(counts);
  const lines = keys.map(k => `${counts[k]} x ${label(k)}${unit(k) != null ? ' ' + money(unit(k) * counts[k]) : ''}`);
  const sum = sumOf(), ask = keys.some(k => unit(k) == null);
  const name = ($('[data-name]').value || '').trim();
  return `Hi Furon Bayroot! Order from your website:\n${lines.join('\n')}\n\n${sum ? `Menu total ${money(sum)}${ask ? ' plus the specials' : ''}\n` : ''}Pick up: ${when.toLowerCase()}${name ? '\nName: ' + name : ''}\nCan you confirm the total?`;
}
const oven = $('.oven'), ticket = $('[data-ticket]');
function resetOven() { if (oven.classList.contains('fired')) { oven.classList.remove('fired', 'roar'); } ticket.hidden = true; }
$('[data-fire]').addEventListener('click', () => {
  if (!total()) return;
  const msg = message();
  $('[data-msg]').textContent = msg;
  $('[data-sms]').href = 'sms:' + C.phone + '?&body=' + encodeURIComponent(msg);
  const show = () => { ticket.hidden = false; ticket.style.animation = 'none'; void ticket.offsetWidth; ticket.style.animation = ''; ticket.focus({ preventScroll: true }); ticket.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' }); };
  if (RM()) { show(); return; }
  oven.scrollIntoView({ behavior: 'smooth', block: 'center' });
  oven.classList.add('fired', 'roar');
  setTimeout(() => oven.classList.remove('roar'), 1500);
  setTimeout(show, 1250);
});
$('[data-ig]').addEventListener('click', () => {
  const t = $('[data-msg]').textContent;
  try { navigator.clipboard.writeText(t); UI.toast('Order copied. Paste it in the chat.'); } catch (e) { }
});
$$('[data-dir]').forEach(a => a.href = C.maps);
paintList();
paintPeel();

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
