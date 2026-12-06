/* The Witty Bun: the badge opening, the evidence stack, the statement and van, pick a side + the order ticket. */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', RMQ = matchMedia('(prefers-reduced-motion: reduce)');
const COL = { orange: '#FC6B2A', mint: '#C5D9BE', pink: '#EBAFD1', sage: '#89BA78', green: '#015F51', cream: '#ECEDDF' };

/* their smiley set: a filled disc with a light ring, two eyes and a smile (the orange one from their reels, the rest from the highlight icons) */
function face(fill, mood, ink) {
  ink = ink || (fill === COL.mint || fill === COL.cream || fill === COL.pink ? COL.green : '#fff');
  const mouth = mood === 'grin' ? '<path d="M-10 3q10 13 20 0z" fill="' + ink + '"/>'
    : mood === 'meh' ? '<path d="M-8 7h16" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>'
    : '<path d="M-10 4q10 11 20 0" fill="none" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>';
  const eyes = mood === 'side'
    ? '<ellipse class="eye eye-l" cx="-5" cy="-6" rx="2.6" ry="3.6" fill="' + ink + '"/><ellipse class="eye eye-r" cx="9" cy="-6" rx="2.6" ry="3.6" fill="' + ink + '"/>'
    : '<ellipse class="eye eye-l" cx="-7" cy="-6" rx="2.6" ry="3.8" fill="' + ink + '"/><ellipse class="eye eye-r" cx="7" cy="-6" rx="2.6" ry="3.8" fill="' + ink + '"/>';
  return '<svg class="face" viewBox="-26 -26 52 52" aria-hidden="true"><circle r="23" fill="' + fill + '" stroke="#fff" stroke-width="2.5"/>' + eyes + mouth + '</svg>';
}

/* 1. the opening: the badge's disc pops, the ring text spins in letter by letter, The rises, Witty writes itself,
   Bun bounces in, the right-hand dot turns into their orange smiley and winks, a shine crosses, then it flies into the nav */
const sign = $('#sign');
function prepBadge(S) {
  const svg = S.svg;
  if (svg.__twb) return; svg.__twb = 1;
  svg.setAttribute('viewBox', '18 18 1164 1164');
  const disc = document.createElementNS(NS, 'circle');
  disc.setAttribute('cx', 600); disc.setAttribute('cy', 600); disc.setAttribute('r', 578);
  disc.setAttribute('fill', '#EFF1EB');
  disc.setAttribute('class', 'twb-disc');
  svg.insertBefore(disc, svg.querySelector('.pr-part'));
  const ring = document.createElementNS(NS, 'g');
  ring.setAttribute('class', 'twb-ring');
  ring.style.transformBox = 'view-box'; ring.style.transformOrigin = '600px 600px';
  svg.insertBefore(ring, svg.querySelector('.pr-part'));
  S.pick('ring').forEach(x => ring.appendChild(x.g));
  S.ring = ring; S.disc = disc;
}
const ringOrder = S => S.pick('ring').map(x => {
  const b = x.p.bbox, a = Math.atan2((b[1] + b[3]) / 2 - 600, (b[0] + b[2]) / 2 - 600) * 180 / Math.PI;
  return [((a - 160) % 360 + 360) % 360, x];
}).sort((p, q) => p[0] - q[0]).map(p => p[1]);

