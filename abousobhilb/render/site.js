/* Abou Sobhi Shawarma. The engine (window.Prime) gives the machinery; the choreography, the spit and the menu sheet are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM();
const LOGO = /*PARTS*/;
const money = n => n.toLocaleString('en-US');                 // printed the way their menu prints it: 600,000
const branch = id => C.branches.find(b => b.id === id);
const wa = (b, text) => 'https://wa.me/' + b.wa + '?text=' + encodeURIComponent(text);

/* state first: on a second visit the intro's onDone runs straight away */
let kind = 'chicken', stop = 1, reelT = 0;

/* ---------- 1. the opening: the scribbled spit draws itself in one line, the name lands, the spit turns and spits ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 5 },
  exit: 'lift', handoff: { at: 1.55, dur: .5 },
  beats: [
    { type: 'trace', target: 'spit', at: 0, dur: .75 },
    { type: 'fill', target: 'spit', at: .55, dur: .3 },
    { type: 'pop', target: 'shade', at: .7, dur: .3, from: .9, over: 1.03 },
    // A b o u drop in left to right
    { type: 'pop', target: 'abou', at: .3, dur: .36, stagger: .09, order: 'x', over: 1.22 },
    // the Arabic name is written the way it is read, right to left
    { type: 'custom', at: .8, run(c) {
      c.animate(c.S.parts.sobhi.g, [{ clipPath: 'inset(-10% -5% -10% 105%)' }, { clipPath: 'inset(-10% -5% -10% -5%)' }], { at: .8, dur: .5, ease: 'cubic-bezier(.5,0,.2,1)' });
      return 1.3;
    } },
    { type: 'pop', target: 'wdots', at: 1.14, dur: .28, stagger: .05, order: 'reverse', over: 1.4 },
    // the spit makes a turn on its skewer
    { type: 'custom', at: 1.0, run(c) {
      ['spit', 'shade'].forEach(id => c.animate(c.S.parts[id].g, [{ scale: '1 1' }, { scale: '.72 1', offset: .4 }, { scale: '1.05 1', offset: .78 }, { scale: '1 1' }], { at: 1.0, dur: .46, ease: 'ease-in-out' }));
      return 1.46;
    } },
    // and spits: their logo's yellow dots, then a few hot ones
    { type: 'pop', target: 'dots', at: 1.06, dur: .3, stagger: .04, order: 'random', over: 1.5 },
    { type: 'particles', from: 'spit', shape: 'dot', count: 14, color: ['#FDB913', '#E30613', '#FFC414'], at: 1.1, dur: .2, angle: -90, spread: 220, speed: 420, gravity: 900, size: 13, life: .5 },
    { type: 'sweep', at: 1.2, dur: .45 }
  ],
  onDone: () => { startReel(); }
});

/* ---------- 2. the two WhatsApp lines ---------- */
$$('[data-wa]').forEach(a => {
  const b = branch(a.dataset.wa);
  a.href = wa(b, 'Hi Abou Sobhi ' + b.name + ", I'd like to order.");
  a.target = '_blank'; a.rel = 'noopener';
  if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', 'WhatsApp the ' + b.name + ' counter');
});

/* ---------- 3. hero reel: three of their photos, whole, crossfading while on screen ---------- */
function startReel() {
  const box = $('.reel'); if (!box || RM || reelT) return;
  const imgs = $$('img', box), ticks = $$('.ticks i', box); let i = 0, vis = true;
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { threshold: .2 }).observe(box);
  reelT = setInterval(() => {
    if (!vis || document.hidden) return;
    imgs[i].classList.remove('on'); ticks[i].classList.remove('on');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('on'); ticks[i].classList.add('on');
  }, 3400);
}

/* ---------- 4. the spit: from a mini to a kilo ---------- */
const THIN = [.97, .9, .8, .78, .62, .45];                    // how much is left on the skewer after each order
const part = id => LOGO.parts.find(p => p.id === id);
$('#spit-svg').innerHTML =
  '<rect x="905" y="902" width="420" height="20" rx="10" fill="#111"/>' +
  '<g class="turn"><g class="coil" id="coil">' +
  `<path d="${part('shade').d}" fill="#fff"/><path d="${part('spit').d}" fill="#E30613"/></g></g>`;
