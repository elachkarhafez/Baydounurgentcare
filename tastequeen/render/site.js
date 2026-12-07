/* TasteQueen Catering. Concept: the page is a gift box packed in her home kitchen in Baabdat, because that is what they
   sell: homemade sweets boxed for your invitations and occasions, sent anywhere in Lebanon. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RMq = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, a = {}, kids) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (kids) e.innerHTML = kids; return e; };
const esc = UI.esc;
const XMAS = C.items.filter(i => i.xmas), HEALTHY = C.items.filter(i => i.healthy), byId = Object.fromEntries(C.items.map(i => [i.id, i]));

/* ---------- hero: cards dealt out of the red gift box, with sugar dust falling ---------- */
const deck = $('#deck'), cards = XMAS.map((it, i) => {
  const d = document.createElement('div'); d.className = 'card';
  d.innerHTML = `<img src="${it.photo}" width="600" height="600" alt="${esc(it.name)}" ${i > 2 ? 'loading="lazy"' : ''}>`;
  deck.appendChild(d); return d;
});
const POSE = [[0, 0, 0], [10, 8, 5], [-9, 12, -4], [4, 16, 2]];
let deckOrder = cards.map((_, i) => i), deckTimer = 0, deckBusy = false;
function layDeck() {
  deckOrder.forEach((ci, depth) => {
    const c = cards[ci], p = POSE[Math.min(depth, 3)];
    c.style.zIndex = 10 - depth; c.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg)`;
    c.style.visibility = depth > 3 ? 'hidden' : 'visible';
  });
  const it = XMAS[deckOrder[0]];
  $('#deckName').textContent = it.name; $('#deckN').textContent = (deckOrder[0] + 1) + ' / ' + XMAS.length;
}
function dealNext() {
  if (deckBusy) return; deckBusy = true;
  const top = cards[deckOrder[0]];
  top.classList.add('out');
  setTimeout(() => {
    deckOrder.push(deckOrder.shift());
    top.style.transition = 'none'; top.classList.remove('out'); layDeck(); void top.offsetWidth; top.style.transition = '';
    deckBusy = false;
  }, RMq() ? 0 : 900);
  layDeck(); // the next cards move up while the top one flies
  cards[deckOrder[0]].style.zIndex = 11;
}
layDeck();
let heroVisible = true;
new IntersectionObserver(es => es.forEach(e => { heroVisible = e.isIntersecting; })).observe(deck);
deck.addEventListener('click', () => { dealNext(); restartDeal(); });
function restartDeal() { clearInterval(deckTimer); if (!RMq()) deckTimer = setInterval(() => { if (heroVisible && !document.hidden) dealNext(); }, 2600); }

const dust = $('#dust'), dctx = dust.getContext('2d');
let grains = [], dustOn = false;
function sizeDust() {
  const r = Math.min(devicePixelRatio || 1, 2), w = deck.clientWidth, h = deck.clientHeight;
  dust.width = w * r; dust.height = h * r; dctx.setTransform(r, 0, 0, r, 0, 0);
  grains = Array.from({ length: 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, s: .6 + Math.random() * 1.6, v: 6 + Math.random() * 16, ph: Math.random() * 6.28 }));
}
function dustFrame(t) {
  if (!dustOn) return;
  if (heroVisible && !document.hidden) {
    const w = deck.clientWidth, h = deck.clientHeight; dctx.clearRect(0, 0, w, h);
    grains.forEach(g => {
      g.y += g.v / 60; g.x += Math.sin(t / 900 + g.ph) * .18;
      if (g.y > h + 4) { g.y = -4; g.x = Math.random() * w; }
      dctx.globalAlpha = .55 + .45 * Math.sin(t / 400 + g.ph) ** 2;
      dctx.fillStyle = '#fff'; dctx.beginPath(); dctx.arc(g.x, g.y, g.s, 0, 6.283); dctx.fill();
    });
  }
  requestAnimationFrame(dustFrame);
}
function startHero() {
  restartDeal();
  if (!RMq()) { sizeDust(); dustOn = true; requestAnimationFrame(dustFrame); addEventListener('resize', sizeDust); }
}

/* ---------- the December rail and the healthy pair ---------- */
$('#rail').innerHTML = XMAS.map(it => `<article class="item">
  <img src="${it.photo}" width="600" height="600" loading="lazy" alt="${esc(it.name)}, from our Instagram">
  <div class="b"><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p>
  <button type="button" class="cta add" data-add="${it.id}">Add to my box</button></div></article>`).join('');
UI.rail($('#rail'), $('#dots'));
$('#hgrid').innerHTML = HEALTHY.map(it => `<article class="hcard${it.tall ? ' tall' : ''}" data-reveal>
  <img src="${it.photo}" width="${it.tall ? 540 : 600}" height="${it.tall ? 720 : 600}" loading="lazy" alt="${esc(it.name)}, from our Instagram">
  <div class="b"><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p>
  <div class="tags">${it.id === 'dates' ? '<span>No added sugar</span><span>Lactose free</span>' : '<span>No added sugar</span>'}</div>
  <button type="button" class="cta add" data-add="${it.id}" style="margin-top:10px;min-height:36px;font-size:12.5px;padding:0 12px;background:var(--gold);color:var(--burg-2)">Add to my box</button></div></article>`).join('');

/* ---------- the box builder ---------- */
const S = { occ: 'xmas', forWho: '', qty: {}, choice: { balls: 'Dark chocolate' }, area: null, town: '', date: '', name: '' };

// occasion chips
$('#occ').innerHTML = C.occasions.map(([id, label]) => `<button type="button" class="chip" role="radio" data-occ="${id}" aria-checked="${id === S.occ}">${label}</button>`).join('');
$('#occ').addEventListener('click', e => {
  const b = e.target.closest('[data-occ]'); if (!b) return;
  S.occ = b.dataset.occ; $$('#occ .chip').forEach(c => c.setAttribute('aria-checked', c === b)); drawTag(true);
});
$('#forWho').addEventListener('input', e => { S.forWho = e.target.value.trim(); drawTag(false); });

// item rows
$('#pick').innerHTML = C.items.map(it => `<li data-id="${it.id}">
  <img src="${it.photo}" width="48" height="48" loading="lazy" alt="">
  <div class="n">${esc(it.name)}${it.choose ? `<br><select aria-label="${esc(it.name)} flavour" data-choose="${it.id}">${it.choose.map(c => `<option>${c}</option>`).join('')}</select>` : ''}</div>
  <div class="qty"><button type="button" data-q="-1" aria-label="One less ${esc(it.name)}">&minus;</button><output aria-live="polite">0</output><button type="button" data-q="1" aria-label="One more ${esc(it.name)}">+</button></div></li>`).join('');
$('#pick').addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  setQty(b.closest('li').dataset.id, (S.qty[b.closest('li').dataset.id] || 0) + +b.dataset.q);
});
$('#pick').addEventListener('change', e => { const s = e.target.closest('[data-choose]'); if (s) S.choice[s.dataset.choose] = s.value; });
function setQty(id, n) {
  n = Math.max(0, Math.min(20, n)); S.qty[id] = n;
  const li = $(`#pick li[data-id="${id}"]`); li.querySelector('output').textContent = n; li.classList.toggle('on', n > 0);
  $$(`[data-add="${id}"]`).forEach(b => { b.textContent = n ? `In your box (${n})` : 'Add to my box'; b.classList.toggle('in', n > 0); });
  unwrap(); drawThumbs(); summary();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const id = b.dataset.add; setQty(id, (S.qty[id] || 0) + 1);
  UI.toast(byId[id].name + ' is in your box. Pack the rest below.');
});