const BEATS = [
  { type: 'custom', at: 0, run: (c) => {
    prepBadge(c.S);
    c.animate(c.S.disc, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.07)', opacity: 1, offset: .65 }, { transform: 'scale(1)', opacity: 1 }], { at: 0, dur: .5, ease: 'cubic-bezier(.2,.8,.3,1)' });
    c.S.disc.style.transformBox = 'view-box'; c.S.disc.style.transformOrigin = '600px 600px';
    c.animate(c.S.ring, [{ transform: 'rotate(-150deg)' }, { transform: 'rotate(0deg)' }], { at: .1, dur: 1.05, ease: 'cubic-bezier(.2,.75,.25,1)' });
    ringOrder(c.S).forEach((x, k) => c.animate(x.g, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { at: .14 + k * .013, dur: .28, ease: 'cubic-bezier(.2,.9,.3,1.4)' }));
    return 1.15;
  } },
  { type: 'pop', target: 'dots', at: .62, dur: .4, stagger: .08 },
  { type: 'rise', target: 'the', at: .55, dur: .5, dy: 90 },
  { type: 'trace', target: ['W', 'itty'], at: .72, dur: .6, stagger: .12 },
  { type: 'fill', target: ['W', 'itty'], at: 1.08, dur: .3, stagger: .08 },
  { type: 'custom', at: 1.2, run: (c) => {
    const d = c.S.parts.idot;
    c.animate(d.g, [{ opacity: 0, transform: 'translateY(-160px)' }, { opacity: 1, transform: 'translateY(0)', offset: .55 }, { transform: 'translateY(-26px)', offset: .75 }, { opacity: 1, transform: 'translateY(0)' }], { at: 1.2, dur: .5, ease: 'cubic-bezier(.4,0,.6,1)' });
    return 1.7;
  } },
  { type: 'rise', target: ['B', 'un'], at: 1.18, dur: .5, stagger: .1, dy: 110 },
  { type: 'custom', at: 1.4, run: (c) => {
    const dot = c.S.parts.dotR, b = dot.p.bbox, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = '<g class="twb-sm" transform="translate(' + cx + ' ' + cy + ') scale(4.2)">' + face(COL.orange, 'smile').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>';
    c.S.fx.appendChild(g); c.temp(g);
    const inner = g.firstChild, eye = inner.querySelector('.eye-r');
    eye.style.transformBox = 'fill-box'; eye.style.transformOrigin = '50% 50%';
    c.animate(g, [{ transform: 'scale(0) rotate(-90deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(8deg)', opacity: 1, offset: .6 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { at: 1.4, dur: .42, ease: 'cubic-bezier(.2,.8,.3,1)' });
    g.style.transformBox = 'view-box'; g.style.transformOrigin = cx + 'px ' + cy + 'px';
    c.animate(eye, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)', offset: .45 }, { transform: 'scaleY(.08)', offset: .6 }, { transform: 'scaleY(1)' }], { at: 1.72, dur: .34, ease: 'ease-in-out' });
    c.animate(g, [{ opacity: 1 }, { opacity: 0 }], { at: 2.08, dur: .18 });
    c.animate(dot.g, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0)' }], { at: 1.4, dur: .15 });
    c.animate(dot.g, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], { at: 2.08, dur: .2 });
    return 2.26;
  } },
  { type: 'particles', from: 'dotR', shape: 'petal', count: 14, color: [COL.orange, COL.pink, COL.mint, COL.sage], at: 1.48, speed: 520, gravity: 600, size: 22, life: .8 },
  { type: 'sweep', at: 1.62, dur: .5 }
];

/* 2. evidence stack in the hero: the top photo slides off and goes to the back every few seconds; tap for the next */
const stack = $('#stack'), cards = $$('.ev', stack), cap = $('#evcap');
let order0 = cards.slice(), stackT = 0;
function layStack() {
  order0.forEach((el, k) => {
    const r = [-4, 5, -8, 7][k % 4];
    el.style.zIndex = String(10 - k);
    el.style.transform = k === 0 ? 'rotate(-2deg)' : 'translate(' + (k * 7) + 'px,' + (k * 5) + 'px) rotate(' + r + 'deg) scale(' + (1 - k * .03) + ')';
  });
}
function nextCard() {
  const top = order0[0];
  top.classList.add('out');
  top.style.transform = 'translate(115%,-6%) rotate(18deg)';
  cap.classList.add('swap');
  setTimeout(() => {
    order0.push(order0.shift());
    top.style.zIndex = '0';
    layStack();
    top.classList.remove('out');
    cap.textContent = order0[0].dataset.cap;
    cap.classList.remove('swap');
    playTop();
    restartStack();
  }, 520);
}
function playTop() {
  cards.forEach(el => { const v = el.querySelector('video'); if (!v) return; if (el === order0[0] && stackVis && !RMQ.matches) { try { v.currentTime = 0; } catch (e) { } const p = v.play(); p && p.catch(() => { }); } else v.pause(); });
}
layStack();
stack.addEventListener('click', () => { clearTimeout(stackT); nextCard(); });
function restartStack() {
  clearTimeout(stackT);
  if (RMQ.matches) return;
  const v = order0[0].querySelector('video'), ms = v ? Math.min(8000, Math.max(4200, (v.duration || 6) * 1000)) : 3400;
  stackT = setTimeout(function tick() { if (!document.hidden && stackVis) nextCard(); else stackT = setTimeout(tick, 1000); }, ms);
}
let stackVis = true;
new IntersectionObserver(e => { stackVis = e[0].isIntersecting; playTop(); }).observe(stack);
restartStack();

/* floating smileys behind the hero */
const fl = $('.floaters');
[[COL.orange, 'smile', '6%', '62%', 38], [COL.pink, 'grin', '84%', '58%', 34], [COL.mint, 'side', '78%', '92%', 30], [COL.sage, 'smile', '10%', '94%', 28]].forEach(([c, m, x, y, s], k) => {
  const sp = document.createElement('span');
  sp.style.cssText = 'left:' + x + ';top:' + y + ';--s:' + s + 'px;--t:' + (4 + k) + 's;--dl:-' + k + 's';
  sp.innerHTML = face(c, m); fl.appendChild(sp);
});

/* 3. the statement types itself out, then the van drives in and winks */
const type = $('#type'), full = type.dataset.text;
let typed = false;
function typeIt() {
  if (typed) return; typed = true;
  if (RMQ.matches) { type.textContent = full; return; }
  let i = 0; const caret = '<span class="caret"></span>';
  const step = () => { i = Math.min(full.length, i + 3); type.innerHTML = UI.esc(full.slice(0, i)) + caret; if (i < full.length) setTimeout(step, 18); else setTimeout(() => type.textContent = full, 900); };
  step();
}
const road = $('#road');
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  if (e.target === type) typeIt();
  if (e.target === road) { road.classList.add('go'); setTimeout(() => road.classList.add('wink'), 1900); }
  if (e.target.id === 'bubbles') e.target.classList.add('in');
  if (e.target.id === 'bigface') { e.target.classList.add('in'); setTimeout(() => e.target.querySelector('.face').classList.add('wink'), 600); }
  io.unobserve(e.target);
}), { threshold: .35 });
[type, road].forEach(n => io.observe(n));

