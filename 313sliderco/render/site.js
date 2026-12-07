/* 313 Slider Co. The page is race day in the 313: their checkered paper is the track, packs of 3/6/12 line up on a starting grid,
   chicken heat levels are the gears, and the checkered flag drops at the counter on Southfield Rd. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RMo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: the ring draws, 313 writes in, SLIDER CO. rises, the burger stacks bun, patty, bun,
   grill sparks fly, a checkered flag sweeps the screen, a shine, then the badge glides into the nav. */
function flagWipe(ctx, b) {
  const band = document.createElement('div');
  band.setAttribute('aria-hidden', 'true');
  band.style.cssText = 'position:fixed;left:0;top:0;bottom:0;width:70vw;z-index:9991;pointer-events:none;transform:skewX(-14deg);background:conic-gradient(#F8F1E7 25%,#0E0E10 0 50%,#F8F1E7 0 75%,#0E0E10 0) 0 0/34px 34px;opacity:.95';
  document.body.appendChild(band); ctx.temp(band);
  ctx.animate(band, [{ translate: '-140vw 0' }, { translate: '160vw 0' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.55,.05,.45,.95)' });
  return b.at + b.dur;
}
Sign.intro($('#sign'), LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 2.2 },
  exit: 'split',
  handoff: { at: 1.9, dur: .55 },
  beats: [
    { type: 'trace', target: 'ring', at: 0, dur: .6, stagger: .05 },
    { type: 'trace', target: 'num', at: .2, dur: .55, stagger: .12 },
    { type: 'fill', target: ['ring', 'num'], at: .72, dur: .3, stagger: .02 },
    { type: 'rise', target: 'word', at: .85, dur: .4, stagger: .035, dy: 14 },
    { type: 'rise', target: 'bunBot', at: 1.05, dur: .35, dy: 30 },
    { type: 'rise', target: 'patty', at: 1.17, dur: .38, dy: -40 },
    { type: 'rise', target: ['bunTop', 'bunShine'], at: 1.3, dur: .42, dy: -60 },
    { type: 'particles', from: 'patty', shape: 'spark', count: 18, color: ['#F8C800', '#E80000', '#F8F1E7'], at: 1.25, dur: .2, angle: -90, spread: 150, life: .6 },
    { type: 'custom', at: 1.38, dur: .55, run: flagWipe },
    { type: 'sweep', at: 1.55, dur: .5 }
  ]
});

/* 2. hero: three of their reels run like laps */
const vids = $$('.reel video'), bars = $$('.laps i'), capEm = $('.clipcap em'), capS = $('.clipcap strong');
const CAPS = ['Smashed on the flat top', 'Dipped in the ranch', '16930 Southfield Rd'];
let cur = -1;
function lap(i) {
  cur = i;
  vids.forEach((v, k) => { v.classList.toggle('on', k === i); if (k !== i) v.pause(); });
  bars.forEach((b, k) => { b.classList.toggle('done', k < i); b.firstChild.style.width = k < i ? '100%' : '0'; });
  capEm.textContent = i + 1; capS.textContent = CAPS[i];
  const v = vids[i]; v.currentTime = 0;
  if (!RMo) { const p = v.play(); if (p) p.catch(() => {}); }
}
vids.forEach((v, k) => {
  v.addEventListener('ended', () => lap((k + 1) % vids.length));
  v.addEventListener('timeupdate', () => { if (k === cur && v.duration) bars[k].firstChild.style.width = (v.currentTime / v.duration * 100) + '%'; });
});
lap(0);
document.addEventListener('visibilitychange', () => { const v = vids[cur]; if (!v) return; document.hidden ? v.pause() : (!RMo && v.play().catch(() => {})); });

