/* AP Photography & Video: the page is a shoot. A viewfinder fires through their real listings, then the edit, the price, the clock. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM();

/* 1. opening: the AP signature is written in one pen stroke, inks in, a flash of sparkle, a light sweep, then the shutter splits open */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 3 },
  exit: 'split',
  handoff: { at: 1.9, dur: .55 },
  beats: [
    { type: 'trace', target: '*', at: 0, dur: 1.0 },
    { type: 'fill', target: '*', at: .85 },
    { type: 'particles', from: 'p0', shape: 'star', count: 14, color: ['#E5EBFA', '#ffffff', '#79788A'], at: 1.15 },
    { type: 'sweep', at: 1.3 }
  ]
});

/* 2. the viewfinder: frames through their shots with a shutter blink, focus snap and counter */
const vf = $('.vf'), shots = $$('.vf-stack img'), names = ['Twilight', 'Living room', 'Kitchen', 'Drone', 'Dusk'];
let k = 0, timer = 0;
function fire() {
  vf.classList.add('snap');
  setTimeout(() => {
    shots[k].classList.remove('on'); k = (k + 1) % shots.length; shots[k].classList.add('on');
    $('.cnt', vf).textContent = String(k + 1).padStart(2, '0') + ' / ' + String(shots.length).padStart(2, '0');
    $('.lbl', vf).textContent = names[k];
    vf.classList.remove('snap');
  }, 140);
}
if (!RM) {
  const io = new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(fire, 3200); });
  io.observe(vf);
  vf.addEventListener('click', () => { clearInterval(timer); fire(); timer = setInterval(fire, 3200); });
}

/* 3. before / after */
const ba = $('#ba'), r = $('.ba-range', ba);
const setX = v => ba.style.setProperty('--x', v + '%');
r.addEventListener('input', () => setX(r.value)); setX(r.value);
if (!RM) {
  const io2 = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io2.disconnect();
    let t0 = 0;
    const step = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1400); const v = 62 - 40 * Math.sin(p * Math.PI); setX(v); r.value = v; if (p < 1) requestAnimationFrame(step); };
    setTimeout(() => requestAnimationFrame(step), 500);
  }, { threshold: .6 });
  io2.observe(ba);
}

/* 4. price by size: their real prices, counted up when the size changes */
const money = n => '$' + n.toLocaleString('en-US');
$('#packs').innerHTML = C.packs.map(p => `<article class="pack">
  <span class="save">$${p.save} savings</span><h3>${p.name}</h3>
  <div class="amt" data-p="${p.id}"></div>
  <ul>${p.inc.map(i => `<li>${i}</li>`).join('')}</ul>
  <a class="cta" href="${C.book}" target="_blank" rel="noopener">Book ${p.name}</a></article>`).join('');
const shown = {};
function count(el, to) {
  const key = el.dataset.p || el.dataset.ala;
  if (to == null) { el.textContent = 'Call for a quote'; el.classList.add('q'); shown[key] = 0; return; }
  el.classList.remove('q');
  const from = shown[key] || to; shown[key] = to;
  if (RM || from === to) { el.textContent = money(to); return; }
  let t0 = 0;
  const step = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - p, 3); el.textContent = money(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const sz = $('#sz');
function paint() {
  const i = +sz.value;
  $('#szv').textContent = C.bands[i];
  C.packs.forEach(p => count($(`[data-p="${p.id}"]`), p.p[i]));
  count($('[data-ala="photos"]'), C.photos[i]); count($('[data-ala="rentals"]'), C.rentals[i]);
}
sz.addEventListener('input', paint); paint();

/* 5. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.rail($('#packs'), $('#pdots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
