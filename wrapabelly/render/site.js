/* Wrap a Belly: the page is their tray. The logo pulls apart like a brick, their reels lead, and the tray builder ends in an order DM. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

/* 1. the opening: Wrap drops in, belly rises, then the logo pulls apart like a brick with mozzarella strands between the
   two words, snaps back, a flame flicks off the P, a shine crosses, and it flies into the sticker in the hero. */
const sign = $('#sign');
const STRANDS = [[548, 30], [640, 20], [728, 36], [850, 40], [1000, 18], [1118, 24]];
const MID = 572;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, stroke: false },
  exit: 'split',
  handoff: { at: 2.05, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      ['W', 'r', 'a1', 'P'].forEach((id, i) => c.animate(c.S.parts[id].g,
        [{ opacity: 0, translate: '0px -560px', scale: '1 1' }, { opacity: 1, translate: '0px 24px', scale: '1.06 .9', offset: .72 }, { opacity: 1, translate: '0px 0px', scale: '1 1' }],
        { at: i * .09, dur: .56, ease: 'cubic-bezier(.45,0,.55,1)' }));
      return .9;
    } },
    { type: 'pop', target: 'a2', at: .5, dur: .4, over: 1.3 },
    { type: 'rise', target: 'belly', at: .55, dur: .45, stagger: .06, dy: 300 },
    { type: 'custom', at: 1.05, run(c) {
      const at = 1.05, dur = .95, up = ['W', 'r', 'a1', 'P', 'a2'], down = ['b', 'e', 'l1', 'l2', 'y'];
      const kf = d => [{ translate: '0px 0px' }, { translate: `0px ${d}px`, offset: .42, easing: 'cubic-bezier(.2,.8,.3,1)' }, { translate: `0px ${d}px`, offset: .58, easing: 'cubic-bezier(.6,0,.4,1.6)' }, { translate: '0px 0px' }];
      up.forEach(id => c.animate(c.S.parts[id].g, kf(-150), { at, dur, ease: 'linear' }));
      down.forEach(id => c.animate(c.S.parts[id].g, kf(150), { at, dur, ease: 'linear' }));
      STRANDS.forEach(([x, w], i) => {
        const h = 400, t = MID - h / 2, b = MID + h / 2, n = w * .22;
        const d = `M${x - w} ${t} C${x - w} ${t + 40} ${x - n} ${MID - 50} ${x - n} ${MID} S${x - w} ${b - 40} ${x - w} ${b} H${x + w} C${x + w} ${b - 40} ${x + n} ${MID + 50} ${x + n} ${MID} S${x + w} ${t + 40} ${x + w} ${t} Z`;
        const g = svgEl('path', { d, fill: '#FCD873', stroke: '#EDB33C', 'stroke-width': 4, style: 'transform-box:fill-box;transform-origin:50% 50%' });
        c.S.fx.prepend(g); c.temp(g);
        c.animate(g, [{ opacity: 0, scale: '1 .1' }, { opacity: 1, scale: '1 .12', offset: .04 }, { scale: '1 1', offset: .42, easing: 'cubic-bezier(.2,.8,.3,1)' }, { scale: '.8 1.04', offset: .56 }, { opacity: 1, scale: '.4 .12', offset: .8 }, { opacity: 0, scale: '.2 .05' }],
          { at: at + i * .015, dur, ease: 'linear' });
      });
      return at + dur;
    } },
    { type: 'particles', from: [760, MID], shape: 'dot', count: 14, color: ['#FCD873', '#F9CB3A', '#fff1c2'], at: 1.62, dur: .15, spread: 160, angle: 90, speed: 300, gravity: 900, size: 16, life: .6 },
    { type: 'custom', at: 1.5, run(c) {
      const f = svgEl('g', { transform: "translate(1150 60) scale(1.7)" }), inner = svgEl('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' });
      inner.append(svgEl('path', { d: 'M0 0C-38 0-52-30-44-58-38-80-18-92-14-120-2-104 4-92 2-74 14-84 22-98 20-118 44-96 56-62 46-34 40-12 24 0 0 0Z', fill: '#ED5B28' }),
        svgEl('path', { d: 'M0-6C-18-6-26-20-22-36-18-50-6-56-4-72 6-62 12-50 8-38 16-42 20-50 20-58 30-44 32-28 26-18 20-10 12-6 0-6Z', fill: '#F9CB3A' }));
      f.append(inner); c.S.fx.append(f); c.temp(f);
      c.animate(inner, [{ opacity: 0, scale: '0 0', rotate: '0deg' }, { opacity: 1, scale: '1.25 1.35', rotate: '-8deg', offset: .3 }, { opacity: 1, scale: '.9 1', rotate: '7deg', offset: .55 }, { opacity: 1, scale: '1.05 1.12', rotate: '-4deg', offset: .75 }, { opacity: 0, scale: '.3 1.5', rotate: '0deg' }],
        { at: 1.5, dur: .75, ease: 'ease-out' });
      return 2.25;
    } },
    { type: 'particles', from: [1150, 0], shape: 'spark', count: 9, color: ['#ED5B28', '#F9CB3A'], at: 1.62, dur: .2, angle: -80, spread: 70, speed: 380, size: 14, life: .5 },
    { type: 'sweep', at: 1.72, dur: .5 }
  ]
});

