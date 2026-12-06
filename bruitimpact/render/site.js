/* Bruit. The page is a signal coming out of static: bruit is French for noise, and every case they post ends as a stack of view counts. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, D = document, H = D.documentElement;
const LOGO = /*PARTS*/;
const RM = UI.RM();
const COL = { yellow: '#F1C226', purple: '#6E29A3', red: '#B5403F', red2: '#B42519', blue: '#5282BF', white: '#FCFCFC' };

/* every number below is read off Bruit's own posts: the tiles they stack on each case reel */
const CASES = [
  { id: 'arcades', who: '@lesgrandesarcades', post: 'Dez2_MOxAHk', clip: 'arcades', col: COL.red, kind: 'Restaurant',
    tiles: [['721K', 721000], ['123K', 123000], ['65.9K', 65900], ['457K', 457000], ['112K', 112000], ['46.6K', 46600]],
    about: 'A restaurant under stone arches. The reel opens at the table and stacks six of their reels on top, each with the count Instagram shows.' },
  { id: 'emjo', who: '@emjoautoparts', post: 'De77qFNtiyC', clip: 'emjo', col: COL.red2, kind: 'Auto parts shop',
    tiles: [['250K', 250000], ['160K', 160000], ['117K', 117000], ['254K', 254000], ['133K', 133000], ['86.2K', 86200]],
    about: 'An auto parts shop packed to the ceiling. The owner talks to camera over a stack of “videos اللي طلعوا”, the videos that went out.' },
  { id: 'heroes', who: '@heroestrading.co', post: 'Deub25rxcld', clip: 'heroes', col: COL.blue, kind: 'Shop',
    tiles: [['76.6K', 76600], ['61.5K', 61500], ['67.2K', 67200], ['141K', 141000], ['81.6K', 81600], ['63.5K', 63500]],
    about: 'A shop owner behind his counter, with six of the store’s reels and their counts stacked on top.' }
];
CASES.forEach(c => { c.sum = c.tiles.reduce((s, t) => s + t[1], 0); });
const TOTAL = CASES.reduce((s, c) => s + c.sum, 0);

/* their own page: captions are theirs, views are what the public embed showed in December 2026 */
const REELS = [
  { clip: 'skit', code: 'DfSZXHNRoI5', views: 14460, title: '$1,950,000 vs $170', cap: '🐧' },
  { clip: 'poubelle', code: 'DTfyxshDBvy', views: 5724, title: 'À la poubelle', cap: 'What’s your biggest ‘À la poubelle’? Drop it in the comments.' },
  { clip: 'boat', code: 'DWMd6qADX7X', views: 3732, title: 'Out on the water', cap: 'Never contact us if you don’t wanna go full.' },
  { clip: 'bosphorus', code: 'DVEsBg9DPCH', views: 2864, title: 'A night by the bridge', cap: 'Go Big Or Go Home!' },
  { clip: 'tree', code: 'DTcz2EWjDG1', views: 2375, title: 'Some discoveries', cap: 'Some discoveries change everything.' },
  { clip: 'agree', code: 'DTnl321DFG2', views: 1778, title: 'Do you agree?', cap: 'Do you agree?' },
  { clip: 'fitness', code: 'DGf6Z6RtUiy', views: 662, title: 'Bruit x Fitness Movement', cap: 'A launch reel for a gym.' }
];

const fmt = n => n.toLocaleString('en-US');
const fmtK = v => v >= 100000 ? Math.round(v / 1000) + 'K' : v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(Math.round(v));
const ig = code => 'https://www.instagram.com/p/' + code + '/';

/* one noise texture for the opening, the channel change and the loud band */
const NOISE = (() => {
  const c = D.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return 'url(' + c.toDataURL('image/png') + ')';
})();
$$('.static,.loud-noise').forEach(n => { n.style.backgroundImage = NOISE; });

function jag(n, h, amp, seed) {
  let s = seed || 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let d = 'M0 ' + h / 2;
  for (let i = 1; i <= n; i++) d += 'L' + (i * 400 / n).toFixed(1) + ' ' + (h / 2 + (r() - .5) * amp * (i % 2 ? 1 : -1)).toFixed(1);
  return d;
}
$('.wave path').setAttribute('d', jag(90, 40, 34, 5));
$('.loud-wave path').setAttribute('d', jag(120, 60, 56, 9));
$('.bf-noise').setAttribute('d', jag(60, 24, 20, 11).replace(/(\d+\.?\d*) (\d+\.?\d*)/g, (m, a, b) => (a * .75).toFixed(1) + ' ' + b));

