/* PokeNotify: the page is a restock drop, because the app exists for the seconds between a shelf filling and selling out. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM();
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const eo = t => 1 - Math.pow(1 - t, 3);
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const NS = 'http://www.w3.org/2000/svg';

/* ---------- 1. the opening: the bolt strikes and ignites ---------- */
let introDone = false; const afterIntro = [];
const whenIntroDone = fn => introDone ? fn() : afterIntro.push(fn);
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: {
    label: 'PokeNotify',
    colors: { bolt: 'url(#pnGold)', ring: 'url(#pnRed)', core: 'url(#pnDisc)', letters: '#1a0805' },
    glowColors: { bolt: '#ff7a1a', ring: '#f23a2c', core: '#ffd56b', letters: '#1a0805' },
    strokeColor: '#ffd56b', hotColor: '#fff4dc'
  },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .5, 260),
  handoff: { at: 1.62, dur: .55 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      // a jagged strike comes down from above the frame and hits the top bolt
      const [vx, vy, vw, vh] = c.vb, x0 = vx + vw * .74, y0 = vy - vh * 1.1, x1 = 778, y1 = 98;
      let pts = [[x0, y0]], n = 7;
      for (let i = 1; i < n; i++) { const t = i / n; pts.push([lerp(x0, x1, t) + (i % 2 ? 1 : -1) * vw * (.05 + .04 * Math.sin(i * 7)), lerp(y0, y1, t)]); }
      pts.push([x1, y1]);
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      const g = document.createElementNS(NS, 'g');
      [[vw * .028, '#ff7a1a', `url(#${c.S.id}h)`], [vw * .009, '#fff4dc', '']].forEach(([w, col, f]) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col); p.setAttribute('stroke-width', w.toFixed(1));
        p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('pathLength', 1); p.setAttribute('stroke-dasharray', '1 1'); if (f) p.setAttribute('filter', f);
        g.appendChild(p);
        c.animate(p, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .3 }, { strokeDashoffset: 0, opacity: .15, offset: .45 }, { strokeDashoffset: 0, opacity: 1, offset: .6 }, { strokeDashoffset: 0, opacity: 0 }], { at: 0, dur: .5, ease: 'linear' });
      });
      c.S.fx.appendChild(g); c.temp(g);
      // the flash where it lands
      const fl = document.createElementNS(NS, 'circle');
      fl.setAttribute('cx', 515); fl.setAttribute('cy', 510); fl.setAttribute('r', vw * .7); fl.setAttribute('fill', 'url(#pnFlash)');
      fl.style.transformBox = 'fill-box'; fl.style.transformOrigin = 'center';
      c.S.fx.prepend(fl); c.temp(fl);
      c.animate(fl, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: .85, transform: 'scale(.9)', offset: .25 }, { opacity: 0, transform: 'scale(1.5)' }], { at: .14, dur: .6, ease: 'ease-out' });
      return .64;
    } },
    { type: 'trace', target: 'bolt', at: .12, dur: .34, stagger: .1 },
    { type: 'ignite', target: 'bolt', at: .34, dur: .4, stagger: .08, values: [0, 1, .15, 1, .45, 1] },
    { type: 'particles', from: 'boltTop', shape: 'spark', count: 22, color: ['#ffd56b', '#fff4dc', '#ff7a1a'], at: .32, dur: .12, life: .7 },
    { type: 'particles', from: 'boltBot', shape: 'spark', count: 16, color: ['#ffd56b', '#ff4733'], at: .44, dur: .12, life: .7 },
    { type: 'pop', target: 'ring', at: .62, dur: .45, stagger: .09, from: .3, over: 1.12 },
    { type: 'pop', target: 'core', at: .84, dur: .42, from: 0, over: 1.15 },
    { type: 'rise', target: 'letters', at: .96, dur: .4, stagger: .07, dy: 40 },
    { type: 'particles', from: 'bolt', shape: 'dot', count: 26, color: ['#ff7a1a', '#ffc857', '#ff4733'], at: .5, dur: .9, angle: -90, spread: 70, speed: 220, gravity: -120, life: 1.1, size: 9, opacity: .9 },
    { type: 'sweep', at: 1.22, dur: .5 },
    { type: 'stutter', target: 'bolt', at: 1.4, dur: .26 }
  ],
  onDone: () => {
    Sign.live(sign, { toggle: false, flickerParts: 'bolt', every: 5 });
    introDone = true; afterIntro.splice(0).forEach(f => f());
  }
});

