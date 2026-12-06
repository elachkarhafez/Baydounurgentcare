/* CHKN.CO: the counter in Hamra. Opening, the counter screen, the table planner, the rails, the bag. */
const { Sign, Order, Menu, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = t => 'https://wa.me/' + C.whatsapp + (t ? '?text=' + encodeURIComponent(t) : '');
const usd = v => '$' + (Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, '');

/* 1. the opening: wings fold in, spread and beat; the letters punch up; crumbs burst; feathers drift; shine; hand-off */
const sign = $('#sign');
const ease = 'cubic-bezier(.3,1.6,.5,1)';
function wingBeat(ctx, b) {
  const side = (ids, dir) => ids.forEach((id, k) => {
    const p = ctx.S.parts[id]; if (!p) return;
    const o = dir < 0 ? '100% 100%' : '0% 100%';
    ctx.animate(p.g, [
      { transformOrigin: o, transform: `rotate(${dir * -62}deg) scale(.55)`, opacity: 0 },
      { transformOrigin: o, transform: `rotate(${dir * 8}deg) scale(1.06)`, opacity: 1, offset: .34 },
      { transformOrigin: o, transform: 'rotate(0deg) scale(1)', offset: .46 },
      { transformOrigin: o, transform: `rotate(${dir * -16}deg) scaleY(.9)`, offset: .62 },
      { transformOrigin: o, transform: 'rotate(0deg)', offset: .76 },
      { transformOrigin: o, transform: `rotate(${dir * -10}deg) scaleY(.94)`, offset: .88 },
      { transformOrigin: o, transform: 'rotate(0deg)' }
    ], { at: b.at + k * .035, dur: b.dur, ease: 'cubic-bezier(.4,0,.2,1)' });
  });
  side(['wl1', 'wl2', 'wl3', 'wl4'], -1);
  side(['wr1', 'wr2', 'wr3', 'wr4'], 1);
  return b.at + b.dur + .14;
}
let heroStarted = false;
const afterIntro = () => setTimeout(startHero, 0);
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#0E0D0B', strokeWidth: 1.2 },
  exit: 'split',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'trace', target: ['wingL', 'wingR'], at: 0, dur: .5, stagger: .03 },
    { type: 'custom', at: 0, dur: 1.45, run: wingBeat },
    { type: 'fill', target: ['wingL', 'wingR'], at: .32, stagger: .02 },
    { type: 'trace', target: 'word', at: .45, dur: .4, stagger: .07 },
    { type: 'rise', target: 'word', at: .55, dur: .42, stagger: .09, dy: 90, ease },
    { type: 'fill', target: 'word', at: .75, stagger: .07 },
    { type: 'particles', from: 'word', shape: 'crumb', count: 36, color: ['#DFB15B', '#B38753', '#C81B21'], at: .95, angle: -90, spread: 170, speed: 1.2, gravity: 1, size: 1.7, life: 1 },
    { type: 'pop', target: 'co', at: 1.08, dur: .45, from: .1, over: 1.3 },
    { type: 'particles', from: 'wingL', shape: 'petal', count: 6, color: ['#C0181E'], at: 1.2, angle: -120, spread: 70, speed: .6, gravity: .25, life: 1.1 },
    { type: 'particles', from: 'wingR', shape: 'petal', count: 6, color: ['#C0181E'], at: 1.25, angle: -60, spread: 70, speed: .6, gravity: .25, life: 1.1 },
    { type: 'sweep', at: 1.5 }
  ],
  onDone: afterIntro
});
setTimeout(() => { if (!heroStarted) startHero(); }, 4200);

/* WhatsApp links */
$$('[data-wa]').forEach(a => { a.href = WA(a.dataset.waText || ''); });
$$('[data-ask]').forEach(a => { a.href = WA('Hi CHKN.CO! ' + a.dataset.ask); a.target = '_blank'; a.rel = 'noopener'; });