/* 1. the opening: static and view counters, a waveform flattens to a line, the letters trace in, the period drops as the hard beat,
   the i-dot flicks through the colours it wears for clients, then the mark flies into the nav */
const sign = $('#sign');
const pt = id => LOGO.parts.find(p => p.id === id).bbox;
Sign.intro(sign, LOGO, {
  mount: { label: 'Bruit.', glow: false, strokeColor: COL.white },
  exit: 'split',
  handoff: { at: 1.85, dur: .45 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const lay = D.createElement('div'); lay.className = 'i-noise'; lay.setAttribute('aria-hidden', 'true');
      lay.innerHTML = '<div class="i-snow"></div><svg class="i-wave" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="' + jag(70, 100, 92, 17) + '"/></svg><div class="i-flash"></div>';
      lay.firstChild.style.backgroundImage = NOISE;
      D.body.appendChild(lay); c.temp(lay);
      const snow = lay.children[0], wave = lay.children[1], flash = lay.children[2];
      c.animate(snow, [{ backgroundPosition: '0px 0px' }, { backgroundPosition: '-1300px 640px' }], { at: 0, dur: 1.4, ease: 'steps(28)' });
      c.animate(snow, [{ opacity: .5 }, { opacity: .42, offset: .55 }, { opacity: 0 }], { at: 0, dur: 1.1, ease: 'ease-in' });
      c.animate(wave, [{ scale: '1 1', opacity: .75 }, { scale: '1 .5', opacity: .75, offset: .45 }, { scale: '1 .01', opacity: 0 }], { at: .25, dur: .7, ease: 'cubic-bezier(.6,0,.3,1)' });
      c.animate(flash, [{ opacity: 0 }, { opacity: .22, offset: .15 }, { opacity: 0 }], { at: 1.3, dur: .34 });
      const all = CASES.flatMap(k => k.tiles.map(t => t[0])), W = innerWidth, Hh = innerHeight;
      let s = 21; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      all.forEach((label, k) => {
        const chip = D.createElement('div'); chip.className = 'i-chip';
        chip.innerHTML = '<i></i><b>' + label + '</b>';
        const x = 8 + r() * (W - 110), y = 60 + r() * (Hh - 160);
        chip.style.left = x + 'px'; chip.style.top = y + 'px';
        lay.appendChild(chip);
        const t0 = r() * .35;
        c.animate(chip.lastChild, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .2, offset: .3 }, { opacity: 1, offset: .45 }, { opacity: .6, offset: .7 }, { opacity: 1 }], { at: t0, dur: .5, ease: 'linear' });
        c.animate(chip.firstChild, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1 }], { at: t0, dur: .5, ease: 'linear' });
        c.animate(chip, [{ translate: '0px 0px', scale: 1, opacity: 1 }, { translate: (W / 2 - x - 40).toFixed(0) + 'px ' + (Hh / 2 - y - 14).toFixed(0) + 'px', scale: .15, opacity: 0 }], { at: .6 + k * .014, dur: .34, ease: 'cubic-bezier(.6,0,.9,.4)' });
      });
      return 1.4;
    } },
    { type: 'trace', target: 'word', at: .42, dur: .5, stagger: .05, order: 'x' },
    { type: 'fill', target: 'word', at: .84, dur: .3, stagger: .045, order: 'x' },
    { type: 'custom', at: .9, run(c) {
      c.pick('word').forEach((x, k) => c.animate(x.g, [{ scale: 1 }, { scale: 1.09, offset: .35 }, { scale: 1 }], { at: .9 + k * .045, dur: .28 }));
      return 1.3;
    } },
    { type: 'custom', at: 1.12, run(c) {
      const P = c.S.parts.period, b = pt('period'), up = -(c.vb[3] * 1.2);
      c.animate(P.g, [{ opacity: 0, translate: '0px ' + up + 'px' }, { opacity: 1, translate: '0px ' + (up * .8) + 'px', offset: .2 }, { opacity: 1, translate: '0px 0px' }], { at: 1.12, dur: .2, ease: 'cubic-bezier(.55,0,1,.45)' });
      c.animate(P.g, [{ scale: '1 1' }, { scale: '1.4 .55', offset: .3 }, { scale: '.92 1.08', offset: .65 }, { scale: '1 1' }], { at: 1.32, dur: .3 });
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      [0, .09].forEach((d, k) => {
        const ring = D.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', 44);
        ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', COL.white); ring.setAttribute('stroke-width', k ? 4 : 10);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
        c.S.fx.appendChild(ring); c.temp(ring);
        c.animate(ring, [{ scale: .4, opacity: 0 }, { scale: .6, opacity: 1, offset: .05 }, { scale: k ? 11 : 7, opacity: 0 }], { at: 1.32 + d, dur: .62, ease: 'cubic-bezier(.1,.7,.3,1)' });
      });
      c.animate(c.svg, [{ translate: '0px 0px' }, { translate: '7px -4px' }, { translate: '-6px 3px' }, { translate: '3px 1px' }, { translate: '0px 0px' }], { at: 1.32, dur: .24, ease: 'linear' });
      return 1.95;
    } },
    { type: 'custom', at: 1.46, run(c) {
      const Dt = c.S.parts.dot, seq = [COL.yellow, COL.purple, COL.red, COL.blue, COL.white];
      c.animate(Dt.g, [{ opacity: 0, scale: 0 }, { opacity: 1, scale: 1.4, offset: .55 }, { opacity: 1, scale: 1 }], { at: 1.46, dur: .3, ease: 'cubic-bezier(.2,.9,.3,1.2)' });
      const kf = []; seq.forEach((f, k) => { kf.push({ fill: f, offset: k / seq.length }); kf.push({ fill: f, offset: Math.min(1, (k + 1) / seq.length - .001) }); });
      kf[kf.length - 1].offset = 1;
      c.animate(Dt.core, kf, { at: 1.46, dur: .5, ease: 'linear' });
      return 1.96;
    } },
    { type: 'particles', from: 'dot', shape: 'dot', count: 14, color: [COL.yellow, COL.purple, COL.red, COL.blue], at: 1.5, dur: .15, life: .55 },
    { type: 'sweep', at: 1.62, dur: .42 }
  ],
  onDone: () => setTimeout(afterIntro, 0)
});

