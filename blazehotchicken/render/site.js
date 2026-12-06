/* Blaze Hot Chicken. The page is a WhatsApp chat with the kitchen: messages arrive as you scroll, every + types into
   the message box at the bottom, and Send opens WhatsApp to the Beirut or Maten kitchen with the order written out. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const ITEMS = Object.fromEntries(C.menu.map(m => [m.id, m]));
const BR = Object.fromEntries(C.branches.map(b => [b.id, b]));
const desk = () => matchMedia('(min-width:1040px)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- doodles: the wallpaper tile and the box-side curtain, built from the drawn symbols ---------- */
function tile(color, bg, op) {
  const P = [['d-flame', 16, 14, 46, -14], ['d-fries', 148, 22, 44, 12], ['d-bottle', 82, 108, 40, -10], ['d-donut', 204, 128, 46, 8],
    ['d-leg', 22, 196, 48, 16], ['d-spark', 138, 214, 30, 0], ['d-scooter', 186, 222, 62, -6], ['d-spark', 230, 52, 24, 0], ['d-flame', 112, 196, 30, 10]];
  const body = P.map(([id, x, y, w, r]) => {
    const s = document.getElementById(id), vb = s.getAttribute('viewBox').split(' ').map(Number), h = w * vb[3] / vb[2];
    return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})"><svg x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" viewBox="${vb.join(' ')}">${s.innerHTML}</svg></g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280">${bg ? `<rect width="280" height="280" fill="${bg}"/>` : ''}<g opacity="${op}" style="color:${color}">${body.replace(/#D01425/g, color)}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
$('.wall').style.backgroundImage = tile('#D01425', '', .13);
const BOX = tile('#D01425', '#0B0B0D', .3);
document.documentElement.style.setProperty('--box', tile('#D01425', '#0B0B0D', .22));

/* the BLAZE lockup for the poster and footer (same paths as the sign) */
$$('[data-lockup]').forEach(svg => {
  svg.setAttribute('viewBox', LOGO.viewBox.join(' '));
  svg.classList.add('lockup-svg');
  svg.innerHTML = LOGO.parts.map(p => `<path d="${p.d}" fill="${p.fill}"${p.group === 'wout' ? ' data-o' : ''}/>`).join('');
});

/* Beirut time on every bubble */
const now = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Beirut' }).format(new Date());
$$('[data-now]').forEach(el => el.textContent = now);

/* ---------- 1. the opening: the rooster draws itself like their marker art, fills red and white, the X eye pops,
   the flame feathers flicker and throw embers, BLAZE rises letter by letter, heat haze, a shine, then the black
   doodle box splits open and the logo flies into the chat header ---------- */
const sign = $('#sign'), T0 = performance.now();
function around(c, ids, O, frames, t) {
  ids.forEach(id => {
    const x = c.S.parts[id]; if (!x) return;
    const to = `${(O[0] - x.p.bbox[0]).toFixed(1)}px ${(O[1] - x.p.bbox[1]).toFixed(1)}px`;
    c.animate(x.g, frames.map(f => Object.assign({ transformOrigin: to }, f)), t);
  });
  return t.at + t.dur;
}
const TUFT = ['tuft', 'p13', 'p15'];
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#D01425', strokeWidth: 6 },
  exit: 'split',
  handoff: { at: 2.02, dur: .5 },
  stageWidth: Math.min(innerWidth * .86, 640),
  beats: [
    { type: 'custom', at: 0, run: c => {
      $$('.pr-ov i').forEach((i, k) => { i.style.backgroundImage = BOX; i.style.backgroundSize = '220px'; i.style.boxShadow = k ? 'inset 4px 0 0 #D01425' : 'inset -4px 0 0 #D01425'; });
      const haze = document.createElement('div'); haze.className = 'haze'; document.body.appendChild(haze); c.temp(haze);
      c.animate(haze, [{ opacity: 0, translate: '0 30%' }, { opacity: .85, translate: '0 0%', offset: .5 }, { opacity: 0, translate: '0 -35%' }], { at: 1.1, dur: 1.1, ease: 'ease-in-out' });
      return 0;
    } },
    { type: 'custom', at: 0, run: c => { c.animate(c.svg, [{ translate: '34% 0' }, { translate: '34% 0', offset: .45 }, { translate: '0% 0' }], { at: 0, dur: 1.3, ease: 'cubic-bezier(.6,0,.2,1)' }); return 0; } },
    { type: 'trace', target: ['ink', 'comb', 'eye', 'xeye', 'wattle', 'tuft'], at: 0, dur: .5, stagger: .022, order: 'y' },
    { type: 'trace', target: 'rim', at: .05, dur: .55 },
    { type: 'fill', target: ['rim', 'white', 'tuftw'], at: .42, dur: .3 },
    { type: 'fill', target: ['ink', 'comb', 'eye', 'xeye', 'wattle', 'tuft'], at: .55, dur: .28 },
    { type: 'custom', at: .62, run: c => around(c, ['comb'], [700, 262], [
      { transform: 'scale(.6,.2)' }, { offset: .5, transform: 'scale(1.08,1.2)' }, { offset: .78, transform: 'scale(.97,.95)' }, { transform: 'scale(1,1)' }
    ], { at: .62, dur: .5, ease: 'ease-out' }) },
    { type: 'custom', at: .92, run: c => around(c, ['xeye'], [743, 353], [
      { transform: 'scale(1) rotate(0deg)' }, { offset: .45, transform: 'scale(1.75) rotate(-110deg)' }, { offset: .75, transform: 'scale(.9) rotate(12deg)' }, { transform: 'scale(1) rotate(0deg)' }
    ], { at: .92, dur: .42, ease: 'cubic-bezier(.3,.7,.3,1)' }) },
    { type: 'particles', from: 'xeye', shape: 'star', count: 9, color: ['#FFFFFF', '#FFB444'], at: 1.08, dur: .12, life: .55, speed: 260, gravity: 0, spread: 360, size: 22 },
    { type: 'custom', at: .7, run: c => around(c, TUFT, [826, 640], [
      { transform: 'scale(1,1) skewY(0deg)' }, { offset: .18, transform: 'scale(1.1,.9) skewY(-5deg)' }, { offset: .36, transform: 'scale(.94,1.07) skewY(3deg)' },
      { offset: .54, transform: 'scale(1.07,.95) skewY(-4deg)' }, { offset: .72, transform: 'scale(.97,1.04) skewY(2deg)' }, { transform: 'scale(1,1) skewY(0deg)' }
    ], { at: .7, dur: 1.3, ease: 'ease-in-out' }) },
    { type: 'particles', from: 'tuft', shape: 'spark', count: 22, color: ['#D01425', '#FFB444', '#FFFFFF', '#DC362E'], at: .8, dur: 1, angle: -35, spread: 80, gravity: -120, speed: 420, life: .75, size: 16 },
    { type: 'pop', target: 'wout', at: 1.02, dur: .4, stagger: .06, order: 'x', from: .2, over: 1.12 },
    { type: 'rise', target: 'word', at: 1.06, dur: .45, stagger: .06, order: 'x', dy: 160 },
    { type: 'rise', target: 'sub', at: 1.42, dur: .35, stagger: .022, order: 'x', dy: 50 },
    { type: 'sweep', at: 1.62, dur: .42 }
  ],
  onDone: () => setTimeout(start, 0)
});

