/* Canaille: the page is their bio sentence read top to bottom (Ici, / on mange, / on boit / et on s'en fout! / de 18h
   jusqu'a pas d'heure.), and their logo's C: turns a quarter into the smile that's laid in their floor. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const state = { verb: 0, auto: null, held: false };

/* the face (mouth + two eyes) as a small inline SVG, for the nav, the big button and the closer */
const FACE = (() => {
  const ps = LOGO.parts.filter(p => p.group === 'face');
  const x0 = Math.min(...ps.map(p => p.bbox[0])), y0 = Math.min(...ps.map(p => p.bbox[1]));
  const x1 = Math.max(...ps.map(p => p.bbox[2])), y1 = Math.max(...ps.map(p => p.bbox[3]));
  return `<svg viewBox="${x0 - 6} ${y0 - 6} ${x1 - x0 + 12} ${y1 - y0 + 12}" aria-hidden="true">${ps.map(p => `<path fill="currentColor" d="${p.d}"/>`).join('')}</svg>`;
})();
$$('[data-face]').forEach(el => { el.innerHTML = FACE; });

/* 1. the opening, on their wine red: the C of the face draws, the two eyes pop in, the face turns a quarter into
   their smile and back while "canaille" writes itself left to right like the sign, bubbles rise off the face like a
   fresh glass, a light sweeps, and the logo settles into the hero as the curtain lifts */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#fff', strokeWidth: 7 },
  exit: 'lift',
  handoff: { at: 1.64, dur: .5 },
  beats: [
    { type: 'trace', target: 'mouth', at: 0, dur: .42 },
    { type: 'fill', target: 'mouth', at: .3, dur: .22 },
    { type: 'pop', target: ['eye1', 'eye2'], at: .34, dur: .3, stagger: .1, from: 0, over: 1.5 },
    { type: 'custom', at: .78, run: (c, b) => {
      ['mouth', 'eye1', 'eye2'].forEach(id => c.animate(c.S.parts[id].g, [
        { rotate: '0deg' }, { rotate: '-90deg', offset: .3 }, { rotate: '-90deg', offset: .68 }, { rotate: '0deg' }
      ], { at: b.at, dur: .86, ease: 'cubic-bezier(.45,.05,.3,1)' }));
      return b.at + .86;
    } },
    { type: 'particles', from: 'face', shape: 'bubble', count: 14, color: ['#fbf2e7', '#ffffff', '#c37863'], angle: -90, spread: 70, speed: 260, gravity: -60, size: 18, life: .8, at: .95, dur: .35, seed: 7 },
    { type: 'trace', target: 'word', order: 'x', at: .42, dur: .5, stagger: .07 },
    { type: 'fill', target: 'word', order: 'x', at: .82, dur: .25, stagger: .05 },
    { type: 'sweep', at: 1.32, dur: .4 }
  ]
});

/* 2. the hero: tap a verb of the sentence and its photo comes up; it turns on its own until you touch it */
const VERBS = C.verbs, shots = $('#shots'), line = $('#shotline'), hero = $('#hero');
shots.innerHTML = VERBS.map((v, i) => `<img src="${v.photo}" alt="${esc(v.alt)}" width="720" height="540" class="${i ? '' : 'on'}">`).join('');
const CYCLE = 4.6;
hero.style.setProperty('--cycle', CYCLE + 's');
function showVerb(i) {
  state.verb = i;
  $$('.verb').forEach(b => b.setAttribute('aria-pressed', b.dataset.verb === VERBS[i].id));
  const prev = $('img.on', shots);
  $$('img', shots).forEach((im, k) => { im.classList.toggle('on', k === i); im.classList.toggle('was', im === prev && k !== i); });
  line.textContent = VERBS[i].line;
  if (hero.classList.contains('auto')) { hero.classList.remove('auto'); void hero.offsetWidth; hero.classList.add('auto'); }
}
function hold() {
  state.held = true; clearInterval(state.auto); hero.classList.remove('auto');
}
$$('.verb').forEach(b => b.addEventListener('click', () => { hold(); showVerb(VERBS.findIndex(v => v.id === b.dataset.verb)); }));
shots.addEventListener('click', () => { hold(); showVerb((state.verb + 1) % VERBS.length); });
showVerb(0);
if (!UI.RM()) {
  hero.classList.add('auto');
  state.auto = setInterval(() => { if (!state.held && !document.hidden) showVerb((state.verb + 1) % VERBS.length); }, CYCLE * 1000);
}

/* 3. et on s'en fout! : the logo turns a quarter into the smile (it does it once by itself when you reach it) */
const big = $('#bigface'), note = $('#smilenote');
const setSmile = on => { big.classList.toggle('smiling', on); big.setAttribute('aria-pressed', on); note.textContent = on ? 'There it is. Tap again to turn it back.' : 'Tap it.'; };
big.setAttribute('aria-pressed', 'false');
big.addEventListener('click', () => setSmile(!big.classList.contains('smiling')));
if ('IntersectionObserver' in window && !UI.RM()) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => setSmile(true), 450); } }, { threshold: .8 });
  io.observe(big);
}

/* 4. open from 6 PM, Beirut time. No closing hour is published ("jusqu'a pas d'heure"), so we never claim one. */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function beirut() {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: C.tz, weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = t => (f.find(p => p.type === t) || {}).value;
  return { day: get('weekday'), hour: +get('hour') };
}
function status() {
  const { hour } = beirut();
  if (hour >= C.opens) return { open: true, short: 'Open now, since 6 PM', long: 'Open now. We opened at 6 PM and there’s no closing time.' };
  if (hour < 4) return { open: false, short: 'Late, still going?', long: 'It’s late. We don’t post a closing time, so call and check we’re still up.' };
  return { open: false, short: 'Opens tonight at 6 PM', long: 'Closed for now. We open tonight at 6 PM.' };
}
function paintStatus() {
  const s = status();
  $$('[data-status]').forEach(el => { el.textContent = s.short; el.classList.toggle('is-open', s.open); });
  $$('[data-status-long]').forEach(el => { el.textContent = s.long; el.closest('.now').classList.toggle('is-open', s.open); });
}
paintStatus(); setInterval(paintStatus, 60000);
const today = beirut().day;
$('#week').innerHTML = DAYS.map(d => `<li${d === today ? ' aria-current="date"' : ''}><b>${d}</b><span>6 PM</span></li>`).join('');

/* 5. links: one number, one map pin, one Instagram */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-map]').forEach(a => { a.href = C.maps; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$$('[data-wa]').forEach(a => { a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(C.waText); });

/* 6. page machinery; in-page links scroll smoothly in JS (not CSS) */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer, .acts-m');
UI.reveal();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
});
