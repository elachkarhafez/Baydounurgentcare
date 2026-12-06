/* Fog & Fin. The engine (window.Prime) gives machinery; the choreography, copy and the scale are this site's. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const byId = {}; C.menu.forEach(m => byId[m.id] = m);
const big = { sushiburger: 1, bao: 1, burrito: 1, cup: 1, crispy: 1, pokeburger: 1 };
const pic = (id, l) => 'media/menu/' + id + (l && big[id] ? '-l' : '') + '.webp';
let curCut = 'raw', rail = null;

/* 0. the salmon marble from their menu cover: orange fat lines running across pink flesh */
function marble(svg, seed) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const bands = [];
  for (let k = 0; k < 11; k++) {
    const y0 = -420 + k * 125 + r() * 40, w0 = 8 + r() * 34, ph = r() * 6, amp = 26 + r() * 30, top = [], bot = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, x = -260 + t * 1720, y = y0 + t * 860 + Math.sin(t * 7 + ph) * amp;
      const w = w0 * (.25 + .75 * Math.abs(Math.sin(t * 3.2 + ph))) + 2;
      top.push([x, y - w / 2]); bot.unshift([x, y + w / 2]);
    }
    const pts = top.concat(bot).map(p => p[0].toFixed(0) + ' ' + p[1].toFixed(0));
    bands.push(`<path d="M${pts.join('L')}Z"/>`);
  }
  svg.innerHTML = `<rect x="-200" y="-200" width="1600" height="1300" fill="#E31A54"/><g class="drift" fill="#F26325">${bands.join('')}</g>`;
}
$$('[data-marble]').forEach((s, i) => marble(s, 7 + i * 31));

/* 1. the opening: the wave draws and breaks with spray, FOG rises, "and" is written by hand, FIN rises, shine, lift */
const sign = $('#sign');
/* the swell: two orange fat lines from their menu cover wash through under the letters before the wave breaks */
function swell(ctx, b) {
  const [x, y, w, h] = ctx.vb, NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g');
  [[.97, 34, 0], [1.05, 18, .12]].forEach(([yy, sw, d]) => {
    const p = document.createElementNS(NS, 'path'), y0 = y + h * yy;
    p.setAttribute('d', `M${x - 80} ${y0} C${x + w * .25} ${y0 - 70} ${x + w * .45} ${y0 + 60} ${x + w * .7} ${y0 - 10} S${x + w + 40} ${y0 - 60} ${x + w + 120} ${y0}`);
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#F26325'); p.setAttribute('stroke-width', sw); p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('pathLength', 100); p.setAttribute('stroke-dasharray', '100 100');
    g.appendChild(p);
    ctx.animate(p, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { at: b.at + d, dur: .55, ease: 'cubic-bezier(.5,0,.3,1)' });
    ctx.animate(p, [{ strokeDashoffset: 0 }, { strokeDashoffset: -100 }], { at: b.at + d + .55, dur: .5, ease: 'cubic-bezier(.6,0,.4,1)' });
  });
  ctx.svg.insertBefore(g, ctx.svg.firstChild); ctx.temp(g);
  return b.at + 1.17;
}
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 5, strokeColor: '#E31A54' },
  exit: 'lift',
  handoff: { at: 1.64, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run: swell },
    { type: 'rise', target: 'fog', at: .22, stagger: .09, dy: 160, dur: .5 },
    { type: 'rise', target: 'fin', at: .5, stagger: .09, dy: 160, dur: .5 },
    { type: 'trace', target: 'wave', at: .45, dur: .5 },
    { type: 'fill', target: 'wave', at: .8, dur: .25 },
    { type: 'particles', shape: 'bubble', from: [1080, 150], count: 12, color: ['#F26325', '#E31A54', '#ffffff'], size: 22, speed: 240, angle: -40, spread: 70, gravity: 260, life: .75, at: .88, dur: .3, seed: 5 },
    { type: 'trace', target: 'and', at: .95, dur: .5 },
    { type: 'fill', target: 'and', at: 1.3, dur: .2 },
    { type: 'sweep', at: 1.25, dur: .4 }
  ]
});

/* 2. the tray (the bag) and its hand-offs: Instagram DM (copied, then opened) or the branch's Toters page */
const fmt = v => '$' + (Math.round(v * 100) / 100).toFixed(v % 1 ? 2 : 0);
const grams = () => order.lines.reduce((a, l) => a + (byId[l.id].g || 0) * l.qty, 0);
const order = Order.create({
  key: 'fogandfin', name: C.name, currency: C.currency, items: C.menu, channels: { ig: C.ig },
  format: o => {
    const out = ['Hi Fog & Fin! I picked this on your website:'];
    o.lines.forEach(l => out.push(`- ${l.qty}x ${l.name}: ${fmt(l.total)}`));
    if (!o.lines.length) out.push('(Nothing yet. What do you recommend?)');
    else out.push(`Total on your menu: ${fmt(o.subtotal)}`, `Salmon: ${grams()} g`);
    const b = C.branches.find(x => x.id === o.values.branch);
    if (b) out.push('Branch: ' + b.name);
    if (o.values.how) out.push(o.values.how);
    return out.join('\n');
  }
});
if (!order.values.branch) order.set('branch', 'naccache');

