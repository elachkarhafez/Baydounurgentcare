/* Chocolate Chime: the page is a text thread. Their own post asks "I'm craving something sweet / Got anything for that?",
   so the hero plays that exchange and the shop answers with its own reel; the ask section lets the visitor send a craving
   and the bell (their logo is a chocolate-dipped strawberry shaped like a bell) rings with each answer. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let heroStarted = false;
const wait = ms => new Promise(r => setTimeout(r, RM() ? 0 : ms));

/* links */
$$('[data-maps]').forEach(a => a.href = C.maps);
$$('[data-order]').forEach(a => a.href = C.orderUrl);

/* 1. the opening: the outline draws, the strawberry pops, it gets dipped, the bell swings and chimes (rings of sound
   and chocolate drops fly off), the letters rise one by one, a sheen crosses, then the curtain lifts. About 2.4 s. */
const PIVOT = [1180, 20]; // the stem loop the bell hangs from, in logo units
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#351A05' },
  exit: 'lift',
  handoff: { at: 1.85, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      // the white disc their Instagram avatar sits on, popping up on the chocolate curtain (white on the white page after)
      const vb = c.vb, d = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      d.setAttribute('cx', vb[0] + vb[2] / 2); d.setAttribute('cy', vb[1] + vb[3] / 2); d.setAttribute('r', vb[2] * .56); d.setAttribute('fill', '#FEFEFE');
      d.style.transformBox = 'fill-box'; d.style.transformOrigin = '50% 50%';
      c.svg.insertBefore(d, c.svg.querySelector('.pr-part')); c.temp(d);
      c.animate(d, [{ scale: 0 }, { scale: 1.04, offset: .7 }, { scale: 1 }], { at: 0, dur: .45, ease: 'cubic-bezier(.2,.8,.3,1)' });
      c.animate(d, [{ opacity: 1 }, { opacity: 0 }], { at: 1.8, dur: .3 });
      return .45;
    } },
    { type: 'trace', target: 'outline', at: .12, dur: .6 },
    { type: 'fill', target: 'outline', at: .55, dur: .3 },
    { type: 'pop', target: 'berry', at: .3, dur: .45, from: .4, over: 1.08 },
    { type: 'pop', target: 'top', at: .42, dur: .4, from: 0, over: 1.15 },
    { type: 'pop', target: 'seeds', at: .55, dur: .3, stagger: .018, order: 'random', from: 0, over: 1.6 },
    { type: 'custom', at: .6, run(c) {
      // the dip: the chocolate comes up from below, clipped by its own shape so it reads as dipping
      c.pick('bell').forEach(x => {
        c.animate(x.g, [{ opacity: 0, translate: '0px 120px' }, { opacity: 1, translate: '0px -8px', offset: .7 }, { opacity: 1, translate: '0px 0px' }], { at: .6, dur: .5, ease: 'cubic-bezier(.3,.7,.2,1)' });
      });
      return 1.1;
    } },
    { type: 'custom', at: 1.05, run(c) {
      // the chime: the whole sign hangs from its stem loop and swings like a bell, then settles
      const vb = c.vb, ox = ((PIVOT[0] - vb[0]) / vb[2] * 100).toFixed(1), oy = ((PIVOT[1] - vb[1]) / vb[3] * 100).toFixed(1);
      c.svg.style.transformOrigin = ox + '% ' + oy + '%';
      const N = 16, ang = k => 5.5 * Math.exp(-3 * k) * Math.sin(k * Math.PI * 4.4), kf = [];
      for (let i = 0; i <= N; i++) kf.push({ rotate: (i === N ? 0 : ang(i / N)).toFixed(2) + 'deg', offset: i / N });
      c.animate(c.svg, kf, { at: 1.12, dur: 1.0, ease: 'linear' });
      // rings of sound off the bell's mouth
      const NS = 'http://www.w3.org/2000/svg';
      [0, .14, .28].forEach((d, i) => {
        const ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('cx', 1010); ring.setAttribute('cy', 700); ring.setAttribute('r', 60);
        ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', i === 1 ? '#EE2A12' : '#6B3613'); ring.setAttribute('stroke-width', 10);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = '50% 50%'; ring.style.opacity = 0;
        c.S.fx.appendChild(ring); c.temp(ring);
        c.animate(ring, [{ opacity: .9, scale: .4 }, { opacity: 0, scale: 4.2 }], { at: 1.1 + d, dur: .8, ease: 'cubic-bezier(.2,.7,.3,1)' });
      });
      return 2.0;
    } },
    { type: 'particles', from: [1000, 740], shape: 'dot', count: 14, color: ['#6B3613', '#351A05', '#EE2A12'], angle: 90, spread: 120, speed: 380, gravity: 900, size: 14, life: .9, at: 1.12, dur: .3, seed: 4 },
    { type: 'rise', target: 'word', at: .95, dur: .5, stagger: .045, order: 'x', dy: 90 },
    { type: 'sweep', at: 1.55, dur: .5 }
  ],
  onDone: () => setTimeout(heroThread, 0)
});

