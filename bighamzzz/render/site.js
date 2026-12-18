/* Bighamzzz Reviews: the page plays like his reels. Captions pop word by word in his lettering and colours. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: his name lands like a caption block. BIGHAMZZZ pops in letter by letter (the ZZZ snore in last),
   REVIEWS slams up in caption yellow, green caption sparks fly, a light sweep, then the block flies into the hero. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Bighamzzz Reviews', glow: false },
  exit: 'lift',
  handoff: { at: 1.95, dur: .5 },
  beats: [
    { type: 'pop', target: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'], at: 0, dur: .32, stagger: .07, from: .2, over: 1.18 },
    { type: 'rise', target: 'zzz', at: .45, dur: .35, stagger: .1, dy: -60 },
    { type: 'particles', from: 'zzz', shape: 'dot', count: 10, color: ['#FFFFFF'], angle: -60, spread: 30, speed: 220, gravity: -40, size: 10, life: .7, at: .7 },
    { type: 'rise', target: 'rev', at: .85, dur: .34, stagger: .05, dy: 120 },
    { type: 'particles', from: 'rev', shape: 'spark', count: 22, color: ['#00FF00', '#FEFF01', '#FFFFFF'], spread: 360, speed: 420, gravity: 300, size: 14, life: .8, at: 1.15 },
    { type: 'sweep', at: 1.4 }
  ]
});

/* 2. hero reel: ticks per cut, the spot name pops at each cut, tap to pause */
const v = $('#heroVid'), tag = $('#cutTag'), ticks = $('.ticks');
const cuts = C.cuts.map(c => c[0]);
ticks.innerHTML = cuts.map(() => '<i><b></b></i>').join('');
const bars = $$('b', ticks);
let lastCut = -1;
function heroTick() {
  if (v.duration) {
    const t = v.currentTime, n = cuts.length;
    let k = 0; for (let i = 0; i < n; i++) if (t >= cuts[i]) k = i;
    const end = k < n - 1 ? cuts[k + 1] : v.duration;
    bars.forEach((b, i) => b.style.width = i < k ? '100%' : i > k ? '0' : Math.min(100, (t - cuts[k]) / (end - cuts[k]) * 100) + '%');
    if (k !== lastCut) {
      const name = C.cuts[k][1];
      if (lastCut < 0 || C.cuts[lastCut][1] !== name || k === 0) {
        tag.textContent = name; tag.classList.remove('pop'); void tag.offsetWidth; if (!RM()) tag.classList.add('pop');
      }
      lastCut = k;
    }
  }
  requestAnimationFrame(heroTick);
}
requestAnimationFrame(heroTick);
if (RM()) { v.removeAttribute('autoplay'); v.pause(); }
const vb = $('#vidBtn');
const setBtn = () => { vb.textContent = v.paused ? '▶' : 'II'; vb.setAttribute('aria-label', v.paused ? 'Play the clips' : 'Pause the clips'); };
vb.addEventListener('click', () => { v.paused ? v.play() : v.pause(); });
v.addEventListener('play', setBtn); v.addEventListener('pause', setBtn); setBtn();
new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) v.pause(); else if (!RM() && v.dataset.user !== 'off') v.play().catch(() => {}); })).observe(v);
vb.addEventListener('click', () => { v.dataset.user = v.paused ? 'off' : 'on'; });

/* 3. caption lines: split into words, pop one by one when they enter */
$$('[data-words]').forEach(p => {
  let i = 0;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; f.appendChild(s);
      });
      c.replaceWith(f);
    } else walk(c);
  });
  walk(p);
});
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .5 });
$$('[data-words]').forEach(p => io.observe(p));

/* 4. the spots rail + sheet */
const ig = h => 'https://www.instagram.com/' + h + '/';
$('#rail').innerHTML = C.spots.map((s, i) => `
  <button class="spot" type="button" data-i="${i}" data-reveal style="--d:${i * .06}s">
    <span class="ph"><img src="media/spots/${s.id}.jpg" alt="${esc(s.place)} reel cover" loading="lazy" width="600" height="1066" style="object-position:${s.pos}">${s.video ? '<span class="play">▶ Clip</span>' : ''}</span>
    <span class="bd"><span class="kind">${esc(s.tag)}${s.where ? ' · ' + esc(s.where) : ''}</span><h3>${esc(s.place)}</h3><q>${esc(s.quote)}</q></span>
  </button>`).join('');
