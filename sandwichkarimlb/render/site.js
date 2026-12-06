/* Sandwich Karim: the page is a stove of covered pots, because they put the Sunday pot (warak enab with kastaleta,
   ras asfour, sanat, snasel) in a sandwich. Lift a lid and the loaf that came out of that pot shows up. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', INK = '#201C18', ORANGE = '#F49D3C';
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* 1. the opening, about 2.45 s on their poster red. A drawn steel lid (the one from their warak enab reel) sits over the
   logo and rattles with steam leaking out, then it lifts off: the black plate lands, the Arabic word rises right to
   left, K-A-R-I-M pop one by one, the tagline rises, a shine crosses it and the red lifts away like the lid did. */
const sign = $('#sign');
// a puff of steam: one soft white disc (a gradient, no blur filter, so it stays cheap on phones)
const puff = s => mk('circle', { r: s, fill: 'url(#skpuff)' });
const [vx, vy, vw, vh] = LOGO.viewBox, PL = LOGO.parts[0].bbox, cx = (PL[0] + PL[2]) / 2;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  exit: 'lift',
  handoff: { at: 1.6, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(ctx, b) {
      const fx = ctx.S.fx, defs = $('defs', ctx.svg) || mk('defs', {}, ctx.svg), gid = ctx.S.id + 'lid';
      const lg = mk('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 }, defs); ctx.temp(lg);
      [[0, '#ffffff'], [.35, '#DAD7D3'], [1, '#8E8984']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, lg));
      const rg = mk('radialGradient', { id: 'skpuff' }, defs); ctx.temp(rg);
      [[0, .95], [.55, .5], [1, 0]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, rg));
      const g = mk('g', {}, fx); ctx.temp(g);
      const x0 = PL[0] - 90, x1 = PL[2] + 90, base = PL[3] + 40, top = PL[1] - 330;
      mk('rect', { x: cx - 110, y: top - 150, width: 220, height: 190, rx: 70, fill: INK }, g);
      mk('path', { d: `M${x0} ${base}Q${x0} ${top} ${cx} ${top}Q${x1} ${top} ${x1} ${base}Z`, fill: `url(#${gid})`, stroke: INK, 'stroke-width': 30, 'stroke-linejoin': 'round' }, g);
      mk('path', { d: `M${x0 + 300} ${base - 300}Q${x0 + 360} ${top + 330} ${cx - 420} ${top + 170}`, fill: 'none', stroke: '#fff', 'stroke-width': 46, 'stroke-linecap': 'round', opacity: .9 }, g);
      mk('rect', { x: x0 - 110, y: base - 50, width: x1 - x0 + 220, height: 120, rx: 60, fill: '#B8B4AF', stroke: INK, 'stroke-width': 30 }, g);
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
      // rattle on the pot, then off it goes, up and to the left
      ctx.animate(g, [
        { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1, offset: 0 },
        { transform: 'translate(0px,-26px) rotate(-1.6deg)', opacity: 1, offset: .09 },
        { transform: 'translate(0px,0px) rotate(1.2deg)', opacity: 1, offset: .18 },
        { transform: 'translate(0px,-34px) rotate(-1.8deg)', opacity: 1, offset: .28 },
        { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1, offset: .38, easing: 'cubic-bezier(.5,0,.3,1)' },
        { transform: `translate(${-vw * .1}px,${-vh * .9}px) rotate(-14deg)`, opacity: 1, offset: .72 },
        { transform: `translate(${-vw * .3}px,${-vh * 3}px) rotate(-26deg)`, opacity: 1, offset: 1 }
      ], { at: b.at, dur: 1.05, ease: 'linear' });
      return b.at + 1.05;
    } },
    { type: 'particles', shape: puff, from: [PL[0] - 30, PL[3] - 20], count: 4, at: .05, dur: .3, angle: -160, spread: 30, speed: 520, gravity: -900, size: 80, opacity: .8, life: .7, seed: 5 },
    { type: 'particles', shape: puff, from: [PL[2] + 30, PL[3] - 20], count: 4, at: .12, dur: .3, angle: -20, spread: 30, speed: 520, gravity: -900, size: 80, opacity: .8, life: .7, seed: 9 },
    { type: 'pop', target: 'plate', at: .4, dur: .42, from: .82, over: 1.05 },
    { type: 'particles', shape: puff, from: 'plate', count: 10, at: .4, dur: .3, angle: -90, spread: 80, speed: 620, gravity: -500, size: 150, opacity: .7, life: .95, seed: 21 },
    { type: 'rise', target: 'ar', at: .52, stagger: .06, dur: .4, dy: 150 },
    { type: 'pop', target: 'word', at: .68, stagger: .06, dur: .4, from: .3, over: 1.14 },
    { type: 'rise', target: 'tag', at: 1.02, stagger: .025, dur: .32, dy: 70 },
    { type: 'sweep', at: 1.22, dur: .42 }
  ]
});

