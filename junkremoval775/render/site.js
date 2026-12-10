/* 775 Junk Removal: the page is a run from the Sierra to your driveway with the owner's own truck and trailer. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* 1. the opening: the rig draws itself, rolls in from the left kicking up dust, the 775 slams down, the banner rises */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  exit: 'split',
  handoff: { at: 2.05, dur: .5 },
  beats: [
    { type: 'trace', target: 'truck', at: .05, dur: .6, stagger: .006 },
    { type: 'trace', target: 'trailer', at: .15, dur: .6, stagger: .006 },
    { type: 'custom', at: .1, dur: .9, run: (c, b) => {
        ['truck', 'trailer'].forEach((g, k) => c.pick(g).forEach(x => c.animate(x.g, [{ translate: `${-c.vb[2] * .9}px 0px` }, { translate: '6px 0px', offset: .85 }, { translate: '0px 0px' }], { at: b.at + k * .05, dur: b.dur, ease: 'cubic-bezier(.2,.7,.2,1)' })));
        return b.at + b.dur; } },
    { type: 'fill', target: 'truck', at: .7, dur: .3, stagger: .002 },
    { type: 'fill', target: 'trailer', at: .78, dur: .3, stagger: .002 },
    { type: 'particles', from: 'trailer', shape: 'crumb', count: 14, color: ['#9aa39b', '#cfe0d2', '#0b0e0b'], angle: 200, spread: 50, at: .55, dur: .4 },
    { type: 'fill', target: 'num', at: 1.0, dur: .2 },
    { type: 'pop', target: 'num', at: 1.0, dur: .45, stagger: .09, from: 1.8, over: .92 },
    { type: 'fill', target: 'banner', at: 1.35, dur: .2, stagger: .01 },
    { type: 'rise', target: 'banner', at: 1.35, dur: .45, stagger: .015 },
    { type: 'particles', from: 'num', shape: 'spark', count: 12, color: ['#2b5b34', '#0b0e0b'], at: 1.25 },
    { type: 'sweep', at: 1.6, dur: .5 }
  ]
});

$$('[data-reveal]').length && UI.reveal();
UI.bar($('.bar'), '#closer, footer, #quote');
UI.rail($('#svcrail'), $('#svcdots'));

