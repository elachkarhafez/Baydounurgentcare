/* Nashmi Shawarma. The page is their counter line: bread out of the stone oven, cut open, meat shaved off the spit
   straight into it, tahini, the Nashmi wrap. The moustache man (their logo, traced) watches every step. */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM;
const NS = 'http://www.w3.org/2000/svg';

/* ---------- a small copy of the moustache man (their traced logo, no wordmark) ---------- */
const FACE_IDS = ['kef', 'kdots', 'skin', 'outline', 'browL', 'browR', 'mole', 'nose', 'nostL', 'nostR', 'stache', 'agal2', 'agal1'];
function facePaths(cls = '') {
  return FACE_IDS.map(id => LOGO.parts.find(p => p.id === id)).filter(Boolean)
    .map(p => `<path class="f-${p.id} ${cls}" d="${p.d}" fill="${p.fill}"/>`).join('');
}
function faceSVG() { return `<svg viewBox="-10 -10 775 1005" aria-hidden="true">${facePaths()}</svg>`; }

/* ---------- 1. the opening: the moustache man is drawn, the agal drops on, he scowls, the name writes in, spit heat rises ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Nashmi', strokeColor: '#050505', strokeWidth: 5 },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'trace', target: ['kef', 'outline', 'stache'], at: 0, dur: .7, stagger: .08 },
    { type: 'fill', target: ['kef', 'kdots'], at: .45, dur: .4, stagger: .06 },
    { type: 'fill', target: ['skin', 'outline', 'stache', 'browL', 'browR', 'mole', 'nose', 'nostL', 'nostR'], at: .6, dur: .35, stagger: .015 },
    { type: 'particles', from: [380, 1010], shape: 'spark', count: 18, color: ['#DB381E', '#F5D490', '#AE2124'], at: .55, dur: .8, angle: -90, spread: 70, speed: 520, gravity: -80, size: 13, life: .85, seed: 4 },
    { type: 'particles', from: [450, -20], shape: 'steam', count: 7, color: ['#cbbfb6', '#ddd3cb'], at: .7, dur: .7, angle: -90, spread: 40, speed: 260, gravity: -40, size: 30, life: 1.1, seed: 9 },
    { type: 'custom', at: .62, run(ctx, b) { // the agal drops onto the keffiyeh
      ctx.pick(['agal2', 'agal1']).forEach((x, k) => ctx.animate(x.g, [
        { opacity: 0, translate: '0px -260px', rotate: '-6deg' },
        { opacity: 1, translate: '0px 12px', rotate: '1deg', offset: .7 },
        { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { at: b.at + k * .1, dur: .42, ease: 'cubic-bezier(.5,0,.6,1)' }));
      return b.at + .52;
    } },
    { type: 'custom', at: 1.02, run(ctx, b) { // he raises his brows, then slams them into the scowl
      ctx.pick(['browL', 'browR']).forEach((x, k) => ctx.animate(x.g, [{ translate: '0px 0px', rotate: '0deg' }, { translate: '0px -30px', rotate: (k ? 5 : -5) + 'deg', offset: .45 }, { translate: '0px 6px', rotate: '0deg', offset: .8 }, { translate: '0px 0px', rotate: '0deg' }], { at: b.at, dur: .5, ease: 'ease-in-out' }));
      return b.at + .5;
    } },
    { type: 'custom', at: 1.12, run(ctx, b) { // the nose and the moustache twitch
      ctx.pick(['nose', 'nostL', 'nostR', 'mole']).forEach((x, k) => ctx.animate(x.g, [{ scale: '1' }, { scale: '1.35' }, { scale: '1' }], { at: b.at + k * .03, dur: .26 }));
      ctx.pick('stache').forEach(x => ctx.animate(x.g, [{ scale: '1 1', rotate: '0deg' }, { scale: '1.07 .94', rotate: '0deg', offset: .25 }, { scale: '.96 1.06', rotate: '-4deg', offset: .55 }, { scale: '1 1', rotate: '3deg', offset: .8 }, { scale: '1 1', rotate: '0deg' }], { at: b.at + .1, dur: .6, ease: 'ease-in-out' }));
      return b.at + .7;
    } },
    { type: 'rise', target: 'nshmi', at: 1.28, dur: .42, dy: 70 },
    { type: 'pop', target: ['dot1', 'dot2', 'dot3', 'dot4', 'dot5', 'dot6'], at: 1.46, dur: .24, stagger: .045, order: 'reverse', from: 0, over: 1.5 },
    { type: 'sweep', at: 1.62, dur: .5 }
  ],
  onDone: () => Sign.live(sign, { flickerParts: ['kef'], every: 6, label: 'The Nashmi sign. Tap to switch it off and on' })
});

/* ---------- 2. the list and the hand-off (they're not open yet: it goes to their Instagram DMs) ---------- */
const order = Order.create({
  key: 'nashmishawarma', name: C.name, currency: C.currency, items: C.menu,
  channels: { ig: C.ig, tel: C.phone, url: C.orderUrl },
  steps: [
    { id: 'details', title: 'Who is it for', fields: [
      { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
      { name: 'when', label: 'When are you coming', type: 'choice', options: ['Opening day', 'Opening week', 'Just letting you know'] },
      { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'Extra tahini, no onions, a combo for the kids...' }] },
    { id: 'review', title: 'Send it', review: true }],
  greeting: 'Hi Nashmi! From your website. When you open in Dearborn, I want:'
});
order.money = v => v == null || (!v && order.unpriced) ? 'price at opening' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);
Order.ui(order, { primary: 'ig', channels: C.orderUrl ? ['url', 'ig'] : ['ig'], labels: { ig: 'Copy it and DM Nashmi on Instagram' },
  bagTitle: 'My Nashmi list', empty: 'Nothing on your list yet. Build one at the counter.',
  note: 'Nothing sends until you paste it in their DMs. Dearborn prices come out with the opening.' });
