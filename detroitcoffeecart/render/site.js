/* The Coffee Cart. Concept: the page is a latte you stencil, because they dust each couple's initials onto every cup. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM();

/* 1. opening: the cup icon draws, the wordmark draws and fills letter by letter, steam rises off the cup, a light sweep */
const sign = $('#sign');
let heroStarted = false;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#40281C' },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .6 },
    { type: 'fill', target: 'mark', at: .45 },
    { type: 'trace', target: 'word', at: .2, dur: .7, stagger: .07, order: 'x' },
    { type: 'fill', target: 'word', at: .75, stagger: .06, order: 'x' },
    { type: 'rise', target: 'the', at: .9, stagger: .05 },
    { type: 'rise', target: 'cart', at: 1.05, stagger: .05 },
    { type: 'particles', from: 'mark', shape: 'steam', count: 10, color: ['#CFB894', '#E1D0B4'], angle: -90, spread: 30, at: .6, dur: .9 },
    { type: 'particles', from: 'word', shape: 'dot', count: 26, color: ['#40281C', '#8A5A36'], gravity: 1, at: 1.15, dur: .4, size: 3 },
    { type: 'sweep', at: 1.5 }
  ],
  onDone: startHero
});
setTimeout(startHero, 4200); // watchdog

/* 2. cocoa dust: particles fall through a stencil and settle on the letters, then the dusted text takes over */
function dust(canvas, textEl, draw) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d'); draw(o);
  const d = o.getImageData(0, 0, W, H).data, pts = [];
  for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
  textEl.classList.remove('on');
  if (RM || !pts.length) { textEl.classList.add('on'); return; }
  const n = Math.min(900, pts.length), P = [];
  for (let i = 0; i < n; i++) {
    const t = pts[(Math.random() * pts.length) | 0];
    P.push({ tx: t[0], ty: t[1], x: t[0] + (Math.random() - .5) * 60, y: -20 - Math.random() * H * .6, d: Math.random() * 500, r: .8 + Math.random() * 1.8 });
  }
  const t0 = performance.now(), dur = 1300;
  cancelAnimationFrame(canvas._raf);
  const frame = now => {
    const t = now - t0; ctx.clearRect(0, 0, W, H);
    let left = 0;
    for (const p of P) {
      const k = Math.min(1, Math.max(0, (t - p.d) / dur)), e = 1 - Math.pow(1 - k, 3);
      if (k < 1) left++;
      const x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e;
      ctx.globalAlpha = .35 + .5 * e; ctx.fillStyle = k < 1 ? '#6B4026' : '#4A2A1A';
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
    }
    if (t > dur * .85) textEl.classList.add('on');
    if (left || t < dur + 600) canvas._raf = requestAnimationFrame(frame);
    else { const fade = performance.now(); const f2 = n2 => { const a = 1 - (n2 - fade) / 500; canvas.style.opacity = Math.max(0, a); if (a > 0) canvas._raf = requestAnimationFrame(f2); else { ctx.clearRect(0, 0, W, H); canvas.style.opacity = 1; } }; canvas._raf = requestAnimationFrame(f2); }
  };
  canvas.style.opacity = 1;
  canvas._raf = requestAnimationFrame(frame);
}

/* hero: cycle through stencils they really made (J♥A, E♥A, A♥H) */
const heroText = $('#heroInit'), heroCv = $('#cocoa'), REAL = ['J♥A', 'E♥A', 'A♥H'];
function heroDust(s) {
  heroText.textContent = s; $('#heroWho').textContent = s;
  dust(heroCv, heroText, o => { o.font = 'italic 700 148px "Libre Baskerville", serif'; o.textAlign = 'center'; o.fillStyle = '#000'; o.fillText(s, 300, 340); });
}
function startHero() {
  if (heroStarted) return; heroStarted = true;
  const go = () => {
    let i = 0; heroDust(REAL[0]);
    if (!RM) setInterval(() => { i = (i + 1) % REAL.length; heroText.classList.remove('on'); setTimeout(() => heroDust(REAL[i]), 700); }, 5200);
  };
  document.fonts && document.fonts.ready ? document.fonts.ready.then(go) : go();
}
if (RM || /[?&]nointro/.test(location.search)) startHero();

