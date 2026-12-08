/* Dtown Junk Removals. The page is their tagline: you point, we haul. Their POV reels play up top, and the quote is you
   pointing at your own junk on your own photo, then texting it to them. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RMo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: skyline draws, the pink D slams in, the truck drives in loaded and the load tumbles off the back,
   DTOWN pops, JUNK REMOVALS slides, the tagline types on, a shine, then the badge glides into the nav. */
function shake(ctx, b) {
  ctx.animate(ctx.svg, [{ translate: '0 0' }, { translate: '-9px 6px' }, { translate: '7px -5px' }, { translate: '-4px 3px' }, { translate: '0 0' }], { at: b.at, dur: .28, ease: 'linear' });
  return b.at + .28;
}
function drive(ctx, b) {
  ctx.pick(['truck', 'wheels', 'boxtxt']).forEach(x => ctx.animate(x.g, [
    { translate: '-1100px 0px' }, { translate: '22px 0px', offset: .8 }, { translate: '0px 0px' }
  ], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.25,.8,.3,1)' }));
  // the load rides in, tips off the back and tumbles away, then the next load drops in as the badge settles
  const T = 2.2 - b.at;
  ctx.pick('load').forEach((x, k) => {
    const t = s => Math.min(1, Math.max(0, (s - b.at) / T));
    ctx.animate(x.g, [
      { translate: '-1100px 0px', rotate: '0deg', opacity: 1, offset: 0, easing: 'cubic-bezier(.25,.8,.3,1)' },
      { translate: '0px 0px', rotate: '0deg', opacity: 1, offset: t(b.at + b.dur), easing: 'ease-out' },
      { translate: `${-30 - k * 6}px -46px`, rotate: `${-25 - k * 9}deg`, opacity: 1, offset: t(b.at + b.dur + .2), easing: 'cubic-bezier(.5,0,.9,.5)' },
      { translate: `${-260 - k * 50}px 640px`, rotate: `${-200 - k * 40}deg`, opacity: 0, offset: t(b.at + b.dur + .65) },
      { translate: '0px -520px', rotate: '0deg', opacity: 0, offset: t(1.86 + k * .03), easing: 'cubic-bezier(.3,1.4,.5,1)' },
      { translate: '0px 0px', rotate: '0deg', opacity: 1, offset: 1 }
    ], { at: b.at, dur: T, ease: 'linear' });
  });
  return 2.2;
}
function slide(ctx, b) {
  ctx.pick(b.target).forEach((x, k) => ctx.animate(x.g, [{ opacity: 0, translate: '-180px 0px' }, { opacity: 1, translate: '0px 0px' }], { at: b.at + k * .03, dur: .4, ease: 'cubic-bezier(.2,.9,.25,1.1)' }));
  return b.at + .64;
}
Sign.intro($('#sign'), LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 5, strokeColor: '#C9C2B8' },
  exit: 'split',
  handoff: { at: 2.2, dur: .45 },
  beats: [
    { type: 'trace', target: 'sky', at: 0, dur: .5, stagger: .03 },
    { type: 'fill', target: 'sky', at: .38, dur: .3, stagger: .02 },
    { type: 'trace', target: 'ring', at: .05, dur: .55 },
    { type: 'fill', target: 'ring', at: .5, dur: .25 },
    { type: 'pop', target: 'bigD', at: .32, dur: .32, from: 2.8, over: .9 },
    { type: 'custom', at: .52, run: shake },
    { type: 'particles', from: 'bigD', shape: 'crumb', count: 16, color: ['#8a857a', '#C9C2B8', '#F02F7B'], at: .52, dur: .1, angle: 90, spread: 160, life: .6 },
    { type: 'custom', at: .6, dur: .55, run: drive },
    { type: 'particles', from: 'load', shape: 'crumb', count: 14, color: ['#9B7447', '#C9C2B8'], at: 1.25, dur: .15, angle: 120, spread: 70, life: .7 },
    { type: 'rise', target: 'banner', at: 1.0, dur: .3, dy: 60 },
    { type: 'pop', target: 'dtown', at: 1.1, dur: .36, stagger: .055, from: .2, over: 1.2 },
    { type: 'custom', at: 1.38, target: ['junk', 'removals'], run: slide },
    { type: 'rise', target: 'tag', at: 1.62, dur: .04, stagger: .028, dy: 0, order: 'x' },
    { type: 'pop', target: 'tagdash', at: 2.05, dur: .2 },
    { type: 'sweep', at: 1.85, dur: .45 }
  ],
  onDone: () => document.documentElement.classList.add('ready')
});