const bagBtn = () => innerWidth < 900 ? $('.bar [data-bag]') : $('.nav [data-bag]');

/* ---------- 3. the menu rail + item sheet ---------- */
const items = C.menu.map(i => Object.assign({}, i, { photo: i.photo || '', options: [{ name: 'How you want it', choices: C.styles }] }));
const menu = Menu.create($('#menu'), {
  items, cats: [['all', 'Menu']], money: v => v == null ? 'Price at opening' : order.money(v), addLabel: 'Add to my list',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn()); UI.toast(o.qty + ' x ' + item.name + ' on your list'); }
});
function drawnFalafel() { // fully drawn, no photo of their falafel yet
  const balls = [[-32, -24], [-11, -29], [11, -29], [32, -24], [-21, -38], [21, -38], [0, -42]];
  return `<svg viewBox="-100 -75 200 150" role="img" aria-label="Drawing of a falafel sandwich">
    <rect x="-100" y="-75" width="200" height="150" fill="#F7EEE9"/>
    <path d="M-62,-14 C-36,-46 36,-46 62,-14Z" fill="#E8C98A"/>
    ${balls.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="11" fill="${k % 2 ? '#6E4A24' : '#7E5629'}"/><circle cx="${x - 3}" cy="${y - 4}" r="3.5" fill="#A87A3E" opacity=".7"/>`).join('')}
    <path d="M-40,-30 Q-30,-38 -20,-29 T0,-31 T20,-29 T40,-32" fill="none" stroke="#EDE3D4" stroke-width="4" stroke-linecap="round"/>
    <path d="M-76,2 C-76,-24 76,-24 76,2 C76,22 52,30 0,30 C-52,30 -76,22 -76,2Z" fill="url(#fbread)"/>
    <ellipse cx="-30" cy="4" rx="9" ry="3" fill="#D9A55C" opacity=".45"/><ellipse cx="24" cy="12" rx="7" ry="2.5" fill="#D9A55C" opacity=".45"/>
    <defs><linearGradient id="fbread" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5D490"/><stop offset="1" stop-color="#E1D3CC"/></linearGradient></defs></svg>`;
}
$('#mrail').innerHTML = items.map(i => `<article class="item">
  <div class="ph">${i.photo ? `<img src="${esc(i.photo)}" alt="${esc(i.alt)}" width="600" height="800" loading="lazy">` : drawnFalafel()}</div>
  <div class="bd"><h3>${esc(i.name)}</h3><p>${esc(i.desc)}</p>
  <div class="row"><span class="pr">Price at opening</span><button type="button" class="cta" data-add="${esc(i.id)}">Add</button></div></div></article>`).join('');