function setDot(col) {
  H.style.setProperty('--dot', col);
  const d = sign.__sign && sign.__sign.parts.dot;
  if (d) d.core.style.fill = col === COL.white ? '' : col;
}

/* 2. the hero: their collage layout, live. The reel plays in the middle, the counts tally on the tiles, and changing case is a channel change */
const screen = $('.screen'), sv = $('.scr-v'), tilesEl = $$('.collage .tile'), capWho = $('.cap-who'), capSum = $('.cap-sum'), chan = $('.chan b');
let hi = 0, heroTimer = 0, heroVis = true, started = false;
function countTo(el, val, label, dur) {
  if (RM) { el.textContent = label; return; }
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = p < 1 ? fmtK(val * e) : label; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function paintTiles(els, cs) {
  els.forEach((t, k) => {
    const [label, val] = cs.tiles[k];
    t.style.backgroundImage = 'url(media/t/' + cs.clip + '-' + k + '.webp)';
    t.classList.remove('pop'); void t.offsetWidth; t.style.animationDelay = (k * .07) + 's'; t.classList.add('pop');
    countTo(t.lastChild, val, label, 900 + k * 70);
  });
}
function showCase(i, quiet) {
  hi = (i + CASES.length) % CASES.length; const cs = CASES[hi];
  if (!quiet && !RM) { screen.classList.remove('tuning'); void screen.offsetWidth; screen.classList.add('tuning'); }
  setTimeout(() => {
    sv.poster = 'media/v/' + cs.clip + '.webp';
    sv.src = 'media/v/' + cs.clip + '.mp4';
    if (heroVis && !RM) sv.play().catch(() => { });
    paintTiles(tilesEl, cs);
    capWho.textContent = cs.who;
    capSum.textContent = fmt(cs.sum) + ' views across the six reels in this post';
    chan.textContent = '0' + (hi + 1);
    setDot(cs.col);
  }, quiet || RM ? 0 : 120);
}
tilesEl.forEach((t, k) => { t.style.backgroundImage = 'url(media/t/arcades-' + k + '.webp)'; t.lastChild.textContent = CASES[0].tiles[k][0]; });
function heroLoop() { clearTimeout(heroTimer); if (RM) return; heroTimer = setTimeout(() => { if (heroVis && !D.hidden && !sheetOpen) showCase(hi + 1); heroLoop(); }, 6500); }
screen.addEventListener('click', () => { showCase(hi + 1); heroLoop(); });
screen.setAttribute('role', 'button'); screen.tabIndex = 0; screen.setAttribute('aria-label', 'Next case');
screen.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); screen.click(); } });
new IntersectionObserver(es => { heroVis = es[0].isIntersecting; if (heroVis && started && !RM) sv.play().catch(() => { }); else sv.pause(); }).observe(screen);

