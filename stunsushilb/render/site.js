/* Stun Sushi Lounge: the page is the piece count. Their most liked post asks "Why choose one when you can have the whole
   set?", and their menu sells sets from 17 to 100 pieces, so the one idea is a dial through every set they make: the
   number climbs, a board of dots (the orange dot from their logo, one per piece) fills roll by roll, and the set goes
   in the bag for the branch you pick. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = () => UI.RM();
const state = { i: 4, shown: 0, introDone: false };
const gateImgs = $$('.gate-photo img');
let gateT = 0, gateK = 0, gateVis = true;
const money = v => '$' + (Number.isInteger(+v) ? (+v) : (+v).toFixed(2));

/* 1. the opening: the arch draws itself and fills, the orange dot pops in as one piece and bursts into a set of pieces,
   STUN rises letter by letter, Sushi Lounge and its two rules follow, a light sweeps, and the logo lifts into the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Stun Sushi Lounge', glow: false, strokeWidth: 9 },
  exit: 'lift',
  handoff: { at: 1.66, dur: .42 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .7 },
    { type: 'fill', target: 'mark', at: .55, dur: .25 },
    { type: 'pop', target: 'pip', at: .62, dur: .38, from: 0, over: 1.5 },
    { type: 'particles', from: 'pip', shape: 'dot', count: 26, color: ['#DE8E35', '#DE8E35', '#ffffff'], spread: 360, speed: 2600, gravity: 2600, size: 50, life: .8, at: .92, dur: .12, seed: 7 },
    { type: 'rise', target: 'word', order: 'x', at: .78, dur: .5, stagger: .08, dy: 160 },
    { type: 'rise', target: 'sub', order: 'x', at: 1.12, dur: .36, stagger: .02, dy: 50 },
    { type: 'custom', at: 1.12, run: (c, b) => {
      c.pick('rules').forEach(x => c.animate(x.g, [{ opacity: 0, scale: '0 1' }, { opacity: 1, scale: '1 1' }], { at: b.at, dur: .45, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return b.at + .45;
    } },
    { type: 'sweep', at: 1.4, dur: .38 }
  ],
  onDone: () => { state.introDone = true; openGate(); }
});

/* 2. the bag: the branch comes first, its number takes the WhatsApp and the call */
const channels = { whatsapp: C.branches[0].phone, tel: C.branches[0].phone };
const STEPS = [
  { id: 'details', title: 'Which branch?', fields: [
    { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true },
    { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
    { name: 'how', label: 'How', type: 'choice', options: ['Delivery', 'Pickup'], required: true },
    { name: 'address', label: 'Delivery address', type: 'textarea', showIf: { how: 'Delivery' }, required: true, autocomplete: 'street-address' }] },
  { id: 'note', title: 'Anything else', fields: [
    { name: 'time', label: 'When', type: 'choice', options: ['As soon as it is ready', 'Later today'] },
    { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true },
    { name: 'note', label: 'Note (spicy, no cheese, extra ginger)', msgLabel: 'Note', type: 'textarea' }] },
  { id: 'review', title: 'Send it', review: true }];
const order = Order.create({
  key: 'stunsushilb', name: C.name, currency: C.currency, items: C.sets.concat(C.menu), channels, steps: STEPS,
  greeting: 'Hi Stun! Order from your website:'
});
const pickBranch = () => { const b = C.branches.find(x => x.name === order.values.branch) || C.branches[0]; channels.whatsapp = b.phone; channels.tel = b.phone; };
pickBranch();
order.on('field', d => { if (d.name === 'branch') pickBranch(); });
Order.ui(order, { channels: ['wa', 'tel'], labels: { wa: 'Send on WhatsApp', tel: 'Call the branch instead' } });
const bagBtn = () => (matchMedia('(min-width:900px)').matches ? $('.nav [data-bag]') : $('.bar [data-bag]'));

/* 3. the hero arch: their platters change inside the logo's arch, and its outer lines draw once the logo lands */
function openGate() {
  if (RM()) return;
  $$('.gate-lines path').forEach((p, k) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: k * 140, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }));
  $('.gate-dot').animate([{ scale: 0 }, { scale: 1.4, offset: .6 }, { scale: 1 }], { duration: 500, delay: 700, easing: 'ease-out', fill: 'backwards' });
  clearInterval(gateT);
  gateT = setInterval(() => {
    if (!gateVis || document.hidden) return;
    gateImgs[gateK].classList.remove('on'); gateK = (gateK + 1) % gateImgs.length; gateImgs[gateK].classList.add('on');
  }, 4200);
}
new IntersectionObserver(es => { gateVis = es[0].isIntersecting; }).observe($('.gate'));
if (state.introDone) openGate();

