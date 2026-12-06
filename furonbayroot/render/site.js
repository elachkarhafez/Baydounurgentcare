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

/* 5. the peel: tap items on, fire it, the order comes out as a ticket */
const counts = {}; C.items.forEach(it => counts[it.id] = 0);
const TOK = {
  man: '<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="#E9B970"/><circle cx="23" cy="23" r="16" fill="#C99A4F"/><g fill="#5E6B2E"><circle cx="17" cy="18" r="1.6"/><circle cx="27" cy="15" r="1.3"/><circle cx="29" cy="25" r="1.7"/><circle cx="20" cy="28" r="1.4"/><circle cx="24" cy="22" r="1.2"/><circle cx="15" cy="24" r="1.1"/><circle cx="31" cy="19" r="1"/><circle cx="25" cy="31" r="1.2"/></g><circle cx="23" cy="23" r="20" fill="none" stroke="#B98443" stroke-width="1.5"/></svg>',
  lahm: '<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="#E6B26A"/><circle cx="23" cy="23" r="16.5" fill="#9A3B22"/><g fill="#6E2414"><circle cx="17" cy="19" r="2.4"/><circle cx="28" cy="17" r="2"/><circle cx="29" cy="28" r="2.6"/><circle cx="18" cy="29" r="2.1"/><circle cx="23" cy="23" r="1.8"/></g><g fill="#D2603A"><circle cx="22" cy="15" r="1.4"/><circle cx="31" cy="22" r="1.2"/><circle cx="15" cy="24" r="1.3"/></g></svg>',
  pies: '<svg viewBox="0 0 46 46"><path d="M8 36 L23 9 L38 36 Z" fill="#E7A84A" stroke="#B9782C" stroke-width="2" stroke-linejoin="round"/><path d="M14 33 L23 17 L32 33" fill="none" stroke="#F6CB7A" stroke-width="1.6" stroke-linecap="round"/></svg>',
  titanic: '<svg viewBox="0 0 86 46"><path d="M4 23 C10 9 76 9 82 23 C76 37 10 37 4 23Z" fill="#E7B46A" stroke="#B9843F" stroke-width="1.5"/><path d="M14 15 h14 v16 h-14z" fill="#F4EBDC"/><path d="M28 14 h14 v18 h-14z" fill="#E8812E"/><path d="M42 14 h14 v18 h-14z" fill="#8A3A22"/><path d="M56 15 h14 v16 h-14z" fill="#B8202E"/></svg>',
  tray: '<svg viewBox="0 0 46 46"><rect x="4" y="10" width="38" height="28" rx="3" fill="#C9CDD3" stroke="#9399A2" stroke-width="1.5"/><g fill="#E7A84A" stroke="#B9782C" stroke-width="1"><path d="M9 33 L14 22 L19 33Z"/><path d="M20 33 L25 22 L30 33Z"/><path d="M31 33 L36 22 L41 33Z" transform="translate(-3 0)"/><circle cx="13" cy="17" r="4"/><circle cx="23" cy="17" r="4"/><circle cx="33" cy="17" r="4"/></g></svg>'
};
const picks = $('[data-picks]');
picks.innerHTML = C.items.map(it => `<li><b>${it.name}</b><small>${it.note}</small><span class="step"><button type="button" data-dec="${it.id}" aria-label="One less ${it.name}">&minus;</button><output data-n="${it.id}" aria-live="polite">0</output><button type="button" class="add" data-inc="${it.id}" aria-label="Put a ${it.name} on the peel">+</button></span></li>`).join('');
const total = () => Object.values(counts).reduce((a, b) => a + b, 0);
function paintPeel(dropId) {
  const load = $('[data-load]'), toks = [];
  C.items.forEach(it => { for (let i = 0; i < counts[it.id]; i++) toks.push(it.id); });
  const cap = 7, show = toks.slice(0, cap);
  load.innerHTML = show.map((id, i) => TOK[id].replace('<svg', `<svg class="${id === 'titanic' ? 'long' : ''}" style="animation-duration:${dropId && i === show.lastIndexOf(dropId) ? '.45s' : '0s'}"`)).join('') + (toks.length > cap ? `<span class="more">+${toks.length - cap}</span>` : '');
  $('[data-empty]').hidden = toks.length > 0;
  C.items.forEach(it => { $(`[data-n="${it.id}"]`).textContent = counts[it.id]; });
  $('[data-fire]').disabled = !toks.length;
}
picks.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (inc) { counts[inc.dataset.inc] = Math.min(20, counts[inc.dataset.inc] + 1); paintPeel(inc.dataset.inc); resetOven(); }
  if (dec && counts[dec.dataset.dec] > 0) { counts[dec.dataset.dec]--; paintPeel(); resetOven(); }
});
let when = "When it's ready";
$('[data-when]').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('[data-when] button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); when = b.textContent;
});
function message() {
  const lines = C.items.filter(it => counts[it.id]).map(it => `${counts[it.id]} x ${it.name}`);
  const name = ($('[data-name]').value || '').trim();
  return `Hi Furon Bayroot! Order from your website:\n${lines.join('\n')}\n\nPick up: ${when.toLowerCase()}${name ? '\nName: ' + name : ''}\nWhat's the total?`;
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
paintPeel();

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