/* 2. hero: their reels with their own POV captions typing on */
const vids = $$('.reel video'), ticks = $$('.ticks i'), povEl = $('#pov');
const POVS = ['', 'POV: you under quote a job because your employees say "it\'s not that bad"',
  'POV: you start a junk removal business and hire your best friends', '2 days of work. Not bad.'];
let cur = -1, typeT = 0, nextT = 0;
function typeOn(s) {
  clearInterval(typeT);
  if (RMo) { povEl.textContent = s; return; }
  let i = 0; povEl.textContent = '';
  typeT = setInterval(() => { povEl.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(typeT); }, 28);
}
function play(i) {
  cur = i;
  vids.forEach((v, k) => { v.classList.toggle('on', k === i); if (k !== i) v.pause(); });
  ticks.forEach((t, k) => { t.classList.toggle('done', k < i); t.classList.toggle('run', k === i); });
  typeOn(POVS[i]);
  const v = vids[i];
  try { v.currentTime = 0; } catch (e) {}
  const p = v.play(); if (p) p.catch(() => {});
  clearTimeout(nextT);
  nextT = setTimeout(() => play((cur + 1) % vids.length), 4000);
}
if (RMo) { vids[0].classList.add('on'); povEl.textContent = POVS[0]; ticks.forEach(t => t.classList.add('done')); }
else {
  play(0);
  new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) { clearTimeout(nextT); vids[cur].pause(); } else if (vids[cur].paused) play(cur);
  })).observe($('.hero'));
}

/* 3. Point at it: your photos, your pins, a text to them */
const PHONE = C.phone, ph = $('#ph'), phimg = $('#phimg'), pinsEl = $('#pins'), stage = $('#stage'), labels = $('#labels');
const DEMO = { url: 'media/before.webp', demo: true, pins: [] };
const DEMO_PINS = [{ x: .4, y: .7, label: 'Bags & boxes' }, { x: .74, y: .58, label: 'Bin' }, { x: .24, y: .4, label: 'Racks' }];
const shots = [];
let curShot = DEMO, demoPlayed = false;
const PIN = '<svg viewBox="0 0 34 38" aria-hidden="true"><path d="M17 37C17 37 3 22 3 14a14 14 0 0 1 28 0c0 8-14 23-14 23z" fill="#F31970" stroke="#fff" stroke-width="2.5"/></svg>';

function fit() {
  const W = stage.clientWidth, H = stage.clientHeight, ar = (phimg.naturalWidth || 9) / (phimg.naturalHeight || 16);
  let w = W, h = W / ar; if (h > H) { h = H; w = H * ar; }
  ph.style.width = w + 'px'; ph.style.height = h + 'px';
}
phimg.addEventListener('load', fit); addEventListener('resize', fit); fit();

