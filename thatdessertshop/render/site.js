/* That Dessert Shop: the truck at dusk, its neon sign, and a souffle stack you build and send as a DM. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM;

/* 1. the opening. The souffle character drops onto the ring and jiggles, the cream pops on top, the tube draws in their
   blue, the script lights like the truck's neon, ONE STOP DESSERT SHOP ticks round the arc, a shine, sugar sparks,
   then the sign flies up onto the truck roof while the night lifts like the truck's shutter. */
const sign = $('#sign'), lot = $('.lot');
const jiggle = (g, at, ctx, big) => ctx.animate(g, [
  { translate: '0px -300px', scale: '1 1', opacity: 0, offset: 0 },
  { translate: '0px -300px', scale: '.94 1.08', opacity: 1, offset: .06 },
  { translate: '0px 0px', scale: '1.14 .76', offset: .38 },
  { translate: '0px -30px', scale: '.9 1.14', offset: .54 },
  { translate: '0px 0px', scale: '1.07 .93', offset: .7 },
  { translate: '0px -4px', scale: '.97 1.03', offset: .84 },
  { translate: '0px 0px', scale: '1 1', opacity: 1, offset: 1 }], { at, dur: big, ease: 'linear' });
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glowColors: { word: '#57B6E5', tube: '#3463BE', arc: '#57B6E5' }, hotColor: '#C8F5FB', colors: { word: '#ffffff' } },
  exit: 'lift',
  handoff: { at: 2.0, dur: .55 },
  beats: [
    { type: 'trace', target: 'tube', at: 0, dur: .75, stagger: .03 },
    { type: 'custom', at: .12, run(ctx, b) { ctx.pick('cake').forEach(x => jiggle(x.g, b.at, ctx, .9)); return b.at + .9; } },
    { type: 'fill', target: 'tube', at: .62, stagger: .02 },
    { type: 'pop', target: 'cream', at: .82, dur: .42, from: 0, over: 1.35 },
    { type: 'particles', from: 'cream', shape: 'dot', count: 10, color: ['#ffffff', '#F8EDCA'], at: .9, size: 16, spread: 150, angle: -90, speed: 420, gravity: 1100, life: .65 },
    { type: 'custom', at: .98, run(ctx, b) { ctx.pick('cake').forEach(x => ctx.animate(x.g, [{ scale: '1 1' }, { scale: '1.06 .95' }, { scale: '.98 1.02' }, { scale: '1 1' }], { at: b.at, dur: .4, ease: 'ease-out' })); return b.at + .4; } },
    { type: 'ignite', target: 'word', at: .9, stagger: .07, order: 'x' },
    { type: 'rise', target: 'word', at: .86, stagger: .07, order: 'x', dy: 26 },
    { type: 'pop', target: 'arc', at: 1.28, stagger: .024, dur: .22, from: 0, over: 1.4 },
    { type: 'sweep', at: 1.62, dur: .55 },
    { type: 'particles', from: 'word', shape: 'spark', count: 16, color: ['#C8F5FB', '#57B6E5', '#cc9563'], at: 1.5, spread: 360, speed: 520, size: 14, life: .55 }
  ],
  onDone: () => {
    const live = Sign.live(sign, { flickerParts: 'word', label: 'That Dessert Shop neon sign. Tap to switch it off and on', area: lot });
    sign.addEventListener('sign', e => lot.classList.toggle('dark', !e.detail.on));
  }
});

/* 2. the order: picks go to them as an Instagram DM (no public phone, no delivery app found) */
const order = Order.create({
  key: 'thatdessertshop', name: C.name, currency: C.currency, locale: 'en-AU', items: C.menu,
  channels: { ig: C.ig },
  steps: [
    { id: 'details', title: 'Who is it for', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
      { name: 'when', label: 'When are you coming', type: 'choice', options: ['Tonight', 'Another night'] },
      { name: 'note', label: 'Anything else', type: 'textarea' }] },
    { id: 'review', title: 'Send it', review: true }],
  greeting: 'Hi That Dessert Shop! From your website, I am after:'
});
order.money = v => v == null || (!v && order.unpriced) ? 'Prices at the truck' : new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(v);
Order.ui(order, { primary: 'ig', channels: ['ig'], labels: { ig: 'Copy it and DM them on Instagram' }, note: 'Nothing sends until you paste it in their DMs. Prices are on the board at the truck.' });
const bagBtn = () => innerWidth < 760 ? $('.bar [data-bag]') : $('.nav [data-bag]');