/* ---------- 2. the order: one bag, the message goes to whichever kitchen they pick ---------- */
const channels = { whatsapp: '' };
const order = Order.create({ key: 'blazehotchicken', name: 'Blaze', currency: C.currency, items: C.menu, channels, format: fmt });
const money = order.money;
let branch = BR[order.values.branch] ? order.values.branch : '';
if (branch) channels.whatsapp = BR[branch].wa;

function optsLabel(l) { return l.opts && l.opts.length ? ' (' + l.opts.map(o => o.label).join(', ') + ')' : ''; }
function fmt(o) {
  const L = o.lines, v = o.values, b = BR[branch];
  const out = [b ? `Hi Blaze! Order for the ${b.name} kitchen, from your website:` : 'Hi Blaze! Order from your website:'];
  if (!L.length) out.push('I haven\'t picked yet, what do you recommend?');
  L.forEach(l => out.push(`- ${l.qty}x ${l.name}${optsLabel(l)}: ${money(l.total)}`));
  if (L.length) out.push(`Total on the menu: ${money(o.subtotal)}`);
  [['name', 'Name'], ['phone', 'Phone'], ['address', 'Address'], ['note', 'Note']].forEach(([k, lb]) => { const s = String(v[k] || '').trim(); if (s) out.push(lb + ': ' + s); });
  return out.join('\n');
}
function summary() { return order.lines.map(l => `${l.qty}× ${l.name}${optsLabel(l)}`).join(', '); }

