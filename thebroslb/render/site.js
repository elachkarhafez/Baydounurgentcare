/* The Bros: the page is their card set. They name every burger like a player (The O.G., The All-Star, The G.O.A.T.,
   The new kid, The Outlaw) and wear a baseball script on their chest, so the menu is a deck of player cards you flip,
   and the crew gets its own cards too (the originals in Mar Mikhael, the clones in Naccache). */
const { Sign, Order, Menu, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const state = { team: 'chicken', dealt: false };
const money = v => '$' + (+v).toFixed(2);
const BYID = Object.fromEntries(C.roster.map(r => [r.id, r]));
/* what the card front calls the player's position: the first thing in their own description */
const position = r => {
  let d = r.desc.includes(':') ? r.desc.split(':')[1] : r.desc;
  d = d.split(',')[0].replace(/\s*\(.*?\)/g, '').trim();
  return d.charAt(0).toUpperCase() + d.slice(1);
};
const SWOOSH = '<svg viewBox="0 0 240 70" aria-hidden="true"><path d="M2 66C60 38 150 14 238 4c-74 16-150 38-214 64z" fill="#ffcb05"/><path d="M14 58C70 36 150 16 230 6" stroke="#fff" stroke-width="1.5" fill="none" opacity=".5"/></svg>';

/* 1. the opening: the white sticker pops, the blue badge draws its ring and fills, then the script writes itself
   letter by letter the way it's stitched on their shirts, the tail swoops out, stars fly off the badge, the whole
   badge gives a little kick (Where We Kick It), a light sweeps, and it settles into the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'The Bros, Burgers, Wings, Fries', glow: false, strokeWidth: .9 },
  exit: 'split',
  handoff: { at: 1.58, dur: .45 },
  beats: [
    { type: 'pop', target: 'sticker', at: 0, dur: .4, from: .6, over: 1.06 },
    { type: 'trace', target: 'badge', at: .05, dur: .5 },
    { type: 'fill', target: 'badge', at: .38, dur: .22 },
    { type: 'trace', target: 'word', order: 'x', at: .42, dur: .4, stagger: .11 },
    { type: 'fill', target: 'word', order: 'x', at: .7, dur: .2, stagger: .07 },
    { type: 'particles', from: 'badge', shape: 'star', count: 14, color: ['#ffcb05', '#ffffff'], spread: 360, speed: 230, gravity: 120, size: 9, life: .75, at: 1.0, dur: .2, seed: 11 },
    { type: 'custom', at: 1.0, run: (c, b) => {
      c.animate(c.svg, [{ rotate: '0deg', scale: 1 }, { rotate: '-7deg', scale: 1.06, offset: .35 }, { rotate: '3deg', scale: 1, offset: .7 }, { rotate: '0deg', scale: 1 }],
        { at: b.at, dur: .5, ease: 'cubic-bezier(.3,.7,.3,1)' });
      return b.at + .5;
    } },
    { type: 'sweep', at: 1.2, dur: .36 }
  ],
  onDone: () => { state.done = true; if (state.handReady) deal(); }
});

/* 2. the bag: pick the branch first, its number takes the WhatsApp and the call */
const channels = { whatsapp: C.branches[0].phone, tel: C.branches[0].phone };
const STEPS = [
  { id: 'details', title: 'Which branch?', fields: [
    { name: 'branch', label: 'Branch', type: 'choice', options: C.branches.map(b => b.name), required: true },
    { name: 'name', label: 'Your name', required: true, autocomplete: 'given-name' },
    { name: 'how', label: 'How', type: 'choice', options: ['Pickup', 'Ask about delivery'], required: true }] },
  { id: 'note', title: 'Anything else', fields: [
    { name: 'time', label: 'When', type: 'choice', options: ['As soon as it is ready', 'Later today'] },
    { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true },
    { name: 'note', label: 'Note (wing sauce, no pickles, extras)', msgLabel: 'Note', type: 'textarea' }] },
  { id: 'review', title: 'Send it', review: true }];
const order = Order.create({
  key: 'thebroslb', name: C.name, currency: C.currency, items: C.roster.concat(C.bench), channels, steps: STEPS,
  greeting: 'Hi The Bros! Order from your website:'
});
const pickBranch = () => { const b = C.branches.find(x => x.name === order.values.branch) || C.branches[0]; channels.whatsapp = b.phone; channels.tel = b.phone; };
pickBranch();
order.on('field', d => { if (d.name === 'branch') pickBranch(); });
Order.ui(order, { channels: ['wa', 'tel'], labels: { wa: 'Send on WhatsApp', tel: 'Call the branch instead' } });
const bagBtn = () => (matchMedia('(min-width:700px)').matches ? $('.nav [data-bag]') : $('.bar [data-bag]'));

/* 3. the deck: one team at a time, tap a card to flip it */
const deck = $('#deck'), teams = $('.teams'), dots = $('#deck-dots');
teams.innerHTML = C.teams.map(([k, t]) => `<button type="button" class="team" role="tab" data-team="${k}" aria-controls="deck">${t}</button>`).join('');
function card(r, i, team) {
  return `<article class="card" data-id="${r.id}"><div class="card-in">
    <div class="face front">
      <div class="ftop"><small>${esc(team)}</small><span class="no">${String(i + 1).padStart(2, '0')}</span></div>
      <div class="fmid"><span class="ghost" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${SWOOSH}<p class="fname">${esc(r.name)}</p></div>
      <div class="fbot"><span>${esc(position(r))}<b class="pchip">${esc(money(r.price))}</b></span><img src="media/logo.svg" alt="" width="44" height="33"></div>
      <button type="button" class="hit" aria-label="Flip ${esc(r.name)}, ${esc(money(r.price))}"></button>
    </div>
    <div class="face back" aria-hidden="true">
      <h3>${esc(r.name)}</h3>
      <p class="what">What's on it</p>
      <p>${esc(r.desc)}</p>
      <p class="price">${esc(money(r.price))}</p>
      <div class="acts"><button type="button" class="add" tabindex="-1">Add to order</button><button type="button" class="unflip" tabindex="-1" aria-label="Flip back">Flip</button></div>
    </div>
  </div></article>`;
}
function showTeam(k, focusId) {
  state.team = k;
  const team = C.teams.find(t => t[0] === k)[1], L = C.roster.filter(r => r.cat === k);
  $$('.team', teams).forEach(b => { const on = b.dataset.team === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  deck.innerHTML = L.map((r, i) => card(r, i, team)).join('');
  deck.scrollLeft = 0;
  $('.count').textContent = `${L.length} on the ${team.toLowerCase()} team, from ${money(Math.min(...L.map(r => r.price)))} to ${money(Math.max(...L.map(r => r.price)))}`;
  dots.innerHTML = L.map(() => '<i></i>').join('');
  paintDots();
  if (!UI.RM()) $$('.card', deck).slice(0, 4).forEach((c, i) => c.animate([{ opacity: 0, translate: '24px 0', rotate: '3deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { duration: 420, delay: i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  if (focusId) { const c = $(`.card[data-id="${focusId}"]`, deck); if (c) { deck.scrollLeft = c.offsetLeft - deck.firstElementChild.offsetLeft; setTimeout(() => flip(c, true), 450); } }
}
function flip(c, on) {
  on = on == null ? !c.classList.contains('flipped') : on;
  c.classList.toggle('flipped', on);
  $('.back', c).setAttribute('aria-hidden', !on);
  $$('.back button', c).forEach(b => b.tabIndex = on ? 0 : -1);
  $('.hit', c).tabIndex = on ? -1 : 0;
  if (on) $('.add', c).focus({ preventScroll: true }); else $('.hit', c).focus({ preventScroll: true });
}
deck.addEventListener('click', e => {
  const c = e.target.closest('.card'); if (!c) return;
  if (e.target.closest('.hit') || e.target.closest('.unflip')) return flip(c);
  const a = e.target.closest('.add');
  if (a) { const r = BYID[c.dataset.id]; order.add(r); order.fly(a, bagBtn()); UI.toast(r.name + ' is in your order'); }
});
teams.addEventListener('click', e => { const b = e.target.closest('[data-team]'); if (b) showTeam(b.dataset.team); });
teams.addEventListener('keydown', e => {
  const bs = $$('.team', teams), i = bs.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key];
  if (j === undefined || i < 0) return; e.preventDefault(); const b = bs[(j + bs.length) % bs.length]; b.focus(); showTeam(b.dataset.team);
});
function paintDots() {
  const cs = deck.children; if (!cs.length) return;
  const w = cs[0].offsetWidth + 14, i = deck.scrollLeft >= deck.scrollWidth - deck.clientWidth - 2 ? cs.length - 1 : Math.round(deck.scrollLeft / w);
  [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
  dots.hidden = deck.scrollWidth <= deck.clientWidth + 2;
}
deck.addEventListener('scroll', () => requestAnimationFrame(paintDots), { passive: true });
addEventListener('resize', paintDots);
showTeam('chicken');

/* 4. the hero hand: three of the line-up dealt off the deck when the opening hands over */
const HAND = ['chicken-the-o-g', 'chicken-the-all-star', 'smashed-the-g-o-a-t'];
const hand = $('#hand');
hand.innerHTML = HAND.map(id => BYID[id]).filter(Boolean).map((r, i) =>
  `<button type="button" class="mini" data-id="${r.id}" data-team="${r.cat}" style="right:${i * 27}%;z-index:${3 - i}" aria-label="See ${esc(r.name)} in the line-up">
    <small>${esc(C.teams.find(t => t[0] === r.cat)[1])}</small><strong>${esc(r.name)}</strong><em>${esc(money(r.price))}</em></button>`).join('');
const FAN = [8, -4, -14];
$$('.mini', hand).forEach((m, i) => { m.style.rotate = FAN[i] + 'deg'; });
state.handReady = true;
function deal() {
  if (state.dealt) return; state.dealt = true;
  if (UI.RM()) return;
  $$('.mini', hand).forEach((m, i) => m.animate([
    { opacity: 0, translate: '-120px 40px', rotate: '-30deg' }, { opacity: 1, translate: '0 0', rotate: FAN[i] + 'deg' }
  ], { duration: 560, delay: 120 + i * 110, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards' }));
}
if (state.done) deal();
hand.addEventListener('click', e => {
  const m = e.target.closest('.mini'); if (!m) return;
  const top = $('#roster').getBoundingClientRect().top + scrollY - 56;
  scrollTo({ top, behavior: UI.RM() ? 'auto' : 'smooth' });
  showTeam(m.dataset.team, m.dataset.id);
});

/* 5. the rest of the menu */
Menu.create($('#menu'), {
  items: C.bench, cats: C.cats, money: order.money, label: 'Wings, fries and the rest', addLabel: 'Add to order',
  onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn()); UI.toast(o.qty + ' x ' + item.name + ' in your order'); }
});

/* 6. branches and open now, in Beirut time */
$('#branches').innerHTML = C.branches.map(b => `<article class="branch" data-reveal>
  <img src="${b.photo}" alt="${esc(b.alt)}" width="300" height="300" loading="lazy">
  <div><h3>${esc(b.name)}</h3><p class="tag">${esc(b.tag)}</p><p class="ph">${esc(b.phoneLabel)}</p>
  <div class="links"><a class="btn btn-y" href="tel:${b.phone}">Call</a><a class="btn btn-o" href="https://wa.me/${b.phone.replace(/\D/g, '')}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-o" href="${b.maps}" target="_blank" rel="noopener">Map</a></div></div></article>`).join('');
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* 7. page machinery; in-page links scroll smoothly from JS only */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); scrollTo({ top: t === document.body ? 0 : t.getBoundingClientRect().top + scrollY - 56, behavior: UI.RM() ? 'auto' : 'smooth' });
}));
UI.rail($('#crew-rail'), $('#crew-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