$('#mrail').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) menu.open(b.dataset.add, b); });
UI.rail($('#mrail'), $('#mdots'));
UI.rail($('#krail'), $('#kdots'));

/* ---------- 4. status: coming soon, live open-now once hours are in CONFIG ---------- */
if (C.hours) {
  Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.closest('.status') && el.closest('.status').classList.toggle('open', s.open); }), C.hours, C.tz, C.holidays);
  const ul = $('#hours'); ul.hidden = false;
  ul.innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');
}
$('[data-chi-addr]').textContent = C.chicago.address;
const chiTel = $('[data-chi-tel]'); chiTel.href = 'tel:' + C.chicago.phone; chiTel.textContent = 'Call ' + C.chicago.phoneLabel;
$('#cface').innerHTML = faceSVG();

/* ---------- 5. the counter: their line, drawn ---------- */
const scene = $('#scene');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
function spitTexture() {
  let out = '';
  for (let i = 0; i < 46; i++) {
    const y = 50 + i * 4 + rnd() * 2, col = ['#5b3d34', '#9a6f5f', '#4a2f28', '#b08070', '#6a463b'][i % 5];
    let d = `M100 ${y.toFixed(1)}`;
    for (let x = 100; x < 340; x += 12) d += ` Q${x + 6} ${(y + (rnd() - .5) * 5).toFixed(1)} ${x + 12} ${(y + (rnd() - .5) * 2).toFixed(1)}`;
    out += `<path d="${d}" stroke="${col}" stroke-width="${(1.2 + rnd() * 1.6).toFixed(1)}" opacity="${(.5 + rnd() * .45).toFixed(2)}" fill="none"/>`;
  }
  for (let i = 0; i < 70; i++) {
    const x = 100 + rnd() * 120, y = 56 + rnd() * 170, rx = 1.5 + rnd() * 6, ry = 1 + rnd() * 2.6;
    [0, 120].forEach(o => out += `<ellipse cx="${(x + o).toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${rnd() > .5 ? '#2e1b16' : '#c0907a'}" opacity=".6"/>`);
  }
  return out;
}
const bread = `
  <g class="flap" style="transform-origin:0 -14px"><path d="M-62,-14 C-36,-44 36,-44 62,-14 C36,-34 -36,-34 -62,-14Z" fill="#EDCF8F"/></g>
  <g class="pocket" style="transform-origin:0 -20px"><path d="M-60,-14 C-34,-34 34,-34 60,-14 C34,-20 -34,-20 -60,-14Z" fill="#5a3d30"/></g>
  <g class="fill">
    <g class="mound" style="transform-origin:0 -16px">${Array.from({ length: 16 }, (_, k) => { const x = -46 + (k % 8) * 13 + (k > 7 ? 6 : 0), y = k > 7 ? -32 : -22; return `<path d="M${x - 9},${y + 4} q4,-9 10,-7 q8,1 8,6 q-2,6 -10,6 q-6,0 -8,-5Z" fill="${['#7B5B54', '#5e3f35', '#8e6a5c', '#6b4a3e'][k % 4]}"/>`; }).join('')}</g>
    <g class="log"><rect x="-56" y="-31" width="112" height="17" rx="8.5" fill="#6b3f2a"/><rect x="-56" y="-31" width="112" height="7" rx="3.5" fill="#8a5636" opacity=".8"/>${[-40, -22, -4, 14, 32].map(x => `<path d="M${x},-30 l8,15" stroke="#2e1810" stroke-width="2.4" opacity=".7"/>`).join('')}</g>
    <g class="balls">${[[-34, -22], [-12, -26], [10, -26], [32, -22]].map(([x, y]) => `<g class="ball" data-x="${x}" data-y="${y}"><circle cx="${x}" cy="${y}" r="10" fill="#734c25"/><circle cx="${x - 3}" cy="${y - 4}" r="3.4" fill="#a87a3e" opacity=".75"/></g>`).join('')}</g>
    <path class="drizzle" d="M-44,-28 Q-34,-38 -24,-27 T-4,-30 T16,-27 T36,-31 T48,-27" fill="none" stroke="#EDE3D4" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
  </g>
  <path d="M-74,0 C-74,-24 74,-24 74,0 C74,18 52,24 0,24 C-52,24 -74,18 -74,0Z" fill="url(#gbread)"/>
  <ellipse cx="-34" cy="2" rx="10" ry="3" fill="#D9A55C" opacity=".4"/><ellipse cx="22" cy="10" rx="8" ry="2.6" fill="#D9A55C" opacity=".4"/><ellipse cx="46" cy="-4" rx="6" ry="2" fill="#D9A55C" opacity=".35"/>
  <g class="sleeve">
    <path d="M-72,-4 L72,-4 L66,34 L-66,34Z" fill="#fff"/>
    <path d="M-72,-4 L72,-4 L71.2,1 L-71.2,1Z" fill="#B42126"/>
    ${Array.from({ length: 22 }, (_, k) => `<rect x="${-66 + k * 6.2}" y="${k % 2 ? 4 : 7}" width="3.4" height="3.4" fill="#B42126" transform="rotate(45 ${-64 + k * 6.2} ${k % 2 ? 6 : 9})"/>`).join('')}
    <svg x="-12" y="11" width="24" height="31" viewBox="-10 -10 775 1005">${facePaths()}</svg>
  </g>`;