const dial = $('[data-dial]');
let ticks = '';
for (let i = 0; i <= 20; i++) {
  const a = (-120 + i * 12) * Math.PI / 180, r1 = i % 5 ? 33 : 29;
  ticks += `<line x1="${(60 + Math.sin(a) * r1).toFixed(1)}" y1="${(66 - Math.cos(a) * r1).toFixed(1)}" x2="${(60 + Math.sin(a) * 37).toFixed(1)}" y2="${(66 - Math.cos(a) * 37).toFixed(1)}" stroke="#451316" stroke-opacity="${i % 5 ? .35 : .8}" stroke-width="${i % 5 ? 1.5 : 2.4}" stroke-linecap="round"/>`;
}
dial.innerHTML = `<rect x="22" y="3" width="76" height="9" rx="4.5" fill="#F26325"/><rect x="54" y="10" width="12" height="8" fill="#F26325"/>
<rect x="6" y="16" width="108" height="102" rx="24" fill="#E31A54"/><circle cx="60" cy="66" r="42" fill="#FFF3EA"/>${ticks}
<path d="M38 92h44" stroke="#E31A54" stroke-width="2" stroke-linecap="round" opacity=".4"/>
<g class="needle"><path d="M60 70V30" stroke="#E31A54" stroke-width="3.4" stroke-linecap="round"/></g><circle cx="60" cy="66" r="5.5" fill="#F26325"/>`;
const needle = $('.needle', dial);

function paintTotals(bump) {
  const g = grams(), n = order.count;
  $$('[data-tray-g]').forEach(el => el.textContent = g + ' g');
  $('[data-scale-g]').textContent = g;
  $('[data-scale-n]').textContent = n + (n === 1 ? ' dish' : ' dishes');
  $('[data-scale-sum]').textContent = fmt(order.subtotal);
  needle.style.rotate = (-120 + Math.min(g, 1000) / 1000 * 240) + 'deg';
  if (bump) { const s = $('.scale'); s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
}

function addItem(id, btn) {
  const it = byId[id]; order.add(it);
  const to = $('.traybtn'); if (btn && to && to.offsetParent) order.fly(btn, to);
  UI.toast(it.name + (it.g ? ', +' + it.g + ' g' : '') + ' on your tray');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) addItem(b.dataset.add, b); });

const tray = UI.sheet($('#tray'));
$$('[data-tray]').forEach(b => b.addEventListener('click', () => tray.open(b)));
function paintTray() {
  const L = order.lines, b = C.branches.find(x => x.id === order.values.branch) || C.branches[0];
  const how = ['Dine in', 'Take away'];
  $('[data-tray-body]').innerHTML = (L.length ? L.map(l => {
    const it = byId[l.id];
    return `<div class="tline"><div class="n">${esc(l.name)}<small>${it.g ? it.g + ' g of salmon, ' : ''}${fmt(l.unit)} each</small></div>
      <div class="pr-qty"><button type="button" data-inc="${esc(l.key)}" data-d="-1" aria-label="One less ${esc(l.name)}">&minus;</button><span>${l.qty}</span><button type="button" data-inc="${esc(l.key)}" data-d="1" aria-label="One more ${esc(l.name)}">+</button></div></div>`;
  }).join('') + `<div class="totals"><span>On the menu</span><span class="big">${fmt(order.subtotal)}</span><span>Salmon</span><span>${grams()} g</span></div>`
    : `<p class="empty">Nothing on your tray yet. Pick a cut and add a few dishes.</p>`) +
    `<h3>Which branch?</h3><div class="pr-choices">${C.branches.map(x => `<label class="pr-choice"><input type="radio" name="br" value="${x.id}"${x.id === b.id ? ' checked' : ''}><span>${esc(x.name)}</span></label>`).join('')}</div>
    <h3>How?</h3><div class="pr-choices">${how.map(h => `<label class="pr-choice"><input type="radio" name="how" value="${h}"${order.values.how === h ? ' checked' : ''}><span>${h}</span></label>`).join('')}</div>
    <div class="send"><a class="btn main" data-send-ig href="${esc(order.link('ig'))}" target="_blank" rel="noopener">Copy it and DM @${esc(C.ig)}</a>
    <a class="btn" href="${esc(b.toters)}" target="_blank" rel="noopener">Order on Toters, ${esc(b.name)}</a></div>
    <p class="note">Prices are from their menu PDF and may have changed. Instagram can't be filled in for you, so your order is copied to paste in the chat.</p>`;
}
$('#tray').addEventListener('click', e => {
  const q = e.target.closest('[data-inc]'); if (q) order.inc(q.dataset.inc, +q.dataset.d);
  if (e.target.closest('[data-send-ig]')) order.send('ig', true);
});
$('#tray').addEventListener('change', e => {
  if (e.target.name === 'br') order.set('branch', e.target.value);
  if (e.target.name === 'how') order.set('how', e.target.value);
});
order.on('change', d => { paintTotals(d.type === 'add'); paintTray(); });
paintTotals(); paintTray();