/* 4. pick a side + the order ticket */
const sideSec = $('#side'), quip = $('#quip'), form = $('#builder'), msg = $('#msg');
const QUIPS = {
  badaro: ['Loyal. Badaro will remember this.', 'The original. Respect.', 'Back to where it all started. Cute.'],
  antelias: ["Ooh, the new place. We won't tell Badaro.", 'Matn people, we see you.', 'Antelias it is. Badaro is fine. Totally fine.']
};
const st = { branch: '', mode: 'Pickup', qty: {} };
try { const b = localStorage.getItem('twb-branch'); if (C.branches[b]) st.branch = b; } catch (e) { }
$$('.br').forEach(b => { b.querySelector('.br-face').innerHTML = face(b.dataset.branch === 'badaro' ? COL.orange : COL.pink, 'smile'); });
const picks = $('#picks'), pickCols = [COL.orange, COL.sage, COL.pink];
picks.innerHTML = C.picks.map((p, k) => '<div class="pick" data-id="' + p.id + '"><span class="pk-face">' + face(pickCols[k % 3], 'smile') + '</span><span>' + UI.esc(p.name) + '</span><span class="q"><button type="button" data-d="-1" aria-label="One less ' + UI.esc(p.name) + '">-</button><output aria-live="polite">0</output><button type="button" data-d="1" aria-label="One more ' + UI.esc(p.name) + '">+</button></span></div>').join('');
picks.addEventListener('click', e => {
  const b = e.target.closest('button[data-d]'); if (!b) return;
  const row = b.closest('.pick'), id = row.dataset.id, n = Math.max(0, Math.min(20, (st.qty[id] || 0) + +b.dataset.d));
  st.qty[id] = n; row.querySelector('output').textContent = n; row.classList.toggle('on', n > 0);
  if (n > 0 && b.dataset.d === '1') { row.classList.remove('on'); void row.offsetWidth; row.classList.add('on'); }
  render();
});
function setBranch(id, user) {
  st.branch = id;
  try { localStorage.setItem('twb-branch', id); } catch (e) { }
  $$('.br').forEach(b => {
    const on = b.dataset.branch === id;
    b.setAttribute('aria-checked', on);
    b.querySelector('.br-face').innerHTML = face(b.dataset.branch === 'badaro' ? COL.orange : COL.pink, on ? 'grin' : 'side');
    if (!on) b.querySelector('.face').classList.add('wink');
  });
  sideSec.classList.add('picked');
  if (user) {
    const q = QUIPS[id]; quip.textContent = q[Math.floor(Math.random() * q.length)];
    quip.classList.remove('pop'); void quip.offsetWidth; quip.classList.add('pop');
  } else quip.textContent = 'Last time you picked ' + C.branches[id].name + '. Still going steady?';
  render();
}
$$('.br').forEach(b => b.addEventListener('click', () => setBranch(b.dataset.branch, true)));
$$('.seg button').forEach(b => b.addEventListener('click', () => {
  st.mode = b.dataset.mode;
  $$('.seg button').forEach(x => x.setAttribute('aria-checked', x === b));
  $('#addr').hidden = st.mode !== 'Delivery';
  render();
}));
form.addEventListener('input', render);
function message() {
  const f = form.elements, br = C.branches[st.branch];
  const lines = C.picks.filter(p => st.qty[p.id] > 0).map(p => '- ' + st.qty[p.id] + ' x ' + p.name);
  const extra = f.extra.value.trim(), name = f.name.value.trim(), addr = f.address.value.trim();
  let t = 'Hi The Witty Bun! Order for your ' + (br ? br.name.toUpperCase() : '(pick a branch)') + ' branch, from your website:\n';
  t += lines.length ? lines.join('\n') + '\n' : '- (what you want)\n';
  if (extra) t += '- ' + extra + '\n';
  t += '\n' + st.mode + (st.mode === 'Delivery' ? ' to: ' + (addr || '(address)') : '') + '\n';
  t += 'When: ' + f.when.value + '\n';
  t += 'Name: ' + (name || '(your name)');
  return t;
}
const call = $('#call'), barcall = $('#barcall');
function render() {
  const br = C.branches[st.branch];
  msg.textContent = message();
  $('#tk-branch').textContent = br ? 'To: TWB ' + br.name : 'Pick a branch';
  if (br) {
    call.href = 'tel:' + br.phone; call.textContent = 'Call ' + br.name + ' ' + br.phoneLabel;
    barcall.href = 'tel:' + br.phone; barcall.textContent = 'Call ' + br.name;
  }
  const t = $('.ticket'); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
}
call.addEventListener('click', e => {
  if (!st.branch) { e.preventDefault(); $('.branches').scrollIntoView({ behavior: 'smooth', block: 'center' }); UI.toast('Pick Badaro or Antelias first'); return; }
  Order.copy(message());
});
barcall.addEventListener('click', e => { if (!st.branch) { e.preventDefault(); location.hash = 'side'; UI.toast('Pick a branch, then call it'); } });
$('#dm').addEventListener('click', () => {
  if (!st.branch) { $('.branches').scrollIntoView({ behavior: 'smooth', block: 'center' }); UI.toast('Pick Badaro or Antelias first'); return; }
  const ok = Order.copy(message());
  UI.toast(ok ? 'Order copied. Paste it in the DM.' : 'Opening our DMs');
  Order.open('https://ig.me/m/' + C.ig, true);
});
if (st.branch) setBranch(st.branch, false); else render();