scene.innerHTML = `
<defs>
  <linearGradient id="gwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e5e6"/><stop offset="1" stop-color="#b9bec1"/></linearGradient>
  <linearGradient id="gspit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c2520"/><stop offset=".22" stop-color="#7B5B54"/><stop offset=".55" stop-color="#9a6f5f"/><stop offset=".8" stop-color="#6b4a3e"/><stop offset="1" stop-color="#2e1b16"/></linearGradient>
  <linearGradient id="gshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#DB381E" stop-opacity=".45"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#ffe7d0" stop-opacity=".16"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
  <linearGradient id="gsteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d9396"/><stop offset=".5" stop-color="#f4f6f7"/><stop offset="1" stop-color="#9aa0a3"/></linearGradient>
  <linearGradient id="gbread" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5D490"/><stop offset="1" stop-color="#E1D3CC"/></linearGradient>
  <radialGradient id="gheat" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ff8a5c"/><stop offset=".6" stop-color="#DB381E"/><stop offset="1" stop-color="#7a1810"/></radialGradient>
  <filter id="fglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <clipPath id="cspit"><path d="M124,52 C124,42 216,42 216,52 L212,226 C212,234 128,234 128,226 Z"/></clipPath>
  <pattern id="pbrick" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#B57662"/><path d="M0 11.5H24M12 0V6M0 6H24M0 6V12M24 6V12" stroke="#8f5a49" stroke-width="1.2"/></pattern>
</defs>
<rect width="400" height="320" fill="url(#gwall)"/>
<rect width="400" height="12" fill="#8d9396"/>
${Array.from({ length: 13 }, (_, k) => `<path d="M${k * 32} 12V320" stroke="#fff" stroke-opacity=".25"/>`).join('')}
<rect x="0" y="268" width="400" height="52" fill="#9aa0a3"/><rect x="0" y="266" width="400" height="4" fill="#d6dadc"/>
<g class="heaters">
  <rect x="66" y="34" width="48" height="196" rx="5" fill="#2b2b2d"/>
  ${[0, 1, 2, 3, 4].map(i => `<rect class="heat" x="72" y="${42 + i * 37}" width="36" height="28" rx="3" fill="url(#gheat)"/>`).join('')}
  <rect x="70" y="40" width="40" height="186" fill="#DB381E" opacity=".35" filter="url(#fglow)" class="heatglow"/>
</g>
<rect x="168" y="4" width="4" height="48" fill="url(#gsteel)"/>
<g clip-path="url(#cspit)">
  <rect x="120" y="40" width="100" height="200" fill="url(#gspit)"/>
  <g class="rot">${spitTexture()}</g>
  <path class="cut" d="M200,58 C207,110 209,170 206,228 L216,228 C218,170 218,110 216,56Z" fill="#a8857c" opacity="0"/>
  <rect x="120" y="40" width="100" height="200" fill="url(#gshade)"/>
</g>
<ellipse cx="170" cy="50" rx="46" ry="8" fill="#5e3f35"/><ellipse cx="170" cy="48" rx="40" ry="5" fill="#8e6a5c"/>
<rect x="134" y="232" width="72" height="6" rx="3" fill="url(#gsteel)"/><rect x="168" y="238" width="4" height="30" fill="url(#gsteel)"/>
<g class="oven">
  <path d="M-10,320 L-10,262 C-10,226 88,226 88,262 L88,320Z" fill="url(#pbrick)"/>
  <path d="M6,320 L6,270 C6,246 72,246 72,270 L72,320Z" fill="#1a1210"/>
  <g class="flame">${[14, 26, 38, 50, 60].map((x, k) => `<path d="M${x},300 C${x - 5},292 ${x - 1},${284 - k % 2 * 4} ${x + 3},${280 - k % 3 * 3} C${x + 4},${288} ${x + 9},292 ${x + 6},300Z" fill="${k % 2 ? '#5B6FD6' : '#7459AC'}" opacity=".9"/>`).join('')}</g>
  <ellipse cx="22" cy="308" rx="14" ry="4" fill="#E8D6B5"/><ellipse cx="54" cy="309" rx="13" ry="4" fill="#E8D6B5"/>
</g>
<g transform="translate(200 286)"><g class="bm" style="transform-origin:0 0">${bread}
  <g class="skewer" style="opacity:0"><rect x="-80" y="-24.5" width="250" height="3" rx="1.5" fill="url(#gsteel)"/><circle cx="176" cy="-23" r="7" fill="none" stroke="#9aa0a3" stroke-width="3"/>
    <g class="slog"><rect x="-56" y="-31" width="112" height="17" rx="8.5" fill="#6b3f2a"/><rect x="-56" y="-31" width="112" height="7" rx="3.5" fill="#8a5636" opacity=".8"/>${[-40, -22, -4, 14, 32].map(x => `<path d="M${x},-30 l8,15" stroke="#2e1810" stroke-width="2.4" opacity=".7"/>`).join('')}</g></g>
  <g class="scissors" style="opacity:0"><g class="bl1" style="transform-origin:0 0"><path d="M0,0 L-30,-3 L-30,1Z" fill="#c9ced1"/><circle cx="12" cy="-6" r="6" fill="none" stroke="#111" stroke-width="3"/></g><g class="bl2" style="transform-origin:0 0"><path d="M0,0 L-30,3 L-30,-1Z" fill="#e8ebec"/><circle cx="12" cy="6" r="6" fill="none" stroke="#111" stroke-width="3"/></g></g>
</g></g>
<g transform="translate(219 70)"><g class="knife" style="opacity:0"><g transform="rotate(14)"><rect x="-4" y="-82" width="9" height="84" rx="4.5" fill="url(#gsteel)"/><rect x="-3.5" y="-116" width="8" height="36" rx="3" fill="#151515"/></g></g></g>
<g class="slices"></g>
<g transform="translate(250 196)"><g class="cup" style="opacity:0;transform-origin:-12px -6px"><path d="M-14,-18 L14,-18 L11,6 C11,10 -11,10 -11,6Z" fill="#141414"/><ellipse cx="0" cy="-18" rx="14" ry="3.5" fill="#EDE3D4"/></g></g>
<path class="stream" d="M236,188 C235,210 232,232 230,252" fill="none" stroke="#EDE3D4" stroke-width="4.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
<g transform="translate(326 16)"><g class="man" style="transform-origin:33px 86px"><svg width="66" height="86" viewBox="-10 -10 775 1005">${facePaths('mn')}</svg></g></g>`;
const q = s => scene.querySelector(s), qa = s => [...scene.querySelectorAll(s)];
const bm = q('.bm'), knife = q('.knife'), sk = q('.skewer'), slog = q('.slog'), scs = q('.scissors'), cup = q('.cup'), stream = q('.stream');
const MS = () => RM() ? .01 : 1;
const A = (el, kf, o = {}) => el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.3,.7,.2,1)' }, o, { duration: (o.duration || 400) * MS(), delay: (o.delay || 0) * MS() })).finished;
const wait = ms => new Promise(r => setTimeout(r, ms * MS()));
const BREAD_IN = { translate: '-178px 20px', scale: .42 }, REST = { translate: '0px 0px', scale: 1 }, SHAVE = { translate: '52px -30px', scale: 1 };