// the drawn gift box (front view): thumbs peek over the rim until the lid closes and the ribbon ties
const gb = $('#giftbox');
gb.innerHTML = `
  <defs><clipPath id="tc"><rect x="-17" y="-17" width="34" height="34" rx="6"/></clipPath></defs>
  <ellipse cx="120" cy="186" rx="92" ry="6" fill="rgba(78,7,10,.18)"/>
  <g class="thumbs" id="thumbs"></g>
  <rect x="40" y="92" width="160" height="90" rx="5" fill="#A60B0E"/>
  <rect x="40" y="92" width="160" height="10" fill="#8C090C"/>
  <path class="rib" pathLength="1" d="M120 180V92" stroke="#E5B07E" stroke-width="15" fill="none"/>
  <path class="rib" pathLength="1" d="M40 138H200" stroke="#E5B07E" stroke-width="13" fill="none"/>
  <g class="lid"><rect x="33" y="76" width="174" height="22" rx="4" fill="#660A0E"/><rect x="33" y="92" width="174" height="6" fill="rgba(0,0,0,.18)"/>
    <path class="rib rib2" pathLength="1" d="M120 76V98" stroke="#E5B07E" stroke-width="15" fill="none"/></g>
  <g class="bow"><path pathLength="1" d="M120 76C104 54 84 58 92 72C98 80 112 78 120 76Z" stroke="#E5B07E" stroke-width="5" fill="rgba(229,176,126,.55)" stroke-linejoin="round"/>
    <path pathLength="1" d="M120 76C136 54 156 58 148 72C142 80 128 78 120 76Z" stroke="#E5B07E" stroke-width="5" fill="rgba(229,176,126,.55)" stroke-linejoin="round"/>
    <path pathLength="1" d="M117 78L106 96M123 78L134 96" stroke="#E5B07E" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="120" cy="76" r="5" fill="#E5B07E"/></g>
  <g class="tagg" id="tagg"><path d="M200 104C212 100 214 112 222 118" stroke="#4a3530" stroke-width="1" fill="none"/>
    <g class="tag"><rect x="176" y="116" width="62" height="44" rx="5" fill="#FBF4EF" stroke="#E5B07E" stroke-width="1.5"/><circle cx="207" cy="122" r="2.2" fill="#4a3530"/>
    <text id="tagT" x="207" y="140" text-anchor="middle" font-family="Norican" font-size="10.5" fill="#660A0E">Merry Christmas</text>
    <text id="tagW" x="207" y="152" text-anchor="middle" font-family="Poppins" font-size="6" fill="#4a3530"></text></g></g>`;