/* 3. the list */
Menu.create($('#menu'), {
  items: C.menu, cats: C.cats, money: v => v == null ? 'Price at the truck' : order.money(v), addLabel: 'Add to my order',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn()); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 4. open now, in Sydney time, in their words ("Opens tonight at 5:30pm") */
const ampm = s => s.replace(/(\d+(?::\d\d)?) ([AP])M/g, (m, t, p) => t + p.toLowerCase() + 'm');
const say = s => ampm(s.text.replace('Closed now, opens at', 'Opens tonight at').replace('Closed now, opens tomorrow', 'Closed now, back tomorrow').replace('Closed today, opens', 'Closed today, back'));
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = say(s); el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
/* grouped the way their pinned Trading Hours post groups them */
const wk = Hours.week(C.hours, C.tz, C.holidays);
$('#hours').innerHTML = [[0], [1, 2, 3], [4, 5], [6]].map(g => {
  const now = g.some(i => wk[i].today), name = g.length > 1 ? wk[g[0]].day + ' – ' + wk[g[g.length - 1]].day : wk[g[0]].day;
  return `<li${now ? ' aria-current="date"' : ''}><span>${name}${now ? ' · today' : ''}</span><span>${ampm(wk[g[0]].text).replace(' to ', ' – ')}</span></li>`;
}).join('');
$$('[data-maps]').forEach(a => a.href = C.maps);

/* 5. build your stack: drawn bowl and souffles, each flavour finished the way the truck does it */
const stage = $('#stage'), cakes = $$('.pc', stage), tops = $$('.top', stage);
const NS = 'http://www.w3.org/2000/svg', mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
let run = [], plated = false, cur = 'brulee', seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const A = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)' }, o)); run.push(a); return a; };
const wobble = (el, delay = 0, k = 1) => A(el, [{ scale: '1 1' }, { scale: `${1 + .1 * k} ${1 - .12 * k}` }, { scale: `${1 - .06 * k} ${1 + .08 * k}` }, { scale: `${1 + .03 * k} ${1 - .03 * k}` }, { scale: '1 1' }], { duration: 620, delay, easing: 'ease-out', fill: 'none' });
function dropIn() {
  cakes.forEach((c, i) => A(c, [
    { translate: '0 -260px', scale: '1 1', opacity: 0 }, { translate: '0 -260px', opacity: 1, offset: .02 },
    { translate: '0 0', scale: '1.12 .8', offset: .45 }, { translate: '0 -14px', scale: '.94 1.08', offset: .62 },
    { translate: '0 0', scale: '1.04 .96', offset: .8 }, { translate: '0 0', scale: '1 1', opacity: 1 }], { duration: 760, delay: i * 260, easing: 'cubic-bezier(.5,0,.6,1)' }));
  plated = true; return 3 * 260 + 600;
}
function sparks(x, y, n, colors, spread = 50) {
  const g = $('.sparks', stage);
  for (let i = 0; i < n; i++) {
    const c = mk('circle', { cx: x, cy: y, r: 1.5 + rnd() * 2, fill: colors[i % colors.length] }, g);
    const dx = (rnd() - .5) * spread * 2, dy = -20 - rnd() * spread;
    c.animate([{ translate: '0 0', opacity: 1 }, { translate: `${dx}px ${dy}px`, opacity: 1, offset: .5 }, { translate: `${dx * 1.3}px ${dy + 40}px`, opacity: 0 }], { duration: 700 + rnd() * 300, delay: rnd() * 500, easing: 'ease-out' }).onfinish = () => c.remove();
  }
}
const FINISH = {
  brulee(t, d) {
    const top = $('[data-f=brulee]', stage), torch = $('.torch', top), flame = $('.flame', top), [cap, spots] = $$('.t-a', top);
    A(torch, [{ translate: '60px -40px', opacity: 0 }, { translate: '0 0', opacity: 1, offset: .25 }, { translate: '-18px 6px', offset: .55 }, { translate: '10px 0', offset: .8 }, { translate: '60px -40px', opacity: 0 }], { duration: 1700, delay: d });
    A(flame, [{ scale: '1', opacity: .7 }, { scale: '1.15', opacity: 1 }, { scale: '.9', opacity: .8 }, { scale: '1.1', opacity: 1 }], { duration: 240, delay: d, iterations: 7, fill: 'none' });
    A(cap, [{ opacity: 0, filter: 'saturate(.3) brightness(1.4)' }, { opacity: .7, filter: 'saturate(.6) brightness(1.2)', offset: .4 }, { opacity: 1, filter: 'none' }], { duration: 1300, delay: d + 200 });
    A(spots, [{ opacity: 0 }, { opacity: .6 }], { duration: 500, delay: d + 1100 });
    if (!RM()) setTimeout(() => sparks(200, 80, 18, ['#cc9563', '#C8F5FB', '#F3DB9B'], 60), d + 300);
    $$('.t-drip path', top).forEach((p, i) => A(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 900, delay: d + 1300 + i * 160, easing: 'ease-in' }));
    return d + 2300;
  },
  bounty(t, d) {
    const top = $('[data-f=bounty]', stage), cap = $('.t-a', top), fl = $('.flakes', top);
    A(cap, [{ opacity: 0, scale: '1 .2' }, { opacity: 1, scale: '1.04 1.08', offset: .6 }, { opacity: 1, scale: '1 1' }], { duration: 700, delay: d });
    $$('.t-drip path', top).forEach((p, i) => A(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 800, delay: d + 500 + i * 140, easing: 'ease-in' }));
    $$('.t-chunk rect', top).forEach((r, i) => A(r, [{ translate: '0 -120px', opacity: 0 }, { translate: '0 0', opacity: 1, offset: .7 }, { translate: '0 -6px', offset: .85 }, { translate: '0 0', opacity: 1 }], { duration: 600, delay: d + 900 + i * 140 }));
    fl.textContent = '';
    for (let i = 0; i < 26; i++) {
      const x = 122 + rnd() * 116, y = 58 + rnd() * 30 - Math.max(0, 22 - Math.abs(x - 180) / 3), r = mk('rect', { x, y, width: 2 + rnd() * 3, height: 7 + rnd() * 6, rx: 1.5, transform: `rotate(${(rnd() * 160 - 80).toFixed(0)} ${x} ${y})` }, fl);
      A(r, [{ translate: `0 ${-90 - rnd() * 60}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 700, delay: d + 1200 + rnd() * 700, easing: 'cubic-bezier(.4,0,.7,1)' });
    }
    return d + 2300;
  },
  lucia(t, d) {
    const top = $('[data-f=lucia]', stage), sieve = $('.sieve', top), dust = $('.dust', top), [dome, spots] = $$('.t-a', top);
    A(sieve, [{ translate: '0 -60px', opacity: 0, rotate: '0deg' }, { translate: '0 0', opacity: 1, offset: .2 }, { rotate: '-3deg', offset: .35 }, { rotate: '3deg', offset: .5 }, { rotate: '-3deg', offset: .65 }, { translate: '0 0', opacity: 1, rotate: '0deg', offset: .8 }, { translate: '0 -60px', opacity: 0 }], { duration: 2000, delay: d });
    A(dome, [{ opacity: 0, scale: '1 .1' }, { opacity: 1, scale: '1 .5', offset: .4 }, { opacity: 1, scale: '1 1' }], { duration: 1300, delay: d + 400 });
    A(spots, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: d + 1500 });
    dust.textContent = '';
    if (!RM()) for (let i = 0; i < 40; i++) {
      const c = mk('circle', { cx: 158 + rnd() * 44, cy: 26, r: 1 + rnd() * 1.6 }, dust);
      c.animate([{ translate: '0 0', opacity: 0 }, { opacity: 1, offset: .15 }, { translate: `${(rnd() - .5) * 40}px ${34 + rnd() * 30}px`, opacity: 0 }], { duration: 900, delay: d + 300 + rnd() * 1300, easing: 'ease-in', fill: 'both' });
    }
    return d + 2300;
  }
};
function play(f) {
  run.forEach(a => a.cancel()); run = [];
  cur = f; tops.forEach(t => t.classList.toggle('on', t.dataset.f === f));
  const it = C.menu.find(m => m.id === f);
  $('#pick-name').textContent = it.name.replace(' souffle', ''); $('#pick-desc').textContent = it.desc;
  if (RM()) return;
  const d = plated ? 0 : dropIn();
  if (plated && d === 0) cakes.forEach((c, i) => wobble(c, i * 60, .6));
  FINISH[f](null, d + (d ? 0 : 250));
}
$$('.flav input').forEach(r => r.addEventListener('change', () => play(r.value)));
const poke = () => { if (!RM()) cakes.forEach((c, i) => wobble(c, i * 70, 1)); };
stage.addEventListener('click', poke);
stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });
tops.forEach(t => t.classList.toggle('on', t.dataset.f === cur));
if (!RM() && 'IntersectionObserver' in window) {
  cakes.forEach(c => c.style.opacity = 0);
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); cakes.forEach(c => c.style.opacity = ''); play(cur); } }, { threshold: .45 });
  io.observe(stage);
}
$('#add-stack').addEventListener('click', e => {
  const it = C.menu.find(m => m.id === cur);
  order.add(it, { qty: 1 }); order.fly(e.currentTarget, bagBtn()); UI.toast(it.name + ' in your order');
});

/* 6. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