// the spit turns and the heaters breathe (CSS), only while the counter is on screen
const spinner = q('.rot').animate([{ translate: '0px 0px' }, { translate: '-120px 0px' }], { duration: 7000, iterations: Infinity, easing: 'linear' });
const flames = qa('.flame path').map((f, k) => f.animate([{ scale: '1 1' }, { scale: '1 1.25' }, { scale: '1 .9' }, { scale: '1 1' }], { duration: 700 + k * 90, iterations: Infinity, easing: 'ease-in-out' }));
qa('.flame path').forEach(f => { f.style.transformBox = 'fill-box'; f.style.transformOrigin = '50% 100%'; });
const heat = q('.heatglow').animate([{ opacity: .25 }, { opacity: .45 }, { opacity: .25 }], { duration: 2600, iterations: Infinity });
const loops = [spinner, heat, ...flames];
if (RM()) loops.forEach(a => a.pause());
new IntersectionObserver(es => es.forEach(e => loops.forEach(a => (e.isIntersecting && !RM()) ? a.play() : a.pause()))).observe(scene);

// the man reacts
const brows = qa('.man .f-browL, .man .f-browR'), stache = q('.man .f-stache'), man = q('.man');
function nod(big) {
  brows.forEach(b => b.animate([{ translate: '0px 0px' }, { translate: '0px -46px' }, { translate: '0px -46px' }, { translate: '0px 0px' }], { duration: big ? 900 : 650, easing: 'ease-in-out' }));
  stache.style.transformBox = 'fill-box'; stache.style.transformOrigin = '50% 50%';
  stache.animate([{ scale: '1 1' }, { scale: '1.1 .9' }, { scale: '.97 1.04' }, { scale: '1 1' }], { duration: 500, delay: 120 });
  if (big) man.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 700, easing: 'ease-in-out' });
}

