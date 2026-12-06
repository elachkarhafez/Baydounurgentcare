/* Burger Society. The engine (window.Prime) gives machinery; the choreography, the board and the copy are this site's. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, H = document.documentElement;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const money = v => v == null ? '' : (Number.isInteger(v) ? v : v.toFixed(2)) + '$';
const byId = {}; C.menu.forEach(i => byId[i.id] = i);

/* 2. the order and the two branches. The WhatsApp number and the phone follow the branch picked in the sheet. */
const chan = { whatsapp: C.branches[0].whatsapp, tel: C.branches[0].phone };
const branchOf = n => C.branches.find(b => b.name === n);
const order = Order.create({
  key: 'burgersocietylb', name: C.name, currency: C.currency, items: C.menu, channels: chan,
  steps: [
    { id: 'where', title: 'Which branch?', fields: [
      { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true, error: 'Pick Old Souks or LAU.', msg: false },
      { name: 'mode', label: 'How', type: 'choice', options: ['Pick up', 'Delivery'], required: true, error: 'Pick up or delivery?', msg: false },
      { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address', msg: false }] },
    { id: 'details', title: 'Your name', fields: [
      { name: 'name', label: 'Name', required: true, autocomplete: 'given-name', msg: false },
      { name: 'note', label: 'Anything to add or leave out', type: 'textarea', msg: false }] },
    { id: 'review', title: 'Check it and send', review: true }],
  format: o => {
    const v = o.values, b = branchOf(v.branch), out = [`Hi Burger Society${b ? ' ' + b.name : ''}! Order from your website:`];
    if (!o.lines.length) out.push('(Nothing picked yet.)');
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}${l.opts.length ? ', ' + l.opts.map(x => x.label).join(', ') : ''}: ${money(l.total)}`));
    if (o.subtotal) out.push('Total by the menu: ' + money(o.subtotal));
    if (v.mode) out.push(v.mode === 'Delivery' ? 'Delivery to: ' + (v.address || '') : 'Pick up' + (b ? ' from ' + b.name : ''));
    if (v.name) out.push('Name: ' + v.name);
    if (v.note) out.push('Note: ' + v.note);
    return out.join('\n');
  }
});
order.money = money;
const syncBranch = () => { const b = branchOf(order.values.branch) || C.branches[0]; chan.whatsapp = b.whatsapp; chan.tel = b.phone; };
syncBranch(); order.on('field', d => { if (d.name === 'branch') syncBranch(); });
Order.ui(order, {
  bagTitle: 'Your order', empty: 'Nothing here yet. Tap a price on the board.', primary: 'wa', channels: ['wa', 'tel'],
  labels: { wa: 'Send it on WhatsApp', tel: 'Call the branch instead' },
  note: 'Nothing is sent until you press send in WhatsApp. The branch confirms the total and the time.'
});

/* 3. the board: every price is a button */
const sizeLabel = s => `${s[0]} ${s[1]}`;
const headFor = { beef: ['burgers', 'beef'], chicken: ['burgers', 'chicken'], sweet: ['burger', 'sweet'], sides: ['sides'], drinks: ['drinks'] };
const use = (id, cls) => { const s = document.getElementById('h-' + id), vb = s ? s.getAttribute('viewBox') : '0 0 1 1'; return `<svg class="${cls || ''}" viewBox="${vb}" aria-hidden="true"><use href="#h-${id}"/></svg>`; };
function tileHTML(item, si) {
  const s = item.sized ? C.sizes[si] : null, p = item.price + (s ? s[2] : 0);
  return `<button type="button" class="tile" data-add="${item.id}"${s ? ` data-size="${si}"` : ''} aria-label="Add ${esc(item.name)}${s ? ', ' + s[0].toLowerCase() + ' ' + s[1] : ''}, ${p} dollars"><span>${money(p)}</span><em hidden></em></button>`;
}
function rowHTML(item, i) {
  return `<div class="row" style="--i:${i}"><b>${esc(item.name)}</b><div class="row-p">${item.sized ? C.sizes.map((_, si) => tileHTML(item, si)).join('') : tileHTML(item)}</div>${item.desc ? `<p>${esc(item.desc)}</p>` : ''}</div>`;
}
$('#tabs').innerHTML = C.cats.map(([id, label], i) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(label)}</button>`).join('');
$('#panels').innerHTML = C.cats.map(([id, label], i) => {
  const h = headFor[id], items = C.menu.filter(m => m.cat === id);
  return `<div class="board" role="tabpanel" id="panel-${id}" data-cat="${id}" aria-labelledby="tab-${id}"${i ? ' hidden' : ''}>` +
    `<div class="b-head"><div class="b-title">${h.length > 1 ? use(h[0]) + use(h[1], 'sub-w') : use(h[0], 'two')}</div>` +
    (id === 'beef' ? `<div class="cols" aria-hidden="true">${C.sizes.map(s => `<span>${s[0][0]}<small>${s[1]}</small></span>`).join('')}</div>` : '') +
    `</div>${items.map(rowHTML).join('')}</div>`;
}).join('');
const tabs = $$('#tabs [role=tab]'), panels = $$('#panels .board');
function showTab(i, focus) {
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
  panels.forEach((p, k) => { p.hidden = k !== i; p.classList.remove('swap'); });
  if (!UI.RM()) { void panels[i].offsetWidth; panels[i].classList.add('swap'); }
  if (focus) tabs[i].focus();
  tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: UI.RM() ? 'auto' : 'smooth' });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => showTab(i));
  t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); showTab((i + d + tabs.length) % tabs.length, true); } });
});
const bagBtn = () => $$('[data-bag]').find(b => b.offsetParent !== null && (b.closest('.bar') || b.classList.contains('topbtn'))) || $('[data-bag]');
function addItem(id, si, btn) {
  const item = byId[id], s = item.sized ? C.sizes[si == null ? 0 : +si] : null;
  order.add(item, { opts: s ? [{ group: 'Size', label: sizeLabel(s), price: s[2] }] : [] });
  if (btn) { btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); order.fly(btn, bagBtn(), { size: 22 }); }
  UI.toast(`${item.name}${s ? ', ' + s[0].toLowerCase() : ''}. On your order.`, 1800);
}
document.addEventListener('click', e => { const t = e.target.closest('[data-add]'); if (t) addItem(t.dataset.add, t.dataset.size, t); });
function paint() {
  const n = {}; order.lines.forEach(l => { const k = l.id + '|' + (l.opts[0] ? l.opts[0].label : ''); n[k] = (n[k] || 0) + l.qty; });
  $$('.tile').forEach(t => {
    const item = byId[t.dataset.add], s = item.sized ? C.sizes[+t.dataset.size] : null, q = n[item.id + '|' + (s ? sizeLabel(s) : '')] || 0, em = $('em', t);
    t.classList.toggle('has', q > 0); em.hidden = !q; em.textContent = q || '';
  });
  const c = order.count;
  $('#tabstrip').innerHTML = c
    ? `<span>${c} on your order, ${money(order.subtotal)}</span><button type="button" class="btn btn-w" data-bag-open>Send it</button>`
    : '<span>Nothing on your order yet. Tap a price.</span>';
}
order.on('change', paint); paint();
document.addEventListener('click', e => { if (e.target.closest('[data-bag-open]')) { const b = $('[data-bag]'); b && b.click(); } });