/* the composer types the order as it grows */
const typed = $('[data-typed]'), PH = typed.textContent;
let shown = '', typer = 0;
function typeTo(text, animate) {
  cancelAnimationFrame(typer);
  if (!text) { typed.textContent = PH; typed.classList.add('empty'); shown = ''; return; }
  typed.classList.remove('empty');
  const from = text.startsWith(shown) && animate && !RM() ? shown.length : text.length, t0 = performance.now(), dur = Math.min(700, (text.length - from) * 28);
  const step = t => {
    const n = dur ? Math.min(text.length, from + Math.ceil((t - t0) / dur * (text.length - from))) : text.length;
    typed.textContent = text.slice(0, n); typed.scrollLeft = typed.scrollWidth;
    if (n < text.length) typer = requestAnimationFrame(step); else shown = text;
  };
  step(t0);
}
function paint(animate) {
  const n = order.count, msg = order.message(), tot = n ? money(order.subtotal) : '';
  typeTo(summary(), animate);
  $$('[data-bag-count]').forEach(b => b.textContent = n || '');
  $$('[data-total]').forEach(b => b.textContent = tot);
  $('[data-ticket-text]').textContent = n ? msg : 'Tap + on anything in the menu and your order gets written here, ready to send.';
  $('[data-ticket-btn]').textContent = n ? 'Send it, ' + tot : 'Write my order';
  $('[data-to]').textContent = branch ? 'the ' + BR[branch].name + ' kitchen' : 'Blaze';
  const cd = $('[data-closer-draft]'); cd.hidden = !n; $('[data-closer-text]').textContent = msg;
  $('[data-closer-btn]').textContent = n ? 'Send my order, ' + tot : 'Write my order';
  $('[data-closer-line]').textContent = n ? 'Here\'s your message. Check it, add your address, and send it straight to the kitchen.' : 'Send your order and the kitchen confirms the total and the time on WhatsApp.';
  if (sheet.isOpen) renderSheet();
}
order.on('change', d => paint(d.type === 'add'));

/* ---------- 3. kitchens: replies in the hero, cards further down, the choice in the sheet ---------- */
const status = $('.status'), statusText = $('[data-status]'), BASE = 'Delivery only · Beirut & Maten';
function setStatus() { statusText.textContent = branch ? BR[branch].name + ' kitchen · delivery only' : BASE; }
function chooseBranch(id, fromChat) {
  if (!BR[id]) return;
  const changed = id !== branch;
  branch = id; channels.whatsapp = BR[id].wa; order.set('branch', id);
  $$('[data-branch]').forEach(b => { const on = b.dataset.branch === id; b.setAttribute('aria-pressed', on); if (b.getAttribute('role') === 'radio') b.setAttribute('aria-checked', on); });
  $$('.kitchen').forEach(k => k.classList.toggle('on', k.dataset.k === id));
  setStatus(); paint(false);
  if (fromChat && changed) replyInChat(BR[id]);
}
const replyHTML = b => `<button class="reply" type="button" data-branch="${b.id}" aria-pressed="false"><b>${esc(b.name)}</b><small>${esc(b.areas)}</small></button>`;
$('[data-branch-replies]').innerHTML = C.branches.map(replyHTML).join('');
let lastReply = null;
async function replyInChat(b) {
  const hero = $('[data-thread="hero"]');
  if (lastReply) lastReply.forEach(n => n.remove());
  const me = document.createElement('div'); me.className = 'msg out';
  me.innerHTML = `<p>${esc(b.name)} kitchen, please</p><span class="time">${now} <svg class="ticks" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3 3 6-7M7 9l1 1 6-8"/></svg></span>`;
  const them = document.createElement('div'); them.className = 'msg in';
  them.innerHTML = `<p>Done. The ${esc(b.name)} kitchen covers ${esc(b.areas)}. Menu's right below, tap + and I'll write it up.</p><p><a href="#menu">See the menu</a></p><span class="time">${now}</span>`;
  lastReply = [me, them];
  hero.append(me); pop(me, true);
  if (!RM()) { const t = typing(hero); await wait(650); t.remove(); }
  hero.append(them); pop(them);
}

