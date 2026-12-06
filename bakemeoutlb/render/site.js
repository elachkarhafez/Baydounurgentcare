/* Bake Me Out. The page is their own "The hardest part? Picking just one!" post: tap a cookie in the stack to pick it. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM;
const root = document.documentElement;

/* ---------- state first: onDone can fire straight away on a second visit ---------- */
const picked = new Set();
const stackEl = $('#stack'), bandsEl = $('#bands');
let bands = [];

/* ---------- the B seal: a drawn pill around the B traced from their own wordmark ---------- */
const Bp = LOGO.parts.find(p => p.id === 'B');
function seal(color = 'currentColor') {
  const [x0, y0, x1, y1] = Bp.bbox, s = 30 / (y1 - y0), w = (x1 - x0) * s;
  const tx = 30 - w / 2 - x0 * s, ty = 44 - 15 - y0 * s;
  return `<svg viewBox="0 0 60 88" aria-hidden="true"><rect x="1" y="1" width="58" height="86" rx="29" fill="none" stroke="${color}" stroke-width="1.6"/>
<rect x="5.5" y="5.5" width="49" height="77" rx="24.5" fill="none" stroke="${color}" stroke-width=".9"/>
<path d="M26 20h8M26 68h8" stroke="${color}" stroke-width="1.2"/>
<path transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})" d="${Bp.d}" fill="${color}"/></svg>`;
}
$$('.bseal').forEach(el => el.innerHTML = seal());
/* their wax paper print: the same seal, faint, repeated */
root.style.setProperty('--waxprint', `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="110" viewBox="0 0 150 110"><g opacity=".5" transform="rotate(-24 75 55)">
<g transform="translate(22 18) scale(.42)">${seal('#D9B6E4').replace(/<\/?svg[^>]*>/g, '')}</g>
<g transform="translate(97 62) scale(.42)">${seal('#D9B6E4').replace(/<\/?svg[^>]*>/g, '')}</g></g></svg>`)}")`);

/* ---------- the stack: three cookies, three buttons laid over their own photo ---------- */
bandsEl.innerHTML = C.stack.map(c => `<button type="button" class="band" data-id="${esc(c.id)}" aria-pressed="false"
  style="top:${c.top}%;height:${(c.bottom - c.top).toFixed(1)}%;--at:${(((c.at - c.top) / (c.bottom - c.top)) * 100).toFixed(1)}%"
  aria-label="${esc(c.full)} cookie">
  <span class="nm">${c.cap ? `<span class="c">${esc(c.cap)}</span>` : ''}<span class="s">${esc(c.name)}</span></span>
  <span class="tick"><svg class="add" viewBox="0 0 14 14"><path d="M7 2v10M2 7h10"/></svg><svg class="ok" viewBox="0 0 14 14"><path d="M2.5 7.5l3 3 6-7"/></svg></span>
</button>`).join('');
bands = $$('.band', bandsEl);