function afterIntro() {
  if (started) return; started = true;
  showCase(0, true); heroLoop();
  if (!RM) setTimeout(() => $('.wave').animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }], { duration: 1600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }), 400);
}

/* 3. the count: one bar per reel, grouped by client, the total tallies when it comes into view */
const bars = $('.bars'), read = $('[data-read]'), readSub = $('[data-read-sub]'), MAX = 721000;
bars.innerHTML = CASES.map((cs, ci) => '<div class="grp" role="presentation">' + cs.tiles.map((t, k) =>
  `<button type="button" class="vb" role="listitem" data-c="${ci}" data-k="${k}" style="--c:${cs.col};--h:${(t[1] / MAX * 100).toFixed(1)}%;--d:${(ci * 6 + k) * .05}s" aria-label="${t[0]} views, reel ${k + 1} of 6 in the ${cs.who} post"><span></span></button>`).join('') + '</div>').join('');
function readBar(b) {
  $$('.vb.on', bars).forEach(x => x.classList.remove('on'));
  if (!b) { bars.classList.remove('focus'); read.textContent = 'Tap or hover a bar'; readSub.textContent = 'Each bar is one reel.'; return; }
  const cs = CASES[b.dataset.c], t = cs.tiles[b.dataset.k];
  bars.classList.add('focus'); b.classList.add('on');
  read.textContent = t[0] + ' views';
  readSub.textContent = cs.who + ', reel ' + (+b.dataset.k + 1) + ' of 6 in the post';
}
bars.addEventListener('pointerover', e => { const b = e.target.closest('.vb'); if (b) readBar(b); });
bars.addEventListener('pointerleave', () => readBar(null));
bars.addEventListener('focusin', e => readBar(e.target.closest('.vb')));
bars.addEventListener('click', e => { const b = e.target.closest('.vb'); if (b) readBar(b); });
const totalEl = $('[data-total]');
const meter = $('.meter');
new IntersectionObserver((es, io) => es.forEach(e => {
  if (!e.isIntersecting) return; io.disconnect();
  meter.classList.add('in');
  if (RM) return;
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / 1600), v = Math.round(TOTAL * (1 - Math.pow(1 - p, 3))); totalEl.textContent = fmt(v); if (p < 1) requestAnimationFrame(step); };
  totalEl.textContent = '0'; requestAnimationFrame(step);
}), { threshold: .3 }).observe(meter);

$('.clients').innerHTML = CASES.map((cs, i) => `<button type="button" class="client" role="listitem" data-case="${i}" style="--c:${cs.col}" data-reveal>
<img src="media/v/${cs.clip}.webp" alt="" width="54" height="72" loading="lazy">
<span><b><em></em>${cs.who}</b><small>${cs.kind}. Six reels, ${fmt(cs.sum)} views</small></span></button>`).join('');

