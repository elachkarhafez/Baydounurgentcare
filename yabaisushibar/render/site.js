/* Yabai Sushi Bar. The page is their numbered menu card: every piece has a number, so you order by number. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, T = DATA, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM();
const NUMS = T.nums.map(([n, name, desc, price, sec, img]) => ({ n, name, desc, price, sec, img, id: 'n' + n }));
const LAST = NUMS.length, byN = n => NUMS[n - 1];
const SETS = T.sets.map(([id, name, pcs, price, rolls]) => ({ id: 's' + id, name, pcs, price, rolls: rolls.flatMap(r => r.split(/\s*\/\s*/)).filter(Boolean) }));
const photo = id => 'media/d/' + id + '.webp';
$$('[data-last]').forEach(e => e.textContent = LAST);

/* 1. the opening: the hatch disc is laid down line by line like a rolling mat, YABAI is drawn and filled letter by letter,
   the small line rises, a handful of tobiko pearls drop off the wordmark, a shine, then the logo flies to its place on the paper */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Yabai Japanese Sushi Bar', glow: false, strokeWidth: 9 },
  exit: 'fade',
  handoff: { at: 1.55, dur: .5 },
  beats: [
    { type: 'pop', target: 'hatch', at: 0, dur: .45, stagger: .028, from: 0, over: 1, ease: 'cubic-bezier(.2,.8,.2,1)' },
    { type: 'trace', target: 'word', at: .22, dur: .55, stagger: .08 },
    { type: 'fill', target: 'word', at: .58, dur: .35, stagger: .08 },
    { type: 'rise', target: 'sub', at: .86, dur: .35, stagger: .02, dy: 60 },
    { type: 'particles', from: 'B', shape: 'dot', count: 22, color: ['#D62903', '#E8551C', '#BB3703', '#F08A2C'], at: .92, dur: .2, size: 26, angle: -90, spread: 150, speed: 520, gravity: 2600, life: .5 },
    { type: 'sweep', at: 1.08, dur: .45 }
  ]
});

/* 2. traced headings (their own Castellar lettering from the PDF menu) */
function head(el, key) {
  const h = T.heads[key]; if (!h) { el.classList.add('txt'); return; }
  el.setAttribute('aria-label', el.dataset.label || (el.dataset.label = el.textContent.trim()));
  el.innerHTML = `<svg viewBox="0 0 ${h[0]} ${h[1]}" aria-hidden="true" focusable="false"><g transform="${h[2]}"><path d="${h[3]}"/></g></svg>`;
}
$$('.th').forEach(el => head(el, el.dataset.head));
const thIO = 'IntersectionObserver' in window && !RM ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); thIO.unobserve(e.target); } }), { threshold: .4 }) : null;
$$('.th').forEach(el => thIO ? thIO.observe(el) : el.classList.add('in'));

/* 3. the order: numbers first, then sets and kitchen, sent to the branch you pick */
const channels = { whatsapp: C.branches.adma.wa, tel: C.branches.adma.tel };
const items = NUMS.map(p => ({ id: p.id, name: p.n + '. ' + p.name, price: p.price }))
  .concat(SETS.map(s => ({ id: s.id, name: s.name + (s.pcs ? ' (' + s.pcs + ' pcs)' : ''), price: s.price })), T.kitchen,
    [{ id: T.bundle.id, name: T.bundle.name, price: T.bundle.price }],
    C.xmas.sets.map(s => ({ id: 'x' + s.id, name: 'Christmas and New Year Set ' + s.id + ' (' + s.pcs + ' pcs)', price: s.price })));