const SLOTS = [[64, 76, -8], [97, 72, 4], [131, 74, -3], [165, 77, 7], [80, 52, 6], [114, 48, -5], [148, 52, 3], [124, 30, -2]];
function drawThumbs() {
  const ids = C.items.filter(i => S.qty[i.id]).map(i => i.id).slice(0, 7), g = $('#thumbs'), have = new Set();
  [...g.children].forEach(n => { if (!ids.includes(n.dataset.id)) n.remove(); else have.add(n.dataset.id); });
  ids.forEach((id, k) => {
    let n = g.querySelector(`[data-id="${id}"]`);
    if (!n) {
      n = el('g', { 'data-id': id, class: 'th' });
      n.innerHTML = `<g class="thi"><image href="${byId[id].photo}" x="-17" y="-17" width="34" height="34" preserveAspectRatio="xMidYMid slice" clip-path="url(#tc)"/><rect x="-17" y="-17" width="34" height="34" rx="6" fill="none" stroke="#fff" stroke-width="2"/><g class="badge"><circle cx="15" cy="-15" r="7" fill="#660A0E"/><text x="15" y="-12.4" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="8" fill="#fff"></text></g></g>`;
      g.appendChild(n);
      if (!RMq()) n.querySelector('.thi').animate([{ transform: 'translateY(40px) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.9,.25,1.3)' });
    }
    const [x, y, r] = SLOTS[k]; n.setAttribute('transform', `translate(${x} ${y}) rotate(${r})`);
    n.querySelector('.badge text').textContent = S.qty[id];
  });
}
function drawTag(swing) {
  const o = C.occasions.find(x => x[0] === S.occ);
  $('#tagT').textContent = o[2]; $('#tagW').textContent = S.forWho ? 'for ' + S.forWho.slice(0, 22) : '';
  if (swing && !RMq()) $('.tag').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0deg)' }], { duration: 900, easing: 'ease-out' });
}
function count() { return Object.values(S.qty).reduce((a, b) => a + b, 0); }
function areaText() { return S.area === 'pickup' ? 'Pick-up in Baabdat' : S.area ? 'Delivery to ' + S.area + (S.town ? ', ' + S.town : '') : ''; }
function summary() {
  const n = count(), bits = [];
  bits.push(n ? n + (n === 1 ? ' item' : ' items') : 'Your box is empty for now');
  if (S.area) bits.push(areaText()); if (S.date) bits.push(fmtDate(S.date));
  $('#sum').textContent = bits.join(' · ') + (n ? '' : '.');
}
function fmtDate(v) { const [y, m, d] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); }