/* the case sheet */
const sheetEl = $('.case-sheet'), csBody = $('.cs-body'); let sheetOpen = false;
const sh = UI.sheet(sheetEl, { onClose: () => { sheetOpen = false; const v = $('video', csBody); if (v) v.pause(); setDot(CASES[hi].col); } });
function openCase(i, from) {
  const cs = CASES[i];
  $('#cs-h').textContent = cs.who;
  csBody.innerHTML = `<div class="cs-media"><div class="fr"><video muted playsinline loop autoplay poster="media/v/${cs.clip}.webp" src="media/v/${cs.clip}.mp4" aria-hidden="true"></video></div>
<div><div class="cs-tiles">${cs.tiles.map(() => '<div class="tile"><i></i><b>0</b></div>').join('')}</div></div></div>
<p class="cs-sum">${fmt(cs.sum)} views<small>The sum of the six counts stacked in our post, one per ${cs.who} reel, as Instagram shows them.</small></p>
<p>${cs.about}</p>
<p><a class="btn btn-o" href="${ig(cs.post)}" target="_blank" rel="noopener">Watch it on Instagram</a></p>`;
  if (RM) $('video', csBody).removeAttribute('autoplay');
  sheetOpen = true; setDot(cs.col); sh.open(from);
  setTimeout(() => paintTiles($$('.cs-tiles .tile', csBody), cs), 180);
}
$('.clients').addEventListener('click', e => { const b = e.target.closest('.client'); if (b) openCase(+b.dataset.case, b); });

/* 4. their own reels: a rail where the centred card plays */
const rail = $('.rail');
rail.innerHTML = REELS.map((r, i) => `<article class="reel" role="listitem" style="--d:${i * .07}s">
<div class="fr"><img src="media/v/${r.clip}.webp" alt="${UI.esc(r.title)}, a Bruit reel" loading="lazy" width="360" height="640"><video muted playsinline loop preload="none" aria-hidden="true" data-src="media/v/${r.clip}.mp4"></video><span class="vc"><i></i>${fmt(r.views)}</span></div>
<p>${UI.esc(r.title)}</p><a href="${ig(r.code)}" target="_blank" rel="noopener">“${UI.esc(r.cap)}”</a></article>`).join('');
UI.rail(rail, $('.dots'));
let railVis = false;
const vids = $$('.reel video', rail);
const playIn = new Map();
const pio = new IntersectionObserver(es => {
  es.forEach(e => playIn.set(e.target, e.intersectionRatio));
  syncRail();
}, { root: rail, threshold: [0, .6, .95] });
function syncRail() {
  let best = null, br = .59;
  vids.forEach(v => { const r = playIn.get(v.parentNode) || 0; if (r > br) { br = r; best = v; } });
  vids.forEach(v => {
    if (v === best && railVis && !RM) { if (!v.src) v.src = v.dataset.src; v.play().then(() => v.style.opacity = 1).catch(() => { }); }
    else if (!v.paused) v.pause();
  });
}
vids.forEach(v => { v.style.opacity = 0; v.style.transition = 'opacity .3s'; pio.observe(v.parentNode); });
new IntersectionObserver(es => { railVis = es[0].isIntersecting; if (railVis) rail.classList.add('in'); syncRail(); }, { threshold: .25 }).observe(rail);

