/* Birdy-fam: the page is their egg. The opening hatches the chick out of a white-and-red egg, the hero is an egg with their
   kitchen clips inside, and ordering means picking a nest (branch): the chick hops into that egg and the order goes to its WhatsApp. */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RMq = matchMedia('(prefers-reduced-motion: reduce)');
let uid = 0;

/* ---------- drawn pieces (fully drawn SVG in the style of the chick on their bag) ---------- */
function chick(cls) {
  const g = 'cg' + (++uid);
  return `<g class="${cls || ''}"><defs><radialGradient id="${g}" cx="38%" cy="34%" r="72%"><stop offset="0" stop-color="#FFB22E"/><stop offset=".68" stop-color="#F28B0A"/><stop offset="1" stop-color="#D96D03"/></radialGradient></defs>` +
    `<g stroke="#22120C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M52 26C48 14 42 9 36 7C46 8 53 14 56 21C55 11 59 4 65 0C63 10 63 17 63 23C67 15 74 11 81 10C74 16 70 22 68 30Z" fill="#F28B0A"/>` +
    `<path d="M60 22C90 22 108 44 108 70C108 96 88 114 60 114C32 114 12 96 12 70C12 44 30 22 60 22Z" fill="url(#${g})"/>` +
    `<path d="M24 58C26 44 36 34 48 31" fill="none" stroke="#FFD27A" stroke-width="4" opacity=".7"/>` +
    `<g class="eyes"><ellipse cx="46" cy="64" rx="12" ry="15" fill="#fff"/><ellipse cx="74" cy="62" rx="13" ry="16" fill="#fff"/>` +
    `<circle cx="49" cy="67" r="5.5" fill="#22120C" stroke="none"/><circle cx="77" cy="65" r="6" fill="#22120C" stroke="none"/>` +
    `<circle cx="51" cy="65" r="1.8" fill="#fff" stroke="none"/><circle cx="79" cy="63" r="2" fill="#fff" stroke="none"/></g>` +
    `<path d="M35 46C40 43 46 43 51 45M68 43C73 41 79 41 84 44" fill="none"/>` +
    `<path d="M46 86C54 78 70 78 78 86C72 98 52 98 46 86Z" fill="#E00310"/><path d="M50 87C57 90 67 90 74 87" fill="none" stroke-width="2"/>` +
    `</g></g>`;
}
const EGG = 'M50 4C76 4 94 46 94 74C94 102 74 116 50 116C26 116 6 102 6 74C6 46 24 4 50 4Z';
const ZIG = '0,52 16,60 30,47 44,62 58,47 72,62 86,49 100,58';
const SPOTS = [[34, 34, 6], [63, 24, 4.5], [72, 56, 8], [26, 80, 7.5], [53, 96, 6], [80, 92, 5], [46, 64, 4]];
function shell(id) {
  return `<path d="${EGG}" fill="#fff"/>` + SPOTS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#E00310"/>`).join('') +
    `<path d="${EGG}" fill="none" stroke="#22120C" stroke-width="3"/>`;
}
/* an egg in two halves with a chick inside; cracked = the halves part */
function egg(withChick, chickMarkup) {
  const a = 'et' + (++uid), b = 'eb' + uid, k = 'ek' + uid;
  return `<svg viewBox="-12 -34 124 154" aria-hidden="true"><defs>` +
    `<clipPath id="${a}"><polygon points="-20,-40 120,-40 120,58 ${ZIG.split(' ').reverse().join(' ')} -20,52"/></clipPath>` +
    `<clipPath id="${b}"><polygon points="-20,52 ${ZIG} 120,58 120,130 -20,130"/></clipPath>` +
    `<clipPath id="${k}"><path d="${EGG}"/><rect x="-40" y="-80" width="180" height="134"/></clipPath></defs>` +
    (withChick ? `<g clip-path="url(#${k})">${chickMarkup || `<g class="in-chick"><g transform="translate(18 18) scale(.55)">${chick('')}</g></g>`}</g>` : '') +
    `<g class="bot" clip-path="url(#${b})">${shell()}</g>` +
    `<g class="top"><g clip-path="url(#${a})">${shell()}</g></g>` +
    `<polyline class="crack" points="${ZIG}" fill="none" stroke="#22120C" stroke-width="3" stroke-linejoin="round" pathLength="1"/></svg>`;
}

