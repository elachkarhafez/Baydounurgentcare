/* Ekhet Mankoushe. Their logo is a rolling pin, so the pin is the page's one idea:
   it draws itself in the opening, and on the menu it rolls across the stage to roll out what you picked. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: the pin frame draws and fills, the name gets rolled out flat like dough, seeds and leaves land, flour dust, a shine */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#084154' },
  exit: 'lift',
  stageWidth: Math.min(innerWidth * .9, 560),
  handoff: { at: 1.6, dur: .5 },
  beats: [
    { type: 'trace', target: 'pin', at: 0, dur: .72 },
    { type: 'fill', target: 'pin', at: .55 },
    { type: 'particles', from: 'pin', shape: 'dot', count: 22, color: ['#FFF1D2', '#ffffff'], at: .45, dur: .4, size: 9, spread: 360, speed: 260, gravity: 380, life: .8, opacity: .85 },
    { type: 'custom', at: .6, run(ctx, b) {
      ctx.pick(['mank', 'ekhet']).forEach((x, i) => ctx.animate(x.g, [{ opacity: 0, scale: '.35 1.35' }, { opacity: 1, scale: '1.1 .92', offset: .55 }, { opacity: 1, scale: '1 1' }], { at: b.at + i * .06, dur: .5, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return b.at + .8;
    } },
    { type: 'pop', target: ['edots', 'mdots'], at: .95, stagger: .03, dur: .24, from: 0, over: 1.5, order: 'x' },
    { type: 'pop', target: 'leaf', at: 1.02, stagger: .06, dur: .3, from: 0, over: 1.3 },
    { type: 'sweep', at: 1.12, dur: .48 }
  ]
});

/* 2. the bag. Each branch answers its own WhatsApp, so the order asks which branch and goes to that number */
const B = C.branches, ch = { whatsapp: B[0].phone, tel: B[0].phone };
const steps = [
  { id: 'details', title: 'Which branch?', fields: [
    { name: 'branch', label: 'Branch', type: 'choice', options: B.map(b => b.name), required: true, error: 'Pick the branch that should get your order.' },
    { name: 'name', label: 'Name', required: true, autocomplete: 'given-name' },
    { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
  Order.STEPS[1], Order.STEPS[2]];
const order = Order.create({ key: 'ekhetmankoushe', name: C.name, currency: C.currency, items: C.menu, channels: ch, steps, greeting: 'Hi Ekhet Mankoushe! My order from your website:' });
const route = () => { const b = B.find(x => x.name === order.values.branch); if (b) ch.whatsapp = ch.tel = b.phone; };
order.on('field', route); route();
Order.ui(order, { channels: ['wa', 'tel'], primary: 'wa', labels: { wa: 'Send it on WhatsApp', tel: 'Call the branch instead' }, note: 'It opens WhatsApp with your order typed out. Nothing is sent until you press send.' });
const bagBtn = $('.nav [data-bag]');
const addItem = (it, btn, opts) => {
  order.add(it, { opts });
  order.fly(btn, innerWidth < 900 && $('.bar [data-bag]') ? $('.bar [data-bag]') : bagBtn);
  UI.toast(it.name + (opts && opts.length ? ' on ' + opts[0].label.toLowerCase() : '') + ' added');
};

/* 3. the pin rolls out the menu */
const byCat = c => C.menu.filter(m => m.cat === c);
const LIMIT = innerWidth >= 900 ? 99 : 8;
function list(ul, more, cat, pre, opt) {
  const items = byCat(cat);
  let open = items.length <= LIMIT + 2;
  const paint = () => {
    ul.innerHTML = (open ? items : items.slice(0, LIMIT)).map((m, i) => `<li class="row" style="--i:${i}"><div><b>${esc(m.name)}</b>${m.desc ? `<small>${esc(m.desc)}</small>` : ''}</div>` +
      `<span class="price">${order.money(m.price + (opt() ? opt()[1] : 0))}</span><button class="add" type="button" data-id="${m.id}" aria-label="Add ${esc(pre + m.name)}">+</button></li>`).join('');
    more.hidden = open;
    more.textContent = 'Show all ' + items.length;
  };
  more.onclick = () => { open = true; paint(); };
  paint();
  return paint;
}
function tabs(box, defs, onPick) {
  box.innerHTML = defs.map((d, i) => `<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" data-t="${d.id}">${esc(d.tab)}</button>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b || b.getAttribute('aria-selected') === 'true') return;
    $$('[data-t]', box).forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' });
    onPick(defs.find(d => d.id === b.dataset.t));
  });
}

// the bench: photo layers swap behind the rolling pin
const stage = $('#stage'), pin = $('#pin'), la = $('#layer-a'), lb = $('#layer-b'), np = $('#nophoto');
let front = la, rolling = null, dough = 0, shape = C.shapes[0];
const doughBox = $('#dough');
function roll(s, first) {
  const back = front === la ? lb : la, w = stage.clientWidth;
  if (!s.photo) {
    np.hidden = false; np.querySelector('b').textContent = s.title; np.querySelector('span').textContent = s.sub ? s.sub + ' a portion' : '';
    if (!first && !RM) np.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)' });
  } else {
    np.hidden = true;
    const img = back.querySelector('img'); img.src = s.photo; img.alt = s.alt;
    back.classList.add('top'); front.classList.remove('top');
    if (!first && !RM) back.animate([{ clipPath: 'inset(0 100% 0 0)', scale: '1.06 1' }, { clipPath: 'inset(0 0 0 0)', scale: '1 1' }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)' });
    front = back;
  }
  if (first || RM) return;
  if (rolling) rolling.cancel();
  rolling = pin.animate([{ translate: '-40px 0' }, { translate: (w + 6) + 'px 0' }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)' });
  pin.querySelector('.pin-hi').animate([{ translate: '0 0' }, { translate: '14px 0' }, { translate: '0 0' }, { translate: '14px 0' }], { duration: 650 });
}
const benchList = $('#shape-list'), benchMore = $('#shape-more');
let paintBench;
function pickShape(s, first) {
  shape = s;
  $('#shape-title').textContent = s.title;
  $('#shape-count').textContent = byCat(s.id).length + ' on the menu';
  doughBox.hidden = !s.dough;
  roll(s, first);
  paintBench = list(benchList, benchMore, s.id, s.pre, () => s.dough ? C.doughs[dough] : null);
}
doughBox.innerHTML = C.doughs.map((d, i) => `<button type="button" role="radio" aria-checked="${i ? 'false' : 'true'}" data-d="${i}">${esc(d[0])}${d[1] ? ' +' + order.money(d[1]) : ''}</button>`).join('');
doughBox.addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  dough = +b.dataset.d;
  $$('[data-d]', doughBox).forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
  paintBench();
});
tabs($('#shape-tabs'), C.shapes, s => pickShape(s));
pickShape(C.shapes[0], true);
benchList.addEventListener('click', e => {
  const b = e.target.closest('.add'); if (!b) return;
  const d = C.doughs[dough], opts = shape.dough && d[1] ? [{ group: 'Dough', label: d[0], price: d[1] }] : [];
  addItem(C.menu.find(m => m.id === b.dataset.id), b, opts);
});

// the rest of the counter
const restList = $('#rest-list'), restMore = $('#rest-more');
function pickRest(r) {
  $('#rest-title').textContent = r.title;
  $('#rest-count').textContent = byCat(r.id).length + ' on the menu';
  list(restList, restMore, r.id, r.pre, () => null);
}
tabs($('#rest-tabs'), C.rest, pickRest);
pickRest(C.rest[0]);
restList.addEventListener('click', e => { const b = e.target.closest('.add'); if (b) addItem(C.menu.find(m => m.id === b.dataset.id), b); });

/* 4. hero reel, open-now line, branches */
const reel = $$('#reel figure');
if (!RM && reel.length > 1) {
  let i = 0;
  setInterval(() => {
    if (innerWidth >= 900 || document.hidden) return;
    reel[i].classList.remove('on'); i = (i + 1) % reel.length; reel[i].classList.add('on');
  }, 3600);
}
const clock = () => {
  const t = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
  $('#live').textContent = `${t} in Beirut. All ${B.length} branches are open.`;
};
clock(); setInterval(clock, 30000);
$('#br-list').innerHTML = B.map(b => `<li class="br" data-reveal><div><b>${esc(b.name)}</b><small>${b.area ? esc(b.area) + ' · ' : ''}${esc(b.label)}</small></div>` +
  `<div class="br-acts"><a href="https://wa.me/${b.phone.replace(/\D/g, '')}" target="_blank" rel="noopener">WhatsApp</a><a href="tel:${b.phone}">Call</a>` +
  (b.maps ? `<a href="${b.maps}" target="_blank" rel="noopener">Map</a>` : '') + '</div></li>').join('');
$$('[data-menu-pdf]').forEach(a => a.href = C.menuPdf);

/* 5. page machinery */
const nav = $('.nav');
new IntersectionObserver(([e]) => nav.classList.toggle('past', !e.isIntersecting)).observe(sign);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); window.scrollTo({ top: t === document.body ? 0 : t.getBoundingClientRect().top + scrollY - 60, behavior: RM ? 'auto' : 'smooth' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.rail($('#rail'), $('#rail-dots'));
UI.reveal();
