/* Submarine: SUB|CONSCIOUS. Pick a craving above the line and the real thing surfaces from under it. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let picked = null;   // declared before Sign.intro: onDone can fire straight away on a second visit
const chips = $('.chips'), card = $('#pick');

/* 1. the opening. Their logo is a sub drawn as bun, sauce, line, bun: the two buns close on the filling, the sauce wave and
   the line draw in, sesame seeds shake off the top bun, "Sub" then "marine" surface letter by letter, the rules draw out,
   SNACK pops in, a shine, then the logo drops into the hero while the cream card lifts away. */
const sign = $('#sign');
const close = (ctx, id, from, at) => ctx.pick(id).forEach(x => ctx.animate(x.g, [
  { opacity: 0, translate: `0px ${from}px` }, { opacity: 1, translate: `0px ${from * -.06}px`, offset: .7 }, { opacity: 1, translate: '0px 0px' }],
  { at, dur: .55, ease: 'cubic-bezier(.3,.8,.3,1)' }));
Sign.intro(sign, LOGO, {
  mount: { label: 'Submarine Snack', glow: false, strokeColor: '#D96314', strokeWidth: 5 },
  exit: 'lift',
  handoff: { at: 1.6, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(ctx, b) { close(ctx, 'bunTop', -260, b.at); close(ctx, 'bunBot', 260, b.at); return b.at + .55; } },
    { type: 'trace', target: ['sauce', 'layer'], at: .28, dur: .38, stagger: .06 },
    { type: 'fill', target: ['sauce', 'layer'], at: .56, dur: .22 },
    { type: 'particles', from: 'bunTop', shape: 'seed', count: 16, color: ['#B97A35', '#D9A15E', '#7A4E25'], at: .42, dur: .2, angle: -90, spread: 150, speed: 440, gravity: 1100, size: 22, life: .75 },
    { type: 'rise', target: 'sub', at: .55, dur: .48, stagger: .07, dy: 150 },
    { type: 'rise', target: 'marine', at: .74, dur: .46, stagger: .045, order: 'x', dy: 150 },
    { type: 'trace', target: 'rules', at: .98, dur: .36, stagger: .04 },
    { type: 'fill', target: 'rules', at: 1.24, dur: .2 },
    { type: 'pop', target: 'snack', at: 1.12, dur: .3, stagger: .05, from: 0, over: 1.3 },
    { type: 'sweep', at: 1.28, dur: .5 }
  ],
  onDone: () => { surfaceOnView(); }
});

/* 2. the line: chips above, the pick surfaces below */
chips.innerHTML = C.picks.map((p, i) => `<button class="chip" type="button" role="tab" id="chip-${p.id}" aria-controls="pick" aria-selected="false" data-i="${i}">${p.chip}</button>`).join('');
function fillCard(p) {
  const img = $('figure img', card); img.src = p.photo; img.alt = p.alt;
  $('h3', card).textContent = p.name;
  $('.what', card).textContent = p.line;
  $('blockquote p', card).textContent = '“' + p.quote + '”';
  $('blockquote a', card).href = 'https://www.instagram.com/p/' + p.src + '/';
  card.setAttribute('aria-labelledby', 'chip-' + p.id);
}
function choose(i, animate = true) {
  const p = C.picks[i]; if (picked === p) return;
  $$('.chip', chips).forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  picked = p;
  if (!animate || RM()) { fillCard(p); return; }
  card.classList.remove('surface'); card.classList.add('sink');
  setTimeout(() => { fillCard(p); card.classList.remove('sink'); void card.offsetWidth; card.classList.add('surface'); }, 240);
}
chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) choose(+b.dataset.i); });
chips.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const i = (C.picks.indexOf(picked) + (e.key === 'ArrowRight' ? 1 : -1) + C.picks.length) % C.picks.length;
  choose(i); $$('.chip', chips)[i].focus();
});
choose(0, false);
// the first pick comes up through the line the first time the section is seen
function surfaceOnView() {
  if (RM() || !('IntersectionObserver' in window)) return;
  card.style.opacity = '0';
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); card.style.opacity = ''; card.classList.add('surface'); } }, { threshold: .25 });
  io.observe($('.deep'));
}

/* 3. hand-offs: no public phone, so Instagram DM (copy the message inside the tap, the link opens the chat) */
const dm = text => { UI.toast(Order.copy(text) ? 'Message copied. Paste it in the chat.' : 'Opening our Instagram chat'); };
$$('[data-dm]').forEach(a => a.addEventListener('click', () => dm('Hi Submarine! I found you through your website.')));
$('[data-ask]').addEventListener('click', () => dm(`Hi Submarine! I saw "${picked.name}" on your website. Which branch is closest to me?`));

/* 4. branches */
$('.blist').innerHTML = C.branches.map(b => `<li><div><b>${b.name}</b><span>${b.note}</span></div><a href="${b.maps}" target="_blank" rel="noopener">Directions</a></li>`).join('');

/* 5. page machinery */
UI.rail($('.rail'), $('.dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
// smooth in-page jumps from JS only (CSS smooth scroll trips the QA lock check)
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 60, behavior: RM() ? 'auto' : 'smooth' });
}));