function kitchens() {
  const greet = b => 'https://wa.me/' + b.wa + '?text=' + encodeURIComponent(`Hi Blaze! I'd like to order from the ${b.name} kitchen.`);
  $('[data-kitchens]').innerHTML = C.branches.map(b => `<article class="kitchen" data-k="${b.id}">
<div class="kh"><h3>${esc(b.name)}</h3><svg viewBox="0 0 60 40" aria-hidden="true"><use href="#d-scooter"/></svg></div>
<div class="kb"><p class="areas">${esc(b.areas)}</p><p class="num">WhatsApp ${esc(b.show)}</p>
<button type="button" data-branch="${b.id}" aria-pressed="false" data-go-menu>Order from here</button>
<a href="${greet(b)}" target="_blank" rel="noopener">Message ${esc(b.name)}</a></div></article>`).join('');
}
kitchens();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-branch]'); if (!b) return;
  const inHero = !!b.closest('[data-branch-replies]');
  chooseBranch(b.dataset.branch, inHero);
  if (b.hasAttribute('data-go-menu')) $('#menu').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
});

/* ---------- 4. the menu, inside a message ---------- */
const pct = m => m.was ? Math.round((1 - m.price / m.was) * 100) : 0;
const priceHTML = m => `<span class="price"><b>${money(m.price)}</b>${m.was ? `<s>${money(m.was)}</s>` : ''}</span>`;
const optHTML = m => (m.options || []).filter(g => g.multi).map(g => `<div class="opts" data-group="${esc(g.name)}">${g.choices.map(([c]) => `<button class="opt" type="button" aria-pressed="false" data-opt="${esc(c)}">${esc(c)}</button>`).join('')}</div>`).join('');
const selHTML = m => (m.options || []).filter(g => !g.multi).map(g => `<select data-sel="${esc(g.name)}" aria-label="${esc(g.name)} for ${esc(m.name)}">${g.choices.map(([c]) => `<option>${esc(c)}</option>`).join('')}</select>`).join('');
const card = m => `<article class="card" data-item="${m.id}"><div class="ph"><img src="${m.photo}" alt="${esc(m.name)}" width="300" height="200" loading="lazy">${pct(m) ? `<span class="tag">-${pct(m)}%</span>` : ''}</div>
<div class="bd"><h3>${esc(m.name)}</h3>${m.desc ? `<p class="ds">${esc(m.desc)}</p>` : ''}${optHTML(m)}<div class="buy">${priceHTML(m)}<button class="add" type="button" data-add="${m.id}" aria-label="Add ${esc(m.name)}">+</button></div></div></article>`;
const DRINK = '<svg viewBox="0 0 40 46" aria-hidden="true"><use href="#d-bottle"/></svg>';
const row = m => `<div class="row" data-item="${m.id}">${m.photo ? `<img src="${m.photo}" alt="" width="48" height="48" loading="lazy">` : `<span class="noimg">${DRINK}</span>`}
<div><h3>${esc(m.name)}</h3>${m.desc ? `<p class="ds">${esc(m.desc)}</p>` : ''}${selHTML(m)}</div><div class="buy">${priceHTML(m)}<button class="add" type="button" data-add="${m.id}" aria-label="Add ${esc(m.name)}">+</button></div></div>`;
const tabs = $('[data-tabs]'), box = $('[data-menu]');
tabs.innerHTML = C.cats.map(([id, label], i) => `<button class="tab" role="tab" id="tab-${id}" aria-controls="pan-${id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" type="button" data-tab="${id}">${esc(label)}</button>`).join('');
box.innerHTML = C.cats.map(([id], i) => {
  const L = C.menu.filter(m => m.cat === id), cards = id === 'mains' || id === 'combos';
  return `<div class="panel" role="tabpanel" id="pan-${id}" aria-labelledby="tab-${id}"${i ? ' hidden' : ''}>${cards ? `<div class="rail">${L.map(card).join('')}</div><div class="dots"></div>` : `<div class="rows">${L.map(row).join('')}</div>`}</div>`;
}).join('');
const rails = {};
$$('.panel').forEach(p => { const r = $('.rail', p); if (r) rails[p.id] = UI.rail(r, $('.dots', p)); });
function showTab(id, focus) {
  $$('.tab').forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  $$('.panel').forEach(p => {
    const on = p.id === 'pan-' + id; p.hidden = !on;
    if (on && !RM()) $$('.card,.row', p).slice(0, 4).forEach((el, k) => el.animate([{ opacity: 0, translate: '24px 0' }, { opacity: 1, translate: '0 0' }], { duration: 380, delay: k * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  });
  window.dispatchEvent(new Event('resize'));
}
tabs.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) showTab(t.dataset.tab); });
tabs.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const T = $$('.tab'), i = T.findIndex(t => t.getAttribute('aria-selected') === 'true'), n = (i + (e.key === 'ArrowRight' ? 1 : -1) + T.length) % T.length;
  showTab(T[n].dataset.tab, true);
});
$$('[data-price]').forEach(el => { const m = ITEMS[el.dataset.price]; el.innerHTML = `<b>${money(m.price)}</b>${m.was ? `<s>${money(m.was)}</s>` : ''}`; el.classList.add('price'); });