const PICKS = { 'beef-shawarma': 'Shave it straight in', 'beef-kebab': 'Slide it off the skewer', 'chicken-kebab': 'Slide it off the skewer', 'falafel': 'Drop the falafel in' };
const SAID = {
  pull: 'That bread just came out of the stone oven.',
  snip: 'Cut it open while it is still warm.',
  'beef-shawarma': 'Shaved right off the spit into the bread.',
  'beef-kebab': 'Off the skewer and straight into the bread.',
  'chicken-kebab': 'Off the skewer and straight into the bread.',
  falafel: 'The falafel goes in while it is hot.',
  tahini: 'A good pour of tahini on top.', notahini: 'No tahini, no problem.',
  wrap: 'In the Nashmi wrap and ready. Yalla!'
};
const st = { pick: 'beef-shawarma', step: 0, tahini: true, busy: false };
const act = $('#act'), act2 = $('#act2'), said = $('#said'), dots = $$('.steps li'), bubble = $('.bubble');
const say = t => said.textContent = t;
function paint() {
  const L = ['Pull a bread from the oven', 'Open it up', PICKS[st.pick], 'Pour the tahini', 'Wrap it up', 'Save me one', 'Make another'];
  act.textContent = L[st.step]; act2.hidden = st.step !== 3;
  dots.forEach((d, i) => d.classList.toggle('done', i < Math.min(st.step, 5)));
  act.disabled = st.busy;
}
function reset() {
  scene.getAnimations({ subtree: true }).filter(a => !loops.includes(a)).forEach(a => a.cancel());
  q('.slices').innerHTML = ''; bubble.classList.remove('on');
  Object.assign(st, { step: 0, tahini: true, busy: false }); say(''); paint();
  Object.assign(bm.style, { translate: BREAD_IN.translate, scale: String(BREAD_IN.scale) });
  q('.pocket').style.scale = q('.flap').style.scale = '1 0'; q('.mound').style.scale = '1 0';
  q('.sleeve').style.translate = '0px 70px'; q('.cut').style.opacity = 0;
  [cup, scs, sk, knife].forEach(n => n.style.opacity = 0); slog.style.opacity = 1;
  setFill();
}
function setFill() { // only the chosen filling exists in the pocket
  q('.mound').style.display = st.pick === 'beef-shawarma' ? '' : 'none';
  q('.log').style.display = st.pick.includes('kebab') ? '' : 'none';
  q('.balls').style.display = st.pick === 'falafel' ? '' : 'none';
  q('.log rect').setAttribute('fill', st.pick === 'chicken-kebab' ? '#9a6436' : '#6b3f2a');
  slog.querySelector('rect').setAttribute('fill', st.pick === 'chicken-kebab' ? '#9a6436' : '#6b3f2a');
  [q('.mound'), q('.log'), ...qa('.ball')].forEach(n => n.style.opacity = 0);
}