/* 5. life rail, highlights, hours, closer */
UI.rail($('#rail'), $('#dots'));
const HL = [['ANTELIAS', COL.orange, 'smile'], ['MENU', COL.mint, 'grin'], ['LOYALTY CARD', COL.pink, 'smile'], ['FOODIES', COL.sage, 'grin'], ['REVIEWS', COL.orange, 'side'], ['KITCHEN', COL.mint, 'smile'], ['WITTIES', COL.pink, 'grin']];
const bub = $('#bubbles');
bub.innerHTML = HL.map(([n, c, m], i) => '<li style="--i:' + i + '"><a href="https://www.instagram.com/thewittybun/" target="_blank" rel="noopener"><span class="bub">' + face(c, m) + '</span>' + n + '</a></li>').join('');
io.observe(bub);
$('#bigface').innerHTML = face(COL.orange, 'smile');
io.observe($('#bigface'));
Hours.live(s => $$('[data-open-now]').forEach(el => {
  el.textContent = s.text;
  const p = el.parentElement; p.classList.toggle('closed', !s.open);
}), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => '<li' + (d.today ? ' aria-current="date"' : '') + '><span>' + d.day + '</span> <span>' + d.text + '</span></li>').join('');
UI.bar($('.bar'), '#closer, footer');
UI.reveal();

/* the intro last, so a skipped intro's onDone never runs before the code above */
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 5 },
  exit: 'split',
  handoff: { at: 2.12, dur: .55 },
  stageWidth: Math.min(innerWidth * .74, 400),
  beats: BEATS,
  onDone: () => prepBadge(sign.__sign)
});