/* 2. load the trailer: drawn items, rough share of a trailer each (a picture, not a price) */
const S = 'stroke="#0b0e0b" stroke-width="3" stroke-linejoin="round"';
const ITEMS = [
  ['Couch', 22, `<path d="M4 30 V16 h6 v6 h28 v-6 h6 v14z" fill="#2b5b34" ${S}/><path d="M10 22 V10 h28 v12" fill="#cfe0d2" ${S}/>`],
  ['Mattress', 14, `<rect x="4" y="14" width="40" height="14" rx="4" fill="#fff" ${S}/><path d="M12 14 v14 M24 14 v14 M36 14 v14" stroke="#cfe0d2" stroke-width="2"/>`],
  ['Fridge', 16, `<rect x="14" y="2" width="20" height="30" rx="2" fill="#fff" ${S}/><path d="M14 13 h20 M30 6 v4 M30 17 v5" ${S}/>`],
  ['Washer', 12, `<rect x="12" y="4" width="24" height="28" rx="2" fill="#fff" ${S}/><circle cx="24" cy="20" r="7" fill="#cfe0d2" ${S}/>`],
  ['Dresser', 14, `<rect x="8" y="6" width="32" height="26" fill="#2b5b34" ${S}/><path d="M8 15 h32 M8 24 h32" ${S}/>`],
  ['TV', 5, `<rect x="6" y="6" width="36" height="20" rx="2" fill="#0b0e0b" ${S}/><path d="M18 32 h12 M24 26 v6" ${S}/>`],
  ['Boxes', 4, `<rect x="6" y="14" width="18" height="18" fill="#cfe0d2" ${S}/><rect x="24" y="8" width="18" height="24" fill="#fff" ${S}/>`],
  ['Branches', 10, `<path d="M4 30 L44 12 M14 26 l-4 -10 M26 21 l2 -12 M36 16 l6 -10" fill="none" ${S}/><circle cx="10" cy="14" r="5" fill="#2b5b34" ${S}/><circle cx="30" cy="8" r="5" fill="#2b5b34" ${S}/>`],
  ['Yard bags', 3, `<path d="M10 32 q-4 -16 6 -22 l4 -4 l4 4 q10 6 6 22z" fill="#2b5b34" ${S}/>`],
  ['Tires', 6, `<circle cx="18" cy="20" r="11" fill="#0b0e0b" ${S}/><circle cx="18" cy="20" r="4" fill="#fff"/><circle cx="34" cy="22" r="9" fill="#0b0e0b" ${S}/><circle cx="34" cy="22" r="3" fill="#fff"/>`],
  ['Grill', 8, `<path d="M8 12 h32 q0 12 -16 12 q-16 0 -16 -12z" fill="#0b0e0b" ${S}/><path d="M16 24 l-4 8 M32 24 l4 8" ${S}/>`],
  ['Chair', 6, `<path d="M14 4 v20 h20 v8 M14 24 v8 M14 18 h20" fill="none" ${S}/>`]
];
const box = $('#items'), stack = $('#stack'), loaded = [];
box.innerHTML = ITEMS.map(([n, v, d], i) => `<button type="button" class="item" data-i="${i}" aria-pressed="false"><svg viewBox="0 0 48 36" aria-hidden="true">${d}</svg>${n}<b></b></button>`).join('');
const SLOTS = [[18, 58], [62, 58], [106, 58], [150, 58], [194, 58], [238, 58], [40, 26], [84, 26], [128, 26], [172, 26], [216, 26], [110, -4]];
function paint() {
  const pct = Math.min(100, loaded.reduce((s, i) => s + ITEMS[i][1], 0));
  $('#fill').style.width = pct + '%';
  $('#gauge').textContent = !loaded.length ? 'Empty. Tap an item below.' : pct >= 100 ? 'That\'s a full trailer, maybe more. Send it over.' : `About ${pct < 25 ? 'a quarter' : pct < 50 ? 'half' : pct < 80 ? 'three quarters' : 'a full'} of a trailer, give or take.`;
  $('#trailer').setAttribute('aria-label', loaded.length ? 'Trailer with ' + loaded.map(i => ITEMS[i][0]).join(', ') : 'The green trailer, empty');
  $('#haul').disabled = !loaded.length;
  $$('.item', box).forEach(b => { const on = loaded.includes(+b.dataset.i); b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = on ? 'loaded' : ''; });
}
function draw(animFrom) {
  stack.innerHTML = loaded.map((i, k) => { const [x, y] = SLOTS[k % SLOTS.length]; return `<g transform="translate(${x} ${y}) rotate(${(k * 37 % 11) - 5} 24 18)"><svg width="48" height="36" viewBox="0 0 48 36" overflow="visible">${ITEMS[i][2]}</svg></g>`; }).join('');
  if (animFrom && !UI.RM()) {
    const g = stack.lastElementChild, sv = $('#trailer').getBoundingClientRect(), r = animFrom.getBoundingClientRect(), gs = g.getBoundingClientRect();
    const k = 340 / sv.width, dx = (r.left + r.width / 2 - gs.left - gs.width / 2) * k, dy = (r.top + r.height / 2 - gs.top - gs.height / 2) * k;
    g.querySelector('svg').animate([{ transform: `translate(${dx}px,${dy}px) scale(.8)` }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(1.1)`, offset: .5 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.6,.4,1)' })
      .finished.then(() => { const t = $('#trailer'); t.classList.remove('go'); void t.getBBox; requestAnimationFrame(() => t.classList.add('go')); });
  }
}
box.addEventListener('click', e => {
  const b = e.target.closest('.item'); if (!b) return;
  const i = +b.dataset.i, at = loaded.indexOf(i);
  if (at >= 0) { loaded.splice(at, 1); draw(); } else { loaded.push(i); draw(b); }
  paint();
});
$('#clear').addEventListener('click', () => { loaded.length = 0; draw(); paint(); });
$('#haul').addEventListener('click', () => {
  $('#what').value = loaded.map(i => ITEMS[i][0]).join(', ');
  $('#quote').scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
  UI.toast('Your list is in the quote. Add a photo or two.');
});
paint();

/* 3. the quote: photos stay on the phone; hand-off by SMS (Web Share with the files where the phone supports it) */
const files = [], thumbs = $('#thumbs');
function showThumbs() {
  thumbs.innerHTML = files.map((f, i) => `<li><img src="${f.url}" alt="Photo ${i + 1}"><button type="button" data-x="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
}
$('#ph').addEventListener('change', e => { [...e.target.files].forEach(f => files.push({ f, url: URL.createObjectURL(f) })); e.target.value = ''; showThumbs(); });
thumbs.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; URL.revokeObjectURL(files[+b.dataset.x].url); files.splice(+b.dataset.x, 1); showThumbs(); });
function message() {
  const v = id => $('#' + id).value.trim(), svc = $('input[name=svc]:checked').value;
  return ['Hi 775 Junk Removal, I need a quote.', 'Service: ' + svc, v('what') && 'What: ' + v('what'), v('town') && 'Town: ' + v('town'), v('when') && 'When: ' + v('when'), v('nm') && 'Name: ' + v('nm'), files.length ? `I have ${files.length} photo${files.length > 1 ? 's' : ''} to send.` : ''].filter(Boolean).join('\n');
}
$('#qf').addEventListener('submit', async e => {
  e.preventDefault();
  const text = message(), fl = files.map(x => x.f);
  if (fl.length && navigator.canShare && navigator.canShare({ files: fl })) {
    try { await navigator.share({ files: fl, text }); return; } catch (err) { if (err.name === 'AbortError') return; }
  }
  const sep = /iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?';
  location.href = `sms:${C.phone}${sep}body=${encodeURIComponent(text)}`;
  if (fl.length) UI.toast('Add your photos in the chat that opens.');
});