/* 4. most ordered: their February post, each photo arrives as four quarters that close into the whole frame */
$('#most-rail').innerHTML = C.most.map((m, i) => {
  const it = byId[m.id];
  return `<article class="mo"><div class="shot" data-reveal style="--img:url(${m.photo});--d:${i * .12}s"><img src="${m.photo}" alt="${esc(m.alt)}" width="800" height="1000" loading="lazy">` +
    [0, 1, 2, 3].map(k => `<i style="--k:${k}"></i>`).join('') + `</div><div class="mo-t"><b>${esc(it.name)}</b><p>${esc(it.desc)}</p>` +
    `<button type="button" class="btn btn-b" data-add="${it.id}"${it.sized ? ' data-size="0"' : ''}>Add ${it.sized ? 'a single' : 'one'}, ${money(it.price)}</button></div></article>`;
}).join('');
UI.rail($('#most-rail'), $('#most-dots'));
UI.rail($('#swipe-rail'), $('#swipe-dots'));

/* 5. the two branches, and the same thing as a sheet behind every "Call a branch" */
const wa = b => `https://wa.me/${b.whatsapp}?text=${encodeURIComponent('Hi Burger Society ' + b.name + '!')}`;
const acts = b => `<a class="btn btn-b" href="${wa(b)}" target="_blank" rel="noopener">WhatsApp ${esc(b.name)}</a>` +
  `<a class="btn btn-i" href="tel:${b.phone}" aria-label="Call ${esc(b.name)} on ${esc(b.label)}">Call</a>` +
  `<a class="btn btn-i" href="${esc(b.maps)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(b.name)}">Directions</a>`;