/* ---------- 1. the opening: the egg wobbles, cracks, the chick pops out, the script writes in, then it all lands in the nav ---------- */
const sign = $('#sign');
const hatch = {
  type: 'custom', at: 0,
  run(c) {
    const box = document.createElement('div');
    box.className = 'hatch'; box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;left:50%;top:calc(50% - 60px);width:184px;height:228px;translate:-50% -100%;z-index:9992;pointer-events:none';
    box.innerHTML = egg(true, `<g class="chk"><g transform="translate(14 0) scale(.6)">${chick('')}</g></g>`);
    document.body.appendChild(box); c.temp(box);
    const svg = box.firstChild; svg.style.cssText = 'width:100%;height:100%;overflow:visible';
    const q = s => svg.querySelector(s), top = q('.top'), bot = q('.bot'), chk = q('.chk'), crack = q('.crack'), eyes = q('.eyes');
    [top, bot, chk, eyes].forEach(n => { n.style.transformBox = 'fill-box'; n.style.transformOrigin = '50% 100%'; });
    eyes.style.transformOrigin = '50% 50%';
    crack.style.strokeDasharray = '1'; crack.style.strokeDashoffset = '1';
    const wob = [0, -10, 9, -7, 5, -2, 0].map((r, i, A) => ({ transform: `rotate(${r}deg)`, offset: i / (A.length - 1) }));
    c.animate(box, [{ opacity: 0, translate: '-50% -140%' }, { opacity: 1, translate: '-50% -96%', offset: .7 }, { opacity: 1, translate: '-50% -100%' }], { at: 0, dur: .32, ease: 'cubic-bezier(.3,1.4,.5,1)' });
    c.animate(svg, wob, { at: .28, dur: .52, ease: 'ease-in-out' });
    c.animate(crack, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .52, dur: .26, ease: 'steps(7,end)' });
    c.animate(crack, [{ opacity: 1 }, { opacity: 0 }], { at: .86, dur: .1 });
    c.animate(top, [{ transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 }, { transform: 'translate(34px,-70px) rotate(38deg)', opacity: 1, offset: .7 }, { transform: 'translate(52px,-40px) rotate(70deg)', opacity: 0 }], { at: .82, dur: .62, ease: 'cubic-bezier(.2,.8,.3,1)' });
    c.animate(chk, [{ transform: 'translate(0px,62px) scale(1,1)' }, { transform: 'translate(0px,-16px) scale(.9,1.12)', offset: .55 }, { transform: 'translate(0px,2px) scale(1.08,.93)', offset: .8 }, { transform: 'translate(0px,0px) scale(1,1)' }], { at: .84, dur: .5, ease: 'cubic-bezier(.3,.9,.4,1)' });
    c.animate(eyes, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: .5 }, { transform: 'scaleY(1)' }], { at: 1.62, dur: .2 });
    // shell crumbs
    for (let i = 0; i < 9; i++) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = (-160 + i * 17) * Math.PI / 180, d = 40 + (i % 3) * 18;
      p.setAttribute('d', 'M0 -4L5 2L-3 4Z'); p.setAttribute('fill', i % 3 ? '#fff' : '#E00310'); p.setAttribute('stroke', '#22120C'); p.setAttribute('stroke-width', '1');
      p.setAttribute('transform', 'translate(50 54)'); svg.appendChild(p);
      c.animate(p, [{ transform: 'translate(50px,54px) rotate(0deg)', opacity: 0 }, { transform: 'translate(50px,54px) rotate(0deg)', opacity: 1, offset: .05 },
        { transform: `translate(${50 + Math.cos(a) * d}px,${54 + Math.sin(a) * d + 30}px) rotate(${i * 80}deg)`, opacity: 0 }], { at: .84, dur: .6, ease: 'cubic-bezier(.2,.7,.4,1)' });
    }
    // the egg bows out as the sign takes over the stage
    c.animate(box, [{ scale: 1 }, { scale: .9 }], { at: 1.86, dur: .3, ease: 'ease-in' });
    c.animate(svg, [{ opacity: 1 }, { opacity: 0 }], { at: 1.9, dur: .26 });
    return 2.16;
  }
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#fff', strokeWidth: 9 },
  exit: 'split',
  handoff: { at: 1.85, dur: .55 },
  beats: [
    hatch,
    { type: 'trace', target: ['birdy', 'fam'], at: .95, dur: .62, stagger: .2, order: 'x' },
    { type: 'pop', target: ['dot', 'dash'], at: 1.25, stagger: .08 },
    { type: 'fill', target: '*', at: 1.38, stagger: .06, order: 'x' },
    { type: 'particles', from: 'birdy', shape: 'petal', count: 14, color: ['#FFCC41', '#F28B0A', '#fff'], at: 1.0, angle: -90, spread: 150, speed: 1100, gravity: 1500, size: 60, life: .9, dur: .3 },
    { type: 'sweep', at: 1.72 }
  ]
});

