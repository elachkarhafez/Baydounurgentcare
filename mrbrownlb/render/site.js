/* Mr. Brown. The engine (window.Prime) gives the machinery; the choreography, the backdrop stage and the copy are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM();
const LOGO = /*PARTS*/;

/* state first: on a second visit the intro's onDone runs straight away */
let cur = 0, busy = false, shuffling = false;

/* ---------- 1. the opening: BROWN draws and fills, each letter casts its orange hatch shadow, MR. lands, the dot bounces ---------- */
const sign = $('#sign');
const sliver = (s, col) => { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('x', -s * .16); r.setAttribute('y', -s * 1.1); r.setAttribute('width', s * .32); r.setAttribute('height', s * 2.2); r.setAttribute('fill', col); r.setAttribute('transform', 'rotate(45)'); return r; };
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 6, strokeColor: '#ffffff' },
  exit: 'lift', handoff: { at: 1.6, dur: .5 },
  beats: [
    { type: 'trace', target: 'brown', at: 0, dur: .5, stagger: .06, order: 'x' },
    { type: 'fill', target: 'brown', at: .36, dur: .3, stagger: .06, order: 'x' },
    // the hatch shadow is cast right to left off each letter's edge, like the stripes on their backdrops
    { type: 'custom', at: .55, run(c) {
      ['h_b', 'h_r2', 'h_o', 'h_w', 'h_n'].forEach((id, k) => c.animate(c.S.parts[id].g,
        [{ opacity: 1, clipPath: 'inset(-2% -2% -2% 100%)' }, { opacity: 1, clipPath: 'inset(-2% -2% -2% -2%)' }],
        { at: .55 + k * .07, dur: .3, ease: 'cubic-bezier(.6,0,.2,1)' }));
      return .55 + 4 * .07 + .3;
    } },
    { type: 'rise', target: ['m', 'r'], at: .72, dur: .42, stagger: .08 },
    { type: 'pop', target: 'dot', at: 1.0, dur: .36, from: 0, over: 1.7 },
    // a burst of hatch slivers off the dot
    { type: 'particles', from: 'dot', shape: sliver, count: 18, color: ['#EA8720', '#ffffff', '#EA8720'], at: 1.08, dur: .12, angle: -70, spread: 160, size: 80, speed: 1500, gravity: 2200, life: .6 },
    { type: 'sweep', at: 1.18, dur: .42 }
  ],
  onDone: () => {}
});

/* ---------- 2. the stage: pick a craving, the section becomes that dish's backdrop ---------- */
const stage = $('#stage'), plate = $('.plate'), img = $('#dish'), wipe = $('.wipe'), chips = $('#chips');
chips.innerHTML = C.cats.map((c, i) => `<button class="chip" type="button" role="tab" id="chip-${c.id}" aria-selected="${i === 0}" aria-controls="dish">${esc(c.name)}</button>`).join('');
const chipEls = $$('.chip', chips);
const src = c => 'media/menu/' + c.id + '.webp';

function paint(i) {
  const c = C.cats[i];
  stage.dataset.pat = c.pat;
  img.src = src(c); img.alt = c.dish + ' from Mr. Brown';
  $('#cat-name').textContent = c.name;
  $('#cat-n').textContent = (i + 1) + ' of ' + C.cats.length;
  $('#dish-name').textContent = c.dish;
  $('#order-cat').textContent = 'Order ' + c.name.toLowerCase() + ' online';
  chipEls.forEach((b, j) => b.setAttribute('aria-selected', i === j));
}
function centreChip(i) {
  const b = chipEls[i], left = b.offsetLeft - (chips.clientWidth - b.offsetWidth) / 2;
  chips.scrollTo({ left, behavior: RM ? 'auto' : 'smooth' });
}
function pick(i, fast) {
  if (i === cur && !fast) return;
  cur = i; centreChip(i);
  if (RM) { paint(i); return; }
  const pre = new Image(); pre.src = src(C.cats[i]);
  if (fast) { plate.classList.add('swap'); setTimeout(() => { paint(i); plate.classList.remove('swap'); }, 70); return; }
  wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
  plate.classList.add('swap');
  setTimeout(() => { paint(i); (pre.decode ? pre.decode() : Promise.resolve()).catch(() => {}).then(() => plate.classList.remove('swap')); }, 290);
}
chipEls.forEach((b, i) => b.addEventListener('click', () => { if (!shuffling) pick(i); }));
chips.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || shuffling) return;
  e.preventDefault(); const n = (cur + d + C.cats.length) % C.cats.length; pick(n); chipEls[n].focus();
});

/* can't decide: it runs down the menu like a ticker and stops on one */
$('#shuffle').addEventListener('click', e => {
  if (shuffling) return;
  let land; do { land = Math.floor(Math.random() * C.cats.length); } while (land === cur);
  if (RM) { pick(land); return; }
  shuffling = true; e.currentTarget.setAttribute('aria-busy', 'true');
  const steps = 9 + Math.floor(Math.random() * 4); let k = 0, i = cur;
  const tick = () => {
    k++;
    if (k >= steps) { pick(land); shuffling = false; $('#shuffle').removeAttribute('aria-busy'); return; }
    i = (i + 1) % C.cats.length; if (i === land) i = (i + 1) % C.cats.length;
    pick(i, true);
    setTimeout(tick, 70 + k * k * 4);
  };
  tick();
});

/* warm the other photos once the page is idle */
const warm = () => C.cats.forEach(c => { const p = new Image(); p.decoding = 'async'; p.src = src(c); });
('requestIdleCallback' in window) ? requestIdleCallback(warm, { timeout: 3500 }) : setTimeout(warm, 2500);

/* ---------- 3. branches ---------- */
const maps = b => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Mr. Brown ' + b.name);
$('#branches').innerHTML = C.branches.map(b => b.tel.length ? `<li data-reveal>
  <h3>${esc(b.name)}</h3>
  <span class="num">${b.show.map(esc).join(' · ')}</span>
  <span class="acts"><a class="cta" href="tel:${b.tel[0]}" aria-label="Call Mr. Brown ${esc(b.name)}">Call</a><a class="cta ghost" href="${maps(b)}" target="_blank" rel="noopener" aria-label="Mr. Brown ${esc(b.name)} on Google Maps">Map</a></span>
</li>` : `<li data-reveal><h3>${esc(b.name)}</h3><span class="soon">Mr. Brown is now in Dubai too. Follow <a href="https://www.instagram.com/${C.ig}/" target="_blank" rel="noopener">@${C.ig}</a> for where to find it.</span></li>`).join('');

/* ---------- 4. links, smooth jumps, page machinery ---------- */
$$('[data-order]').forEach(a => a.href = C.orderUrl);
$$('[data-app]').forEach(a => a.href = C.appUrl);
$$('[data-jump]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}));
UI.rail($('#bowl-rail'), $('#bowl-dots'));
UI.rail($('#feed-rail'), $('#feed-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