/* ---------- 2. store links: the right store for the phone in hand ---------- */
const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
$$('[data-store]').forEach(a => {
  const url = isIOS ? C.appStore : isAndroid ? C.googlePlay : '';
  if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
});

/* ---------- 3. scroll engine: one rAF per scroll, only for scenes on screen ---------- */
const scenes = [];
function scene(el, fn, mode = 'pin') { scenes.push({ el, fn, mode, last: -1 }); }
let ticking = false;
function frame() {
  ticking = false;
  const vh = innerHeight;
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -vh * .2 || r.top > vh * 1.2) continue;
    const p = s.mode === 'pin' ? clamp(-r.top / Math.max(1, r.height - vh)) : s.mode(r, vh);
    if (Math.abs(p - s.last) < .0004) continue;
    s.last = p; s.fn(p, r);
  }
}
const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', kick, { passive: true });
addEventListener('resize', () => { scenes.forEach(s => s.last = -1); kick(); });

/* ---------- 4. hero: live lock screen, alerts landing ---------- */
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function clock() {
  const d = new Date(), h = d.getHours() % 12 || 12, m = String(d.getMinutes()).padStart(2, '0');
  $('#lockTime').textContent = h + ':' + m;
  $('#lockDate').textContent = days[d.getDay()] + ', ' + months[d.getMonth()] + ' ' + d.getDate();
}
clock(); setInterval(clock, 15000);

const ALERTS = [
  ['Back in stock online', 'Elite Trainer Box · Target.com'],
  ['In stock near you', 'Booster Bundle · Walmart · 3.1 mi'],
  ['Pokémon Center queue is live', 'Drop Mode is on. Join the queue now.'],
  ['Under your price rule', 'Booster Box · Best Buy'],
  ['Preorder just opened', 'Premium Collection · GameStop'],
  ['New online drop', 'TCG bundle loaded on Costco.com']
];
const notifs = $('#notifs'), heroPhone = $('.hero-phone');
const nt = ([t, b], cls = '') => {
  const li = document.createElement('li'); li.className = 'nt ' + cls;
  li.innerHTML = `<img src="media/logo.svg" alt=""><div><p class="n-app">POKENOTIFY <i>now</i></p><p class="n-t">${UI.esc(t)}</p><p class="n-b">${UI.esc(b)}</p></div>`;
  return li;
};
let ai = 0, heroVis = true, alertT;
function pushAlert() {
  const li = nt(ALERTS[ai++ % ALERTS.length], 'in');
  notifs.prepend(li);
  [...notifs.children].forEach((n, i) => { if (i > 0) n.querySelector('.n-app i').textContent = i === 1 ? '1m ago' : i + 'm ago'; });
  const extra = [...notifs.children].slice(4);
  extra.forEach(n => { n.classList.add('out'); setTimeout(() => n.remove(), 450); });
  heroPhone.classList.remove('buzz'); void heroPhone.offsetWidth; heroPhone.classList.add('buzz');
}
function alertLoop() { clearTimeout(alertT); alertT = setTimeout(() => { if (heroVis && !document.hidden) pushAlert(); alertLoop(); }, 2600); }
if (RM) ALERTS.slice(0, 4).forEach(a => notifs.append(nt(a)));
else whenIntroDone(() => { pushAlert(); setTimeout(pushAlert, 900); alertLoop(); });

// floating alerts drift with the scroll, and the mini bar shows once the hero has gone by
const floats = $$('.float'), hero = $('.hero'), mini = $('.mini');
new IntersectionObserver(es => { heroVis = es[0].isIntersecting; }).observe(hero);
scene(hero, (p) => {
  if (!RM) floats.forEach((f, i) => { f.style.transform = `translate3d(0,${(p * (i % 2 ? -90 : -150)).toFixed(1)}px,0)`; });
  mini.classList.toggle('on', p > .82);
}, (r, vh) => clamp(-r.top / r.height));