// the drawn map of Lebanon
const LAND = [[35.97, 34.64], [35.93, 34.55], [35.84, 34.47], [35.79, 34.45], [35.75, 34.35], [35.66, 34.25], [35.64, 34.12], [35.61, 34.0], [35.55, 33.93], [35.47, 33.9], [35.45, 33.82], [35.37, 33.6], [35.33, 33.5], [35.24, 33.35], [35.19, 33.25], [35.1, 33.09],
  [35.3, 33.08], [35.5, 33.1], [35.57, 33.27], [35.63, 33.25], [35.8, 33.35], [35.85, 33.42], [35.98, 33.6], [36.07, 33.8], [36.25, 33.85], [36.33, 33.96], [36.4, 34.05], [36.48, 34.2], [36.6, 34.42], [36.45, 34.5], [36.35, 34.63], [36.0, 34.66]];
const P = (lon, lat) => [((lon - 35.0) * .83 * 180 + 6).toFixed(1), ((34.72 - lat) * 180 + 2).toFixed(1)];
const map = $('#map');
const hp = P(C.home[1], C.home[2]);
map.innerHTML = `<text class="sea" x="4" y="100">Mediterranean</text>
  <path class="land" d="M${LAND.map(p => P(...p).join(' ')).join('L')}Z"/>
  <path class="path" id="routeP" d="" pathLength="1"/>
  ${C.areas.map(([n, lo, la]) => { const [x, y] = P(lo, la), left = lo < 35.7 && n !== 'Akkar'; return `<g class="dot" tabindex="0" role="button" aria-label="${n}" data-area="${n}"><circle cx="${x}" cy="${y}" r="4.5"/><circle class="hit" cx="${x}" cy="${y}" r="12"/><text x="${left ? +x - 8 : +x + 8}" y="${+y + 2.6}" text-anchor="${left ? 'end' : 'start'}">${n}</text></g>`; }).join('')}
  <g class="home"><path d="M${hp[0]} ${+hp[1] - 7}l2 4.5 5 .6-3.7 3.3 1 5-4.3-2.5-4.3 2.5 1-5-3.7-3.3 5-.6z"/><text x="${+hp[0] + 8}" y="${+hp[1] - 6}">Baabdat, us</text></g>
  <circle id="car" r="3.6" fill="#E5B07E" stroke="#660A0E" stroke-width="1.2" opacity="0"/>`;
$('#area').innerHTML = `<option value="">Choose your area</option><option value="pickup">Pick up in Baabdat</option>` + C.areas.map(a => `<option>${a[0]}</option>`).join('');
function pickArea(v) {
  S.area = v || null; $('#area').value = v || '';
  $$('#map .dot').forEach(d => d.classList.toggle('on', d.dataset.area === v));
  const rp = $('#routeP'), car = $('#car');
  if (!v || v === 'pickup') {
    rp.setAttribute('d', ''); car.setAttribute('opacity', 0);
    $('#route').innerHTML = v ? 'Pick it up from us in <b>Baabdat</b>. We&rsquo;ll give you the time.' : 'Tap your area on the map.';
  } else {
    const a = C.areas.find(x => x[0] === v), [x, y] = P(a[1], a[2]), mx = (+hp[0] + +x) / 2 + (+y - +hp[1]) * .25, my = (+hp[1] + +y) / 2 - Math.abs(+x - +hp[0]) * .4 - 10;
    const d = `M${hp[0]} ${hp[1]}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x} ${y}`; rp.setAttribute('d', d);
    if (!RMq()) {
      rp.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 0' }], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      car.setAttribute('opacity', 1); car.style.offsetPath = `path('${d}')`;
      car.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    } else { rp.style.strokeDasharray = 'none'; }
    $('#route').innerHTML = `From our kitchen in Baabdat to <b>${esc(v)}</b>. We deliver all over Lebanon and tell you the fee when we confirm.`;
  }
  unwrap(); summary();
}
map.addEventListener('click', e => { const d = e.target.closest('[data-area]'); if (d) pickArea(d.dataset.area); });
map.addEventListener('keydown', e => { const d = e.target.closest('[data-area]'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickArea(d.dataset.area); } });
$('#area').addEventListener('change', e => pickArea(e.target.value));
$('#town').addEventListener('input', e => { S.town = e.target.value.trim(); summary(); });

// date and name
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut' }).format(new Date());
$('#date').min = today;
$('#date').addEventListener('change', e => { S.date = e.target.value; unwrap(); summary(); });
$('#name').addEventListener('input', e => { S.name = e.target.value.trim(); });