/* 2. the stove: one drawn pot per sandwich they posted */
const potSVG = `<svg viewBox="0 0 100 106" aria-hidden="true" focusable="false">
<g class="steam" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M37 52c-6-6 5-9 0-16"/><path d="M51 50c-6-7 5-10 0-18"/><path d="M65 52c-6-6 5-9 0-16"/></g>
<rect x="3.500" y="66" width="14" height="9" rx="4.500" fill="${ORANGE}" stroke="${INK}" stroke-width="3"/><rect x="82.500" y="66" width="14" height="9" rx="4.500" fill="${ORANGE}" stroke="${INK}" stroke-width="3"/>
<path d="M14 59h72v24a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10z" fill="${ORANGE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="61" rx="32" ry="3.500" fill="${INK}"/>
<path d="M24 78h52" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
<g class="lid"><rect x="44" y="19" width="12" height="12" rx="4.5" fill="${INK}"/><path d="M17 58Q17 28 50 28Q83 28 83 58Z" fill="#DAD7D3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M27 51Q29 38 42 34.500" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><rect x="10" y="55" width="80" height="8" rx="4" fill="#B8B4AF" stroke="${INK}" stroke-width="3"/></g>
<g class="fire" fill="${ORANGE}"><path d="M36 96c4 4 4 9 0 9s-4-5 0-9z"/><path d="M50 95c5 4 5 10 0 10s-5-6 0-10z"/><path d="M64 96c4 4 4 9 0 9s-4-5 0-9z"/></g></svg>`;
const stove = $('#stove'), loaf = $('#loaf');
stove.innerHTML = C.pots.map(p => `<button class="pot" type="button" data-pot="${p.id}" aria-pressed="false" aria-controls="loaf">${potSVG}<span>${esc(p.pot)}</span></button>`).join('');
loaf.innerHTML = `<figure><img id="loaf-a" alt="" width="960" height="720"><img id="loaf-b" class="out" alt="" width="960" height="720"><i class="puff"></i></figure>
<div class="loaf-t"><b class="pill" id="loaf-tag"></b><h3 id="loaf-h"></h3><p id="loaf-p"></p><p class="acts"><button class="btn red" type="button" id="loaf-go"></button></p></div>`;
let cur = null, cur0 = 0, front = $('#loaf-a'), back = $('#loaf-b'), swapT;
const write = p => {
  $('#loaf-tag').textContent = p.tag; $('#loaf-h').textContent = p.name; $('#loaf-p').textContent = p.line;
  $('#loaf-go').textContent = 'Order the ' + p.short.split(' and ')[0]; $('#loaf-go').dataset.item = p.id;
};
function lift(id, quiet) {
  const p = C.pots.find(x => x.id === id); if (!p || p === cur) return;
  const first = !cur; cur = p;
  $$('.pot', stove).forEach(b => b.setAttribute('aria-pressed', b.dataset.pot === id));
  if (!cur0) { front.src = p.photo; cur0 = 1; }
  back.src = p.photo; back.alt = p.alt; back.classList.remove('out'); front.classList.add('out'); [front, back] = [back, front];
  clearTimeout(swapT);
  if (first || quiet || RM()) { loaf.classList.remove('swap'); write(p); return; }
  loaf.classList.remove('swap'); void loaf.offsetWidth; loaf.classList.add('swap');
  swapT = setTimeout(() => { write(p); loaf.classList.remove('swap'); }, 220);
}
stove.addEventListener('click', e => { const b = e.target.closest('.pot'); if (b) lift(b.dataset.pot); });
lift(C.pots[0].id, true);
C.pots.slice(1).forEach(p => { const i = new Image(); i.src = p.photo; });
// the first time the stove comes into view the closed lids rattle once, so it reads as something to lift
if (!RM() && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; io.disconnect();
    $$('.pot[aria-pressed=false]', stove).forEach((b, k) => setTimeout(() => { b.classList.add('rattle'); setTimeout(() => b.classList.remove('rattle'), 600); }, 500 + k * 160));
  }), { threshold: .6 });
  io.observe(stove);
}