function drawPins() {
  pinsEl.innerHTML = curShot.pins.map((p, i) => `<div class="pin" style="left:${p.x * 100}%;top:${p.y * 100}%"><button type="button" data-i="${i}" aria-label="Remove pin ${i + 1}, ${UI.esc(p.label)}">${PIN}<b>${i + 1}</b></button><span>${UI.esc(p.label)}</span></div>`).join('');
  const n = shots.reduce((s, x) => s + x.pins.length, 0);
  $('#pincount').textContent = curShot.demo ? 'That\'s how it works. Add your own photo and tap on what goes.' : n ? `${n} thing${n > 1 ? 's' : ''} pointed at across ${shots.length} photo${shots.length > 1 ? 's' : ''}. Tap a pin to take it back.` : 'Tap the photo on each thing that\'s going.';
  render();
}
function show(s) {
  curShot = s; phimg.src = s.url;
  phimg.alt = s.demo ? 'Example: one of our jobs, an office full of stuff before we cleared it' : 'Your photo';
  $('#demotag').hidden = !s.demo;
  thumbs(); drawPins();
  if (phimg.complete) fit();
}
ph.addEventListener('click', e => {
  const btn = e.target.closest('.pin button');
  if (btn) { curShot.pins.splice(+btn.dataset.i, 1); drawPins(); return; }
  if (curShot.demo) { $('#pick').click(); return; }
  const r = ph.getBoundingClientRect();
  curShot.pins.push({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, label: 'Junk' });
  labels.classList.add('hot'); $$('button', labels).forEach(b => b.classList.remove('on'));
  drawPins();
});
labels.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || curShot.demo || !curShot.pins.length) return;
  curShot.pins[curShot.pins.length - 1].label = b.textContent;
  $$('button', labels).forEach(x => x.classList.toggle('on', x === b));
  drawPins();
});
function thumbs() {
  $$('.th', $('#thumbs')).forEach(t => t.remove());
  const first = $('#thumbs').firstElementChild;
  shots.forEach((s, i) => {
    const t = document.createElement('div');
    t.className = 'th' + (s === curShot ? ' on' : ''); t.tabIndex = 0; t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Photo ' + (i + 1));
    t.innerHTML = `<img src="${s.url}" alt=""><i>${s.pins.length}</i><button class="x" type="button" aria-label="Remove photo ${i + 1}">×</button>`;
    t.addEventListener('click', e => {
      if (e.target.closest('.x')) { URL.revokeObjectURL(s.url); shots.splice(shots.indexOf(s), 1); show(shots[Math.min(i, shots.length - 1)] || DEMO); e.stopPropagation(); return; }
      show(s);
    });
    $('#thumbs').insertBefore(t, first);
  });
}
function addFiles(list) {
  const files = [...list].filter(f => f.type.startsWith('image/'));
  files.forEach(f => shots.push({ url: URL.createObjectURL(f), file: f, pins: [] }));
  if (files.length) { show(shots[shots.length - files.length]); UI.toast('Now tap on everything that\'s going'); }
}
['#pick', '#cam'].forEach(s => $(s).addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; }));
// the demo points at its own photo once it scrolls into view
new IntersectionObserver((es, io) => es.forEach(e => {
  if (!e.isIntersecting || demoPlayed) return; demoPlayed = true; io.disconnect();
  DEMO_PINS.forEach((p, k) => setTimeout(() => { if (curShot === DEMO) { DEMO.pins.push(p); drawPins(); } }, RMo ? 0 : 350 + k * 450));
}), { threshold: .4 }).observe(stage);

// chips
const state = { place: 'Home', kinds: [], load: 'Half a load' };
$$('[data-one]').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
  state[g.dataset.one] = b.textContent; if (g.dataset.one === 'load') truckLvl(); render();
}));
$$('[data-many]').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  state.kinds = $$('button[aria-pressed=true]', g).map(x => x.textContent); render();
}));
const LOADS = ['A few things', 'Half a load', 'Most of a load', 'Full load+'];
function truckLvl() { $('#truck').dataset.lvl = LOADS.indexOf(state.load) + 1; }
truckLvl();

// their service area, from their site
const CITIES = ['Detroit', 'Dearborn', 'Dearborn Heights', 'Livonia', 'Westland', 'Taylor', 'Southfield', 'Farmington Hills', 'Novi', 'Canton', 'Plymouth', 'Redford', 'Garden City', 'Wayne', 'Romulus', 'Allen Park', 'Lincoln Park', 'Southgate', 'Wyandotte', 'Warren', 'Sterling Heights', 'Troy', 'Royal Oak', 'Ferndale', 'Madison Heights', 'Oak Park', 'Berkley', 'Hazel Park', 'St. Clair Shores', 'Roseville', 'Eastpointe', 'Clinton Township', 'Rochester Hills', 'Auburn Hills', 'Pontiac'];
$('#city').innerHTML = '<option value="">Pick your city</option>' + CITIES.map(c => `<option>${c}</option>`).join('') + '<option>Somewhere else</option>';
$('#cities').innerHTML = CITIES.map(c => `<li${c === 'Dearborn' ? ' class="base"' : ''}>${c}</li>`).join('');
const today = new Date(), iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
$('#day').min = iso(today);