// tie the ribbon -> message -> hand-off
function message() {
  const o = C.occasions.find(x => x[0] === S.occ), lines = C.items.filter(i => S.qty[i.id]).map(i => `- ${S.qty[i.id]} x ${i.name}${i.choose ? ' (' + (S.choice[i.id] || i.choose[0]) + ')' : ''}`);
  return [`Hi TasteQueen! I'd like to order a box from your website.`, ``,
    `Occasion: ${o[1]} (tag: ${o[2]}${S.forWho ? ', for ' + S.forWho : ''})`, `In the box:`, ...lines, ``,
    areaText(), `Date: ${fmtDate(S.date)}`, `Name: ${S.name}`, ``, `Could you send me the price? Thank you!`].join('\n');
}
function unwrap() { gb.classList.remove('closed'); $('#send').hidden = true; }
$('#wrap').addEventListener('click', () => {
  const errs = [];
  if (!count()) errs.push('put at least one thing in the box');
  if (!S.area) errs.push('pick your area or pick-up');
  if (!S.date) errs.push('choose a date');
  if (!S.name) errs.push('add your name');
  $('#err').textContent = errs.length ? 'Almost there: ' + errs.join(', ') + '.' : '';
  if (errs.length) return;
  gb.classList.add('closed');
  const m = message(); $('#msg').textContent = m;
  $('#sendSms').href = `sms:${C.phone}?&body=${encodeURIComponent(m)}`;
  setTimeout(() => { $('#send').hidden = false; $('#send').scrollIntoView({ behavior: RMq() ? 'auto' : 'smooth', block: 'nearest' }); }, RMq() ? 0 : 1300);
  if (innerWidth < 720) $('.stage').scrollIntoView({ behavior: RMq() ? 'auto' : 'smooth', block: 'center' });
});
function copy(t) {
  try { if (navigator.clipboard && isSecureContext) { navigator.clipboard.writeText(t); return true; } } catch (e) { }
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } ta.remove(); return ok;
}
$('#sendIg').addEventListener('click', () => { copy(message()); UI.toast('Your order is copied. Paste it in our Instagram chat.', 3600); });

drawTag(false); summary();

/* ---------- page machinery ---------- */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
UI.bar($('.bar'), '#closer, footer');
UI.reveal();

/* ---------- the opening, last, so everything onDone touches already exists ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  exit: 'split',
  handoff: { at: 1.95, dur: .55 },
  beats: [
    { type: 'trace', target: 'cook', at: 0, dur: .8 },
    { type: 'fill', target: 'cook', at: .55, dur: .4 },
    { type: 'trace', target: 'steam', at: .25, dur: .5, stagger: .08, order: 'y' },
    { type: 'fill', target: 'steam', at: .7, dur: .35, stagger: .05 },
    { type: 'particles', from: 'steam1', shape: 'steam', count: 16, color: ['#B8A193', '#CDB8AA'], at: .45, dur: 1.1, life: 1.2, size: 16, speed: 150, spread: 40, opacity: .7 },
    { type: 'pop', target: 'plaque', at: .62, dur: .5, from: .86, over: 1.03 },
    { type: 'trace', target: 'word', at: .85, dur: .3, stagger: .045, order: 'x' },
    { type: 'fill', target: 'word', at: 1.05, dur: .35, stagger: .045, order: 'x' },
    { type: 'fill', target: 'holes', at: 1.1, dur: .3, stagger: 0 },
    { type: 'particles', from: 'plaque', shape: 'dot', count: 44, color: ['#FFFFFF', '#FFFFFF', '#F6DDC7'], at: 1.1, dur: .7, life: 1.2, speed: 70, gravity: 240, spread: 360, size: 13 },
    { type: 'custom', at: 1.42, dur: .5, run: (c, b) => { c.pick('crowns').forEach(x => c.animate(x.g, [{ opacity: 0, translate: '0px -240px' }, { opacity: 1, translate: '0px 16px', offset: .72 }, { opacity: 1, translate: '0px 0px' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,0,.4,1)' })); return b.at + b.dur; } },
    { type: 'particles', from: 'crown', shape: 'star', count: 12, color: ['#FFFFFF', '#E5B07E', '#FFF3DA'], at: 1.8, dur: .15, life: .7, speed: 260, gravity: 40, spread: 360, size: 16 },
    { type: 'sweep', at: 1.72, dur: .5 }
  ],
  onDone: startHero
});
