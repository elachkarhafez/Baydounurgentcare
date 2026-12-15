const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* her yellow star sticker (from the Mukbanger reel cover), drawn and added as a part of the wordmark */
(() => {
  const cx = 380, cy = 398, R = 84, r = 38;
  const pts = Array.from({ length: 10 }, (_, i) => { const a = (-90 + 36 * i) * Math.PI / 180, k = i % 2 ? r : R; return (cx + k * Math.cos(a)).toFixed(1) + ' ' + (cy + k * Math.sin(a)).toFixed(1); });
  LOGO.parts.push({ id: 'star', d: 'M' + pts.join('L') + 'Z', fill: '#F5C242', bbox: [cx - R, cy - R, cx + R, cy + R], group: 'line1', area: 9000 });
})();

/* 1. opening: the letters bounce in one by one in her hair colours, the star spins in and throws confetti, EAT shines */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  exit: 'lift',
  handoff: { at: 1.9, dur: .55 },
  beats: [
    { type: 'trace', target: 'line0', at: 0, dur: .5, stagger: .05 },
    { type: 'pop', target: 'line0', at: .15, stagger: .07, from: .2, over: 1.25 },
    { type: 'fill', target: 'line0', at: .35, stagger: .05 },
    { type: 'rise', target: ['p8', 'p9', 'p10', 'p11'], at: .85, stagger: .08, dy: 70 },
    { type: 'fill', target: ['p8', 'p9', 'p10', 'p11'], at: .9, stagger: .06 },
    { type: 'pop', target: 'star', at: 1.15, from: 0, over: 1.5 },
    { type: 'fill', target: 'star', at: 1.15 },
    { type: 'particles', from: 'star', shape: 'star', count: 22, color: ['#EA333D', '#EB4F27', '#F5C242', '#DAF582', '#DE49A2', '#D92FB9'], at: 1.25, spread: 360, speed: 1.2 },
    { type: 'particles', from: 'line0', shape: 'dot', count: 18, color: ['#DAF582', '#DE49A2', '#F5C242'], at: .6, spread: 360 },
    { type: 'sweep', at: 1.5 }
  ]
});

/* 2. hero reel: the caption follows the cut (6 cuts of 2.4 s, in the order of media/hero.mp4) */
const STOPS = [['Pho Lucky', 'Detroit'], ['Nuts Now', 'Dearborn Hts'], ['Choco Mania Cafe', 'giant pastry'], ['Cookieee Boys', 'Christmas cookies'], ['COSM', 'Detroit'], ['Mukbanger', 'day in the life']];
const vid = $('#heroVid'), ticks = $$('.ticks i'), cap = $('.reel figcaption');
let cur = -1;
function onTime() {
  const i = Math.min(5, Math.floor((vid.currentTime || 0) / 2.4));
  if (i === cur) return; cur = i;
  $('#stopName').textContent = STOPS[i][0]; $('#stopCity').textContent = STOPS[i][1];
  cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap');
  ticks.forEach((t, k) => { t.className = k < i ? 'done' : k === i ? 'on' : ''; });
}
vid.addEventListener('timeupdate', onTime);
if (UI.RM) { vid.removeAttribute('autoplay'); vid.pause(); }
new IntersectionObserver(es => es.forEach(e => { if (UI.RM) return; e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(); })).observe(vid);