/* 4. the count: slide through every set, the dots fill roll by roll */
const S = C.sets, board = $('.board'), num = $('.num'), per = $('.per'), card = $('.setcard'), dial = $('#dial'), ticks = $('.ticks');
board.innerHTML = '<i></i>'.repeat(100);
const dots = [...board.children];
dial.max = S.length - 1;
ticks.innerHTML = S.map((s, k) => `<button type="button" data-k="${k}" tabindex="-1">${s.pcs}</button>`).join('');
const runOf = s => { // which colour each piece gets: their own roll counts when the menu lists them, else one colour
  const out = [];
  if (s.runs) s.runs.forEach(([, n], r) => { for (let j = 0; j < n; j++) out.push('abc'[r % 2]); });
  else for (let j = 0; j < s.pcs; j++) out.push('a');
  return out;
};
let numAnim = 0;
function countTo(to) {
  const from = state.shown; state.shown = to;
  cancelAnimationFrame(numAnim);
  if (RM() || from === to) { num.textContent = to; return; }
  const t0 = performance.now(), d = 420;
  const tick = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); num.textContent = Math.round(from + (to - from) * e); if (p < 1) numAnim = requestAnimationFrame(tick); };
  numAnim = requestAnimationFrame(tick);
}
function showSet(k, quiet) {
  k = Math.max(0, Math.min(S.length - 1, k));
  const s = S[k], prev = S[state.i], cols = runOf(s), grow = !prev || s.pcs >= (quiet ? 0 : state.shown);
  state.i = k; dial.value = k;
  dial.style.setProperty('--p', (k / (S.length - 1) * 100) + '%');
  dial.setAttribute('aria-valuetext', `${s.set}, ${s.pcs} pieces, ${money(s.price)}`);
  $$('button', ticks).forEach((b, j) => b.classList.toggle('on', j === k));
  dots.forEach((d, j) => {
    const want = cols[j] || '';
    const had = d.className;
    if (had === want) return;
    const step = grow ? j - Math.min(state.shown, s.pcs) : Math.max(state.shown, s.pcs) - j;
    d.style.setProperty('--w', RM() ? '0s' : Math.max(0, Math.min(step, 60)) * 7 + 'ms');
    d.className = want;
  });
  countTo(s.pcs);
  per.textContent = `${money(s.price)}, about $${(s.price / s.pcs).toFixed(2)} a piece`;
  const what = s.runs
    ? `<ul class="runs">${s.runs.map(([n, c], r) => `<li class="${'abc'[r % 2]}"><i></i>${esc(n)} x ${c}</li>`).join('')}</ul>`
    : `<p class="sc-what">${s.desc ? esc(s.desc) : 'Their menu lists no breakdown for this one. Ask the branch what goes in it.'}</p>`;
  card.innerHTML = `<div class="sc-top">${s.photo ? `<figure><img src="${esc(s.photo)}" alt="${esc(s.alt)}" width="96" height="96"><figcaption>From their menu</figcaption></figure>` : ''}
    <div><h3 class="sc-name">${esc(s.set)}</h3><p class="sc-price"><b>${money(s.price)}</b> for ${s.pcs} pieces</p></div></div>
    ${what}
    <div class="sc-act"><button type="button" class="btn btn-dot" data-add>Add the ${esc(s.set)}</button></div>`;
}
dial.addEventListener('input', () => showSet(+dial.value));
ticks.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) showSet(+b.dataset.k); });
card.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (!a) return;
  const s = S[state.i]; order.add(s); order.fly(a, bagBtn()); UI.toast(`${s.set}, ${s.pcs} pieces, is in your order`);
});
state.shown = 0;
showSet(state.i, true);
/* the first time the board scrolls into view it fills up from empty */
const fillOnce = new IntersectionObserver(es => {
  if (!es[0].isIntersecting) return; fillOnce.disconnect();
  if (RM()) return;
  const k = state.i; dots.forEach(d => { d.style.setProperty('--w', '0s'); d.className = ''; }); state.shown = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => showSet(k)));
}, { threshold: .5 });
fillOnce.observe(board);

/* 5. the rest of the menu */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money, label: 'Menu', addLabel: 'Add to order',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn()); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 6. branches and open now, in Beirut time */
$('#branches').innerHTML = C.branches.map(b => `<article class="branch" data-reveal>
  <h3>${esc(b.name)}</h3><p class="addr">${esc(b.addr)}, ${esc(b.phoneLabel)}</p>${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}
  <div class="links"><a class="btn btn-dot" href="tel:${b.phone}">Call</a><a class="btn btn-line" href="https://wa.me/${b.phone.replace(/\D/g, '')}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-line" href="${esc(b.maps)}" target="_blank" rel="noopener">Map</a></div></article>`).join('');
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* 7. the closing mark: the arch and dot from their logo */
const P = Object.fromEntries(LOGO.parts.map(p => [p.id, p]));
$('.closer-mark').innerHTML = `<svg viewBox="955 47 551 632"><path d="${P.arch.d}" fill="#14646D"/><path d="${P.dot.d}" fill="#DE8E35"/></svg>`;

/* 8. page machinery; in-page links scroll smoothly from JS only */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'), t = id === '#top' ? null : $(id); if (id !== '#top' && !t) return;
  e.preventDefault(); scrollTo({ top: t ? t.getBoundingClientRect().top + scrollY - 8 : 0, behavior: RM() ? 'auto' : 'smooth' });
}));
UI.rail($('#rail'), $('#rail-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