/* 5. the brief: five steps, one message, handed to their Instagram DMs */
const OPTS = {
  type: ['Restaurant or café', 'Shop or store', 'Gym or fitness', 'Hotel, venue or trips', 'Real estate', 'Something else'],
  goal: ['Get known', 'Fill the place', 'Sell more', 'Launch something new', 'Grow our page'],
  budget: ['Not sure yet', 'Under $500 a month', '$500 to $1,500 a month', '$1,500+ a month']
};
const form = $('.bf'), steps = $$('.bf-step', form), state = { type: '', goal: [], budget: '' };
$$('.chips', form).forEach(box => {
  const name = box.dataset.name, multi = box.hasAttribute('data-multi');
  box.innerHTML = OPTS[name].map(o => `<button type="button" class="chip" ${multi ? 'aria-pressed="false"' : 'role="radio" aria-checked="false"'} data-v="${UI.esc(o)}">${UI.esc(o)}</button>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    if (multi) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); state[name] = $$('.chip[aria-pressed=true]', box).map(x => x.dataset.v); }
    else { $$('.chip', box).forEach(x => x.setAttribute('aria-checked', x === b)); state[name] = b.dataset.v; }
    err.textContent = '';
  });
});
const err = $('.bf-err'), back = $('[data-back]', form), next = $('[data-next]', form), send = $('[data-send]', form), done = $('.bf-done', form), stepEl = $('.bf-step-n', form);
let si = 0;
const val = n => (form.elements[n].value || '').trim();
function check(i) {
  if (i === 0 && !val('biz')) return ['biz', 'What’s the business called?'];
  if (i === 1 && !state.type) return [null, 'Pick the closest one.'];
  if (i === 2 && !state.goal.length) return [null, 'Pick at least one.'];
  if (i === 4 && !val('name')) return ['name', 'Who should we ask for?'];
  return null;
}
function closest() {
  const t = state.type;
  if (/Restaurant/.test(t)) return { img: 'arcades', b: CASES[0].who, s: 'A restaurant. Six reels, ' + fmt(CASES[0].sum) + ' views shown in the post.' };
  if (/Shop/.test(t)) return { img: 'emjo', b: CASES[1].who, s: 'A packed shop. Six reels, ' + fmt(CASES[1].sum) + ' views shown in the post.' };
  if (/Gym/.test(t)) return { img: 'fitness', b: 'Bruit x Fitness Movement', s: 'A launch reel we made for a gym.' };
  if (/Hotel/.test(t)) return { img: 'bosphorus', b: 'A night by the bridge', s: 'One of our own reels, shot on a trip.' };
  if (/Real estate/.test(t)) return { img: 'skit', b: '$1,950,000 vs $170', s: 'Our most watched reel on our own page: ' + fmt(14460) + ' views.' };
  return { img: 'arcades', b: CASES[0].who, s: 'Our biggest stack: ' + fmt(CASES[0].sum) + ' views across six reels.' };
}
function message() {
  const h = val('handle'), lines = ['Hi Bruit! Brief from your website:', 'Business: ' + val('biz') + (h ? ' (' + (h[0] === '@' ? h : '@' + h) + ')' : ''), 'Type: ' + state.type, 'Goal: ' + state.goal.join(', ')];
  if (state.budget) lines.push('Budget: ' + state.budget);
  if (val('note')) lines.push('Note: ' + val('note'));
  lines.push('Name: ' + val('name'));
  if (val('phone')) lines.push('Phone/WhatsApp: ' + val('phone'));
  return lines.join('\n');
}
function go(i) {
  si = i;
  const fin = i >= steps.length;
  steps.forEach((s, k) => { s.hidden = k !== i; if (k === i) { s.classList.remove('enter'); void s.offsetWidth; s.classList.add('enter'); } });
  done.hidden = !fin; next.hidden = fin; send.hidden = !fin; back.disabled = i === 0;
  stepEl.innerHTML = fin ? 'Your brief is ready' : 'Step <b>' + (i + 1) + '</b> of 5';
  form.style.setProperty('--off', (300 * (1 - Math.min(i, 5) / 5)).toFixed(0));
  $('.bf-noise', form).style.opacity = (1 - Math.min(i, 5) / 5).toFixed(2);
  if (fin) {
    $('.t-msg', form).textContent = message();
    const k = closest();
    $('.t-case', form).innerHTML = `<img src="media/v/${k.img}.webp" alt="" width="48" height="64"><span>Closest thing we’ve done<b>${UI.esc(k.b)}</b>${UI.esc(k.s)}</span>`;
  }
}
next.addEventListener('click', () => {
  const bad = check(si);
  if (bad) { err.textContent = bad[1]; if (bad[0]) form.elements[bad[0]].focus(); return; }
  err.textContent = ''; go(si + 1);
  const f = !steps[si] ? send : $('input,textarea,.chip', steps[si]);
  if (f && matchMedia('(pointer: fine)').matches) f.focus({ preventScroll: true });
});
back.addEventListener('click', () => { err.textContent = ''; go(Math.max(0, si - 1)); });
form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next.click(); } });
form.addEventListener('submit', e => e.preventDefault());
send.addEventListener('click', () => {
  const m = message();
  try { navigator.clipboard.writeText(m).then(() => UI.toast('Brief copied. Paste it in the chat that opens.', 4200), () => UI.toast('Copy the brief above, then paste it in our DMs.', 4200)); }
  catch (e) { UI.toast('Copy the brief above, then paste it in our DMs.', 4200); }
});
go(0);

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer, #brief');
UI.reveal();
if (RM) H.classList.add('no-anim');
const loud = $('.loud');
if (RM) loud.classList.add('in');
else new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { loud.classList.add('in'); io.disconnect(); } }), { threshold: .35 }).observe(loud);
