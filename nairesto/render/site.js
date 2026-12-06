/* Nai. The engine (window.Prime) gives machinery; the two-sided table, the choreography and the copy are this site's. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const byId = {}; C.menu.forEach(i => byId[i.id] = i);
const money = v => v == null ? '' : '$' + (Number.isInteger(v) ? v : v.toFixed(2));
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
const go = (sel) => { const t = $(sel); if (t) t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth', block: 'start' }); };

/* 1. the opening: ناي writes itself right to left like a hand would, the three dots drop in and bounce like kids on the
   trampoline, confetti in the slide's colours, a light sweep, then the sign settles into the hero. */
const sign = $('#sign');
const LANES = ['#cc0935', '#d32d05', '#e9c21c', '#077641', '#1c7ec5', '#97358a', '#ffffff'];
const drop = (id, at) => ({
  type: 'custom', at, run: (c) => {
    const p = c.S.parts[id]; if (!p) return at;
    const h = c.vb[3] * .55;
    c.animate(p.g, [{ opacity: 0, translate: `0px ${-h}px` }, { opacity: 1, translate: '0px 0px', offset: .5 }, { translate: `0px ${-h * .16}px`, offset: .72 }, { translate: '0px 0px', offset: .88 }, { translate: `0px ${-h * .03}px`, offset: .94 }, { opacity: 1, translate: '0px 0px' }], { at, dur: .6, ease: 'cubic-bezier(.4,0,.6,1)' });
    c.animate(p.lit, [{ opacity: 1 }, { opacity: 1 }], { at, dur: .05 });
    return at + .6;
  }
});
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#eec386', strokeWidth: 10 },
  exit: 'lift',
  handoff: { at: 1.62, dur: .45 },
  beats: [
    { type: 'trace', target: 'na', at: 0, dur: .45 },
    { type: 'fill', target: 'na', at: .38, dur: .28 },
    { type: 'trace', target: 'ya', at: .25, dur: .55 },
    { type: 'fill', target: 'ya', at: .7, dur: .28 },
    drop('dotN', .78), drop('dotR', .9), drop('dotL', 1.02),
    { type: 'particles', from: 'word', shape: 'dot', count: 30, color: LANES, at: 1.12, dur: .22, angle: -90, spread: 170, size: 80 },
    { type: 'sweep', at: 1.25, dur: .4 }
  ]
});

/* 2. WhatsApp links and in-page links */
$$('[data-wa]').forEach(a => a.href = wa(a.dataset.wa));
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]'); if (!a) return;
  e.preventDefault();
  if (a.dataset.open) { const [s, cat] = a.dataset.open.split(':'); setSide(s); menus[s].show(cat); }
  go(a.getAttribute('href'));
});

/* 3. the order: every item belongs to a side of the table, and the message says whose plate is whose */
const book = { big: 2, kid: 2 };
const sideName = { big: 'For the grown-ups', kid: 'For the kids' };
const order = Order.create({
  key: 'nairesto', name: C.name, currency: C.currency, items: C.menu, channels: { whatsapp: C.whatsapp, tel: C.phone },
  format: o => {
    const v = o.values, out = ['Hi Nai! I\'d like to book a table from your website.'];
    if (v.day) out.push('Day: ' + niceDay(v.day) + (v.time ? ', ' + niceTime(v.time) : ''));
    out.push(`Grown-ups: ${book.big}, kids: ${book.kid}`);
    if (v.bday) out.push('It\'s a birthday.');
    if (v.name) out.push('Name: ' + v.name);
    ['big', 'kid'].forEach(s => {
      const L = o.lines.filter(l => (byId[l.id] || {}).side === s); if (!L.length) return;
      out.push('', sideName[s] + ':');
      L.forEach(l => out.push(`- ${l.qty}x ${l.name}: ${money(l.total)}`));
    });
    if (o.subtotal) out.push('', 'Total by the menu: ' + money(o.subtotal));
    return out.join('\n');
  }
});