/* embers: a few sparks rising behind the hero, paused off screen */
(function embers() {
  const cv = $('#embers'); if (RM || !cv.getContext) return;
  const cx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  let W = 0, H = 0, P = [], raf = 0, on = true;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const spawn = (y) => ({ x: Math.random() * W, y: y != null ? y : H + 10, v: 12 + Math.random() * 30, r: .6 + Math.random() * 1.6, a: Math.random() * 6.28, h: Math.random() < .5 ? '255,122,26' : Math.random() < .5 ? '255,200,87' : '242,58,44' });
  size(); P = Array.from({ length: innerWidth < 700 ? 26 : 48 }, () => spawn(Math.random() * H));
  let t0 = performance.now();
  function draw(t) {
    const dt = Math.min(.05, (t - t0) / 1000); t0 = t;
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v * dt; p.a += dt * 2; p.x += Math.sin(p.a) * .3;
      if (p.y < -10) Object.assign(p, spawn());
      const al = clamp(p.y / H) * (.55 + .45 * Math.sin(p.a * 3));
      cx.fillStyle = `rgba(${p.h},${al.toFixed(2)})`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    }
    raf = on ? requestAnimationFrame(draw) : 0;
  }
  new IntersectionObserver(es => { on = es[0].isIntersecting && !document.hidden; if (on && !raf) { t0 = performance.now(); raf = requestAnimationFrame(draw); } }).observe(cv);
  addEventListener('resize', size);
})();