/* 3. the hero reel: their own menu shots taking turns */
const frames = $('[data-reel]'), cap = $('[data-reel-cap]'), tk = $('[data-reel-ticks]');
frames.innerHTML = C.reel.map((id, i) => `<img src="${pic(id, 1)}" alt="Their photo of the ${esc(byId[id].name)}" width="800" height="600"${i ? ' loading="lazy"' : ''}>`).join('');
tk.innerHTML = C.reel.map((id, i) => `<button type="button" aria-label="Show the ${esc(byId[id].name)}"></button>`).join('');
let ri = 0, rt = 0;
function showReel(i) {
  ri = i; const it = byId[C.reel[i]];
  $$('img', frames).forEach((im, j) => { im.classList.toggle('on', j === i); im.classList.toggle('move', j === i); });
  $$('button', tk).forEach((b, j) => b.classList.toggle('on', j === i));
  cap.textContent = it.name + ', ' + fmt(it.price) + (it.g ? ', ' + it.g + ' g of salmon' : '');
  clearTimeout(rt); if (!UI.RM()) rt = setTimeout(() => showReel((ri + 1) % C.reel.length), 4400);
}
$$('button', tk).forEach((b, j) => b.addEventListener('click', () => showReel(j)));
showReel(0);

/* 4. the menu, by cut */
const cutsEl = $('[data-cuts]');
cutsEl.innerHTML = C.cuts.map(c => `<button type="button" class="chip" role="tab" data-cut="${c.id}" aria-selected="false">${esc(c.name)}<small>${C.menu.filter(m => m.cut === c.id).length}</small></button>`).join('');
function showCut(id) {
  curCut = id; const c = C.cuts.find(x => x.id === id);
  $$('[data-cut]').forEach(b => b.setAttribute('aria-selected', b.dataset.cut === id));
  $('[data-cutline]').textContent = c.line;
  $('[data-rail]').innerHTML = C.menu.filter(m => m.cut === id).map((m, k) => `<article class="dish" style="--k:${k}">
    <img src="${pic(m.id)}" alt="Their photo of the ${esc(m.name)}" width="480" height="360" loading="lazy">
    <div class="bd"><div class="top"><h3>${esc(m.name)}</h3><span class="pr">${fmt(m.price)}</span></div>
    ${m.g ? `<span class="gr">${m.g} g of salmon</span>` : ''}<p>${esc(m.desc)}</p>
    <button class="btn main" type="button" data-add="${m.id}">Add to tray</button></div></article>`).join('');
  const r = $('[data-rail]'); r.scrollLeft = 0; rail = UI.rail(r, $('[data-dots]'));
}
cutsEl.addEventListener('click', e => { const b = e.target.closest('[data-cut]'); if (b) showCut(b.dataset.cut); });
showCut('raw');

$('[data-extras]').innerHTML = C.menu.filter(m => m.cut === 'extra').map(m => `<button class="btn" type="button" data-add="${m.id}">+ ${esc(m.short)}, ${fmt(m.price)}</button>`).join('');
const li = a => a.map(([n, p]) => `<li><span>${esc(n)}</span><span>${fmt(p)}</span></li>`).join('');
$('[data-sauces]').innerHTML = li(C.sauces); $('[data-drinks]').innerHTML = li(C.drinks);

/* 5. the two branches */
$('[data-spots]').innerHTML = C.branches.map(b => `<div class="spot" data-reveal><h3>${esc(b.name)}</h3><p>${esc(b.where)}</p>
  <p class="acts"><a class="btn main" href="${esc(b.maps)}" target="_blank" rel="noopener">Get directions</a><a class="btn" href="${esc(b.toters)}" target="_blank" rel="noopener">Order on Toters</a></p></div>`).join('');
$$('[data-menupdf]').forEach(a => a.href = C.menuPdf);

/* 6. page machinery: smooth in-page jumps in JS only, the phone bar, reveals */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