/* 3. the starting grid: the order builder */
const B = { kind: 'chicken', n: 3, heat: 1, combo: false };
const HEATC = ['#F8F1E7', '#F8C800', '#FF6A00', '#E80000'];
const PAT = { beef: '#F8F1E7', chicken: '#F8C800', falafel: '#C9B07A' };
const burger = LOGO.parts.filter(p => ['bunTop', 'bunShine', 'patty', 'bunBot'].includes(p.id));
const bb = burger.reduce((b, p) => [Math.min(b[0], p.bbox[0]), Math.min(b[1], p.bbox[1]), Math.max(b[2], p.bbox[2]), Math.max(b[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
const icon = `<svg viewBox="${bb[0]} ${bb[1]} ${bb[2] - bb[0]} ${bb[3] - bb[1]}">${burger.map(p => `<path ${p.id === 'patty' ? 'class="pt" ' : ''}d="${p.d}"/>`).join('')}</svg>`;
const gears = $('.gears');
gears.innerHTML = C.heats.map((h, i) => `<button type="button" class="gear" role="radio" data-h="${i}" style="--heat:${HEATC[i]}">${h}</button>`).join('');
$('.ticks').innerHTML = [0, 1, 2, 3].map(i => { const a = (-180 + 22.5 + i * 45) * Math.PI / 180; return `<line x1="${100 + Math.cos(a) * 70}" y1="${104 + Math.sin(a) * 70}" x2="${100 + Math.cos(a) * 80}" y2="${104 + Math.sin(a) * 80}"/>`; }).join('');
const money = n => n.toFixed(2);
let shown = 0;
function count(to) {
  const el = $('#price'), from = shown; shown = to;
  if (RMo) { el.textContent = money(to); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); el.textContent = money(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let lastN = 0, lastKind = '';
function render() {
  const P = C.packs[B.kind], it = P.items[B.n], heat = P.heat ? C.heats[B.heat] : '';
  $$('.driver').forEach(d => d.setAttribute('aria-checked', d.dataset.kind === B.kind));
  $$('.pack').forEach(d => d.setAttribute('aria-checked', +d.dataset.n === B.n));
  $$('.gear').forEach(d => d.setAttribute('aria-checked', P.heat && +d.dataset.h === B.heat));
  const hs = $('.heat-step'); hs.classList.toggle('off', !P.heat);
  $('.heat-note').textContent = P.heat ? 'mild to inferno' : 'only for chicken';
  const lvl = P.heat ? B.heat : -1, tach = $('.tach');
  tach.style.setProperty('--rot', (lvl < 0 ? -80 : -67.5 + lvl * 45) + 'deg');
  tach.style.setProperty('--off', lvl < 0 ? 100 : 100 - (lvl + 1) * 25);
  tach.style.setProperty('--heat', HEATC[Math.max(0, lvl)]);
  if (B.n !== lastN || B.kind !== lastKind) {
    const slots = $('.slots');
    slots.style.setProperty('--pat', PAT[B.kind]);
    slots.innerHTML = Array.from({ length: B.n }, (_, i) => `<div class="slot${RMo ? '' : ' in'}" style="animation-delay:${i * 45}ms">${icon}</div>`).join('');
    lastN = B.n; lastKind = B.kind;
  }
  const total = it[0] + (B.combo ? C.combo : 0);
  const what = `${B.n === 12 ? '12 ' + P.long.replace(/s$/, '') + ' box' : B.n + ' ' + P.long}${heat ? ', ' + heat : ''}${B.combo ? ', combo' : ''}`;
  $('#what').textContent = what.charAt(0).toUpperCase() + what.slice(1);
  count(total);
  const b = $('.board'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  $('#go').href = C.itemBase + it[1];
  B.note = `${what}. Total $${money(total)} before tax.`;
  $('#mail').href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Order: ' + what) + '&body=' + encodeURIComponent(`Hi 313 Slider Co.,\r\n\r\nI'd like ${what} ($${money(total)}).\r\nName:\r\nPickup time:\r\n\r\nThanks!`);
}
$$('.driver').forEach(d => d.addEventListener('click', () => { B.kind = d.dataset.kind; render(); }));
$$('.pack').forEach(d => d.addEventListener('click', () => { B.n = +d.dataset.n; render(); }));
$$('.gear').forEach(d => d.addEventListener('click', () => { B.heat = +d.dataset.h; render(); }));
$('#combo').addEventListener('change', e => { B.combo = e.target.checked; render(); });
$('#go').addEventListener('click', () => {
  try { navigator.clipboard && navigator.clipboard.writeText(B.note); } catch (e) {}
  UI.toast(C.packs[B.kind].heat ? `Copied. Pick ${C.heats[B.heat]} on the next screen.` : 'Copied your pack. See you at the counter.');
});
render();

/* 4. menu boards and photos */
$('#boards').innerHTML = C.menu.map(([t, s, rows]) => `<article class="mb"><h3 class="mb-h">${UI.esc(t)}</h3><p class="mb-s">${UI.esc(s)}</p>${rows.map(([n, d, p, u]) => `<a href="${C.itemBase + u}" target="_blank" rel="noopener"><span><b>${UI.esc(n)}</b>${d ? `<small>${UI.esc(d)}</small>` : ''}</span><i>$${p.replace(/ \/ /g, ' / $')}</i></a>`).join('')}</article>`).join('');
UI.rail($('#boards'), $('#boards-dots'));
UI.rail($('#shots'), $('#shots-dots'));

/* 5. open now, in Detroit time */
Hours.live(s => {
  $$('[data-open-now]').forEach(el => { el.textContent = s.text; });
  $$('.dot').forEach(d => d.classList.toggle('on', s.open));
}, C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('');

/* 6. page machinery */
$$('.wrap > h2, .wrap > .sub, .mb, .crew-txt, .visit-in > div').forEach((e, i) => e.setAttribute('data-reveal', ''));
UI.bar($('.bar'), '.hero, #closer, footer');
UI.reveal();