/* 3. offers and branches, from CONFIG */
$$('[data-offer]').forEach(el => { el.textContent = C.offers[el.dataset.offer]; });
$('#branches').innerHTML = C.branches.map((b, k) => `<div class="branch" data-reveal style="--d:${(.1 + k * .08).toFixed(2)}s">
<h3>${esc(b.name)}</h3><p class="where">${esc(b.where)}</p><a class="num" href="tel:${b.tel}">${esc(b.label)}</a>
<p class="acts"><a class="btn" href="tel:${b.tel}">Call ${esc(b.name)}</a><button class="btn line" type="button" data-order data-branch="${b.id}">Order on WhatsApp</button></p>
<a class="tl" href="${b.link}" target="_blank" rel="noopener">${esc(b.linkLabel)}</a></div>`).join('');

/* 4. the order sheet: one message, sent to the branch they pick */
const sheetEl = $('#order'), sheet = UI.sheet(sheetEl);
const st = { item: '', size: 'small', combo: false, branch: C.branches[0].id };
const chips = (host, name, list) => { host.innerHTML = list.map(([v, l]) => `<label class="pr-choice"><input type="radio" name="${name}" value="${v}"><span>${esc(l)}</span></label>`).join(''); };
chips($('#o-item'), 'o-item', C.pots.map(p => [p.id, p.name]).concat([['', "I'll tell you there"]]));
chips($('#o-size'), 'o-size', [['small', 'Small'], ['large', 'Large']]);
chips($('#o-branch'), 'o-branch', C.branches.map(b => [b.id, b.name]));
function paint() {
  $$('input[name=o-item]', sheetEl).forEach(i => { i.checked = i.value === st.item; });
  $$('input[name=o-size]', sheetEl).forEach(i => { i.checked = i.value === st.size; });
  $$('input[name=o-branch]', sheetEl).forEach(i => { i.checked = i.value === st.branch; });
  $('#o-combo').checked = st.combo; $('#o-price').textContent = C.offers[st.size];
  const p = C.pots.find(x => x.id === st.item), b = C.branches.find(x => x.id === st.branch);
  const what = p ? `a ${st.size} ${p.short} sandwich` : `a ${st.size} sandwich`;
  const msg = `Hi Sandwich Karim, I'd like ${what}${st.combo ? ` with fries and a soft drink (the ${C.offers[st.size]} offer)` : ''}, from the ${b.name} branch.`;
  $('#o-msg').textContent = msg;
  $('#o-wa').href = 'https://wa.me/' + b.wa + '?text=' + encodeURIComponent(msg);
  $('#o-tel').href = 'tel:' + b.tel; $('#o-tel').textContent = 'Call ' + b.label.replace('+961 ', '');
}
sheetEl.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'o-item') st.item = t.value; else if (t.name === 'o-size') st.size = t.value; else if (t.name === 'o-branch') st.branch = t.value; else if (t.id === 'o-combo') st.combo = t.checked;
  paint();
});
document.addEventListener('click', e => {
  const o = e.target.closest('[data-order], #loaf-go');
  if (o) {
    if (o.id === 'loaf-go') st.item = o.dataset.item;
    if (o.dataset.branch) st.branch = o.dataset.branch;
    if ('combo' in o.dataset) st.combo = true;
    paint(); sheet.open(o); return;
  }
  // smooth scrolling for in-page links only (never on html in CSS)
  const a = e.target.closest('a[href^="#"]'), t = a && a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
  if (t) { e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: RM() ? 'auto' : 'smooth' }); }
});
paint();

/* 5. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