/* nav logo shows once the hero sign scrolls away */
const nav = $('.nav');
new IntersectionObserver(([e]) => nav.classList.toggle('show-brand', !e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);

/* lazy clips: load and play while on screen */
const loadV = v => { if (v.dataset.src && !v.src) { v.src = v.dataset.src; } };
const playV = v => { loadV(v); if (!RM()) { const p = v.play(); if (p) p.catch(() => {}); } };
const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? playV(e.target) : e.target.pause()), { threshold: .4 });
$$('video[data-src]').forEach(v => { if (!v.closest('.slides')) vio.observe(v); });

/* 2. the counter screen: their clips change like the menu screens over the counter */
function startHero() {
  if (heroStarted) return; heroStarted = true;
  const h1 = $('.punch'); [...h1.children].forEach((s, i) => s.style.setProperty('--i', i)); h1.classList.add('go');
  const slides = $$('.slide'), segs = $('.segs'), box = $('.slides'), cap = $('.cap'), en = $('.cap-en'), ar = $('.cap-ar');
  segs.innerHTML = slides.map(() => '<i></i>').join('');
  const bars = [...segs.children], DUR = RM() ? 6000 : 3400;
  let cur = -1, t0 = 0, visible = true, raf = 0;
  const show = i => {
    const prev = slides[cur];
    cur = (i + slides.length) % slides.length;
    const s = slides[cur], v = $('video', s);
    slides.forEach(x => x.classList.remove('off'));
    if (prev && prev !== s) { prev.classList.remove('on'); prev.classList.add('off'); setTimeout(() => $('video', prev).pause(), 600); }
    s.classList.remove('on'); void s.offsetWidth; s.classList.add('on');
    loadV(v); v.currentTime = 0; if (!RM()) { const p = v.play(); if (p) p.catch(() => {}); }
    loadV($('video', slides[(cur + 1) % slides.length]));
    en.textContent = s.dataset.cap; ar.textContent = s.dataset.ar || '';
    cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop');
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    bars.forEach((b, j) => b.style.setProperty('--p', j < cur ? '100%' : '0%'));
    t0 = performance.now();
  };
  const tick = now => {
    if (visible && !document.hidden) {
      const p = Math.min(1, (now - t0) / DUR);
      bars[cur].style.setProperty('--p', (p * 100).toFixed(1) + '%');
      if (p >= 1) show(cur + 1);
    } else t0 = now - ((parseFloat(bars[cur].style.getPropertyValue('--p')) || 0) / 100) * DUR;
    raf = requestAnimationFrame(tick);
  };
  show(0); raf = requestAnimationFrame(tick);
  box.addEventListener('click', () => show(cur + 1));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; const v = $('video', slides[cur]); if (!visible) v.pause(); else if (!RM()) v.play().catch(() => {}); }, { threshold: .2 }).observe(box);
}

/* 3. the bag */
const order = Order.create({
  key: 'chknco', name: C.name, currency: 'USD', items: C.menu,
  channels: { whatsapp: C.whatsapp },
  greeting: 'Hi CHKN.CO! Order from your website:'
});
Order.ui(order, { primary: 'wa', labels: { wa: 'Send on WhatsApp' } });
const bagBtn = $('.nav [data-bag]');
const byId = id => C.menu.find(m => m.id === id);
const addItem = (id, qty, btn) => { const it = byId(id); if (!it) return; order.add(it, { qty }); if (btn) order.fly(btn, bagBtn); UI.toast(qty + ' x ' + it.name + ' in your bag'); };
$$('[data-add]').forEach(b => b.addEventListener('click', () => addItem(b.dataset.add, 1, b)));