/* 2. the bag and the hand-offs: Instagram DM (copied first) or a call. No WhatsApp: they list a phone, not a chat. */
const STEPS = [
  { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
  { id: 'when', title: 'Pickup or delivery', fields: [
    { name: 'mode', label: 'How', type: 'choice', options: ['Pickup in Mar Mkhayel', 'Delivery'], required: true },
    { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
    { name: 'note', label: 'Anything else', type: 'textarea' }] },
  { id: 'review', title: 'Review and send', review: true }];
const order = Order.create({
  key: 'wrapabelly', name: C.name, currency: C.currency, items: C.menu, steps: STEPS,
  channels: { tel: C.phone, ig: C.ig },
  greeting: 'Hi Wrap a Belly! My order from your website:'
});
Order.ui(order, { primary: 'ig', channels: ['ig', 'tel'], labels: { ig: 'Copy it and DM us on Instagram', tel: 'Call 76 771 277 instead' }, note: 'We copy your order, then Instagram opens our DMs. Paste it and send.' });
const bagBtn = () => $('.nav [data-bag]');
const openBag = () => bagBtn().click();
const byId = id => C.menu.find(m => m.id === id);
$$('[data-add]').forEach(b => b.addEventListener('click', () => {
  const it = byId(b.dataset.add); order.add(it, { qty: 1, opts: [] }); order.fly(b, bagBtn()); UI.toast(it.name + ' is in your order');
}));

/* 3. Meet the bricks: their reel, with the flavour chips following it and jumping it */
const BRICKS = [
  { id: 'classic', name: 'Classic', dip: 'Thousand & One Island', c: '#E3A548', seg: [2.0, 4.6], menu: 'brick-classic' },
  { id: 'nash', name: 'Nashville Hot', dip: 'Chili Ranch', c: '#C4601E', seg: [4.7, 7.6], menu: 'brick-nash', spicy: 1, dust: 1 },
  { id: 'honey', name: 'Honey Chipotle', dip: 'Dill Ranch', c: '#9C4113', seg: [7.7, 10.0], menu: 'brick-honey', spicy: 1, glaze: 1 },
  { id: 'cherry', name: 'Cherry Bomb', dip: 'Balsamic Mayo', c: '#8A1A1E', seg: [10.0, 13.2], menu: 'brick-cherry', glaze: 1 }
];
const reel = $('#brickreel'), chipsEl = $('#flavchips'), card = $('#flavcard'), tag = $('#reeltag');
let lock = null, shown;
chipsEl.innerHTML = BRICKS.map(b => `<button type="button" class="chip" style="--c:${b.c}" data-f="${b.id}" aria-pressed="false"><i></i>${b.name}</button>`).join('');
function showFlav(b) {
  if (shown === b) return; shown = b;
  $$('.chip', chipsEl).forEach(x => x.setAttribute('aria-pressed', x.dataset.f === (b && b.id)));
  if (!b) { tag.textContent = 'Watch the pull'; card.innerHTML = `<h3>Meet the bricks</h3><p>Mozzarella, breaded, fried, then sauced four ways. Each comes with its own dip.</p><div class="row"><b>from $5.5</b></div>`; return; }
  const it = byId(b.menu);
  tag.textContent = b.name;
  card.innerHTML = `<h3>${b.name}${b.spicy ? ' <em class="hot" aria-label="spicy"></em>' : ''}</h3><p>2 large bricks with ${b.dip} dip</p><div class="row"><b>$${it.price}</b><button type="button" class="mini" data-addb="${b.menu}">Add 2</button></div>`;
  card.animate && !RM && card.animate([{ opacity: .3, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'ease-out' });
}
showFlav(null);
reel.addEventListener('timeupdate', () => {
  const t = reel.currentTime;
  if (lock && (t > lock.seg[1] || t < lock.seg[0] - .3)) { reel.currentTime = lock.seg[0]; return; }
  if (!lock) showFlav(BRICKS.find(b => t >= b.seg[0] && t < b.seg[1]) || null);
});
chipsEl.addEventListener('click', e => {
  const x = e.target.closest('[data-f]'); if (!x) return;
  const b = BRICKS.find(f => f.id === x.dataset.f);
  if (lock === b) { lock = null; showFlav(null); return; }
  lock = b; showFlav(b);
  try { reel.currentTime = b.seg[0]; reel.play().catch(() => { }); } catch (err) { }
});
card.addEventListener('click', e => {
  const x = e.target.closest('[data-addb]'); if (!x) return;
  const it = byId(x.dataset.addb); order.add(it, { qty: 1, opts: [] }); order.fly(x, bagBtn()); UI.toast(it.name + ' are in your order');
});

/* 4. Build your tray: their three combos, drawn on their W liner paper */
const TENDERS = [
  { id: 'classic', name: 'Classic', dip: 'Honey Mustard', c: '#DB9C40', clip: 'media/clips/tender.mp4' },
  { id: 'mongolian', name: 'Mongolian', dip: 'Sour Cream', c: '#6E2B12', seeds: 1, glaze: 1 },
  { id: 'miso', name: 'Miso Maple', dip: 'Yuzu Sesame', c: '#80401A', seeds: 1, glaze: 1, img: 'media/miso2.jpg' },
  { id: 'truffle', name: 'Truffle Parmesan', dip: 'Garlic Caesar', c: '#D9A452', flecks: 1 },
  { id: 'korean', name: 'Korean BBQ', dip: 'Honey Mustard', c: '#8C2617', glaze: 1 }
];
const WRAPS = [
  { id: 'philly', name: "Philly Steak For Belly's Sake", short: 'Philly Steak', fill: ['#7A3D1F', '#D94B3A', '#5E9E3A'] },
  { id: 'hothoney', name: 'Hot Honey Chicken', short: 'Hot Honey', fill: ['#D58A3A', '#8C3E8E', '#7DB04B'] },
  { id: 'mongolian', name: 'Mongolian Crunch', short: 'Mongolian', fill: ['#7A3216', '#8C3E8E', '#7DB04B'], clip: 'media/clips/mongolian.mp4' },
  { id: 'dynamite', name: 'Dynamite Shrimp', short: 'Dynamite', fill: ['#F08A4B', '#A9D36A', '#F6E7C8'] },
  { id: '1934', name: '1934 Cheeseburger', short: '1934', fill: ['#5A2E1A', '#F9CB3A', '#7DB04B'], clip: 'media/clips/burger.mp4' },
  { id: 'nashchicken', name: 'Nashville Chicken', short: 'Nashville', fill: ['#C8501E', '#F9CB3A', '#7DB04B'] }
];
const DIPC = { 'Thousand & One Island': '#F2A27A', 'Chili Ranch': '#E9AE84', 'Dill Ranch': '#EEF1DC', 'Balsamic Mayo': '#E6D3B4', 'Honey Mustard': '#F2C14E', 'Sour Cream': '#F8F4EC', 'Yuzu Sesame': '#EBD49A', 'Garlic Caesar': '#EFE5CC', 'Big WAB sauce': '#F3B477' };
const KIND = { brick: { list: BRICKS, word: 'brick' }, tender: { list: TENDERS, word: 'tender' }, wrap: { list: WRAPS, word: 'wrap' } };
/* piece boxes [x, y, w, h] in the 360 x 290 tray */
const COMBOS = [
  { id: 'c-omw', name: 'Oh My WAB!', sub: '4 bricks, 4 tenders, fries', fries: [36, 160, 96, 96], friesNote: '200g classic fries + Big WAB sauce', drinks: [],
    slots: [{ k: 'brick', label: 'Bricks, flavour 1', p: [[36, 36, 58, 42], [100, 36, 58, 42]] }, { k: 'brick', label: 'Bricks, flavour 2', p: [[36, 90, 58, 42], [100, 90, 58, 42]] },
      { k: 'tender', label: 'Tenders, flavour 1', p: [[178, 40, 70, 30], [254, 40, 70, 30]] }, { k: 'tender', label: 'Tenders, flavour 2', p: [[178, 92, 70, 30], [254, 92, 70, 30]] }],
    dips: [[170, 182], [222, 182], [274, 182], [170, 234], [222, 234]] },
  { id: 'c-dt', name: 'Double Trouble', sub: '2 wraps, 2 bricks, 2 tenders', fries: [36, 168, 86, 90], friesNote: '200g classic fries + Big WAB sauce, 2 soft drinks', drinks: [[302, 190], [302, 244]],
    slots: [{ k: 'wrap', label: 'Wrap 1', p: [[34, 34, 148, 52]] }, { k: 'wrap', label: 'Wrap 2', p: [[34, 98, 148, 52]] },
      { k: 'brick', label: 'Brick 1', p: [[196, 36, 56, 40]] }, { k: 'brick', label: 'Brick 2', p: [[264, 36, 56, 40]] },
      { k: 'tender', label: 'Tender 1', p: [[192, 100, 64, 28]] }, { k: 'tender', label: 'Tender 2', p: [[262, 100, 64, 28]] }],
    dips: [[148, 190], [198, 190], [248, 190], [148, 242], [198, 242]] },
  { id: 'c-mmw', name: 'Me, Myself & WAB', sub: '1 wrap, 1 brick, 1 tender', fries: [40, 150, 74, 80], friesNote: '100g classic fries + Big WAB sauce, 1 soft drink', drinks: [[296, 226]],
    slots: [{ k: 'wrap', label: 'Your wrap', p: [[34, 40, 170, 58]] }, { k: 'brick', label: 'Your brick', p: [[230, 34, 70, 48]] }, { k: 'tender', label: 'Your tender', p: [[222, 104, 86, 34]] }],
    dips: [[152, 178], [206, 178], [152, 232]] }
];
const traySvg = $('#traysvg'), slotQ = $('#slotq'), slotChips = $('#slotchips'), trayList = $('#traylist'), goBtn = $('#traygo'), pip = $('#pip');
let combo = COMBOS[0], picks = [], active = 0;
$('#combos').innerHTML = COMBOS.map((cb, i) => `<button type="button" class="combo" role="tab" data-c="${i}" aria-selected="${i === 0}"><b>${cb.name} $${byId(cb.id).price}</b><span>${cb.sub}</span></button>`).join('');

const r1 = n => Math.round(n * 10) / 10;
function brickSvg([x, y, w, h], f, i) {
  const rot = (i % 2 ? 4 : -5);
  return `<g transform="translate(${x + w / 2} ${y + h / 2}) rotate(${rot})"><rect x="${-w / 2 + 2}" y="${-h / 2 + 4}" width="${w}" height="${h}" rx="10" fill="rgba(80,30,0,.22)"/>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="${f.c}"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="url(#crumb)"/>` +
    (f.dust ? `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="#9b2b0e" opacity=".25"/>` : '') +
    (f.glaze ? `<rect x="${-w / 2 + 3}" y="${-h / 2 + 2}" width="${w - 6}" height="${h * .6}" rx="8" fill="url(#gloss)"/>` : `<path d="M${-w / 2 + 8} ${-h / 2 + 6}h${w - 16}" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`) + `</g>`;
}
function tenderSvg([x, y, w, h], f, i) {
  const a = w / 2, b = h / 2, rot = i % 2 ? 6 : -7;
  const d = `M${-a} 0C${-a} ${-b * 1.3} ${-a * .2} ${-b} ${a * .25} ${-b * 1.05}S${a} ${-b * .7} ${a} 0S${a * .3} ${b * 1.1} ${-a * .2} ${b}S${-a} ${b * .8} ${-a} 0Z`;
  let s = `<g transform="translate(${x + a} ${y + b}) rotate(${rot})"><path d="${d}" fill="rgba(80,30,0,.22)" transform="translate(2 4)"/><path d="${d}" fill="${f.c}"/><path d="${d}" fill="url(#crumb)"/>`;
  if (f.glaze) s += `<path d="${d}" fill="url(#gloss)" transform="scale(.86 .7)"/>`;
  if (f.seeds) for (let k = 0; k < 9; k++) s += `<ellipse cx="${r1(-a * .7 + k * a * .17)}" cy="${r1(((k * 7) % 5 - 2) * b * .28)}" rx="2.2" ry="1.2" fill="${k % 3 ? '#fff4dc' : '#1b1310'}" transform="rotate(${k * 37} ${r1(-a * .7 + k * a * .17)} 0)"/>`;
  if (f.flecks) for (let k = 0; k < 8; k++) s += `<circle cx="${r1(-a * .65 + k * a * .19)}" cy="${r1(((k * 5) % 4 - 1.5) * b * .3)}" r="1.6" fill="#fff8e2"/>`;
  return s + `</g>`;
}
function wrapSvg([x, y, w, h], f) {
  const r = h / 2, cx = x + w - r, cy = y + r;
  return `<g><rect x="${x + 2}" y="${y + 5}" width="${w}" height="${h}" rx="${r}" fill="rgba(80,30,0,.2)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#EBC98A"/>` +
    [0.22, 0.42, 0.62].map(k => `<path d="M${r1(x + w * k)} ${y + 6}l-10 ${h - 12}" stroke="#a8692d" stroke-width="4" stroke-linecap="round" opacity=".45"/>`).join('') +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F3DCA8"/><circle cx="${cx}" cy="${cy}" r="${r - 5}" fill="${f.fill[0]}"/>` +
    `<path d="M${cx - r + 8} ${cy + 4}a${r - 8} ${r - 8} 0 0 0 ${2 * r - 16} 0z" fill="${f.fill[1]}"/><circle cx="${cx - 6}" cy="${cy - 7}" r="5" fill="${f.fill[2]}"/><circle cx="${cx + 8}" cy="${cy - 3}" r="3.5" fill="${f.fill[2]}"/></g>`;
}
function friesSvg([x, y, w, h]) {
  let s = '';
  for (let k = 0; k < 9; k++) { const fx = x + 10 + k * (w - 26) / 8, fh = h * (.45 + ((k * 7) % 4) * .07); s += `<rect x="${r1(fx)}" y="${r1(y + h * .5 - fh * .6)}" width="9" height="${r1(fh)}" rx="3" fill="${k % 2 ? '#F9CB3A' : '#F2B52C'}" transform="rotate(${(k - 4) * 4} ${r1(fx)} ${y + h * .5})"/>`; }
  return `<g>${s}<path d="M${x} ${y + h * .42}H${x + w}L${x + w - 10} ${y + h}H${x + 10}Z" fill="#ED5B28"/><path d="M${x + w / 2 - 15} ${y + h * .58}l6 18 6-12 6 12 6-18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
const dipSvg = ([cx, cy], col, empty) => `<g><circle cx="${cx + 1}" cy="${cy + 3}" r="22" fill="rgba(80,30,0,.2)"/><circle cx="${cx}" cy="${cy}" r="22" fill="url(#steel)"/><circle cx="${cx}" cy="${cy}" r="17" fill="${empty ? '#c9d0d5' : col}"/>${empty ? '' : `<ellipse cx="${cx - 6}" cy="${cy - 6}" rx="6" ry="3" fill="#fff" opacity=".5"/>`}</g>`;
const drinkSvg = ([cx, cy]) => `<g><circle cx="${cx + 1}" cy="${cy + 3}" r="21" fill="rgba(0,0,0,.2)"/><circle cx="${cx}" cy="${cy}" r="21" fill="#ED5B28"/><circle cx="${cx}" cy="${cy}" r="16" fill="url(#steel)"/><rect x="${cx - 6}" y="${cy - 12}" width="12" height="7" rx="3.5" fill="#9aa3a9"/></g>`;
const ghost = ([x, y, w, h], k) => `<rect class="ghost" x="${x}" y="${y}" width="${w}" height="${h}" rx="${k === 'wrap' ? h / 2 : 10}"/>`;

function drawTray(fresh) {
  const cb = combo;
  let s = `<rect x="6" y="10" width="348" height="276" rx="28" fill="rgba(0,0,0,.25)"/><rect x="4" y="4" width="352" height="276" rx="28" fill="url(#steel)"/><rect x="18" y="18" width="324" height="248" rx="16" fill="url(#liner)"/>`;
  s += friesSvg(cb.fries);
  const dipCols = picks.filter(Boolean).map(p => DIPC[p.dip]).filter(Boolean);
  cb.dips.forEach((d, i) => { const last = i === cb.dips.length - 1; s += dipSvg(d, last ? DIPC['Big WAB sauce'] : dipCols[i], !last && !dipCols[i]); });
  cb.drinks.forEach(d => s += drinkSvg(d));
  cb.slots.forEach((sl, si) => {
    const f = picks[si];
    s += `<g class="slot${f ? '' : ' empty'}${si === active && !f ? ' active' : ''}" data-s="${si}" role="button" tabindex="0" aria-label="${sl.label}${f ? ': ' + f.name : ', empty'}">`;
    sl.p.forEach((box, pi) => { s += f ? `<g class="pc" data-new="${fresh === si ? 1 : 0}">${sl.k === 'brick' ? brickSvg(box, f, pi) : sl.k === 'tender' ? tenderSvg(box, f, pi) : wrapSvg(box, f)}</g>` : ghost(box, sl.k); });
    s += `</g>`;
  });
  traySvg.innerHTML = s;
  if (fresh != null && !RM) $$('.pc[data-new="1"]', traySvg).forEach((g, i) => {
    g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
    g.animate([{ translate: '0 -70px', opacity: 0, scale: '1.1 1.1' }, { translate: '0 3px', opacity: 1, scale: '1.08 .9', offset: .7 }, { translate: '0 0', scale: '1 1' }], { duration: 480, delay: i * 90, easing: 'cubic-bezier(.35,.6,.4,1)', fill: 'backwards' });
    if (combo.slots[fresh].k === 'brick') {
      const bb = combo.slots[fresh].p[i], x = bb[0] + bb[2] * .55, y = bb[1] + 4;
      const st = svgEl('path', { d: `M${x - 7} ${y}C${x - 7} ${y - 14} ${x - 1.5} ${y - 22} ${x - 1.5} ${y - 30}S${x - 6} ${y - 50} ${x - 6} ${y - 60}H${x + 6}C${x + 6} ${y - 50} ${x + 1.5} ${y - 40} ${x + 1.5} ${y - 30}S${x + 7} ${y - 14} ${x + 7} ${y}Z`, fill: '#FCE29A', stroke: '#EDB33C', 'stroke-width': 1.2, style: 'transform-box:fill-box;transform-origin:50% 100%' });
      traySvg.append(st);
      st.animate([{ scale: '1 0', opacity: 1 }, { scale: '1 1', opacity: 1, offset: .55 }, { scale: '.3 .1', opacity: 0 }], { duration: 760, delay: 380 + i * 90, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }).onfinish = () => st.remove();
    }
  });
}
function drawCtl() {
  const sl = combo.slots[active], done = picks.filter(Boolean).length === combo.slots.length;
  if (done) { slotQ.textContent = 'Tray full. Tap any spot to swap it.'; slotChips.innerHTML = ''; }
  else {
    const K = KIND[sl.k];
    slotQ.textContent = sl.label + ': pick one';
    slotChips.innerHTML = K.list.map(f => `<button type="button" data-p="${f.id}" style="--c:${f.c || f.fill[0]}"><i></i>${f.short || f.name}${f.dip ? ` <small>${f.dip}</small>` : ''}</button>`).join('');
  }
  trayList.innerHTML = combo.slots.map((s, i) => `<li class="${picks[i] ? '' : 'todo'}"><b>${s.label.replace(/,.*| \d$/, '')}</b><span>${picks[i] ? picks[i].name + (picks[i].dip ? ' with ' + picks[i].dip : '') : 'pick on the tray'}</span></li>`).join('') +
    `<li><b>Fries</b><span>${combo.friesNote}</span></li>`;
  goBtn.textContent = `Add this tray, $${byId(combo.id).price}`;
  goBtn.setAttribute('aria-disabled', !done);
}
let pipT;
function showPip(f, k) {
  const v = $('video', pip), im = $('img', pip);
  let src = '', seg = null;
  if (k === 'brick') { src = 'media/bricks.mp4'; seg = f.seg; } else if (f.clip) src = f.clip;
  if (!src && !f.img) return;
  clearTimeout(pipT);
  $('span', pip).textContent = 'the real ' + (f.short || f.name);
  if (src) {
    im.hidden = true; v.hidden = false;
    if (!v.src.endsWith(src)) v.src = src;
    const go = () => { try { v.currentTime = seg ? seg[0] + .3 : 0; } catch (e) { } v.play().catch(() => { }); };
    v.readyState >= 1 ? go() : v.addEventListener('loadedmetadata', go, { once: true });
  } else { v.hidden = true; im.hidden = false; im.src = f.img; }
  pip.classList.add('on');
  pipT = setTimeout(() => { pip.classList.remove('on'); v.pause(); }, 2800);
}
function setCombo(i) {
  combo = COMBOS[i]; picks = []; active = 0;
  $$('.combo').forEach(b => b.setAttribute('aria-selected', +b.dataset.c === i));
  drawTray(); drawCtl();
}
$('#combos').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setCombo(+b.dataset.c); });
slotChips.addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  const sl = combo.slots[active], f = KIND[sl.k].list.find(x => x.id === b.dataset.p);
  picks[active] = f; const fresh = active;
  const next = combo.slots.findIndex((s, i) => !picks[i]);
  active = next < 0 ? active : next;
  drawTray(fresh); drawCtl(); showPip(f, sl.k);
});
const pickSlot = g => { active = +g.dataset.s; picks[active] = null; drawTray(); drawCtl(); };
traySvg.addEventListener('click', e => { const g = e.target.closest('.slot'); if (g) pickSlot(g); });
traySvg.addEventListener('keydown', e => { const g = e.target.closest('.slot'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickSlot(g); } });
$('#trayclear').addEventListener('click', () => setCombo(COMBOS.indexOf(combo)));
goBtn.addEventListener('click', () => {
  const missing = combo.slots.findIndex((s, i) => !picks[i]);
  if (missing >= 0) { active = missing; drawTray(); drawCtl(); UI.toast('Fill the glowing spot first'); return; }
  const groups = {};
  combo.slots.forEach((s, i) => { const g = { brick: 'Bricks', tender: 'Tenders', wrap: 'Wraps' }[s.k]; (groups[g] = groups[g] || []).push(picks[i].name + (picks[i].dip ? ' (' + picks[i].dip + ')' : '')); });
  const it = byId(combo.id);
  order.add(it, { qty: 1, opts: Object.keys(groups).map(g => ({ group: g, label: g + ': ' + groups[g].join(', '), price: 0 })) });
  order.fly(goBtn, bagBtn());
  UI.toast(it.name + ' tray is in your order');
  setTimeout(openBag, 650);
});
setCombo(0);

/* 5. the menu, with their own menu lettering over each list */
const HEADS = { bricks: ['appetizers', 5.2], tenders: ['appetizers', 5.2], combos: ['appetizers', 5.2], fries: ['appetizers', 5.2], wraps: ['wraps', 2.9], burgers: ['burgerwraps', 6.57], dips: ['dipbar', 3.25], sweets: ['desserts', 4.42], drinks: ['drinks', 3] };
const hd = $('#menuhd');
const setHead = k => { const [f, r] = HEADS[k]; hd.style.setProperty('--hm', `url(media/heads/${f}.svg)`); hd.style.setProperty('--hw', Math.round(38 * r) + 'px'); };
setHead('bricks');
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: v => '$' + v, label: 'Menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn()); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});
$('#menu .pr-tabs').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) setHead(b.dataset.cat); });

/* 6. open now, in Beirut time */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text.replace(/^Open now/, 'Open now in Mar Mkhayel'); el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* 7. rails, reels that play only on screen, reveals */
UI.rail($('#pullrail'), $('#pulldots'));
UI.rail($('#revrail'), $('#revdots'));
const vids = [$('.hero-v'), reel, $('.block-v'), ...$$('.clip video')];
if (RM) vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
else if ('IntersectionObserver' in window) {
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => { }); } else v.pause(); }), { threshold: .45 });
  vids.forEach(v => vio.observe(v));
}
(function reveal() {
  const els = $$('.rv');
  if (RM || !('IntersectionObserver' in window)) return;
  const vh = innerHeight;
  els.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < vh * .92) el.classList.add('in'); });
  document.documentElement.classList.add('rvon');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children].filter(x => x.classList.contains('rv'));
    e.target.style.setProperty('--d', Math.max(0, sibs.indexOf(e.target)) * .08 + 's');
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
})();
UI.bar($('.bar'), '#closer, footer');