/* 3. search your city */
const R = C.reviews, norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const cities = [...new Set(R.flatMap(r => [r.city, r.also]).filter(Boolean))];
const foods = [...new Set(R.flatMap(r => r.cuisine))];
const st = { city: '', food: '', q: '' };
function chips(el, list, key, all) {
  const n = v => R.filter(r => key === 'city' ? (r.city === v || r.also === v) : r.cuisine.includes(v)).length;
  el.innerHTML = [`<button class="chip" type="button" data-v="" aria-pressed="true">${all}</button>`]
    .concat(list.map(v => `<button class="chip" type="button" data-v="${UI.esc(v)}" aria-pressed="false">${UI.esc(v)}<span class="n">${n(v)}</span></button>`)).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st[key] = b.dataset.v; el.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    render();
  });
}
chips($('#cityChips'), cities, 'city', 'Every city');
chips($('#foodChips'), foods, 'food', 'Anything');
$('#q').addEventListener('input', e => { st.q = norm(e.target.value.trim()); render(); });
function render() {
  const hits = R.filter(r => (!st.city || r.city === st.city || r.also === st.city) && (!st.food || r.cuisine.includes(st.food)) &&
    (!st.q || norm([r.place, r.city, r.also, r.got, r.note, r.cuisine.join(' '), r.ig].join(' ')).includes(st.q)));
  $('#count').textContent = hits.length ? `${hits.length} spot${hits.length > 1 ? 's' : ''} I've eaten at${st.city ? ' in ' + st.city : ''}` : '';
  $('#results').innerHTML = hits.map((r, i) => `<li class="card" style="--d:${i * .05}s">
    <img src="media/${r.post}.jpg" alt="Cover of my reel about ${UI.esc(r.place)}" width="76" height="100" loading="lazy">
    <div><h3>${UI.esc(r.place)}</h3>
      <div class="meta"><span class="tag c">${UI.esc(r.city ? r.city + (r.also ? ' + ' + r.also : '') : 'Metro Detroit area')}</span>${r.cuisine.map(c => `<span class="tag">${UI.esc(c)}</span>`).join('')}</div>
      <p class="got">${UI.esc(r.got)}</p><p class="note">${UI.esc(r.note)}</p>
      <a href="https://www.instagram.com/p/${r.post}/" target="_blank" rel="noopener">Watch the reel</a></div></li>`).join('');
  $('#empty').hidden = !!hits.length;
  const where = st.q || st.city || 'my city';
  $('#suggest').href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('A spot you should try') + '&body=' + encodeURIComponent(`Hi Isabelle! You should eat at ... in ${where}.\r\n\r\nWhat to order: `);
}
render();

/* 4. the feed rail: her six latest reels */
const FEED = [['Dg8WS86R0yW', 'Vietnamese food only, all day', 'Detroit'], ['Dg7sugIx_Ke', 'Metro Detroit’s biggest candy store', 'Nuts Now'], ['Dg5nmevxEgc', 'Christmas cookies + a skillet', 'Cookieee Boys'],
  ['Dg3DAS1RdNz', 'Giant beautiful pastry', 'Choco Mania Cafe'], ['Dg5TT9NxLrt', 'UFC night on the dome', 'COSM Detroit'], ['Dg2kT0lx73j', 'Mukbanger day in the life', 'BTS']];
$('#rail').innerHTML = FEED.map(([c, t, s]) => `<a class="tile" href="https://www.instagram.com/p/${c}/" target="_blank" rel="noopener"><img src="media/${c}.jpg" alt="" width="240" height="320" loading="lazy"><p><b>${t}</b>${s}</p></a>`).join('');
UI.rail($('#rail'), $('#railDots'));

/* 5. collab inquiry: a prefilled email to her management */
$('#inq').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), v = k => (f.get(k) || '').toString().trim();
  const miss = [['name', 'your name'], ['brand', 'the brand'], ['email', 'your email'], ['msg', 'a few words about it']].filter(([k]) => !v(k)).map(x => x[1]);
  if (v('email') && !/^\S+@\S+\.\S+$/.test(v('email'))) miss.push('a valid email');
  $('#err').textContent = miss.length ? 'Add ' + miss.join(', ') + '.' : '';
  if (miss.length) return;
  const body = [`Hi Isabelle,`, '', v('msg'), '', `Type: ${v('kind')}`, v('city') ? `City: ${v('city')}` : null, v('when') ? `Timing: ${v('when')}` : null, '', `${v('name')}`, `${v('brand')}`, `${v('email')}`].filter(x => x !== null).join('\r\n');
  location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(`Collab: ${v('brand')} x Isabelle Eats (${v('kind')})`) + '&body=' + encodeURIComponent(body);
  UI.toast('Opening your email app');
});

UI.bar($('.bar'), '#closer, footer, #work');
UI.reveal();