/* 4. the table: chairs set the head count, boxes get packed by the buns inside them, the bill splits */
const STYLES = [
  { id: 'broasted', label: 'Broasted', single: 'lunch-meal', packs: [['friends-meal-combo', 3], ['family-meal-combo', 4], ['super-family-meal', 7]], note: 'Meals come with a soft drink. Family boxes come with buns, fries, coleslaw and garlic.' },
  { id: 'crispy', label: 'Crispy strips', single: 'crunchy-fingers-meal', packs: [['bucket-crunchy-strips', 3], ['family-crunchy-strips', 4]], note: 'Strip buckets come with large fries, large coleslaw, buns and garlic.' },
  { id: 'mix', label: 'Mix', single: 'mix-meal', packs: [['mix-family', 3]], note: 'Mix Family: 6 chicken strips, 6 crispy strips, large fries, large coleslaw, 3 buns.' },
  { id: 'grilled', label: 'Grilled', single: 'grilled-fingers', packs: [['grilled-friends-meal-combo', 3]], note: 'Grilled meals come with a soft drink. The combo comes with 3 buns.' },
  { id: 'sandwiches', label: 'Sandwiches', single: 'twister', packs: [['bucket-sandwich', 4]], note: 'Bucket Sandwich: 2 twisters, 2 fillets, 2 large fries, 2 large coleslaw.' }
];
let style = STYLES[0], n = 1, touched = false;
const plan = (st, k) => {
  const opts = [[st.single, 1]].concat(st.packs).map(([id, feeds]) => ({ it: byId(id), feeds }));
  const best = [{ cost: 0, items: [] }];
  for (let i = 1; i <= k; i++) {
    let b = null;
    opts.forEach(o => { const prev = best[Math.max(0, i - o.feeds)], c = prev.cost + o.it.price, cnt = prev.items.length + 1;
      if (!b || c < b.cost - .001 || (Math.abs(c - b.cost) < .001 && cnt < b.items.length)) b = { cost: c, items: prev.items.concat(o) }; });
    best[i] = b;
  }
  const lines = [];
  best[k].items.forEach(o => { const l = lines.find(x => x.it === o.it); l ? l.q++ : lines.push({ it: o.it, feeds: o.feeds, q: 1 }); });
  lines.sort((a, b) => b.feeds - a.feeds);
  return { total: best[k].cost, lines };
};