/* ---------- 5. the drop: shelf, ping, alert, race ---------- */
const shelf = $('#shelf');
const BOX = {
  etb: (w, h, c1, c2) => `<rect x="0" y="${-h}" width="${w}" height="${h}" rx="3" fill="${c2}"/><rect x="0" y="${-h}" width="${w}" height="${h * .24}" rx="3" fill="${c1}"/><rect x="5" y="${-h * .7}" width="${w - 10}" height="${h * .58}" rx="2" fill="#140708" stroke="#ffc857" stroke-opacity=".55"/><use href="#bolt" x="${w / 2 - 9}" y="${-h * .58}" width="18" height="20" color="#ffc857"/><rect x="2" y="${-h + 2}" width="3" height="${h - 4}" fill="#fff" opacity=".18"/>`,
  bundle: (w, h, c1, c2) => `<rect x="0" y="${-h}" width="${w}" height="${h}" rx="3" fill="${c2}"/><path d="M0 ${-h * .62}H${w}" stroke="${c1}" stroke-width="${h * .2}"/><circle cx="${w * .74}" cy="${-h * .5}" r="${h * .3}" fill="#140708" stroke="#ffc857" stroke-opacity=".6"/><use href="#bolt" x="${w * .74 - 7}" y="${-h * .5 - 8}" width="14" height="16" color="#ffc857"/><rect x="2" y="${-h + 2}" width="3" height="${h - 4}" fill="#fff" opacity=".18"/>`,
  tin: (w, h, c1, c2) => `<rect x="0" y="${-h + 5}" width="${w}" height="${h - 5}" rx="4" fill="${c2}"/><ellipse cx="${w / 2}" cy="${-h + 5}" rx="${w / 2}" ry="5" fill="${c1}"/><rect x="0" y="${-h * .55}" width="${w}" height="4" fill="#ffc857" opacity=".6"/><use href="#bolt" x="${w / 2 - 8}" y="${-h * .45}" width="16" height="18" color="#fff4dc"/><rect x="3" y="${-h + 8}" width="3" height="${h - 12}" fill="#fff" opacity=".2"/>`
};
const COLS = [['#ff4733', '#9c1a14'], ['#ffc857', '#b06f12'], ['#ff7a1a', '#8f3a08'], ['#fff4dc', '#8a7d6b'], ['#f23a2c', '#5c0f0b']];
const ROWS = [
  { y: 112, items: [['etb', 18, 54, 70], ['bundle', 80, 62, 40], ['tin', 152, 44, 52], ['etb', 206, 54, 70], ['bundle', 270, 64, 42]] },
  { y: 224, items: [['tin', 20, 44, 52], ['etb', 74, 54, 70], ['bundle', 138, 62, 40], ['etb', 210, 54, 70], ['tin', 276, 46, 54]] }
];
let shelfHTML = `<defs><pattern id="peg" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.3" fill="#ffdca0" opacity=".09"/></pattern>
<radialGradient id="shelfGlow" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#ffc857" stop-opacity=".45"/><stop offset="1" stop-color="#ffc857" stop-opacity="0"/></radialGradient></defs>
<rect x="0" y="0" width="360" height="236" rx="10" fill="#120c10" stroke="#ffdca02e"/><rect x="0" y="0" width="360" height="236" rx="10" fill="url(#peg)"/>
<rect id="glow" x="0" y="0" width="360" height="236" fill="url(#shelfGlow)" opacity="0"/>
<g id="pings" fill="none" stroke="#ffc857"></g>`;
let bi = 0;
ROWS.forEach(row => {
  row.items.forEach(([t, x, w, h]) => {
    const [c1, c2] = COLS[(bi * 3 + 1) % COLS.length];
    shelfHTML += `<g class="bx" data-i="${bi}" transform="translate(${x} ${row.y - 6})"><g class="bxi">${BOX[t](w, h, c1, c2)}</g></g>`; bi++;
  });
  shelfHTML += `<rect x="0" y="${row.y - 6}" width="360" height="9" fill="#3a2a20"/><rect x="0" y="${row.y - 6}" width="360" height="2" fill="#ffc857" opacity=".35"/>
  <rect x="40" y="${row.y - 3}" width="26" height="7" rx="1" fill="#f23a2c"/><rect x="150" y="${row.y - 3}" width="26" height="7" rx="1" fill="#f23a2c"/><rect x="262" y="${row.y - 3}" width="26" height="7" rx="1" fill="#f23a2c"/>`;
});
shelf.innerHTML = shelfHTML;
const pings = $('#pings', shelf);
for (let i = 0; i < 3; i++) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 180); c.setAttribute('cy', 120); c.setAttribute('r', 10); c.setAttribute('stroke-width', 2); c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; pings.appendChild(c); }
const pingC = [...pings.children], glow = $('#glow', shelf);
const boxes = $$('.bx .bxi', shelf), NB = boxes.length;
const takeOrder = [3, 7, 0, 5, 9, 2, 6, 1, 8, 4];
const caps = $$('.cap'), stepN = $('#stepN'), stockN = $('#stockN'), soldout = $('#soldout');
const dPhone = $('#dropPhone'), dLock = $('.dp-lock'), dNotif = $('.dp-notif'), dApp = $('.dp-app'), dBtn = $('#dpBtn');
const laneYou = $('#laneYou'), laneThem = $('#laneThem'), laneYouT = $('#laneYouT'), laneThemT = $('#laneThemT'), dropBar = $('#dropBar');
let capI = -1;
function drop(p) {
  // captions
  const ci = p < .2 ? 0 : p < .4 ? 1 : p < .66 ? 2 : 3;
  if (ci !== capI) { capI = ci; caps.forEach((c, i) => c.classList.toggle('on', i === ci)); stepN.textContent = '0' + (ci + 1); }
  // boxes stocked one by one, then taken one by one
  let onShelf = 0;
  boxes.forEach((b, i) => {
    const e = eo(seg(p, .17 + i * .016, .23 + i * .016));
    const k = takeOrder.indexOf(i), x = seg(p, .5 + k * .033, .54 + k * .033);
    const dx = (1 - e) * 380, dy = -Math.sin(e * Math.PI) * 10 - x * 26;
    b.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
    b.style.opacity = (e > 0 ? 1 : 0) * (1 - x);
    if (e > .98 && x < .5) onShelf++;
  });
  stockN.textContent = onShelf;
  // the ping
  const pg = seg(p, .26, .46);
  pingC.forEach((c, i) => { const t = clamp(pg * 1.6 - i * .3); c.style.transform = `scale(${(1 + t * 16).toFixed(2)})`; c.style.opacity = t > 0 && t < 1 ? (1 - t) * .8 : 0; });
  glow.style.opacity = (seg(p, .22, .32) * (1 - seg(p, .5, .7)) * .9).toFixed(3);
  // the phone
  const enter = eo(seg(p, 0, .1)), nIn = eo(seg(p, .4, .44)), buzz = seg(p, .4, .48);
  const wob = buzz > 0 && buzz < 1 ? Math.sin(buzz * 40) * (1 - buzz) * 4 : 0;
  dPhone.style.transform = `translate3d(0,${((1 - enter) * 60).toFixed(1)}px,0) rotate(${wob.toFixed(2)}deg) scale(${(1 + (buzz > 0 && buzz < 1 ? .03 * (1 - buzz) : 0)).toFixed(3)})`;
  dPhone.style.opacity = (.3 + .7 * enter).toFixed(2);
  dNotif.style.opacity = nIn.toFixed(2); dNotif.style.transform = `translateY(${((1 - nIn) * -24).toFixed(1)}px)`;
  const app = eo(seg(p, .5, .55)); dApp.style.opacity = app.toFixed(2); dApp.style.transform = `scale(${(1.06 - .06 * app).toFixed(3)})`;
  dLock.style.opacity = (1 - app).toFixed(2);
  dBtn.classList.toggle('done', p >= .62);
  // the race
  const you = seg(p, .4, .62), them = seg(p, .46, .88);
  laneYou.style.transform = `scaleX(${you.toFixed(3)})`; laneThem.style.transform = `scaleX(${them.toFixed(3)})`;
  laneYouT.textContent = p < .4 ? 'Waiting' : p < .62 ? 'Alert received' : 'In your cart ✓'; laneYouT.className = p >= .62 ? 'win' : '';
  laneThemT.textContent = p < .46 ? 'Waiting' : p < .88 ? 'Refreshing…' : 'Sold out'; laneThemT.className = p >= .88 ? 'lose' : '';
  // sold out
  const so = eo(seg(p, .86, .92));
  soldout.style.opacity = so.toFixed(2); soldout.style.transform = `translate(-50%,-50%) rotate(-8deg) scale(${(1.6 - .6 * so).toFixed(3)})`;
  dropBar.style.transform = `scaleX(${p.toFixed(4)})`;
}
if (RM) drop(.7); else scene($('#drop'), drop);