function message() {
  const pins = shots.flatMap(s => s.pins.map(p => p.label));
  const counts = {}; pins.forEach(l => counts[l] = (counts[l] || 0) + 1);
  const pointed = Object.entries(counts).map(([l, n]) => n > 1 ? `${l} x${n}` : l).join(', ');
  const day = $('#day').value ? new Date($('#day').value + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'flexible';
  return [
    'Hi Dtown! Junk pickup quote from your website.',
    'Place: ' + state.place,
    'Junk: ' + (state.kinds.join(', ') || 'see photos'),
    'How much: ' + state.load.toLowerCase(),
    shots.length ? `Photos: ${shots.length}${pointed ? ' (I pointed at: ' + pointed + ')' : ''}. Attaching them here.` : 'Photos: I can send some.',
    'City: ' + ($('#city').value || 'not set'),
    'Best day: ' + day,
    'Name: ' + ($('#name').value.trim() || '-'),
    'Phone: ' + ($('#phone').value.trim() || '-')
  ].join('\n');
}
function render() {
  const m = message();
  $('#msg').textContent = m;
  $('#sms').href = 'sms:' + PHONE + '?&body=' + encodeURIComponent(m);
}
['#city', '#day', '#name', '#phone'].forEach(s => $(s).addEventListener('input', () => { $(s).classList.remove('bad'); render(); }));
render();

function check() {
  let ok = true;
  ['#name', '#phone'].forEach(s => { const bad = !$(s).value.trim(); $(s).classList.toggle('bad', bad); if (bad && ok) { ok = false; $(s).focus(); } });
  if (!ok) UI.toast('Add your name and number so we can text you back');
  return ok;
}
$('#sms').addEventListener('click', e => { if (!check()) e.preventDefault(); });

// share: photos with the pins drawn on, via the phone's share sheet where it can carry files
async function pinned(s, i) {
  const img = new Image(); img.src = s.url; await img.decode();
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.drawImage(img, 0, 0, W, H);
  const R = Math.max(16, W * .028);
  s.pins.forEach((p, n) => {
    const x = p.x * W, y = p.y * H;
    g.fillStyle = '#F31970'; g.strokeStyle = '#fff'; g.lineWidth = R * .18;
    g.beginPath(); g.arc(x, y - R * 1.3, R, 0, 6.283); g.moveTo(x - R * .6, y - R * .6); g.lineTo(x, y); g.lineTo(x + R * .6, y - R * .6); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = `800 ${R}px "Plus Jakarta Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n + 1, x, y - R * 1.3);
    g.font = `700 ${R * .8}px "Plus Jakarta Sans",sans-serif`; g.textAlign = 'left';
    const tw = g.measureText(p.label).width; g.fillStyle = 'rgba(10,10,13,.85)'; g.fillRect(x + R * 1.2, y - R * 1.9, tw + R * .8, R * 1.2);
    g.fillStyle = '#fff'; g.fillText(p.label, x + R * 1.6, y - R * 1.3);
  });
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86));
  return new File([blob], `dtown-junk-${i + 1}.jpg`, { type: 'image/jpeg' });
}
$('#share').addEventListener('click', async () => {
  if (!shots.length) { $('#pick').click(); return; }
  if (!check()) return;
  try {
    const files = await Promise.all(shots.map(pinned));
    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({ files, text: message() + '\n(send to ' + C.phoneLabel + ')' });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  UI.toast('Your phone can\'t share photos from here. Tap Text it to us and attach them in the chat.', 4200);
});

/* 4. page machinery */
UI.rail($('#rail'), $('#raildots'));
UI.rail($('#rail2'), $('#rail2dots'));
UI.bar($('.bar'), '#closer, footer, #point .send');
UI.reveal();