$('#branch-list').innerHTML = C.branches.map((b, i) =>
  `<article class="br" data-reveal style="--d:${i * .1}s"><div class="br-ph" id="ph-${b.id}">${b.photos.map(p => `<img src="${p[0]}" alt="${esc(p[1])}" width="${p[2]}" height="${p[3]}" loading="lazy">`).join('')}</div>` +
  `<div class="dots br-dots" id="phd-${b.id}"></div><div class="br-t"><h3>${esc(b.name)}</h3><p class="q">${esc(b.line)}</p><p class="n">${esc(b.area)} · ${esc(b.label)}</p>` +
  `<p class="hrs">Call or message for today's hours.</p><div class="br-act">${acts(b)}</div></div></article>`).join('');
C.branches.forEach(b => UI.rail($('#ph-' + b.id), $('#phd-' + b.id)));
const bs = document.createElement('div');
bs.setAttribute('aria-labelledby', 'bs-h');
bs.innerHTML = '<div class="pr-sheet-top"><h2 id="bs-h">Call a branch</h2><button type="button" class="pr-x" data-close aria-label="Close">&times;</button></div>' +
  C.branches.map(b => `<div class="bs-b"><h3>${esc(b.name)}</h3><p>${esc(b.area)} · ${esc(b.label)}</p><div class="bs-act">${acts(b)}</div></div>`).join('');
document.body.appendChild(bs);
const bsheet = UI.sheet(bs);
$$('[data-branches]').forEach(b => b.addEventListener('click', () => bsheet.open(b)));

/* 6. the reels: the hero plays once the opening is done, both pause off screen, the kitchen one has its own sound */
const pov = $('#pov'), kvid = $('#kvid'), sound = $('#sound');
function watch(v, min) {
  if (UI.RM()) { v.controls = true; return; }
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const p = v.play(); p && p.catch(() => { }); } else v.pause(); }), { threshold: min }).observe(v);
}
let heroOn = false;
function startHero() { if (heroOn) return; heroOn = true; watch(pov, .25); }
watch(kvid, .4);
sound.addEventListener('click', () => {
  kvid.muted = !kvid.muted; sound.setAttribute('aria-pressed', !kvid.muted); $('span', sound).textContent = kvid.muted ? 'Hear the grill' : 'Mute the grill';
  if (!kvid.muted) { const p = kvid.play(); p && p.catch(() => { }); }
});

/* 7. page machinery: in-page links glide (no CSS scroll-behavior), reveals, the phone bar */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();

/* 8. the opening (last, so everything it starts already exists): the wordmark drops in the usual way, a steel press comes down and smashes it flat like a patty,
      steam and spatter, the press lifts, the letters spring back, shine, then the blue lifts like the press did. About 2.4 s. */