/* 4. the menu, one per side, and the switch between them */
const tray = $('#tray');
const onAdd = (item, o, btn) => {
  order.add(item, o);
  order.fly(btn, $$('.bar [href="#book"]').find(b => b.offsetParent) || $('.nav-book'));
  UI.toast(`${o.qty} x ${item.name}, ${item.side === 'kid' ? 'on their side' : 'on your side'}`, 1800);
};
const menus = {};
['big', 'kid'].forEach(s => {
  menus[s] = Menu.create($('#menu-' + s), { items: C.menu.filter(i => i.side === s), cats: C.cats[s], money, onAdd, label: s === 'big' ? 'Your side of the menu' : 'Their side of the menu', addLabel: s === 'big' ? 'Add to your side' : 'Add to their side' });
});
const sw = $$('.switch [role=tab]');
function setSide(s, focus) {
  sw.forEach(b => { const on = b.dataset.side === s; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  $('#side-big').hidden = s !== 'big'; $('#side-kid').hidden = s !== 'kid';
}
sw.forEach((b, i) => {
  b.addEventListener('click', () => setSide(b.dataset.side));
  b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setSide(sw[(i + 1) % 2].dataset.side, true); } });
});

/* 5. the booking card */
const tz = 'Asia/Beirut';
const today = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const niceDay = d => { const [y, m, dd] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd, 12)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); };
const niceTime = t => { const [h, m] = t.split(':').map(Number); return ((h % 12) || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
const fDay = $('#f-day'), fTime = $('#f-time'), fName = $('#f-name'), fB = $('#f-bday'), send = $('#send'), err = $('#f-err');
fDay.min = today;
const v0 = order.values;
if (v0.day && v0.day >= today) fDay.value = v0.day; else order.set('day', '');
if (v0.time) fTime.value = v0.time; else order.set('time', fTime.value);
if (v0.name) fName.value = v0.name;
fB.checked = !!v0.bday;
if (v0.big != null) book.big = v0.big; if (v0.kid != null) book.kid = v0.kid;
$$('[data-c]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.c, min = k === 'big' ? 1 : 0;
  book[k] = Math.max(min, Math.min(60, book[k] + +b.dataset.d)); order.set(k, book[k]);
}));
fDay.addEventListener('input', () => { order.set('day', fDay.value); if (fDay.value) err.textContent = ''; });
fTime.addEventListener('input', () => order.set('time', fTime.value));
fName.addEventListener('input', () => order.set('name', fName.value.trim()));
fB.addEventListener('change', () => order.set('bday', fB.checked));
$('#bookform').addEventListener('submit', e => e.preventDefault());
send.addEventListener('click', e => {
  if (!fDay.value) { e.preventDefault(); err.textContent = 'Pick the day you\'re coming first.'; fDay.focus(); return; }
  send.href = order.link('wa');
});

$('#picked').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (b) order.inc(b.dataset.k, +b.dataset.d);
});
function paint() {
  $('#n-big').textContent = book.big; $('#n-kid').textContent = book.kid;
  const lines = order.lines;
  $('#picked').innerHTML = ['big', 'kid'].map(s => {
    const L = lines.filter(l => (byId[l.id] || {}).side === s); if (!L.length) return '';
    return `<h4>${sideName[s]}</h4>` + L.map(l => `<div class="pl"><span>${esc(l.name)}</span><span class="q"><button type="button" data-k="${esc(l.key)}" data-d="-1" aria-label="One less ${esc(l.name)}">&minus;</button>${l.qty}<button type="button" data-k="${esc(l.key)}" data-d="1" aria-label="One more ${esc(l.name)}">+</button></span><em>${money(l.total)}</em></div>`).join('');
  }).join('') + (lines.length ? `<p class="tot"><span>Total by the menu</span><b>${money(order.subtotal)}</b></p>` : '');
  const n = order.count;
  $$('[data-count]').forEach(b => b.textContent = n || '');
  tray.innerHTML = n ? `<div class="tray-in"><span>${n} picked, ${money(order.subtotal)} by the menu</span><a class="btn btn-gold" href="#book" data-go>Add to booking</a></div>` : '';
  send.href = order.link('wa');
}
order.on('change', paint); paint();

/* 6. page machinery */
UI.rail($('#play-rail'), $('#play-dots'));
UI.bar($('.bar'), '#book, footer');
UI.reveal();
