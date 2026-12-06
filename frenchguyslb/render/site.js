/* French Guys. The engine (window.Prime) is plumbing; the press opening, the size-first picker and the copy are this site's. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };

/* state used by callbacks is declared before the intro (on a second visit onDone fires straight away) */
const SIZES = [['M', 'Medium'], ['L', 'Large'], ['XL', 'XLarge']];
const tacos = C.menu.filter(i => i.cat === 'tacos'), byId = {};
C.menu.forEach(i => byId[i.id] = i);
let size = 0;
try { size = Math.min(2, Math.max(0, +localStorage.getItem('fg-size') || 0)); } catch (e) { }

/* 1. the opening: the grill heats up in crossing lines, FRENCH is seared in letter by letter (white-hot, cooling to orange),
      "Guys" is signed across, steam comes off, one shine, then the logo goes to its place. About 2.4 s. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  exit: 'split', handoff: { at: 1.6, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const g = mk('g', { fill: 'none', stroke: '#FB5103', 'stroke-width': 9, 'stroke-linecap': 'round' });
      c.svg.insertBefore(g, c.svg.children[1]); c.temp(g);
      const x0 = 80, x1 = 1980, y0 = 60, y1 = 730, h = y1 - y0;
      let k = 0;
      for (let x = x0 - h; x < x1; x += 148) {
        [[x, y1, x + h, y0], [x + h, y1, x, y0]].forEach((p, j) => {
          const l = mk('line', { x1: p[0], y1: p[1], x2: p[2], y2: p[3], pathLength: 1, 'stroke-dasharray': 1 });
          g.appendChild(l);
          c.animate(l, [{ strokeDashoffset: 1, opacity: .75 }, { strokeDashoffset: 0, opacity: .75 }], { at: .02 * k + j * .1, dur: .34, ease: 'ease-out' });
        });
        k++;
      }
      c.animate(g, [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { at: 0, dur: 1.3, ease: 'linear' });
      return 1.3;
    } },
    { type: 'custom', at: .2, run(c) {
      /* FRENCH is seared in: each letter comes up white-hot off the grill and cools to their orange */
      c.pick('french').forEach((x, k) => {
        c.animate(x.g, [
          { opacity: 0, translate: '0px 46px', filter: 'brightness(2.6) saturate(.2)' },
          { opacity: 1, translate: '0px 0px', filter: 'brightness(2.1) saturate(.45)', offset: .45 },
          { opacity: 1, translate: '0px 0px', filter: 'brightness(1) saturate(1)' }], { at: .2 + k * .07, dur: .46, ease: 'cubic-bezier(.2,.7,.2,1)' });
      });
      return .2 + 5 * .07 + .46;
    } },
    { type: 'custom', at: .78, run(c) {
      const s = c.S.parts.guys;
      c.animate(s.lit, [{ clipPath: 'inset(-10% 100% -10% -5%)' }, { clipPath: 'inset(-10% -5% -10% -5%)' }], { at: .78, dur: .5, ease: 'cubic-bezier(.45,0,.3,1)' });
      return 1.28;
    } },
    { type: 'particles', shape: 'steam', from: 'french', count: 9, color: ['#ffffff', '#FFD2B8'], opacity: .3, at: .8, dur: .3, life: .75, seed: 5 },
    { type: 'sweep', at: 1.22, dur: .36 }
  ],
  onDone: () => document.documentElement.classList.add('fg-ready')
});