/* ---------- 6. ZIP radar ---------- */
const STORES = [['Target', 2.4, -40, 'Collector report'], ['Walmart', 4.1, -160, 'Store report'], ['GameStop', 7.8, 150, 'Recent find'], ['Best Buy', 12.5, 58, 'Collector report'],
  ['Costco', 16, -118, 'Recent find'], ['Card shop', 21, 250, 'Store report'], ['Walmart', 27, 14, 'Collector report'], ['Target', 33, 160, 'Recent find'], ['GameStop', 38, -72, 'Store report'], ['Best Buy', 46, 100, 'Collector report']];
const rsvg = $('#radarSvg'), RAD = m => 16 + m * 2.66; // viewBox units for a distance in miles
let rh = '';
[10, 20, 30, 40, 50].forEach(m => { rh += `<circle r="${RAD(m)}" fill="none" stroke="#ffdca0" stroke-opacity=".1" stroke-dasharray="2 4"/><text x="${RAD(m) * .707 + 3}" y="${-RAD(m) * .707}" font-size="8" fill="#958c80" font-family="Geist,sans-serif">${m} mi</text>`; });
rh += `<circle class="rring" id="rring" r="${RAD(10)}"/>`;
STORES.forEach(([n, d, a], i) => {
  const x = Math.cos(a * Math.PI / 180) * RAD(d), y = Math.sin(a * Math.PI / 180) * RAD(d);
  rh += `<g class="rs" data-d="${d}" style="--dl:${(i * .23 % 2).toFixed(2)}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="pulse" r="7" stroke-width="1.5"/><circle class="dot" r="4.5"/><text x="${x < 0 ? -8 : 8}" y="3" text-anchor="${x < 0 ? 'end' : 'start'}">${n}</text></g>`;
});
rh += `<circle r="9" fill="#ff7a1a" opacity=".25"/><circle r="5" fill="#fff4dc" stroke="#ff7a1a" stroke-width="2.5"/><text y="22" text-anchor="middle" font-size="9" font-weight="700" fill="#fff4dc" font-family="Geist,sans-serif">Your ZIP</text>`;
rsvg.innerHTML = rh;
const radius = $('#radius'), rOut = $('#radiusOut'), rring = $('#rring'), inr = $('#inrange'), rsG = $$('.rs', rsvg);
function setRadius() {
  const m = +radius.value; rOut.textContent = m + ' mi'; rring.setAttribute('r', RAD(m));
  radius.style.setProperty('--fill', ((m - 5) / 45 * 100).toFixed(1) + '%');
  rsG.forEach(g => g.classList.toggle('on', +g.dataset.d <= m));
  const list = STORES.filter(s => s[1] <= m).sort((a, b) => a[1] - b[1]);
  inr.innerHTML = list.length ? list.slice(0, 4).map(s => `<li><span><b>${s[0]}</b> · ${s[3]}</span><span>${s[1]} mi</span></li>`).join('') + (list.length > 4 ? `<li class="none"><span>+ ${list.length - 4} more in range</span><span></span></li>` : '') : '<li class="none"><span>No reports in range yet</span><span></span></li>';
}
radius.addEventListener('input', setRadius); setRadius();