async function pull() {
  await A(bm, [BREAD_IN, { translate: '-96px -36px', scale: .75, offset: .55 }, REST], { duration: 780, easing: 'cubic-bezier(.4,0,.2,1)' });
  say(SAID.pull);
}
async function snip() {
  scs.style.opacity = 1;
  const b1 = scs.querySelector('.bl1'), b2 = scs.querySelector('.bl2');
  const chop = [{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '0deg' }];
  b1.animate(chop, { duration: 180 * MS(), iterations: 4 }); b2.animate(chop.map(k => ({ rotate: k.rotate.replace('-', '') })), { duration: 180 * MS(), iterations: 4 });
  await A(scs, [{ translate: '-90px -18px', opacity: 0 }, { translate: '-60px -18px', opacity: 1, offset: .15 }, { translate: '70px -18px', opacity: 1, offset: .85 }, { translate: '100px -22px', opacity: 0 }], { duration: 760, easing: 'linear' });
  A(q('.pocket'), [{ scale: '1 0' }, { scale: '1 1' }], { duration: 300 });
  await A(q('.flap'), [{ scale: '1 0' }, { scale: '1 1.08' }, { scale: '1 1' }], { duration: 380 });
  say(SAID.snip);
}
function slice(x, y) {
  const s = document.createElementNS(NS, 'path');
  s.setAttribute('d', 'M-6,0 q3,-6 8,-4 q5,2 4,5 q-4,3 -8,2Z');
  s.setAttribute('fill', ['#7B5B54', '#5e3f35', '#a8857c', '#6b4a3e'][Math.floor(Math.random() * 4)]);
  q('.slices').appendChild(s);
  const tx = 214 + Math.random() * 60, ty = 228 + Math.random() * 6, r = (Math.random() - .5) * 360;
  s.animate([{ translate: `${x}px ${y}px`, rotate: '0deg', opacity: 1 }, { translate: `${(x + tx) / 2 + 6}px ${y + 10}px`, rotate: r / 2 + 'deg', offset: .35 }, { translate: `${tx}px ${ty}px`, rotate: r + 'deg', opacity: 1 }],
    { duration: 520 * MS(), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished.then(() => s.remove());
}
async function shave() {
  await A(bm, [REST, SHAVE], { duration: 420 });
  const mound = q('.mound'); mound.style.opacity = 1;
  for (let k = 0; k < 5; k++) {
    A(q('.cut'), [{ opacity: k * .18 }, { opacity: (k + 1) * .18 }], { duration: 400 });
    const p = A(knife, [{ translate: '0px 0px', opacity: 0 }, { translate: '0px 6px', opacity: 1, offset: .1 }, { translate: '0px 140px', opacity: 1, offset: .9 }, { translate: '0px 146px', opacity: 0 }], { duration: 440, easing: 'cubic-bezier(.4,0,.6,1)' });
    for (let j = 0; j < 4; j++) setTimeout(() => slice(222 + Math.random() * 6, 90 + j * 34 + Math.random() * 10), (60 + j * 90) * MS());
    A(mound, [{ scale: `1 ${k * .2}` }, { scale: `1 ${(k + 1) * .2}` }], { duration: 380, delay: 380 });
    await p;
  }
  await wait(260);
  await A(bm, [SHAVE, REST], { duration: 420 });
}
async function skewer() {
  sk.style.opacity = 1;
  await A(sk, [{ translate: '260px -70px' }, { translate: '0px -12px' }], { duration: 620, easing: 'cubic-bezier(.3,.8,.3,1)' });
  await A(sk, [{ translate: '0px -12px' }, { translate: '0px 0px' }], { duration: 220 });
  const log = q('.log'); log.style.opacity = 1; slog.style.opacity = 0;
  await A(sk, [{ translate: '0px 0px' }, { translate: '300px 0px' }], { duration: 520, easing: 'cubic-bezier(.6,0,.4,1)' });
  sk.style.opacity = 0; slog.style.opacity = 1;
}
async function falafel() {
  const bs = qa('.ball');
  await Promise.all(bs.map((b, k) => { b.style.opacity = 1; return A(b, [{ translate: '0px -260px' }, { translate: '0px 4px', offset: .8 }, { translate: '0px 0px' }], { duration: 520, delay: k * 140, easing: 'cubic-bezier(.5,0,.8,.6)' }); }));
}
async function pour(yes) {
  st.tahini = yes;
  if (!yes) { say(SAID.notahini); return; }
  cup.style.opacity = 1;
  await A(cup, [{ translate: '160px -40px', rotate: '0deg' }, { translate: '0px 0px', rotate: '0deg', offset: .6 }, { translate: '0px 0px', rotate: '-58deg' }], { duration: 640 });
  await A(stream, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, easing: 'linear' });
  await A(q('.drizzle'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 700, easing: 'ease-in-out' });
  A(stream, [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { duration: 260, easing: 'linear' });
  await A(cup, [{ translate: '0px 0px', rotate: '-58deg' }, { translate: '0px 0px', rotate: '0deg', offset: .35 }, { translate: '160px -40px', rotate: '0deg' }], { duration: 560 });
  say(SAID.tahini);
}
async function wrap() {
  await A(q('.sleeve'), [{ translate: '0px 70px' }, { translate: '0px -3px', offset: .8 }, { translate: '0px 0px' }], { duration: 560, easing: 'cubic-bezier(.3,.8,.3,1)' });
  A(bm, [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '2deg' }, { rotate: '0deg' }], { duration: 500 });
  say(SAID.wrap); bubble.classList.add('on'); nod(true);
}
async function next(alt) {
  if (st.busy) return;
  if (st.step === 5) { save(); return; }
  if (st.step === 6) { reset(); return; }
  st.busy = true; paint(); act.classList.remove('pulse');
  try {
    if (st.step === 0) await pull();
    else if (st.step === 1) await snip();
    else if (st.step === 2) { st.pick === 'beef-shawarma' ? await shave() : st.pick === 'falafel' ? await falafel() : await skewer(); say(SAID[st.pick]); }
    else if (st.step === 3) await pour(!alt);
    else if (st.step === 4) await wrap();
    if (st.step < 4) nod();
    st.step++;
  } finally { st.busy = false; paint(); }
}
function save() {
  const item = C.menu.find(i => i.id === st.pick);
  order.add(item, { qty: 1, opts: [{ group: 'How you want it', label: 'Sandwich', price: 0 }, { group: 'Tahini', label: st.tahini ? 'With tahini' : 'No tahini', price: 0 }] });
  order.fly(act, bagBtn()); UI.toast(item.name + ' sandwich on your list');
  st.step = 6; paint();
}
act.addEventListener('click', () => next(false));
act2.addEventListener('click', () => next(true));
$$('.picks [data-pick]').forEach(b => b.addEventListener('click', () => {
  if (st.busy) return;
  $$('.picks [data-pick]').forEach(x => x.setAttribute('aria-checked', x === b));
  st.pick = b.dataset.pick; reset();
}));
reset();
// teaches itself: the first time the counter is on screen, the bread comes out of the oven on its own
let taught = false;
new IntersectionObserver((es, io) => es.forEach(e => {
  if (e.isIntersecting && !taught && !document.documentElement.classList.contains('pr-intro')) {
    taught = true; io.disconnect();
    setTimeout(async () => { if (st.step === 0 && !st.busy) { await next(); act.classList.add('pulse'); } }, 350);
  }
}), { threshold: .6 }).observe(q('.bm').closest('svg'));

/* ---------- 6. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