/* 3. the cup studio */
const i1 = $('#i1'), i2 = $('#i2'), cupText = $('#cupInit'), cupCv = $('#cupCocoa');
const initials = () => ((i1.value || ' ').toUpperCase().trim() || '·') + '♥' + ((i2.value || ' ').toUpperCase().trim() || '·');
function cupDust() {
  const s = initials(); cupText.textContent = s; $('#evCupTxt').textContent = s;
  dust(cupCv, cupText, o => { o.setTransform(2, 0, 0, 2 * .27, 320, 224); o.font = 'italic 700 78px "Libre Baskerville", serif'; o.textAlign = 'center'; o.fillStyle = '#000'; o.fillText(s, 0, 0); });
}
let dt; [i1, i2].forEach(el => el.addEventListener('input', () => { el.value = el.value.replace(/[^a-z]/gi, '').toUpperCase(); clearTimeout(dt); dt = setTimeout(cupDust, 250); if (el === i1 && el.value) i2.focus(); }));
$('#dustBtn').addEventListener('click', cupDust);
const fit = (el, max) => { el.removeAttribute('textLength'); try { if (el.getComputedTextLength() > max) el.setAttribute('textLength', max); el.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } catch (e) {} };
const syncSticker = () => {
  $('#stkTop').textContent = ($('#sNames').value || '').toUpperCase(); fit($('#stkTop'), 104);
  $('#stkMain').textContent = $('#sLine').value || ''; fit($('#stkMain'), 116);
  $('#stkDate').textContent = ($('#sDate').value || '').toUpperCase(); fit($('#stkDate'), 96);
};
['#sNames', '#sLine', '#sDate'].forEach(s => $(s).addEventListener('input', syncSticker));
let cupDone = false;
new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting && !cupDone) { cupDone = true; (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { syncSticker(); cupDust(); }); io.disconnect(); } }), { threshold: .3 }).observe($('.cupview'));

/* 4. drinks board (names read off their event drink boards) and enquiry chips */
const DRINKS = [['Americano', '#3a2418'], ['Latte', '#c99a6a'], ['Cappuccino', '#b4865a'], ['Macchiato', '#8a4a3a'], ['Mocha', '#5a3022'], ['Matcha', '#8db36a'], ['Iced coffee', '#a87b55'], ['Strawberry refresher', '#d6334a'], ['Dragon fruit refresher', '#c2187a'], ['Arabic coffee sand station', '#AE7440']];
const TYPES = ['Wedding', 'Baby shower', 'Birthday', 'Graduation', 'Corporate', 'Condolence gathering', 'Other'];
const picked = new Set(), typeSel = { v: '' };
const chip = (label, on, extra = '') => `<button type="button" aria-pressed="${on}" data-v="${label}">${extra}${label}</button>`;
function paintDrinks() {
  $('#board').innerHTML = DRINKS.map(([n, c]) => chip(n, picked.has(n), `<i style="--c:${c}"></i>`)).join('');
  $('#evDrinks').innerHTML = DRINKS.map(([n]) => chip(n, picked.has(n))).join('');
  preview();
}
const toggle = v => { picked.has(v) ? picked.delete(v) : picked.add(v); paintDrinks(); };
$('#board').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { toggle(b.dataset.v); UI.toast(picked.has(b.dataset.v) ? b.dataset.v + ' added to your enquiry' : b.dataset.v + ' removed'); } });
$('#evDrinks').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggle(b.dataset.v); });
$('#evType').innerHTML = TYPES.map(t => chip(t, false)).join('');
$('#evType').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; typeSel.v = typeSel.v === b.dataset.v ? '' : b.dataset.v; $$('#evType button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === typeSel.v)); preview(); });
$$('[data-pick]').forEach(a => a.addEventListener('click', () => { picked.add(a.dataset.pick); paintDrinks(); }));

function message() {
  const L = ['Hi The Coffee Cart! Event enquiry from your website:'];
  if (typeSel.v) L.push('Event: ' + typeSel.v);
  const dv = $('#evDate').value; if (dv) L.push('Date: ' + new Date(dv + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }));
  if ($('#evGuests').value) L.push('Guests: about ' + $('#evGuests').value);
  if (picked.size) L.push('Drinks/stations: ' + [...picked].join(', '));
  if ($('#evPlace').value.trim()) L.push('Location: ' + $('#evPlace').value.trim());
  if ($('#evCup').checked) L.push('Cup idea: ' + initials() + ' latte stencil, sticker "' + [$('#sNames').value, $('#sLine').value, $('#sDate').value].filter(Boolean).join(' / ') + '"');
  if ($('#evName').value.trim()) L.push('Name: ' + $('#evName').value.trim());
  return L.join('\n');
}
function preview() { $('#askPreview').textContent = message(); }
$('#askForm').addEventListener('input', preview);
$('#askForm').addEventListener('submit', e => {
  e.preventDefault();
  const miss = [];
  if (!typeSel.v) miss.push('the occasion'); if (!$('#evDate').value) miss.push('a date'); if (!$('#evName').value.trim()) miss.push('your name');
  if (miss.length) { $('#askErr').textContent = 'Add ' + miss.join(', ') + ' so we can check the date.'; return; }
  $('#askErr').textContent = '';
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  location.href = 'sms:' + C.phone + (ios ? '&' : '?') + 'body=' + encodeURIComponent(message());
  UI.toast('Opening your messages. Not on a phone? Call 313-400-8762.');
});
paintDrinks();

/* 5. page machinery */
UI.rail($('#proofRail'), $('#proofDots'));
UI.rail($('#drinkRail'), $('#drinkDots'));
UI.bar($('.bar'), '#closer, footer, #ask');
UI.reveal();