const coil = $('#coil');
const phrase = () => {
  const what = (kind === 'mix' ? 'mix' : kind) + ' shawarma', s = C.spit[kind].stops[stop][0];
  if (s === 'Mini') return 'a mini ' + what;
  if (s === 'Sandwich') return 'a ' + what + ' sandwich';
  if (s === 'Platter') return 'a ' + what + ' platter';
  return s + ' of ' + what;
};
function shave(n) {
  if (RM) return;
  const box = $('#shave');
  for (let k = 0; k < n; k++) {
    const i = document.createElement('i'), left = 18 + Math.random() * 64, top = 14 + Math.random() * 60;
    i.style.cssText = `left:${left}%;top:${top}%;background:${k % 3 ? '#E30613' : '#A10009'}`;
    box.appendChild(i);
    i.animate([{ translate: '0 0', rotate: '0deg', opacity: 1 }, { translate: `${(Math.random() - .5) * 40}px ${70 + Math.random() * 70}px`, rotate: `${(Math.random() - .5) * 240}deg`, opacity: 0 }],
      { duration: 620 + Math.random() * 300, delay: k * 28, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'both' }).finished.then(() => i.remove(), () => i.remove());
  }
}
function paintSpit(moved) {
  const S = C.spit[kind];
  if (S.stops[stop][1] == null) stop = 2;
  const [name, price, note] = S.stops[stop];
  $('#meat-seg').innerHTML = Object.keys(C.spit).map(k => `<button type="button" role="radio" aria-checked="${k === kind}" data-kind="${k}">${C.spit[k].label}</button>`).join('');
  $('#stops').innerHTML = S.stops.map((s, i) => `<button type="button" role="radio" aria-checked="${i === stop}" data-stop="${i}"${s[1] == null ? ' disabled title="Chicken or meat only"' : ''}>${s[0]}</button>`).join('');
  const p = phrase();
  $('#price-what').textContent = p.charAt(0).toUpperCase() + p.slice(1);
  const box = $('#price-box'); box.textContent = money(price);
  $('#price-note').textContent = note + '. Tripoli menu, Lebanese pounds.';
  coil.style.transform = `scaleX(${THIN[stop]})`;
  $$('[data-carve]').forEach(a => { const b = branch(a.dataset.carve); a.href = wa(b, 'Hi Abou Sobhi ' + b.name + ", I'd like " + p + '.'); });
  if (moved) { box.classList.remove('tick'); void box.offsetWidth; box.classList.add('tick'); shave(3 + stop * 2); }
}
$('#meat-seg').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (!b) return; kind = b.dataset.kind; paintSpit(true); $(`#meat-seg [data-kind="${kind}"]`).focus({ preventScroll: true }); });
$('#stops').addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (!b || b.disabled) return; stop = +b.dataset.stop; paintSpit(true); $(`#stops [data-stop="${stop}"]`).focus({ preventScroll: true }); });
// arrow keys walk each radio group
[['#meat-seg', '[data-kind]'], ['#stops', '[data-stop]:not(:disabled)']].forEach(([g, sel]) => $(g).addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
  e.preventDefault();
  const L = $$(sel, $(g)), i = L.indexOf(document.activeElement), n = L[(i + d + L.length) % L.length]; n && n.click();
}));
paintSpit(false);

/* ---------- 5. the items with their name on them ---------- */
$('#named-rows').innerHTML = C.named.map((r, i) => `<li data-reveal style="--d:${(.1 + i * .06).toFixed(2)}s"><b>${esc(r[0])}</b>${r[1] ? `<small>(${esc(r[1])})</small>` : ''}<span class="pbox">${money(r[2])}</span></li>`).join('');

/* ---------- 6. the menu sheet ---------- */
const tabs = $('#tabs'), sheet = $('#sheet');
let cat = C.cats[0].id;
const pb = (v, lab = '') => v == null ? '<span class="pbox none" aria-hidden="true">&nbsp;</span>' : `<span class="pbox">${lab ? `<span class="vh">${lab} </span>` : ''}${money(v)}</span>`;
function paintMenu(anim) {
  const c = C.cats.find(x => x.id === cat), one = c.cols === 1;
  tabs.innerHTML = C.cats.map(x => `<button class="tab" type="button" role="tab" id="tab-${x.id}" aria-selected="${x.id === cat}" tabindex="${x.id === cat ? 0 : -1}" data-cat="${x.id}">${esc(x.name)}</button>`).join('');
  sheet.setAttribute('aria-labelledby', 'tab-' + cat);
  sheet.className = 'sheet-card' + (c.dark ? ' dark' : '') + (sheet.classList.contains('in') ? ' in' : '');
  sheet.innerHTML = `<div class="sheet-head"><h3>${esc(c.name)}</h3><img src="media/logo.svg" alt="" width="55" height="30"></div>` +
    (c.dark ? '' : `<div class="cols${one ? ' c1' : ''}" aria-hidden="true"><span></span>${one ? `<span>${c.head || ''}</span>` : '<span>Platter</span><span>Sandwich</span>'}</div>`) +
    '<div class="mrows">' + c.items.map((r, i) => `<div class="mrow${one ? ' c1' : ''}${anim ? ' sw' : ''}" style="--i:${i}"><div><b>${esc(r[0])}</b>${r[1] ? `<small>(${esc(r[1])})</small>` : ''}</div>` +
      (one ? pb(r[2]) : pb(r[2], 'Platter') + pb(r[3], 'Sandwich')) + '</div>').join('') + '</div>' +
    (c.adds ? '<div class="adds">' + c.adds.map(a => `<p><span>${esc(a[0])}</span><span>${money(a[1])}</span></p>`).join('') + '</div>' : '') +
    (c.id === 'weight' ? '<p class="sheet-note">Weights are listed for chicken and meat shawarma.</p>' : '');
}
tabs.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; paintMenu(!RM); const t = $('#tab-' + cat); t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' }); });
tabs.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault();
  const i = C.cats.findIndex(x => x.id === cat); $('#tab-' + C.cats[(i + d + C.cats.length) % C.cats.length].id).click();
});
paintMenu(false);

/* ---------- 7. the two counters ---------- */
$('#branches').innerHTML = C.branches.map((b, i) => `<article class="branch" data-reveal style="--d:${(i * .08).toFixed(2)}s">
  <h3>${esc(b.name)}</h3>
  <p>${esc(b.where)}${b.maps ? '. The pin is on Google Maps.' : '.'}<br>WhatsApp ${esc(b.label)}</p>
  <div class="acts">
    <a class="btn btn-red" href="${wa(b, 'Hi Abou Sobhi ' + b.name + ", I'd like to order.")}" target="_blank" rel="noopener">WhatsApp ${esc(b.name)}</a>
    ${b.maps ? `<a class="btn ghost" href="${b.maps}" target="_blank" rel="noopener">Open the map</a>` : ''}
  </div></article>`).join('');

/* ---------- 8. page machinery ---------- */
UI.rail($('#rail'), $('#rail-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
// smooth scrolling for in-page links only (never on html in CSS)
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 60), behavior: RM ? 'auto' : 'smooth' });
});
