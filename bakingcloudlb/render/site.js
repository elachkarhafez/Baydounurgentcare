/* Baking Cloud. The engine (window.Prime) gives machinery; the awning, the proofing dough and the combo card are this site's. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const byId = {}; C.menu.forEach(m => byId[m.id] = m);
let menu = null;

/* 1. the opening: their awning unrolls, "baking" is drawn and filled, "cloud" proofs up letter by letter like dough,
   flour puffs off it, a shine, then the awning rolls up and the sign lands on the page */
const sign = $('#sign');
function awning(ctx, b) {
  const ov = document.querySelector('.pr-ov'); if (!ov) return b.at;
  const fx = document.createElement('div'); fx.className = 'awn-fx';
  const n = Math.ceil(innerWidth / 75) + 1;
  fx.style.cssText = 'position:absolute;inset:0;display:flex;gap:64px;padding-left:34px;overflow:hidden;pointer-events:none';
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.style.cssText = 'flex:none;width:11px;height:100%;background:#DDD3C7;transform-origin:50% 0';
    fx.appendChild(s);
    ctx.animate(s, [{ scale: '1 0' }, { scale: '1 1' }], { at: b.at + i * .025, dur: .5, ease: 'cubic-bezier(.6,0,.2,1)' });
  }
  ov.appendChild(fx);
  return b.at + n * .025 + .5;
}
function proof(ctx, b) {
  const L = ctx.pick(b.target).slice().sort((p, q) => p.p.bbox[0] - q.p.bbox[0]);
  L.forEach((x, k) => ctx.animate(x.g, [
    { opacity: 0, transformOrigin: '50% 100%', scale: '1.06 .1' },
    { opacity: 1, transformOrigin: '50% 100%', scale: '.96 1.09', offset: .62 },
    { opacity: 1, transformOrigin: '50% 100%', scale: '1 1' }
  ], { at: b.at + k * b.stagger, dur: b.dur, ease: 'cubic-bezier(.3,.6,.3,1)' }));
  return b.at + (L.length - 1) * b.stagger + b.dur;
}
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 7, strokeColor: '#CD4421' },
  exit: 'lift',
  handoff: { at: 1.55, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run: awning },
    { type: 'trace', target: 'baking', at: .12, dur: .45, stagger: .045, order: 'x' },
    { type: 'fill', target: 'baking', at: .42, dur: .3, stagger: .035, order: 'x' },
    { type: 'custom', target: 'cloud', at: .66, dur: .5, stagger: .075, run: proof },
    { type: 'particles', from: 'cloud', shape: 'steam', count: 14, color: ['#ffffff', '#FAFAF2', '#DDD3C7'], angle: -90, spread: 110, speed: 170, gravity: -60, size: 30, life: .8, at: .9, dur: .35, opacity: .8, seed: 11 },
    { type: 'sweep', at: 1.18, dur: .4 }
  ]
});

/* 2. the bag and its hand-offs: WhatsApp or a call to 03 955 035 */
const order = Order.create({
  key: 'bakingcloudlb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone },
  greeting: 'Hi Baking Cloud! My order from your website:'
});
Order.ui(order, { primary: 'wa' });
const bagBtn = $('.nav [data-bag]');
const add = (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast((o.qty || 1) + ' x ' + item.name + ' in your order'); };

