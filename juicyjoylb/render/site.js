/* Juicy Joy. The page hangs off their logo's drip ring: every drip is one thing they make, and the one you tap runs
   down into the photo. The engine (window.Prime) gives the machinery; the idea, beats and copy are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const root = document.documentElement;

/* ---------- state first: onDone can fire straight away on a second visit ---------- */
let cur = -1, touched = false, timer = 0, inView = false, started = false;
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
const post = code => 'https://www.instagram.com/p/' + code + '/';
const get = path => path.split('.').reduce((o, k) => o && o[k], C);

/* ---------- the box tissue: their own traced lettering, printed faint and tilted, the way the liner paper looks ---------- */
(() => {
  const L = LOGO.parts.filter(p => ['juicy', 'joy'].includes(p.group));
  if (!L.length) return;
  const x0 = Math.min(...L.map(p => p.bbox[0])), y0 = Math.min(...L.map(p => p.bbox[1]));
  const x1 = Math.max(...L.map(p => p.bbox[2])), y1 = Math.max(...L.map(p => p.bbox[3]));
  const s = 70 / (x1 - x0), paths = L.map(p => `<path d="${p.d}"/>`).join('');
  const word = (tx, ty) => `<g transform="translate(${tx} ${ty}) rotate(-14) scale(${s.toFixed(4)}) translate(${-x0} ${-y0})">${paths}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"><g fill="#F1C14D" opacity=".27">${word(16, 34)}${word(116, 108)}</g></svg>`;
  root.style.setProperty('--liner', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
})();

/* ---------- plain facts and links ---------- */
$$('[data-t]').forEach(el => { el.textContent = get(el.dataset.t) || ''; });
$$('[data-post]').forEach(a => { a.href = post(get(a.dataset.post)); });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
const setWa = text => $$('[data-wa]').forEach(a => { a.href = wa(text); });
setWa(C.hello);

/* ---------- the drips ---------- */
const band = $('#drips'), frame = $('#frame'), info = $('#info'), run = $('.run', frame);
band.innerHTML = C.drips.map((d, i) => `<button type="button" class="dr" role="tab" id="dr-${esc(d.id)}" aria-controls="info" aria-selected="false" tabindex="-1"
  style="--len:${d.len}px"><b>${esc(d.tab)}</b><i aria-hidden="true"></i></button>`).join('');
const btns = $$('.dr', band);
frame.insertAdjacentHTML('afterbegin', C.drips.map((d, i) =>
  `<img src="${esc(d.photo)}" alt="${esc(d.alt)}" width="720" height="900" ${i ? 'loading="lazy"' : ''} decoding="async">`).join(''));
const imgs = $$('img', frame);

function show(i, how) {
  if (i === cur) return;
  const d = C.drips[i], first = cur < 0;
  cur = i;
  btns.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
  info.setAttribute('aria-labelledby', 'dr-' + d.id);
  $('#pick-name').textContent = d.name;
  $('.line', info).textContent = d.line;
  const ask = $('[data-wa-item]');
  ask.href = wa(`Hi Juicy Joy! I'd like to order the ${d.name}.`);
  $('[data-item-post]').href = post(d.src);
  if (how === 'user') setWa(`Hi Juicy Joy! I'd like to order the ${d.name}.`);
  const swap = () => imgs.forEach((im, j) => im.classList.toggle('on', j === i));
  if (first || RM()) { swap(); return; }
  /* the picked drip runs down into the frame, then the photo changes under it */
  const br = btns[i].getBoundingClientRect(), fr = frame.getBoundingClientRect();
  const x = Math.max(14, Math.min(fr.width - 14, br.left + br.width / 2 - fr.left));
  run.style.setProperty('--x', x + 'px');
  run.classList.remove('go'); void run.offsetWidth; run.classList.add('go');
  setTimeout(swap, 280);
  info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
}
band.addEventListener('click', e => {
  const b = e.target.closest('.dr'); if (!b) return;
  touched = true; clearTimeout(timer);
  show(btns.indexOf(b), 'user');
});
band.addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
  e.preventDefault(); touched = true; clearTimeout(timer);
  const n = (cur + k + btns.length) % btns.length; show(n, 'user'); btns[n].focus();
});
show(0);

/* it walks along the drips on its own until someone taps one, and only while it is on screen */
function tick() {
  clearTimeout(timer);
  if (touched || RM() || !inView || !started) return;
  timer = setTimeout(() => { if (!touched && inView) { show((cur + 1) % C.drips.length); tick(); } }, 4200);
}
new IntersectionObserver(es => { inView = es[0].isIntersecting; tick(); }, { threshold: .35 }).observe($('#pick'));

/* ---------- 1. the opening: the ring draws and fills, the pink splat pours in, Juicy then Joy rise, drops fall, shine ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, glass: false, strokeWidth: 10, strokeColor: '#2E1028' },
  exit: 'lift',
  handoff: { at: 1.64, dur: .42 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .62 },
    { type: 'fill', target: 'ring', at: .46, dur: .3 },
    { type: 'custom', at: .5, run(ctx, b) { // the splat pours into the ring from the top and settles with a wobble
      ctx.pick('blob').forEach(x => {
        ctx.animate(x.g, [{ opacity: 1 }, { opacity: 1 }], { at: b.at, dur: .01 });
        ctx.animate(x.g, [
          { opacity: 0, scale: '.35 .1', transformOrigin: '50% 8%' },
          { opacity: 1, scale: '.9 1.08', transformOrigin: '50% 8%', offset: .6 },
          { opacity: 1, scale: '1.03 .97', transformOrigin: '50% 8%', offset: .82 },
          { opacity: 1, scale: '1 1', transformOrigin: '50% 8%' }], { at: b.at, dur: .5, ease: 'cubic-bezier(.3,.6,.3,1)' });
      });
      return b.at + .5;
    } },
    { type: 'fill', target: 'blob', at: .5, dur: .01 },
    { type: 'fill', target: 'juicy', at: .8, dur: .01 },
    { type: 'rise', target: 'juicy', at: .8, dur: .4, stagger: .06, dy: 90 },
    { type: 'fill', target: 'joy', at: 1.08, dur: .01 },
    { type: 'rise', target: 'joy', at: 1.08, dur: .4, stagger: .07, dy: 90 },
    { type: 'particles', from: 'ring', shape: 'dot', count: 14, color: ['#F1C14D', '#FBC531', '#E94091', '#fff'], angle: 90, spread: 70, speed: 260, gravity: 1.1, size: 22, life: .8, at: .75, dur: .5, seed: 7 },
    { type: 'sweep', at: 1.28, dur: .36 }
  ],
  onDone: () => { started = true; tick(); }
});

/* ---------- 2. from our kitchen: their photos, whole, each with its own caption ---------- */
$('#prints').innerHTML = C.kitchen.map(k => `<figure class="print">
  <img src="${esc(k.photo)}" alt="${esc(k.alt)}" width="720" height="900" loading="lazy" decoding="async">
  <figcaption>${esc(k.line)}<a href="${post(k.src)}" target="_blank" rel="noopener">See the post</a></figcaption></figure>`).join('');
UI.rail($('#prints'), $('#prints-dots'));

/* ---------- 3. page machinery ---------- */
document.addEventListener('click', e => { // smooth scroll for in-page links only (not on html, see QA notes)
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