document.addEventListener('click', e => {
  const o = e.target.closest('.opt'); if (o) { o.setAttribute('aria-pressed', o.getAttribute('aria-pressed') !== 'true'); return; }
  const a = e.target.closest('[data-add]'); if (!a) return;
  const m = ITEMS[a.dataset.add], host = a.closest('[data-item]'), opts = [];
  if (host) {
    $$('.opts', host).forEach(g => $$('.opt[aria-pressed=true]', g).forEach(b => opts.push({ group: g.dataset.group, label: b.dataset.opt, price: 0 })));
    $$('select[data-sel]', host).forEach(s => opts.push({ group: s.dataset.sel, label: s.value, price: 0 }));
  }
  order.add(m, { opts });
  const img = host && $('img', host);
  const to = desk() ? $('.ticket-draft') : $('.sendbtn');
  if (img && !RM()) flyPhoto(img, to); else order.fly(a, to);
  $('.composer').classList.remove('bump'); void $('.composer').offsetWidth; $('.composer').classList.add('bump');
  UI.toast(m.name + ' added');
  if (host) $$('.opt[aria-pressed=true]', host).forEach(b => b.setAttribute('aria-pressed', 'false'));
});
/* the item's own photo (whole, a small rounded rectangle) arcs into the send button */
function flyPhoto(img, to) {
  if (!to || !to.getBoundingClientRect().width) return;
  const a = img.getBoundingClientRect(), b = to.getBoundingClientRect(), f = img.cloneNode();
  f.removeAttribute('loading'); f.alt = '';
  f.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:cover;border-radius:12px;z-index:9994;pointer-events:none;box-shadow:0 10px 30px rgba(11,1,2,.3)`;
  document.body.appendChild(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = 40 / a.width;
  f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 80}px) scale(${(1 + s) / 2}) rotate(-8deg)`, opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(4deg)`, opacity: .2 }],
    { duration: 620, easing: 'cubic-bezier(.5,0,.4,1)' }).onfinish = () => f.remove();
}

/* ---------- 5. the checkout sheet ---------- */
const sheetEl = $('#checkout'), sheet = UI.sheet(sheetEl), send = $('[data-co-send]');
$('[data-co-branches]').innerHTML = C.branches.map(b => replyHTML(b).replace('aria-pressed="false"', 'role="radio" aria-checked="false" aria-pressed="false"')).join('');
$$('.co-fields [name]').forEach(f => {
  f.value = order.values[f.name] || '';
  f.addEventListener('input', () => { order.set(f.name, f.value); f.removeAttribute('aria-invalid'); $('[data-co-err]').textContent = ''; renderPreview(); });
});
function renderPreview() {
  $('[data-co-text]').textContent = order.message();
  const url = branch ? order.link('wa') : '#';
  send.href = url;
  $('[data-co-send-label]').textContent = branch ? 'Send to ' + BR[branch].name + ' on WhatsApp' : 'Send on WhatsApp';
}
function renderSheet() {
  const L = order.lines;
  $('[data-co-lines]').innerHTML = L.length ? L.map(l => `<div class="co-line"><div><b>${esc(l.name)}</b><small>${esc(optsLabel(l).replace(/^ \(|\)$/g, ''))} ${money(l.total)}</small></div>
<span class="qty"><button type="button" data-q="${esc(l.key)}" data-d="-1" aria-label="One less ${esc(l.name)}">−</button><output>${l.qty}</output><button type="button" data-q="${esc(l.key)}" data-d="1" aria-label="One more ${esc(l.name)}">+</button></span></div>`).join('')
    : '<p class="co-empty">Nothing in yet. <a href="#menu" data-close>Pick from the menu</a>, or send a message and ask what\'s good today.</p>';
  $('[data-co-sum]').innerHTML = L.length ? `<span>Total on the menu</span><span>${money(order.subtotal)}</span>` : '';
  renderPreview();
}
sheetEl.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q) order.inc(q.dataset.q, +q.dataset.d); });
document.addEventListener('click', e => { const b = e.target.closest('[data-open-order]'); if (b) { renderSheet(); sheet.open(b); } });
send.addEventListener('click', e => {
  const err = $('[data-co-err]'); let bad = null;
  if (!branch) { err.textContent = 'Pick the kitchen that delivers to you first.'; e.preventDefault(); $('[data-co-branches] .reply').focus(); return; }
  [['name', 'Add your name for the order.'], ['address', 'Add your delivery address so the kitchen knows where to bring it.']].forEach(([n, m]) => {
    const f = $(`.co-fields [name="${n}"]`); if (!f.value.trim()) { f.setAttribute('aria-invalid', 'true'); bad = bad || [f, m]; }
  });
  if (bad) { e.preventDefault(); err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = ''; send.href = order.link('wa');
});

/* ---------- 6. the chat choreography: typing dots, then the messages pop in, one thread at a time ---------- */
function typing(where, before) {
  const t = document.createElement('div'); t.className = 'typing'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<i></i><i></i><i></i>';
  before ? where.insertBefore(t, before) : where.appendChild(t);
  status.classList.add('is-typing'); statusText.textContent = 'typing…';
  const rm = t.remove.bind(t); t.remove = () => { rm(); status.classList.remove('is-typing'); setStatus(); };
  return t;
}
function pop(el, out) {
  if (RM()) return;
  el.animate([{ opacity: 0, transform: 'translateY(14px) scale(.82)' }, { opacity: 1, transform: 'translateY(-2px) scale(1.02)', offset: .7 }, { opacity: 1, transform: 'none' }],
    { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  drawDoodles(el);
}
function drawDoodles(el) {
  $$('.doodles use', el).forEach((u, k) => {
    u.animate([{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0 }], { duration: 700, delay: 250 + k * 160, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
  });
}
const EXTRA = {
  collab: el => {
    const h = $('.hms', el); if (!h) return;
    $('.heat', h).animate([{ opacity: 0, transform: 'translateX(-60px) rotate(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 120, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
    $('.sweet', h).animate([{ opacity: 0, transform: 'translateX(60px) rotate(8deg)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 260, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
    $('.meets', h).animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: 560, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' });
  }
};
async function play(th, fast) {
  if (th.dataset.on) return; th.dataset.on = '1';
  const kids = [...th.children];
  if (RM()) { th.classList.add('played'); return; }
  kids.forEach(k => k.style.opacity = '0');
  th.classList.add('played');
  let prevIn = false;
  for (const [i, k] of kids.entries()) {
    const incoming = k.classList.contains('msg') && k.classList.contains('in') || k.classList.contains('kitchens');
    if (incoming && !(fast && i < 2)) {
      const t = typing(th, k); await wait(prevIn ? 380 : 560); t.remove();
    }
    k.style.opacity = '';
    pop(k, k.classList.contains('out'));
    if (EXTRA[th.dataset.thread] && k.classList.contains('msg')) EXTRA[th.dataset.thread](k);
    prevIn = incoming;
    await wait(incoming ? 170 : 120);
  }
}
let started = false;
function start() {
  if (started) return; started = true;
  setStatus();
  const hero = $('[data-thread="hero"]');
  play(hero, performance.now() - T0 < 600);
  if (!('IntersectionObserver' in window)) { $$('.thread').forEach(t => play(t, true)); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  $$('.thread').forEach(t => t !== hero && io.observe(t));
}
setTimeout(start, 6000);

/* ---------- 7. clips play only while on screen; reduced motion gets controls instead ---------- */
const clips = $$('video[data-clip]');
if (RM()) clips.forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
else if ('IntersectionObserver' in window) {
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p) p.catch(() => { }); } else v.pause();
  }), { threshold: .3 });
  clips.forEach(v => vio.observe(v));
}
document.addEventListener('visibilitychange', () => { if (document.hidden) clips.forEach(v => v.pause()); });

/* ---------- 8. album, phone bar, first paint ---------- */
$('[data-album]').innerHTML = C.posts.map(p => `<a href="https://www.instagram.com/p/${p.code}/" target="_blank" rel="noopener" aria-label="Open this post on Instagram"><img src="${p.img}" alt="${esc(p.alt)}" width="300" height="300" loading="lazy"></a>`).join('');
UI.bar($('.composer'), '#closer, .foot');
if (branch) chooseBranch(branch); else setStatus();
paint(false);