const sign = $('#sign');
const puff = s => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('r', s); e.setAttribute('fill', 'url(#bs-puff)'); return e; };
function smashBeat(c, b) {
  const vb = c.vb, T0 = b.at, P = c.S.parts, top = 110, flat = .5, floor = 1185, gap = 34;
  const line2Top = floor - (floor - 716) * flat, plateEnd = line2Top - gap - (594 - 138) * flat - 14;
  // the press: parchment, steel plate, post and grip, drawn in the logo's own coordinates
  const g = document.createElementNS(NS, 'g'), mk = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); g.appendChild(e); return e; };
  const cx = vb[0] + vb[2] / 2, w = vb[2] + 260;
  mk('rect', { x: cx - 70, y: top - 640, width: 140, height: 420, fill: '#7C848C' });
  mk('rect', { x: cx - 330, y: top - 720, width: 660, height: 120, rx: 60, fill: '#011F60' });
  mk('rect', { x: cx - w / 2, y: top - 230, width: w, height: 200, rx: 36, fill: '#B9BEC2' });
  mk('rect', { x: cx - w / 2, y: top - 230, width: w, height: 60, rx: 30, fill: '#DCE0E3' });
  mk('rect', { x: cx - w / 2 - 50, y: top - 34, width: w + 100, height: 34, rx: 8, fill: '#F7F8F6' });
  c.S.fx.appendChild(g); c.temp(g);
  // soft steam puffs take this gradient (no blur filter, so slow phones keep up)
  const df = document.createElementNS(NS, 'defs'); df.innerHTML = '<radialGradient id="bs-puff"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  c.S.fx.appendChild(df); c.temp(df);
  const down = plateEnd - top, off = -(vb[3] * 7);
  c.animate(g, [
    { translate: `0px ${off}px`, offset: 0, easing: 'cubic-bezier(.5,0,.9,.4)' },
    { translate: '0px 0px', offset: .28, easing: 'cubic-bezier(.3,0,.2,1)' },
    { translate: `0px ${down}px`, offset: .46 },
    { translate: `0px ${down}px`, offset: .70, easing: 'cubic-bezier(.6,0,.9,.5)' },
    { translate: `0px ${off}px`, offset: 1 }
  ], { at: T0, dur: .72, ease: 'linear' });
  // each letter: squash to half height, spread a little, and land where a pressed stack would sit
  Object.values(P).forEach(x => {
    const bb = x.p.bbox, hgt = bb[3] - bb[1], cy = (bb[1] + bb[3]) / 2, up = x.p.group === 'burger';
    const bottom = up ? line2Top - gap + (bb[3] - 594) * flat : bb[3];
    const dy = bottom - cy - hgt * flat / 2, sx = 1.06;
    c.animate(x.g, [
      { scale: '1 1', translate: '0px 0px', offset: 0 },
      { scale: '1 1', translate: '0px 0px', offset: .28, easing: 'cubic-bezier(.3,0,.2,1)' },
      { scale: `${sx} ${flat}`, translate: `0px ${dy.toFixed(1)}px`, offset: .46 },
      { scale: `${sx} ${flat}`, translate: `0px ${dy.toFixed(1)}px`, offset: .70, easing: 'cubic-bezier(.2,.9,.3,1)' },
      { scale: '.97 1.12', translate: `0px ${(-hgt * .05).toFixed(1)}px`, offset: .88, easing: 'ease-in-out' },
      { scale: '1 1', translate: '0px 0px', offset: 1 }
    ], { at: T0, dur: .72 + .16, ease: 'linear' });
  });
  return T0 + .88;
}
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, stroke: false },
  exit: 'lift',
  handoff: { at: 1.5, dur: .55 },
  beats: [
    { type: 'rise', target: 'burger', at: 0, dur: .28, stagger: .03, dy: -LOGO.viewBox[3] * .35 },
    { type: 'rise', target: 'society', at: .06, dur: .28, stagger: .028, dy: LOGO.viewBox[3] * .35 },
    { type: 'custom', at: .52, run: smashBeat },
        { type: 'particles', shape: puff, from: 'society', count: 9, color: '#ffffff', at: .85, dur: .18, opacity: .55, life: .7, angle: -90, spread: 50, size: LOGO.viewBox[2] * .075, speed: LOGO.viewBox[2] * .18, gravity: -LOGO.viewBox[2] * .1 },
    { type: 'particles', shape: 'dot', from: [LOGO.viewBox[0] + 80, 1040], angle: 205, spread: 70, count: 9, color: ['#E4E2DD', '#ffffff'], at: .85, dur: .08, life: .5, size: 34 },
    { type: 'particles', shape: 'dot', from: [LOGO.viewBox[0] + LOGO.viewBox[2] - 80, 1040], angle: -25, spread: 70, count: 9, color: ['#E4E2DD', '#ffffff'], at: .85, dur: .08, life: .5, size: 34 },
    { type: 'sweep', at: 1.15, dur: .42 }
  ],
  onDone: () => { H.classList.add('go'); startHero(); }
});