/* ---------- 7. the alert pack: cards fan out ---------- */
const ICON = {
  tcg: '<b>8+</b>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6"/></svg>',
  price: '<b>$</b>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/></svg>'
};
const CARDS = [
  ['tcg', '8+ TCGs', 'Pick from 8+ TCGs: Pokémon, One Piece, Magic, Yu-Gi-Oh, Lorcana, Dragon Ball and more.'],
  ['box', 'Product type', 'Filter by your favorite product type, from booster boxes and bundles to tins and collections.'],
  ['store', 'Retailers', 'Choose only the retailers you care about.'],
  ['price', 'Price limits', 'Set personalized price limits per item or per store.'],
  ['pin', 'ZIP + radius', 'Set your ZIP code and radius for nearby in-store alerts.'],
  ['bell', 'Your alerts', 'Control exactly which alerts you receive, and nothing else.']
];
const cardsEl = $('#cards'), fanCap = $('#fanCap'), fan = $('#fan'), packTop = $('.pack-top');
cardsEl.innerHTML = CARDS.map(([ic, lb], i) => `<button class="card" type="button" aria-pressed="false" aria-label="${UI.esc(lb)}"><span class="face front"><span><span class="no">0${i + 1} / 06</span><br><span class="lb">${UI.esc(lb)}</span></span><span class="ic">${ICON[ic]}</span></span><span class="face back"><svg><use href="#bolt"/></svg></span></button>`).join('');
const cardEls = $$('.card', cardsEl);
let sel = -1, userPicked = false, fanQ = RM ? 1 : 0;
function select(i, byUser) {
  sel = i; if (byUser) userPicked = true;
  cardEls.forEach((c, j) => { c.classList.toggle('sel', j === i); c.setAttribute('aria-pressed', j === i); });
  fanCap.textContent = CARDS[i][2];
  layoutFan(fanQ);
}
cardEls.forEach((c, i) => c.addEventListener('click', () => select(i, true)));
function layoutFan(q) {
  fanQ = q;
  const w = fan.clientWidth, cw = cardEls[0].offsetWidth, sp = Math.min((w - cw - 8) / 5, cw * .74);
  const t = eo(seg(q, .02, .24));
  packTop.style.transform = `translate(${(-t * 14).toFixed(1)}px,${(-t * 40).toFixed(1)}px) rotate(${(-t * 28).toFixed(1)}deg)`;
  packTop.style.opacity = (1 - seg(q, .18, .3)).toFixed(2);
  const two = w < 560, sp2 = Math.min((w - cw) / 2, cw * 1.16);
  cardEls.forEach((c, i) => {
    const e = eio(seg(q, .18 + i * .07, .58 + i * .07)), o = i - 2.5, col = i % 3 - 1, row = i < 3 ? 0 : 1;
    const lift = i === sel ? 22 : 0;
    const xf = two ? col * sp2 : o * sp, yf = (two ? (row ? 0 : -cw * 1.42) + Math.abs(col) * 8 : o * o * 5) - lift, rf = two ? col * 6 : o * 8;
    const x = lerp(0, xf, e), y = lerp(60, yf, e) - Math.sin(e * Math.PI) * 90, r = lerp(0, rf, e), ry = lerp(180, 0, eo(seg(e, .25, .9))), s = lerp(.62, i === sel ? 1.06 : 1, e);
    c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(3)})`;
    c.style.zIndex = i === sel ? 20 : 10 + i;
    c.style.opacity = e > 0 ? 1 : 0;
    c.tabIndex = e > .9 ? 0 : -1;
  });
}
if (RM) { layoutFan(1); select(0); }
else scene(fan, layoutFan, (r, vh) => clamp((vh * .95 - r.top) / (vh * .6)));
let fanVis = false;
new IntersectionObserver(es => { fanVis = es[0].isIntersecting; }, { threshold: .5 }).observe(fan);
setInterval(() => { if (!userPicked && fanVis && fanQ >= 1 && !document.hidden) select((sel + 1) % CARDS.length); }, 2800);
addEventListener('resize', () => layoutFan(fanQ));

/* ---------- 8. tickers, reviews, rails ---------- */
const TCGS = ['Pokémon', 'One Piece', 'Magic: The Gathering', 'Yu-Gi-Oh', 'Lorcana', 'Dragon Ball', 'Gundam', 'Riftbound', 'Palworld', 'Sports cards'];
const SHOPS = ['Walmart', 'Target', 'Costco', 'Best Buy', 'Pokémon Center', 'GameStop', 'Amazon', 'and growing every week'];
const pill = a => a.map(x => `<span><i></i>${UI.esc(x)}</span>`).join('');
$('#tk1').innerHTML = pill(TCGS) + pill(TCGS);
$('#tk2').innerHTML = pill(SHOPS) + pill(SHOPS);

const REVIEWS = [
  ['TommyG', '3 mo', 'Hit two PKC drops back-to-back last week. The pings landed before I even tabbed over to refresh. This is the edge I was missing.'],
  ['Cardflip', '5 mo', 'Costco run thanks to a single alert. Walked out with six Blooming Waters boxes. Paid for the year in one trip.'],
  ['JordanK', '6 mo', 'Pokemon Center exclusives used to ghost me every time. Now I get the heads-up early enough to actually finish checkout. Easily worth it.'],
  ['Brian R.', '7 mo', 'Walmart restocks used to be impossible. Now I hit them basically every week. The store-team breakdown is gold.'],
  ['PokeMike', '1 mo', 'Group is amazing. I received pings quicker with PokeNotify than others. Have actually been able to hit a few online drops since joining. Game Changer!!'],
  ['Dani K.', '5 mo', "Got my first Target hit ever. The store-checker flow walks you through it like you've done it a hundred times."],
  ['AnnaH', '2 mo', 'The sealed product tracker is the best part. I plan my entire collecting month around it. No more checking ten sites a day.'],
  ['KevinW', '6 mo', 'Support is real and human. Had a Whop payment hiccup, got a reply in minutes and a workaround the same day.']
];
$('#rvRail').innerHTML = REVIEWS.map(([n, t, q]) => `<figure class="rv"><div><p class="st" aria-label="5 stars">★★★★★</p><blockquote><q>${UI.esc(q)}</q></blockquote></div><figcaption class="who"><span class="av" aria-hidden="true">${UI.esc(n[0])}</span><b>${UI.esc(n)}<span>Verified member · ${t}</span></b></figcaption></figure>`).join('');
UI.rail($('#rvRail'), $('#rvDots'));
UI.rail($('#shots'), $('#shotDots'));
UI.rail($('#plans'), $('#planDots'));

/* app screens tilt in 3D as they pass through the screen (desktop) */
if (!RM && matchMedia('(min-width: 900px)').matches) {
  const ph = $$('.shot .phone');
  scene($('#shots'), p => ph.forEach((el, i) => { const o = i - 1; el.style.transform = `perspective(1200px) rotateY(${(o * (1 - p) * -18).toFixed(2)}deg) translateY(${((1 - p) * (i === 1 ? 10 : 40)).toFixed(1)}px)`; }),
    (r, vh) => clamp((vh - r.top) / (vh * .8)));
}

/* ---------- 9. video ---------- */
const vid = $('#vid'), vwrap = $('.vid');
$('#vplay').addEventListener('click', () => { vwrap.classList.add('playing'); vid.controls = true; vid.play().catch(() => { }); });
vid.addEventListener('play', () => { vwrap.classList.add('playing'); vid.controls = true; });

/* ---------- 10. closer: one more strike ---------- */
const closer = $('#get');
if (RM) closer.classList.add('hit');
else new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { closer.classList.add('hit'); io.disconnect(); } }, { threshold: .45 }).observe(closer);

/* ---------- 11. page machinery ---------- */
UI.bar($('.bar'), '#get, footer');
UI.reveal();
kick();