/* ---------- 2. hero bits ---------- */
$('.peek').innerHTML = `<svg viewBox="0 0 120 120">${chick('')}</svg>`;
if (RMq.matches) $$('.ring animate').forEach(a => a.remove());

/* ---------- 3. rails with dots, clips that play only while on screen ---------- */
UI.rail($('#krail'), $('#kdots'));
UI.rail($('#frail'), $('#fdots'));
const vids = $$('#krail video');
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && e.intersectionRatio > .55) {
    if (!v.src) v.src = v.dataset.src;
    if (!RMq.matches) v.play().catch(() => { });
  } else v.pause();
}), { threshold: [0, .55, .9] });
vids.forEach(v => vio.observe(v));
const hv = $('.egg-vid');
if (RMq.matches) { hv.removeAttribute('autoplay'); hv.pause(); }
new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !RMq.matches ? hv.play().catch(() => { }) : hv.pause())).observe(hv);

/* ---------- 4. the order: menu rows, nests, ticket, message ---------- */
const channels = { whatsapp: '' };
const S = { branch: null, mode: 'Pickup' };
const order = Order.create({ key: 'birdyfamlb', name: C.name, currency: C.currency, items: C.menu, channels, format: () => message() });
const qty = id => (order.lines.find(l => l.id === id) || { qty: 0 }).qty;
const keyOf = id => (order.lines.find(l => l.id === id) || {}).key;
const stepper = it => `<div class="step" data-id="${it.id}"><button type="button" class="minus" aria-label="One less ${esc(it.name)}">&minus;</button><output aria-live="polite">0</output><button type="button" class="plus" aria-label="Add a ${esc(it.name)}">+</button></div>`;
$('#rows').innerHTML = C.menu.map((it, i) => `<li class="row" data-reveal style="--d:${i * .05}s"><div><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p></div>${stepper(it)}</li>`).join('');
document.addEventListener('click', e => {
  const b = e.target.closest('.step button'); if (!b) return;
  const id = b.closest('.step').dataset.id;
  if (b.classList.contains('plus')) { order.add(id); if (b.closest('.row')) UI.toast(C.menu.find(m => m.id === id).name + ' added'); }
  else if (keyOf(id)) order.inc(keyOf(id), -1);
});
const branch = () => C.branches.find(b => b.id === S.branch);
function message() {
  const B = branch(), L = order.lines, extra = $('#extra').value.trim(), nm = $('#nm').value.trim(), ad = $('#addr').value.trim(), wh = $('#when').value.trim();
  const out = [`Hi Birdy-fam${B ? ' ' + B.name : ''}! Order from your website:`];
  L.forEach(l => out.push(`- ${l.qty}x ${l.name}`));
  if (extra) out.push((L.length ? 'Also: ' : '') + extra);
  if (!L.length && !extra) out.push('- (add something from the menu above)');
  out.push('', S.mode === 'Delivery' ? 'Delivery to: ' + (ad || '(address)') : 'Pickup' + (B ? ' at ' + B.name : ''));
  out.push('When: ' + (wh || 'as soon as you can'));
  if (nm) out.push('Name: ' + nm);
  out.push('Can you confirm the total? Thanks!');
  return out.join('\n');
}
function paint() {
  $$('.step').forEach(s => { const n = qty(s.dataset.id); s.querySelector('output').textContent = n; s.querySelector('.minus').disabled = !n; });
  const L = order.lines;
  $('#tkitems').innerHTML = L.length ? L.map(l => `<li><span>${esc(l.name)}</span>${stepper(l)}</li>`).join('') : '<li class="empty">Nothing yet. Tap + on a burger above, or write it below.</li>';
  $$('#tkitems .step').forEach(s => { const n = qty(s.dataset.id); s.querySelector('output').textContent = n; s.querySelector('.minus').disabled = !n; });
  $('#msg').textContent = message();
  const B = branch(), send = $('#send');
  channels.whatsapp = B ? B.wa : '';
  send.textContent = B ? 'Send to ' + B.name + ' on WhatsApp' : 'Pick a branch first';
  send.href = B ? order.link('wa') : '#order';
  send.target = B ? '_blank' : ''; send.rel = 'noopener';
  send.classList.toggle('off', !B);
}
order.on('change', paint);
['extra', 'nm', 'addr', 'when'].forEach(id => $('#' + id).addEventListener('input', paint));
$$('.chips button').forEach(b => b.addEventListener('click', () => {
  S.mode = b.dataset.mode;
  $$('.chips button').forEach(x => x.setAttribute('aria-checked', x === b));
  $('#addrf').hidden = S.mode !== 'Delivery'; paint();
}));
$('#send').addEventListener('click', e => {
  const err = !S.branch ? 'Pick Achrafieh or Jal el Dib first.' : (!order.lines.length && !$('#extra').value.trim()) ? 'Add a burger or write what you want.' :
    !$('#nm').value.trim() ? 'Add your name so the branch knows who it is.' : (S.mode === 'Delivery' && !$('#addr').value.trim()) ? 'Add the delivery address.' : '';
  $('#err').textContent = err;
  if (err) { e.preventDefault(); (!S.branch ? $('.nests') : null)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  order.send('wa', true);
});

/* nests: the hopping chick */
$$('.nest-egg').forEach(n => n.innerHTML = egg(true));
const hop = $('.hopper'); hop.innerHTML = `<svg viewBox="0 0 120 120">${chick('')}</svg>`;
let bob = RMq.matches ? null : hop.animate([{ translate: '-50% 0' }, { translate: '-50% -6px' }], { duration: 700, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
function pickNest(btn) {
  const id = btn.dataset.branch; if (S.branch === id) return;
  S.branch = id;
  $$('.nest').forEach(n => { n.setAttribute('aria-checked', n === btn); n.classList.remove('hatched'); });
  const nests = $('.nests').getBoundingClientRect(), eggEl = btn.querySelector('.nest-egg').getBoundingClientRect(), hr = hop.getBoundingClientRect();
  const dx = eggEl.left + eggEl.width / 2 - (hr.left + hr.width / 2), dy = eggEl.top + eggEl.height * .45 - (hr.top + hr.height / 2);
  const done = () => { btn.classList.add('hatched'); paint(); };
  if (RMq.matches || !hop.animate) { hop.style.opacity = 0; done(); return; }
  hop.getAnimations().forEach(x => x.cancel()); bob = null;
  const a = hop.animate([
    { transform: 'translate(0px,0px) scale(1)', opacity: 1 },
    { transform: `translate(${dx * .5}px,${dy - 46}px) scale(1.05,.95)`, opacity: 1, offset: .5 },
    { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: 0 }
  ], { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
  a.onfinish = done;
  hop.dataset.at = id;
}
$$('.nest').forEach(b => {
  b.addEventListener('click', () => pickNest(b));
  b.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { const o = $$('.nest').find(x => x !== b); o.focus(); pickNest(o); } });
});

/* ---------- 5. branches and hours ---------- */
$('#brs').innerHTML = C.branches.map((b, i) => `<article class="br" data-reveal style="--d:${i * .08}s">${egg(false)}<div><h3>${esc(b.name)}</h3><p>${esc(b.street)}<br>Every day, 12 PM to 12 AM</p></div>` +
  `<div class="acts"><a class="btn btn-red" href="https://wa.me/${b.wa}" target="_blank" rel="noopener">WhatsApp ${esc(b.waLabel)}</a><a class="btn btn-line" href="${b.maps}" target="_blank" rel="noopener">Directions</a></div></article>`).join('');
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* ---------- 6. closer: the traced script in red ---------- */
const [vx, vy, vw, vh] = LOGO.viewBox;
$('#cllogo').innerHTML = `<svg viewBox="${vx} ${vy} ${vw} ${vh}">${LOGO.parts.map(p => `<path d="${p.d}" fill="#E00310"/>`).join('')}</svg>`;

/* ---------- 7. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer, #order .ticket');
UI.reveal();
paint();