const order = Order.create({
  key: 'yabaisushibar', name: C.name, currency: C.currency, items, channels,
  steps: [
    { id: 'where', title: 'Where and how', fields: [
      { name: 'branch', label: 'Branch', type: 'choice', options: ['Adma', 'Dbayeh'], required: true },
      { name: 'mode', label: 'How', type: 'choice', options: ['Delivery', 'I will come by'], required: true },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Review and send', review: true }],
  format(o) {
    const v = o.values, L = o.lines, num = L.filter(l => /^n\d+$/.test(l.id)).sort((a, b) => +a.id.slice(1) - +b.id.slice(1)), rest = L.filter(l => !/^n\d+$/.test(l.id));
    const out = ['Hi Yabai ' + (v.branch || C.branches[branch].name) + ', my order from the website:'];
    if (num.length) { out.push('', 'By number:'); num.forEach(l => out.push(l.id.slice(1) + ' x' + l.qty + '  ' + l.name.replace(/^\d+\.\s*/, ''))); }
    if (rest.length) { out.push('', num.length ? 'Also:' : 'Order:'); rest.forEach(l => out.push(l.qty + 'x ' + l.name + (l.opts.length ? ' (' + l.opts.map(x => x.label).join(', ') + ')' : ''))); }
    if (L.length) out.push('', 'Menu total: ' + o.money(o.subtotal));
    if (v.name) out.push('Name: ' + String(v.name).trim());
    if (v.mode) out.push(v.mode + (v.mode === 'Delivery' && v.address ? ' to: ' + String(v.address).trim() : ''));
    if (v.note && String(v.note).trim()) out.push('Note: ' + String(v.note).trim());
    return out.join('\n');
  }
});
const bagUI = Order.ui(order, { bagTitle: 'My numbers', empty: 'Nothing picked yet. Start in the sushi section.', channels: ['wa', 'tel'], primary: 'wa',
  labels: { wa: 'Send on WhatsApp', tel: 'Call the branch instead' }, note: 'Nothing is sent until you press send in WhatsApp.' });
const bagBtn = () => innerWidth < 700 ? $('.bar [data-bag]') : $('.nav [data-bag]');

/* branch: one choice drives the call button, WhatsApp number and the order sheet */
let branch = 'adma';
try { branch = localStorage.getItem('yabai-branch') === 'dbayeh' ? 'dbayeh' : 'adma'; } catch (e) { }
const waText = t => 'https://wa.me/' + C.branches[branch].wa + '?text=' + encodeURIComponent(t);
function setBranch(k, fromField) {
  branch = k; const b = C.branches[k];
  try { localStorage.setItem('yabai-branch', k); } catch (e) { }
  channels.whatsapp = b.wa; channels.tel = b.tel;
  $$('[data-call]').forEach(a => { a.href = 'tel:' + b.tel; if (a.hasAttribute('data-call-label')) a.textContent = 'Call ' + b.name; });
  $$('[data-wa]').forEach(a => { a.href = waText('Hi Yabai ' + b.name + ', '); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-wa-text]').forEach(a => { a.href = waText(a.dataset.waText.replace('{branch}', b.name)); });
  $$('[data-branch]').forEach(x => x.setAttribute('aria-pressed', x.dataset.branch === k));
  $$('.bcard').forEach(x => x.classList.toggle('is-on', x.dataset.b === k));
  if (!fromField && order.values.branch !== b.name) order.set('branch', b.name);
}
order.on('field', d => { if (d.name === 'branch') { const k = order.values.branch === 'Dbayeh' ? 'dbayeh' : 'adma'; if (k !== branch) setBranch(k, true); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-branch]'); if (b) { setBranch(b.dataset.branch); UI.toast('Ordering from ' + C.branches[branch].name); } });

/* 4. hero: one boxed row of their menu that flips through the dishes their own menu page features */
(function () {
  const F = C.featured.map(byN).filter(Boolean), a = $('#flip-a'), b = $('#flip-b'), n = $('#flip-n'), nm = $('#flip-name'), pr = $('#flip-p'), tk = $('#flip-ticks'), el = $('#flip');
  if (!F.length) return;
  tk.innerHTML = F.map(() => '<i></i>').join('');
  let i = -1, front = a, timer, vis = true;
  function show(k, first) {
    i = (k + F.length) % F.length; const p = F[i], back = front === a ? b : a;
    back.src = photo(p.img); back.alt = p.name;
    const swap = () => { back.classList.add('on'); front.classList.remove('on'); front = back; };
    first ? swap() : (back.decode ? back.decode().then(swap, swap) : swap());
    n.innerHTML = '<span>' + p.n + '.</span>'; nm.textContent = p.name; pr.textContent = order.money(p.price);
    if (!first) [n, nm, pr].forEach(x => { x.classList.remove('roll'); void x.offsetWidth; x.classList.add('roll'); });
    [...tk.children].forEach((t, j) => t.classList.toggle('on', j === i));
    el.dataset.n = p.n;
  }
  show(0, true);
  if (!RM) {
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(el);
    timer = setInterval(() => { if (vis && !document.hidden && !document.documentElement.classList.contains('pr-intro')) show(i + 1); }, 2600);
  }
  el.addEventListener('click', () => select(+el.dataset.n, { user: true }));
})();

/* 5. the number picker */
const ribbon = $('#ribbon'), secsEl = $('#np-secs'), npIn = $('#np-in');
ribbon.innerHTML = NUMS.map(p => { const s = T.secs[p.sec], first = s[3] === p.n; return `<button type="button" class="nb${first ? ' first' : ''}" data-n="${p.n}"${first ? ` data-sec="${esc(s[1])}"` : ''} aria-pressed="false" aria-label="Number ${p.n}, ${esc(p.name)}">${p.n}</button>`; }).join('');
secsEl.innerHTML = T.secs.map((s, i) => `<button type="button" data-sec="${i}" aria-pressed="false">${esc(s[1])} <small>${s[3]}-${s[4]}</small></button>`).join('');
let cur = 0, touched = false;
function select(n, o = {}) {
  n = Math.max(1, Math.min(LAST, n | 0)); const p = byN(n), s = T.secs[p.sec], changed = n !== cur; cur = n;
  if (o.user) touched = true;
  $$('.nb', ribbon).forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
  $$('button', secsEl).forEach(b => b.setAttribute('aria-pressed', +b.dataset.sec === p.sec));
  const btn = $(`.nb[data-n="${n}"]`, ribbon);
  if (o.scroll !== false) ribbon.scrollTo({ left: btn.offsetLeft - ribbon.clientWidth / 2 + btn.offsetWidth / 2, behavior: RM || o.jump ? 'auto' : 'smooth' });
  const sb = $(`button[data-sec="${p.sec}"]`, secsEl);
  if (o.scroll !== false) secsEl.scrollTo({ left: sb.offsetLeft - 12, behavior: RM || o.jump ? 'auto' : 'smooth' });
  const img = $('#np-img'); img.src = photo(p.img); img.alt = p.name;
  if (changed) { img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap'); }
  const nn = $('#np-n'); nn.innerHTML = '<span>' + n + '.</span>'; if (changed) { nn.classList.remove('roll'); void nn.offsetWidth; nn.classList.add('roll'); }
  $('#np-name').textContent = p.name;
  $('#np-sec').textContent = s[1] + (s[2] ? ', ' + s[2] : '') + ' · ' + order.money(p.price);
  $('#np-desc').textContent = p.desc;
  $('#np-add').textContent = 'Add number ' + n;
  if (document.activeElement !== npIn) npIn.value = n;
}
ribbon.addEventListener('click', e => { const b = e.target.closest('.nb'); if (b) select(+b.dataset.n, { user: true }); });
ribbon.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); select(cur + d, { user: true }); $(`.nb[data-n="${cur}"]`, ribbon).focus({ preventScroll: true }); });
secsEl.addEventListener('click', e => { const b = e.target.closest('[data-sec]'); if (b) select(T.secs[+b.dataset.sec][3], { user: true }); });
$('#np-prev').addEventListener('click', () => select(cur <= 1 ? LAST : cur - 1, { user: true }));
$('#np-next').addEventListener('click', () => select(cur >= LAST ? 1 : cur + 1, { user: true }));
npIn.addEventListener('input', () => { const v = parseInt(npIn.value.replace(/\D/g, ''), 10); touched = true; if (v >= 1 && v <= LAST) select(v, { user: true }); });
npIn.addEventListener('focus', () => npIn.select());
npIn.addEventListener('blur', () => { npIn.value = cur; });
$('#np-add').addEventListener('click', e => {
  const p = byN(cur); touched = true;
  order.add(p.id); order.fly($('#np-img'), bagBtn(), { src: photo(p.img) });
  UI.toast('Number ' + p.n + ' added, ' + p.name);
});
select(C.featured[0] || 1, { scroll: false });
requestAnimationFrame(() => select(cur, { jump: true }));
/* it shows itself once: three numbers roll past when the picker first comes into view, unless you got there first */
if (!RM && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return; io.disconnect();
    const seq = [44, 67, 89]; let k = 0;
    const t = setInterval(() => { if (touched || k >= seq.length) return clearInterval(t); select(seq[k++]); }, 1050);
  }, { threshold: .6 });
  io.observe($('#np'));
}

/* my numbers */
function paintMine() {
  const L = order.lines, list = $('#mine-list');
  const num = L.filter(l => /^n\d+$/.test(l.id)).sort((a, b) => +a.id.slice(1) - +b.id.slice(1)), rest = L.filter(l => !/^n\d+$/.test(l.id));
  $$('.nb[data-q]', ribbon).forEach(b => b.removeAttribute('data-q'));
  num.forEach(l => { const b = $(`.nb[data-n="${l.id.slice(1)}"]`, ribbon); if (b) b.dataset.q = l.qty; });
  list.innerHTML = L.length ? num.map(l => `<button type="button" class="tok" data-k="${esc(l.key)}" data-n="${l.id.slice(1)}" aria-label="Number ${l.id.slice(1)}, ${l.qty} in my numbers. Remove one"><b>${l.id.slice(1)}</b>${l.qty > 1 ? ' x' + l.qty : ''}<span class="x" aria-hidden="true">&minus;</span></button>`).join('') +
    rest.map(l => `<button type="button" class="tok" data-k="${esc(l.key)}" aria-label="${esc(l.name)}, ${l.qty}. Remove one"><i>${esc(l.name)}</i>${l.qty > 1 ? ' x' + l.qty : ''}<span class="x" aria-hidden="true">&minus;</span></button>`).join('')
    : '<span class="empty">Add a number and it lands here.</span>';
  $('#mine-sum').textContent = L.length ? order.count + (order.count === 1 ? ' item, ' : ' items, ') + order.money(order.subtotal) : '';
}
$('#mine-list').addEventListener('click', e => { const t = e.target.closest('.tok'); if (!t) return; if (t.dataset.n) select(+t.dataset.n, { user: true }); order.inc(t.dataset.k, -1); });
order.on('change', paintMine); paintMine();
const bun = $('#bundle-add');
bun.textContent = 'Or add the ' + T.bundle.name.toLowerCase() + ': ' + T.bundle.desc.toLowerCase() + ', ' + order.money(T.bundle.price);
bun.addEventListener('click', () => { order.add(T.bundle.id); UI.toast(T.bundle.name + ' added'); });

/* 6. lately */
const cookie = T.kitchen.find(i => /cookie in the pan/i.test(i.name)), gfSet = SETS.find(s => /gluten/i.test(s.name));
if (cookie) { $('#cookie-img').src = cookie.photo; }
document.addEventListener('click', e => {
  const g = e.target.closest('[data-goto]');
  if (g) { select(+g.dataset.goto, { user: true }); $('#numbers').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
  const s = e.target.closest('[data-add-set]');
  if (s) { const it = s.dataset.addSet === 'gluten' ? gfSet : SETS.find(x => x.id === s.dataset.addSet); if (it) { order.add(it.id); order.fly(s, bagBtn()); UI.toast(it.name + ' added'); } }
  const k = e.target.closest('[data-add-kitchen]');
  if (k && cookie) { order.add(cookie.id); order.fly(k, bagBtn()); UI.toast(cookie.name + ' added'); }
});

/* 7. sets */
$('#sets-rail').innerHTML = SETS.map((s, i) => {
  const head = s.rolls.slice(0, 6), more = s.rolls.slice(6);
  return `<article class="scard" data-reveal style="--d:${Math.min(i, 4) * .05}s"><p class="pcs">${s.pcs ? s.pcs + '<small>pcs</small>' : '&nbsp;'}</p><h3>${esc(s.name)}</h3>` +
    (head.length ? `<ul>${head.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : '<ul><li>Ask the branch what is in it today</li></ul>') +
    (more.length ? `<details><summary>and ${more.length} more</summary>${esc(more.join(', '))}</details>` : '') +
    `<div class="row"><b>${order.money(s.price)}</b><button type="button" class="cta" data-add-set="${esc(s.id)}">Add set</button></div></article>`;
}).join('');
(function () {
  const X = C.xmas, today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut' }).format(new Date());
  if (today >= X.until) return;
  const pre = today <= X.preorderBy;
  $('#xmas').hidden = false;
  $('#xmas-photos').innerHTML = X.sets.map(s => `<img src="${s.photo}" alt="Their post: Christmas Set ${s.id}, ${s.pcs} pieces for ${order.money(s.price)}, on a boat" width="760" height="1013" loading="lazy">`).join('');
  $('#xmas-line').textContent = X.sets.map(s => 'Set ' + s.id + ' is ' + s.pcs + ' pieces for ' + order.money(s.price).replace(/\.00$/, '')).join('. ') + '. ' + (pre ? 'Pre-order before December 20. ' : '') + 'Delivery only.';
  $('#xmas-ctas').innerHTML = X.sets.map((s, i) => `<a class="cta${i ? ' ghost' : ''}" target="_blank" rel="noopener" data-wa-text="Hi Yabai {branch}, I would like to pre-order Christmas and New Year Set ${s.id} (${s.pcs} pcs, ${order.money(s.price).replace(/\.00$/, '')}) for delivery." href="#visit">${pre ? 'Pre-order' : 'Ask about'} Set ${s.id}</a>`).join('');
})();

/* 8. kitchen: the engine's tabs, with their own traced heading following the tab */
const tabHead = {}; T.tabs.forEach(t => tabHead[t[0]] = t[2]);
const tabName = { 'hot-soups': 'Hot soups', nibbles: 'Nibbles to begin with', 'hot-bites': 'Hot bites', 'bai-baos': 'Bai baos', salads: 'Salads sensations', raws: 'Our marinated raws', 'main-dishes': 'Main dishes', dezato: 'Dezato', beverages: 'Beverages' };
const menu = Menu.create($('#menu'), {
  items: T.kitchen, cats: T.tabs.map(t => [t[0], t[1]]), money: order.money, addLabel: 'Add to my order', label: 'Kitchen menu',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn(), { src: item.photo }); UI.toast(o.qty + ' x ' + item.name + ' added'); }
});
const kh = $('#kitchen-h');
function kitchenHead() {
  const on = $('#menu [role=tab][aria-selected=true]'); if (!on) return;
  const key = tabHead[on.dataset.cat]; if (kh.dataset.head === key && kh.querySelector('svg')) return;
  kh.dataset.head = key; kh.dataset.label = tabName[key]; kh.classList.remove('in'); head(kh, key);
  requestAnimationFrame(() => requestAnimationFrame(() => kh.classList.add('in')));
}
$('#menu').addEventListener('click', () => setTimeout(kitchenHead));
$('#menu').addEventListener('keydown', () => setTimeout(kitchenHead));
kh.dataset.label = tabName['hot-soups'];

/* 9. the two branches */
$('#branches').innerHTML = Object.keys(C.branches).map((k, i) => { const b = C.branches[k];
  return `<article class="bcard" data-b="${k}" data-reveal style="--d:${i * .08}s"><h3>${esc(b.name)}</h3><p>${esc(b.address)}</p><p><a class="tel" href="tel:${b.tel}">${esc(b.label)}</a></p>` +
    `<p class="ctas"><a class="cta" href="tel:${b.tel}">Call ${esc(b.name)}</a><a class="cta ghost" href="https://wa.me/${b.wa}" target="_blank" rel="noopener">WhatsApp</a><a class="cta ghost" href="${esc(b.maps)}" target="_blank" rel="noopener">Directions</a></p>` +
    `<p><button type="button" class="link" data-branch="${k}">Order from ${esc(b.name)}</button></p></article>`; }).join('');
$('#hours-line').textContent = C.hours || 'Opening hours are not on this page yet. Call the branch to check before you come.';
setBranch(branch);

/* 10. page machinery */
UI.rail($('#sets-rail'), $('#sets-dots')); UI.rail($('#lately-rail'), $('#lately-dots')); UI.rail($('#room-rail'), $('#room-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.hasAttribute('data-call') || a.hasAttribute('data-wa') || a.hasAttribute('data-wa-text')) return;
  const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