/* 2. hero thread: their post, answered */
async function heroThread() {
  if (heroStarted) return; heroStarted = true;
  const steps = $$('#heroMsgs [data-step]');
  const ava = $('.hero-thread .ava');
  if (RM()) { steps.forEach(s => s.classList.toggle('gone', s.classList.contains('typing'))); steps.forEach(s => s.classList.add('show')); playIn($('.hero-thread')); return; }
  await wait(100); steps[0].classList.add('show');
  await wait(450); steps[1].classList.add('show');
  await wait(350); steps[2].classList.add('show'); ring(ava);
  await wait(800); steps[2].classList.add('gone');
  steps[3].classList.add('show'); ring(ava); playIn($('.hero-thread'));
  await wait(550); steps[4].classList.add('show');
}
function ring(el) { if (!el || RM()) return; el.classList.remove('ring'); void el.offsetWidth; el.classList.add('ring'); }

/* videos play only while on screen (and never under reduced motion) */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; if (RM()) return;
  if (e.isIntersecting) { v.play && v.play().catch(() => {}); } else v.pause && v.pause();
}), { threshold: .25 });
function playIn(root) { $$('video', root).forEach(v => vio.observe(v)); }
playIn($('#menu'));

/* 3. the ask: tap a craving, the shop types back with its own reel */
const NOW = () => new Intl.DateTimeFormat('en-US', { timeZone: C.tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
const WD = () => new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'long' }).format(new Date());
const open = () => Hours.openNow(C.hours, C.tz, C.holidays);
const A = (label, href) => `<div class="act"><a class="btn btn-main" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a></div>`;
const REPLIES = [
  { id: 'warm', chip: 'Something warm', me: 'Something warm please',
    clip: 'cocoa', alt: 'Marshmallows torched on top of a hot chocolate in a Chocolate Chime cup',
    say: () => ['Toasted Marshmallow Hot Chocolate, torched marshmallows on top.', 'Also on the winter menu: Peppermint Mocha with peppermint cold foam, Pistachio White Chocolate Latte and the Oreo S\'mores Latte.'] },
  { id: 'drizzle', chip: 'Chocolate drizzle', me: 'I want chocolate drizzled on everything',
    clip: 'crepe', alt: 'A crepe with strawberries and chocolate drizzle on a plate',
    say: () => ['Then it\'s a crepe. Strawberries, chocolate drizzle, done on the plate in front of you.'] },
  { id: 'smores', chip: 'S\'mores', me: 'Anything s\'mores?',
    clip: 'smores', alt: 'Chocolate drizzled over a S\'mores Crepe on the griddle',
    say: () => ['New this winter: the S\'mores Crepe and the S\'mores Strawberry Cup.'] },
  { id: 'crunch', chip: 'Cinnamon Toast Crunch', me: 'Cinnamon Toast Crunch??',
    clip: 'crunch', alt: 'Cinnamon Toast Crunch crepes drizzled with caramel',
    say: () => ['Crepes, waffles and milkshakes, all with Cinnamon Toast Crunch. Come get your cinnamon fix.'] },
  { id: 'cold', chip: 'Something cold', me: 'Something cold',
    clip: 'smoothies', alt: 'A row of Chocolate Chime smoothies in branded cups',
    say: () => ['Smoothies, fresh and blended. Over 7 flavors to pick from, mango and strawberry included.'] },
  { id: 'deal', chip: 'Any deals?', me: 'Any deals going on?',
    say: () => {
      const d = WD();
      return ['Waffle Wednesday is permanent. Buy a waffle, get a free drink of your choice, every Wednesday.',
        d === 'Wednesday' ? 'And it\'s Wednesday today.' : 'Today\'s ' + d + ', so the next one is Wednesday.'];
    } },
  { id: 'open', chip: 'Are you open?', me: 'Are you open right now?',
    say: () => [open().text + '. We\'re at 1450 109th Ave NE in Blaine.' + A('Get directions', C.maps)] },
  { id: 'deliver', chip: 'Can you deliver?', me: 'Can you bring it to me?',
    say: () => ['We\'re on DoorDash. Order there and it comes to you.' + A('Order on DoorDash', C.orderUrl)] }
];
const list = $('#askMsgs'), chips = $('#chips'), askAva = $('.ask-phone .ava');
let busy = false;
function drawChips(stagger) {
  chips.innerHTML = REPLIES.map((r, i) => `<button type="button" class="chip${stagger ? ' pop' : ''}" style="--d:${(i * .05).toFixed(2)}s" data-id="${r.id}" aria-pressed="false">${esc(r.chip)}</button>`).join('')
    + `<button type="button" class="chip again${stagger ? ' pop' : ''}" style="--d:${(REPLIES.length * .05).toFixed(2)}s" data-again hidden>Start over</button>`;
}
function bubble(cls, html) {
  const li = document.createElement('li'); li.className = 'm ' + cls; li.innerHTML = html; list.appendChild(li);
  requestAnimationFrame(() => requestAnimationFrame(() => li.classList.add('show')));
  list.scrollTop = list.scrollHeight;
  return li;
}
async function ask(r, btn) {
  if (busy) return; busy = true;
  $$('.chip', chips).forEach(b => b.disabled = true);
  btn.setAttribute('aria-pressed', 'true');
  const me = bubble('me', `<p>${esc(r.me)}</p>`);
  await wait(450);
  me.insertAdjacentHTML('beforeend', '<small class="rcpt">Delivered</small>');
  const t = bubble('them typing', '<span></span><span></span><span></span>'); t.setAttribute('aria-hidden', 'true'); ring(askAva);
  await wait(950); t.remove();
  if (r.clip) {
    const m = bubble('them media', `<video src="media/clips/${r.clip}.mp4" poster="media/clips/${r.clip}.webp" muted loop playsinline preload="auto" aria-label="${esc(r.alt)}"></video>`);
    vio.observe($('video', m)); ring(askAva);
    await wait(600);
  }
  for (const s of r.say()) { bubble('them', `<p>${s.includes('class="act"') ? s.replace(/^([^<]*)/, m => esc(m)) : esc(s)}</p>`); ring(askAva); await wait(520); }
  list.scrollTop = list.scrollHeight;
  $$('.chip', chips).forEach(b => b.disabled = false);
  $('[data-again]', chips).hidden = false;
  busy = false;
}
chips.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  if (b.hasAttribute('data-again')) {
    $$('video', list).forEach(v => { vio.unobserve(v); v.pause(); });
    $$('.m', list).slice(1).forEach(n => n.remove()); drawChips(true); return;
  }
  const r = REPLIES.find(x => x.id === b.dataset.id); if (r) ask(r, b);
});
drawChips(false);
// the chips pop in when the phone comes on screen
new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { drawChips(!RM()); ring(askAva); io.disconnect(); } }), { threshold: .4 }).observe($('.ask-phone'));
const stamp = () => { const n = $('[data-now]'); if (n) n.textContent = 'Today ' + NOW(); };
stamp(); setInterval(stamp, 30000);

/* 4. Waffle Wednesday, live in Blaine time */
const wedNow = () => { const d = WD(); $('#wedNow').textContent = d === 'Wednesday' ? 'That\'s today.' : 'Next one: Wednesday.'; };
wedNow(); setInterval(wedNow, 60000);

/* 5. open now and the week, in their timezone */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span> <span>${d.text}</span></li>`).join('');

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
UI.rail($('#rail'), $('#dots'));

/* ElaSystems badge: in the footer on phones, between the first screen and the footer on desktop */
(function () {
  const place = () => {
    const b = $('.studio'), f = $('footer');
    if (!b || !f) return false;
    if (matchMedia('(max-width: 760px)').matches) { f.appendChild(b); b.classList.add('eb-foot'); return true; }
    b.classList.add('eb-anim');
    const sync = () => b.classList.toggle('eb-hide', scrollY < innerHeight * .6 || scrollY + innerHeight > document.documentElement.scrollHeight - 140);
    sync(); addEventListener('scroll', sync, { passive: true });
    return true;
  };
  if (!place()) addEventListener('load', place);
})();