const SV = 'http://www.w3.org/2000/svg';
const chairsG = $('.chairs'), foodG = $('.food');
const who = '<g class="who"><circle cx="0" cy="-5" r="6" fill="#fff"/><path d="M-11 11a11 9 0 0 1 22 0z" fill="#fff"/></g>';
for (let i = 0; i < 8; i++) {
  const a = -Math.PI / 2 + i * Math.PI / 4, x = 160 + Math.cos(a) * 128, y = 160 + Math.sin(a) * 128;
  const g = document.createElementNS(SV, 'g');
  g.setAttribute('class', 'chair'); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', `${i + 1} ${i ? 'people' : 'person'}`);
  g.innerHTML = `<circle class="seat" r="21"/><path class="plus" d="M-6 0h12M0 -6v12"/>${who}`;
  const pick = () => { touched = true; setN(n === i + 1 && i > 0 ? i : i + 1); };
  g.addEventListener('click', pick);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  chairsG.appendChild(g);
}
/* fully drawn food, in their red, white and ink */
const GL = {
  bucket: '<path d="M-11 -10h22l-3 22h-16z" fill="#fff" stroke="#0E0D0B" stroke-width="1.4"/><path d="M-7 -10l1.6 22M0 -10v22M7 -10l-1.6 22" stroke="#C81B21" stroke-width="3"/><g fill="#B38753" stroke="#0E0D0B" stroke-width="1"><circle cx="-6" cy="-12" r="5"/><circle cx="2" cy="-14" r="5.5"/><circle cx="8" cy="-11" r="4.5"/></g>',
  fries: '<g stroke="#0E0D0B" stroke-width=".8" fill="#DFB15B"><rect x="-7" y="-15" width="3" height="12" rx="1"/><rect x="-3" y="-17" width="3" height="14" rx="1"/><rect x="1" y="-16" width="3" height="13" rx="1"/><rect x="5" y="-14" width="3" height="11" rx="1"/></g><path d="M-9 -6h18l-2 17h-14z" fill="#C81B21" stroke="#0E0D0B" stroke-width="1.2"/><path d="M-4 1a4 3 0 0 0 8 0" stroke="#fff" stroke-width="1.4" fill="none"/>',
  slaw: '<path d="M-8 -3h16l-2 12h-12z" fill="#fff" stroke="#0E0D0B" stroke-width="1.2"/><ellipse cx="0" cy="-3" rx="8" ry="3" fill="#E9EFC9" stroke="#0E0D0B" stroke-width="1"/><circle cx="-3" cy="-4" r="1" fill="#C81B21"/><circle cx="3" cy="-3" r="1" fill="#7FA34B"/>',
  bun: '<path d="M-8 4a8 7 0 0 1 16 0z" fill="#D9A45B" stroke="#0E0D0B" stroke-width="1.2"/><path d="M-9 4h18v3h-18z" fill="#C88A42" stroke="#0E0D0B" stroke-width="1"/><g fill="#fff"><circle cx="-3" cy="0" r=".8"/><circle cx="2" cy="-1" r=".8"/></g>',
  drink: '<path d="M-6 -11h12l-2 22h-8z" fill="#fff" stroke="#0E0D0B" stroke-width="1.2"/><path d="M-5.4 -4h10.8l-.8 7h-9.2z" fill="#C81B21"/><path d="M-7 -12h14v2h-14z" fill="#0E0D0B"/><path d="M2 -12l3 -6" stroke="#0E0D0B" stroke-width="1.4"/>',
  box: '<path d="M-11 -6h22v15h-22z" fill="#C81B21" stroke="#0E0D0B" stroke-width="1.2"/><path d="M-11 -6l4 -6h14l4 6" fill="#fff" stroke="#0E0D0B" stroke-width="1.2"/><g fill="#B38753" stroke="#0E0D0B" stroke-width=".8"><circle cx="-3" cy="-8" r="3.5"/><circle cx="4" cy="-9" r="3"/></g><path d="M-6 1h12" stroke="#fff" stroke-width="1.6"/>',
  wrap: '<path d="M-12 6l18 -16a5 5 0 0 1 7 7l-16 17z" fill="#F2E3C2" stroke="#0E0D0B" stroke-width="1.2" transform="rotate(10)"/><path d="M-12 6l6 8 -9 -2z" fill="#C81B21" stroke="#0E0D0B" stroke-width="1"/><circle cx="7" cy="-6" r="2.4" fill="#B38753"/><circle cx="4" cy="-8" r="1.4" fill="#7FA34B"/>'
};
const glyphsFor = lines => {
  const out = [];
  lines.forEach(l => { for (let k = 0; k < l.q; k++) {
    if (l.feeds === 1) out.push(style.id === 'sandwiches' ? 'wrap' : 'box', ...(style.id === 'sandwiches' ? [] : ['drink']));
    else if (style.id === 'sandwiches') out.push('wrap', 'wrap', 'fries', 'slaw');
    else out.push('bucket', 'fries', 'slaw', 'bun');
  } });
  return out.slice(0, 6);
};
const drawFood = lines => {
  const g = glyphsFor(lines), cols = 3, cw = 34, rh = 40, rows = Math.ceil(g.length / cols);
  const y0 = 160 - (rows - 1) * rh / 2;
  foodG.innerHTML = g.map((k, i) => {
    const r = Math.floor(i / cols), inRow = Math.min(cols, g.length - r * cols), c = i % cols;
    const x = 160 + (c - (inRow - 1) / 2) * cw, y = y0 + r * rh;
    return `<g transform="translate(${x} ${y}) scale(1.35)"><g class="in" style="animation-delay:${i * 60}ms">${GL[k]}</g></g>`;
  }).join('');
};
const tween = (el, to) => {
  const from = parseFloat((el.textContent || '0').replace(/[^0-9.]/g, '')) || 0, t0 = performance.now(), D = RM() ? 0 : 420;
  const step = now => { const p = D ? Math.min(1, (now - t0) / D) : 1, e = 1 - Math.pow(1 - p, 3); el.textContent = usd(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const linesEl = $('.lines'), totalEl = $('.total'), eachEl = $('.each'), waBtn = $('[data-plan-wa]');
let current = null;
function render() {
  current = plan(style, n);
  $$('.chair').forEach((c, i) => { c.classList.toggle('on', i < n); c.setAttribute('aria-pressed', i < n ? 'true' : 'false'); });
  $('.n b').textContent = n; $('.n span').textContent = n === 1 ? 'person' : 'people';
  $('.ppl').textContent = n + (n === 1 ? ' person' : ' people') + ' · ' + style.label;
  linesEl.innerHTML = current.lines.map((l, i) => `<li class="flip" style="animation-delay:${i * 90}ms"><span class="q">${l.q}&times;</span><span>${UI.esc(l.it.name)}<small>${UI.esc(l.feeds > 1 ? `${l.feeds} buns, feeds ${l.feeds}` + (l.it.desc ? ' · ' + l.it.desc : '') : (l.it.desc || 'One person'))}</small></span><b>${usd(l.it.price * l.q)}</b></li>`).join('');
  tween(totalEl, current.total); tween(eachEl, current.total / n);
  eachEl.classList.remove('bump'); void eachEl.offsetWidth; eachEl.classList.add('bump');
  $('.screen-note').textContent = style.note;
  drawFood(current.lines);
  const msg = [`Hi CHKN.CO! We're ${n} ${n === 1 ? 'person' : 'people'}. Can we get:`]
    .concat(current.lines.map(l => `- ${l.q}x ${l.it.name} (${usd(l.it.price * l.q)})`))
    .concat([`Total ${usd(current.total)}, about ${usd(current.total / n)} each.`, 'Name:', 'Pickup or delivery (area):']).join('\n');
  waBtn.href = WA(msg);
}
const setN = k => { n = Math.max(1, Math.min(8, k)); render(); };
$$('.step').forEach(b => b.addEventListener('click', () => { touched = true; setN(n + +b.dataset.step); }));
const stylesEl = $('.styles');
stylesEl.innerHTML = STYLES.map((s, i) => `<button type="button" class="chip" role="radio" aria-checked="${i ? 'false' : 'true'}" data-style="${s.id}">${s.label}</button>`).join('');
$$('.chip').forEach(b => b.addEventListener('click', () => { touched = true; style = STYLES.find(s => s.id === b.dataset.style); $$('.chip').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false')); render(); }));
$('[data-plan-add]').addEventListener('click', e => {
  current.lines.forEach(l => order.add(l.it, { qty: l.q }));
  order.fly(e.currentTarget, bagBtn); UI.toast(`Table for ${n} is in your bag`);
});
render();
/* the table sets itself once so you see how it works: 1, 2, 3, 4 chairs */
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return; io.disconnect();
  if (RM()) { setN(4); return; }
  [2, 3, 4].forEach((k, i) => setTimeout(() => { if (!touched) setN(k); }, 350 + i * 420));
}, { threshold: .35 }).observe($('.tbl'));

/* 5. the full menu */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: order.money,
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); UI.toast(o.qty + ' x ' + item.name + ' in your bag'); }
});
const stag = () => $$('#menu .pr-item').forEach((r, i) => r.style.setProperty('--k', Math.min(i, 14)));
stag(); new MutationObserver(stag).observe($('#menu .pr-items'), { childList: true });

/* 6. rails, counters, closing wings */
UI.rail($('[data-rail]'), $('[data-dots]'));
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, k = el.dataset.fmt === 'k', t0 = performance.now(), D = RM() ? 0 : 1100;
  const step = now => { const p = D ? Math.min(1, (now - t0) / D) : 1, v = to * (1 - Math.pow(1 - p, 3));
    el.textContent = k ? (v / 1000).toFixed(1) + 'K' : Math.round(v); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .5 });
$$('[data-count]').forEach(el => cio.observe(el));
const wsvg = $('.closer .wings');
const wp = id => LOGO.parts.filter(p => p.group === id).map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('');
wsvg.setAttribute('viewBox', '24 6 236 100');
wsvg.innerHTML = `<g class="wl">${wp('wingL')}</g><g class="wr">${wp('wingR')}</g>`;
new IntersectionObserver(([e]) => $('.closer').classList.toggle('in', e.isIntersecting), { threshold: .3 }).observe($('.closer'));

UI.bar($('.bar'), '#closer, footer');
UI.reveal();