/* 2. the order and its hand-off: their WhatsApp, with the branch in the message */
const order = Order.create({
  key: 'frenchguyslb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp },
  greeting: 'Hi French Guys! Order from your website:',
  steps: [
    { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
    { id: 'when', title: 'Which branch', fields: [
      { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true },
      { name: 'mode', label: 'How', type: 'choice', options: ['Pickup', 'Eat in', 'Ask about delivery'], required: true },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Review and send', review: true }]
});
Order.ui(order, { bagTitle: 'Your order', labels: { wa: 'Send on WhatsApp' } });
const bagBtn = $('.nav [data-bag]');

/* 3. size first: three drawn, pressed tacos are the switch; every price on the rail follows */
function tacoSvg(k) {
  const w = [58, 82, 106][k], h = [38, 45, 52][k], x = (120 - w) / 2, y = (60 - h) / 2, id = 'fgc' + k;
  let ghost = '', lines = '', n = 0;
  for (let d = -h; d < w; d += 11) {
    const a = `M${(x + d).toFixed(1)} ${y + h}L${(x + d + h).toFixed(1)} ${y}`, b = `M${(x + d + h).toFixed(1)} ${y + h}L${(x + d).toFixed(1)} ${y}`;
    ghost += `<path class="ghost" d="${a}"/><path class="ghost" d="${b}"/>`;
    lines += `<path class="gl" pathLength="1" style="--i:${n}" d="${a}"/><path class="gl" pathLength="1" style="--i:${n + 3}" d="${b}"/>`;
    n++;
  }
  return `<svg viewBox="0 0 120 60" aria-hidden="true" focusable="false"><defs><clipPath id="${id}"><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="3"/></clipPath></defs>` +
    `<rect class="tort" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><g fill="none" clip-path="url(#${id})">${ghost}${lines}</g></svg>`;
}
const sizesEl = $('#sizes'), rail = $('#taco-rail');
sizesEl.innerHTML = SIZES.map(([s, n], k) => `<button class="sz" type="button" data-size="${k}" aria-pressed="false" aria-label="${n} size">${tacoSvg(k)}<b>${s}</b><span>${n}</span></button>`).join('');
rail.innerHTML = tacos.map((t, i) => `<article class="tcard">
  <img src="${esc(t.photo)}" alt="${esc(t.name)}, a pressed French taco stacked on its cut half" width="590" height="400" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
  <div class="tbody"><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p>
  <div class="trow"><p class="tprice"><b data-price="${esc(t.id)}"></b><small data-size-name></small></p>
  <button class="cta" type="button" data-add="${esc(t.id)}">Add to order</button></div></div></article>`).join('');
UI.rail(rail, $('#taco-dots'));

function setSize(k, animate) {
  size = k;
  try { localStorage.setItem('fg-size', k); } catch (e) { }
  $$('.sz', sizesEl).forEach((b, j) => b.setAttribute('aria-pressed', j === k));
  $$('[data-price]', rail).forEach(b => {
    b.textContent = order.money(byId[b.dataset.price].sizes[k]);
    if (animate && !UI.RM()) { b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); }
  });
  $$('[data-size-name]', rail).forEach(s => s.textContent = SIZES[k][1].toLowerCase());
  const ps = tacos.map(t => t.sizes[k]);
  $('#range').innerHTML = `${SIZES[k][1]}: <b>${esc(order.money(Math.min(...ps)))} to ${esc(order.money(Math.max(...ps)))}</b> across the thirteen.`;
}
sizesEl.addEventListener('click', e => {
  const b = e.target.closest('[data-size]'); if (!b) return;
  if (!UI.RM()) { b.classList.add('pressing'); setTimeout(() => b.classList.remove('pressing'), 170); }
  setSize(+b.dataset.size, true);
});
setSize(size, false);

rail.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const t = byId[b.dataset.add];
  order.add(t, { qty: 1, opts: [{ group: 'Size', label: SIZES[size][1], price: +(t.sizes[size] - t.price).toFixed(2) }] });
  order.fly(b, bagBtn); UI.toast(`${SIZES[size][1]} ${t.name} is in your order`);
});

/* 4. the GTA Box buttons and the rest of the menu */
$$('[data-gta]').forEach(b => b.addEventListener('click', () => {
  const g = byId['gta-box'], c = g.options[0].choices[+b.dataset.gta];
  order.add(g, { qty: 1, opts: [{ group: 'Size', label: c[0], price: c[1] }] });
  order.fly(b, bagBtn); UI.toast(`${c[0]} GTA Box is in your order`);
}));
Menu.create($('#menu'), {
  items: C.menu.filter(i => i.cat !== 'tacos'), cats: C.cats, money: order.money, addLabel: 'Add to order',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast(`${o.qty} x ${item.name} in your order`); }
});

/* 5. three counters */
const waText = b => 'https://wa.me/' + b.wa + '?text=' + encodeURIComponent(`Hi French Guys ${b.name}! `);
$('#br-list').innerHTML = C.branches.map((b, i) => `<li class="br" data-reveal style="--d:${i * .06}s">
  <div><h3>${esc(b.name)}</h3><p class="num">${esc(b.label)}</p></div>
  <div class="br-acts"><a class="cta" href="tel:${esc(b.tel)}" aria-label="Call French Guys ${esc(b.name)}">Call</a>${b.wa ? `<a class="cta ghost" href="${esc(waText(b))}" target="_blank" rel="noopener" aria-label="WhatsApp French Guys ${esc(b.name)}">WhatsApp</a>` : ''}</div>
  <a class="map" href="${esc(b.maps)}" target="_blank" rel="noopener">${esc(b.mapsLabel)} for ${esc(b.name)}</a></li>`).join('');
$('#hours-line').textContent = C.listedHours;
$('#menu-link').href = C.menuUrl;
$('#ig-link').href = 'https://www.instagram.com/' + C.ig + '/';

/* 6. their tray paper: the traced logo repeated along the top edge of the white section (script in black, as printed) */
{
  const [x, y, w, h] = LOGO.viewBox, p = LOGO.parts.map(q => `<path d="${q.d}" fill="${q.group === 'script' ? '#161616' : '#FB5103'}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - w * .35} ${y - h * .5} ${w * 1.7} ${h * 2}"><g transform="rotate(-9 ${x + w / 2} ${y + h / 2})">${p}</g></svg>`;
  document.documentElement.style.setProperty('--liner', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}

/* 7. page machinery */
new IntersectionObserver(es => $('.nav').classList.toggle('scrolled', !es[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: UI.RM() ? 'auto' : 'smooth' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
