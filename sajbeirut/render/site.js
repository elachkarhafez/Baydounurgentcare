/* Saj Beirut. The page is their shopfront at night, top to bottom (lit sign, lamps, window, white counter menu),
   with a 24-hour dial on the saj dome, because they are open 24/7 in Gemmayze. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM;

/* ---------- 1. the opening: the calligraphy is written right to left, the sign is switched on letter by letter,
   one letter buzzes like a tube warming up, the dots drop in, heat rises off the saj, the shutter lifts ---------- */
const sign = $('#sign');
let live;
Sign.intro(sign, LOGO, {
  mount: { label: 'Saj Beirut, Authentic Lebanese Saj', glowColors: { ar: '#F6D873', dots: '#F6D873', sub: '#FCF5BB' }, strokeColor: '#FCF5BB', strokeWidth: 7, hotColor: '#fff' },
  exit: 'lift',
  handoff: { at: 1.58, dur: .5 },
  beats: [
    { type: 'trace', target: 'ar', at: 0, dur: .55, stagger: .09, order: 'list' },
    { type: 'ignite', target: 'ar', at: .42, dur: .45, stagger: .08, order: 'list' },
    { type: 'pop', target: 'dots', at: .78, dur: .24, stagger: .06, from: 0, over: 1.6 },
    { type: 'ignite', target: 'dots', at: .78, dur: .2, stagger: .06 },
    { type: 'particles', from: 'ar', shape: 'steam', count: 9, color: ['#d9d3bd', '#FCF5BB'], at: .6, dur: .7, angle: -90, spread: 36, speed: 300, gravity: -60, size: 46, life: 1.05, opacity: .35, seed: 7 },
    { type: 'rise', target: 'sub', at: .9, dur: .3, stagger: .016, dy: 60 },
    { type: 'ignite', target: 'sub', at: .92, dur: .28, stagger: .016 },
    { type: 'stutter', target: 'waw', at: 1.14, dur: .28 },
    { type: 'particles', from: 'waw', shape: 'spark', count: 8, color: ['#FCF5BB', '#fff'], at: 1.18, dur: .15, angle: -90, spread: 150, speed: 360, gravity: 500, size: 12, life: .5, seed: 3 },
    { type: 'sweep', at: 1.28, dur: .4 }
  ],
  onDone: () => {
    live = Sign.live(sign, { flickerParts: 'ar', every: 5, label: 'The Saj Beirut sign. Try switching it off' });
    /* the sign does not stay off: they are open 24/7 */
    sign.addEventListener('sign', e => {
      if (e.detail.on) return;
      setTimeout(() => { live.set(true); UI.toast('Nice try. This sign stays on, we are open 24/7.'); }, 650);
    });
  }
});