/* 3. the combo card: choose any pinsa (or wrap), any salad */
const pairState = { kind: 'pinsa', a: 'margarita', b: 'caesar' };
const listA = k => k === 'pinsa' ? C.menu.filter(m => m.cat === 'pinsa') : ['chickencheese', 'submarine', 'labnehwrap'].map(id => byId[id]);
const salad = id => C.salads.find(s => s.id === id);
const tile = (el, photo, name, desc) => {
  el.innerHTML = photo ? `<img src="${esc(photo)}" alt="${esc(name)}" width="560" height="560">` : `<div class="txt"><b>${esc(name)}</b><small>${esc(desc || '')}</small></div>`;
  el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
};
const swapText = (el, t) => { if (el.textContent === t) return; el.textContent = t; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };
function chipsA() {
  $('[data-chips-a]').innerHTML = listA(pairState.kind).map(m => `<button type="button" class="chip" role="radio" data-a="${m.id}" aria-checked="${m.id === pairState.a}">${esc(m.name.replace(' (spicy)', ''))}</button>`).join('');
}
$('[data-chips-b]').innerHTML = C.salads.map(s => `<button type="button" class="chip" role="radio" data-b="${s.id}" aria-checked="${s.id === pairState.b}">${esc(s.short)}</button>`).join('');
function renderPair(which) {
  const A = byId[pairState.a], B = salad(pairState.b), K = C.combos[pairState.kind];
  swapText($('[data-pick-a]'), A.name.replace(' Salad', ''));
  swapText($('[data-pick-b]'), B.short);
  if (which !== 'b') tile($('[data-tile-a]'), A.photo, A.name, A.desc);
  if (which !== 'a') tile($('[data-tile-b]'), B.tile, B.name, '');
  $$('[data-chips-a] .chip').forEach(c => c.setAttribute('aria-checked', c.dataset.a === pairState.a));
  $$('[data-chips-b] .chip').forEach(c => c.setAttribute('aria-checked', c.dataset.b === pairState.b));
  const msg = `Hi Baking Cloud! From your website: the ${K.label} combo (${K.price}), ${A.name} with the ${B.name}. Is it still on?`;
  $('[data-pair-wa]').href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg);
}
function setKind(k) {
  if (k === pairState.kind) return;
  pairState.kind = k; pairState.a = listA(k)[0].id;
  const K = C.combos[k];
  $$('[data-kind]').forEach(b => b.setAttribute('aria-selected', b.dataset.kind === k));
  $('[data-combo-price]').textContent = K.price;
  const st = $('.sticker'); st.classList.remove('bump'); void st.offsetWidth; st.classList.add('bump');
  $('[data-combo-line]').textContent = K.line; $('[data-pick-label]').textContent = K.pick;
  chipsA(); renderPair('a');
}
chipsA(); renderPair();
$$('[data-kind]').forEach(b => b.addEventListener('click', () => setKind(b.dataset.kind)));
$('.pickers').addEventListener('click', e => {
  const c = e.target.closest('.chip'); if (!c) return;
  if (c.dataset.a && c.dataset.a !== pairState.a) { pairState.a = c.dataset.a; renderPair('a'); }
  if (c.dataset.b && c.dataset.b !== pairState.b) { pairState.b = c.dataset.b; renderPair('b'); }
});
/* arrow keys move along a chip row like a radio group */
$$('.chips').forEach(row => row.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const L = $$('.chip', row), i = L.indexOf(document.activeElement); if (i < 0) return;
  const n = L[(i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length]; n.focus(); n.click(); e.preventDefault();
}));

/* 4. cloud rail and prices from the menu */
$$('[data-price]').forEach(el => el.textContent = order.money(byId[el.dataset.price].price));
$$('[data-price-add]').forEach(el => el.textContent = '+' + order.money(50000));
$$('[data-add]').forEach(b => b.addEventListener('click', () => add(byId[b.dataset.add], { qty: 1 }, b)));
UI.rail($('[data-rail]'), $('[data-dots]'));

/* 5. the full menu */
menu = Menu.create($('#menu'), { items: C.menu, cats: C.cats, money: order.money, label: 'Menu', onAdd: (item, o, btn) => add(item, o, btn) });

/* 6. in-page links scroll smoothly (no CSS scroll-behavior), and "See the man'ouche" opens that tab */
$$('[data-jump]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  if (a.dataset.tab && menu) menu.show(a.dataset.tab);
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}));

/* 7. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