const LINES = [
  'Tap a cookie in the stack. Just one, if you can.',
  n => n + '. See, that was not so hard.',
  () => 'Two. That is fine, nobody is counting.',
  () => 'All three. We did say it was the hardest part.'
];
function waText() {
  const names = C.stack.filter(c => picked.has(c.id)).map(c => '1 ' + c.full + ' cookie');
  return names.length ? `Hi Bake Me Out! I'd like to order: ${names.join(', ')}.` : `Hi Bake Me Out! I'd like to order.`;
}
function paint(animate) {
  const list = C.stack.filter(c => picked.has(c.id)), n = list.length;
  stackEl.classList.toggle('has-pick', n > 0);
  bands.forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.id) ? 'true' : 'false'));
  $('#pick-l').textContent = n === 0 ? 'Your' : n === 1 ? 'Just' : n === 2 ? 'Make it' : 'All';
  $('#pick-r').textContent = n === 0 ? 'pick' : n === 1 ? 'one' : n === 2 ? 'two' : 'three';
  $('#pick-line').textContent = n === 0 ? LINES[0] : LINES[n](list[0].full);
  $('#closer-line').textContent = n === 0 ? 'Still picking? Take your time.' : 'You picked ' + list.map(c => c.full).join(n === 2 ? ' and ' : ', ').replace(/, ([^,]*)$/, ' and $1') + '.';
  const href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(waText());
  $$('[data-wa]').forEach(a => a.href = href);
  $$('[data-wa-label]').forEach(el => el.textContent = n === 0 ? 'Order on WhatsApp' : n === 1 ? 'Order it on WhatsApp' : 'Order them on WhatsApp');
  $$('[data-pick-count]').forEach(el => el.textContent = n ? n : '');
  if (animate && !RM()) { const s = $('#pick-sig'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
}
bandsEl.addEventListener('click', e => {
  const b = e.target.closest('.band'); if (!b) return;
  picked.has(b.dataset.id) ? picked.delete(b.dataset.id) : picked.add(b.dataset.id);
  paint(true);
});
$$('[data-wa-num]').forEach(el => el.textContent = C.whatsappLabel);
$$('[data-map]').forEach(a => a.href = C.maps);
paint(false);

/* the hero comes alive after the opening: the photo settles, the names are written on top to bottom, each plus gets a nudge */
function heroOn() {
  root.classList.add('hero-on');
  bands.forEach((b, i) => setTimeout(() => b.classList.add('show'), RM() ? 0 : 250 + i * 380));
  if (!RM()) bands.forEach((b, i) => setTimeout(() => { b.classList.add('nudge'); setTimeout(() => b.classList.remove('nudge'), 750); }, 1700 + i * 260));
}

/* ---------- 1. the opening: BAKE rises like dough, ME is written, OUT slides out, crumbs fall, a shine, up to the corner ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Bake Me Out', glow: false, strokeWidth: 9, strokeColor: '#231F20' },
  exit: 'lift',
  handoff: { at: 1.72, dur: .48 },
  beats: [
    { type: 'custom', at: 0, run(ctx, b) { // BAKE: each letter starts flat on the tray and puffs up
      ctx.pick('bake').forEach((x, k) => ctx.animate(x.g, [
        { opacity: 0, scale: '1.12 .06', transformOrigin: '50% 100%' },
        { opacity: 1, scale: '1.04 .5', transformOrigin: '50% 100%', offset: .3 },
        { opacity: 1, scale: '.97 1.1', transformOrigin: '50% 100%', offset: .72 },
        { opacity: 1, scale: '1 1', transformOrigin: '50% 100%' }], { at: b.at + k * .09, dur: .58, ease: 'cubic-bezier(.3,.6,.3,1)' }));
      return b.at + .9;
    } },
    { type: 'fill', target: 'bake', at: 0, dur: .01 },
    { type: 'trace', target: 'me', at: .5, dur: .5, stagger: .1 },
    { type: 'fill', target: 'me', at: .92, dur: .3, stagger: .06 },
    { type: 'fill', target: 'out', at: .9, dur: .01 },
    { type: 'custom', at: .9, run(ctx, b) { // OUT: slides out from behind ME
      ctx.pick('out').forEach((x, k) => ctx.animate(x.g, [
        { opacity: 0, translate: '-260px 0px' },
        { opacity: 1, translate: '26px 0px', offset: .7 },
        { opacity: 1, translate: '0px 0px' }], { at: b.at + k * .08, dur: .44, ease: 'cubic-bezier(.2,.7,.2,1)' }));
      return b.at + .62;
    } },
    { type: 'particles', from: 'bake', shape: 'crumb', count: 16, color: ['#9B471B', '#391D1C', '#C37493', '#F89CAB', '#793775'], angle: 90, spread: 80, speed: 300, gravity: 1, size: 22, life: .8, at: .7, dur: .45, seed: 5 },
    { type: 'sweep', at: 1.3, dur: .42 }
  ],
  onDone: heroOn
});

/* ---------- 2. more than just cookies: their posts, whole, each signed the way they sign a poster ---------- */
$('#rail').innerHTML = C.more.map((m, i) => `<article class="card" data-reveal style="--d:${Math.min(i, 3) * .08}s">
  <div class="ph"><img src="media/${esc(m.img)}" width="${m.w}" height="${m.h}" loading="lazy" alt="${esc(m.alt)}"></div>
  <div class="bd"><h3>${esc(m.t)}</h3><p>${esc(m.d)}</p>
  ${m.poster ? '' : `<p class="sig" aria-hidden="true"><span>${esc(m.l)}</span><i class="bseal">${seal()}</i><span>${esc(m.r)}</span></p>`}</div></article>`).join('');
UI.rail($('#rail'), $('#dots'));

/* ---------- 3. page machinery ---------- */
document.addEventListener('click', e => { // smooth scroll for in-page links only (not on html, see QA notes)
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