/* ---------- 2. links from CONFIG ---------- */
$$('[data-order]').forEach(a => { a.href = C.orderUrl; });
$$('[data-maps]').forEach(a => { a.href = C.maps; a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- 3. Beirut time, live ---------- */
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, hour: 'numeric', minute: '2-digit', hour12: true });
const hourNow = () => +new Intl.DateTimeFormat('en-GB', { timeZone: C.tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date());
function clock() {
  const t = fmt.format(new Date());
  $$('[data-now]').forEach(el => { el.textContent = 'It’s ' + t + ' in Gemmayze. The saj is on.'; });
  $$('[data-clock]').forEach(el => { el.textContent = t + ' in Beirut · Open'; });
}
clock(); setInterval(clock, 15000);

/* ---------- 4. the dial ---------- */
const dial = $('#dial'), hand = $('#hand'), range = $('#hr'), rt = $('#rt'), ro = $('#ro');
const NS = 'http://www.w3.org/2000/svg';
(function ticks() {
  const g = $('#ticks'); let s = '';
  for (let h = 0; h < 24; h++) {
    const a = h * 15 * Math.PI / 180, big = h % 6 === 0, r1 = 120, r2 = big ? 134 : 128;
    const x = (r, d = 0) => (160 + Math.sin(a) * r + d).toFixed(1), y = r => (160 - Math.cos(a) * r).toFixed(1);
    s += `<line x1="${x(r1)}" y1="${y(r1)}" x2="${x(r2)}" y2="${y(r2)}" stroke="#FCF5BB" stroke-opacity="${big ? .9 : .35}" stroke-width="${big ? 2.4 : 1.4}" stroke-linecap="round"/>`;
    if (big) s += `<text x="${x(149)}" y="${(+y(149) + 4).toFixed(1)}">${['12 AM', '6 AM', '12 PM', '6 PM'][h / 6]}</text>`;
  }
  g.innerHTML = s;
})();
const label = h => (h % 12 || 12) + ':00 ' + (h < 12 ? 'AM' : 'PM');
const slotOf = h => C.slots.find(s => s.from <= s.to ? h >= s.from && h <= s.to : h >= s.from || h <= s.to) || C.slots[0];
const spA = $('#sp-a'), spB = $('#sp-b'), slL = $('#sl-l'), slT = $('#sl-t');
let cur = -1, curNow = null, curSlot = null, front = spA, lastDeg = 0;
function paintSlot(s) {
  if (s === curSlot) return; curSlot = s;
  const back = front === spA ? spB : spA;
  back.src = s.photo; back.alt = s.alt; back.classList.remove('off'); front.classList.add('off'); front = back;
  slL.textContent = s.label; slT.textContent = s.line;
}
function setHour(h, o = {}) {
  h = ((Math.round(h) % 24) + 24) % 24;
  /* keep the hand turning the short way round */
  let deg = h * 15, d = deg - (lastDeg % 360 + 360) % 360; if (d > 180) d -= 360; if (d < -180) d += 360;
  lastDeg += d; hand.style.transform = `rotate(${lastDeg}deg)`;
  if (h === cur && !!o.now === curNow) return; cur = h; curNow = !!o.now;
  range.value = h; range.setAttribute('aria-valuetext', label(h) + ', open');
  rt.textContent = o.now ? fmt.format(new Date()) : label(h);
  ro.textContent = o.now ? 'Open now' : 'Open';
  if (!o.quiet) { ro.classList.remove('tick'); void ro.offsetWidth; ro.classList.add('tick'); }
  paintSlot(slotOf(h));
  $$('.chips button').forEach(b => b.setAttribute('aria-pressed', o.now ? b.dataset.h === 'now' : +b.dataset.h === h));
}
range.addEventListener('input', () => setHour(+range.value));
$$('.chips button').forEach(b => b.addEventListener('click', () => b.dataset.h === 'now' ? setHour(hourNow(), { now: true }) : setHour(+b.dataset.h)));
/* drag or tap round the dome */
function fromPointer(e) {
  const r = dial.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
  let a = Math.atan2(x, -y) * 180 / Math.PI; if (a < 0) a += 360;
  setHour(a / 15);
}
let dragging = false;
dial.addEventListener('pointerdown', e => { dragging = true; dial.classList.add('drag'); dial.setPointerCapture(e.pointerId); fromPointer(e); });
dial.addEventListener('pointermove', e => { if (dragging) fromPointer(e); });
['pointerup', 'pointercancel'].forEach(t => dial.addEventListener(t, () => { dragging = false; dial.classList.remove('drag'); }));
/* it shows itself once: the first time the dome is on screen the hand runs a whole day, every hour says open, then lands on now */
setHour(hourNow(), { now: true, quiet: true });
if (!RM() && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return; io.disconnect();
    const start = hourNow(); let i = 0; dial.classList.add('sweep');
    const step = () => {
      if (dragging || cur !== (start + i) % 24) { dial.classList.remove('sweep'); return; }   // the visitor took over
      i++;
      if (i >= 24) { dial.classList.remove('sweep'); setHour(start, { now: true }); return; }
      setHour(start + i, { quiet: true });
      setTimeout(step, 62);
    };
    setTimeout(step, 450);
  }, { threshold: .6 });
  io.observe(dial);
}

/* ---------- 5. the counter menu ---------- */
const li = a => a.map(n => `<li>${UI.esc(n)}</li>`).join('');
$('#m-saj').innerHTML = li(C.menu.saj); $('#m-meat').innerHTML = li(C.menu.meat); $('#m-sweet').innerHTML = li(C.menu.sweet);
UI.rail($('#rail'), $('#dots'));

/* ---------- 6. page machinery ---------- */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
}));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