UI.rail($('#rail'), $('#dots'));
const sh = UI.sheet($('#sheet'), { onClose: () => { const x = $('#sheet video'); x && x.pause(); } });
$('#rail').addEventListener('click', e => {
  const b = e.target.closest('.spot'); if (!b) return;
  const s = C.spots[+b.dataset.i];
  $('#sheet-h').textContent = s.place;
  $('#sheet-body').innerHTML = `
    ${s.video ? `<video class="sv" src="media/spots/${s.id}.mp4" poster="media/spots/${s.id}.jpg" muted playsinline loop ${RM() ? 'controls' : 'autoplay'} aria-label="12 seconds of the ${esc(s.place)} reel"></video>`
              : `<img class="simg" src="media/spots/${s.id}.jpg" alt="${esc(s.place)} reel cover">`}
    <div class="sbody">
      <p class="by">${s.by ? 'Posted by @' + esc(s.by) + ', featuring me' : 'From my post'}${s.video ? '. Sound is on Instagram.' : ''}</p>
      <p class="full">${esc(s.caption)}</p>
      <div class="tags">${s.with.map(h => `<a href="${ig(h)}" target="_blank" rel="noopener">@${esc(h)}</a>`).join('')}</div>
      <a class="cta" href="https://www.instagram.com/${s.video ? 'reel' : 'p'}/${s.id}/" target="_blank" rel="noopener">Watch it on Instagram</a>
    </div>`;
  sh.open(b);
});

/* 5. the signature: your spot in my captions, then a prefilled email */
const prev = $('#capPrev'), spotIn = $('#spot');
let capTimer = [];
const LINES = () => [
  [['WHAT', ''], ['UP', ''], ['EVERYBODY', 'g']],
  [["WE'RE", ''], ['CHECKING', ''], ['OUT', '']],
  ((spotIn.value.trim() || 'YOUR SPOT').toUpperCase().split(/\s+/).slice(0, 5)).map(w => [w, 'g'])
];
function playCaps() {
  capTimer.forEach(clearTimeout); capTimer = [];
  const lines = LINES();
  const show = l => { prev.innerHTML = l.map((w, i) => `<span class="w${w[1] ? ' ' + w[1] : ''}" style="animation-delay:${RM() ? 0 : i * 120}ms">${esc(w[0])}</span>`).join(' '); };
  if (RM()) { show([...lines[1], ...lines[2]]); return; }
  lines.forEach((l, i) => capTimer.push(setTimeout(() => show(l), i * 1100)));
}
let typeT;
spotIn.addEventListener('input', () => { clearTimeout(typeT); typeT = setTimeout(playCaps, 450); });
$('#replay').addEventListener('click', playCaps);
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { playCaps(); o.disconnect(); } }), { threshold: .4 }).observe($('.preview'));

const mailto = (subject, lines) => 'mailto:' + C.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
$('#pitch').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), spot = (f.get('spot') || '').trim();
  if (!spot) { $('#err').textContent = 'Put your spot\'s name in first.'; spotIn.focus(); return; }
  $('#err').textContent = '';
  const body = [
    'Hey Hamzzz, business inquiry from your website.', '',
    'Spot: ' + spot,
    'What it is: ' + f.get('kind'),
    f.get('city') ? 'Where: ' + f.get('city') : '',
    f.get('try') ? 'What you should try: ' + f.get('try') : '',
    f.get('me') ? 'Me: ' + f.get('me') : '', ''
  ].filter((l, i, a) => l || a[i - 1]);
  location.href = mailto('Collab: ' + spot, body);
});
$('#mailClose').href = mailto('Got a spot for you', ['Hey Hamzzz,', '', 'You need to try: ', '']);

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
