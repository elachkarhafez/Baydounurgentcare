/* Ocré. The page is their stone window onto the sea, read top to bottom like the logo (sun, stone, then the waves),
   because Ocré is a limestone-vaulted room on Deauville beach in Khaldeh and its own line is "Seas of flavor, walls of stone". */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the nav brand is cut from the traced logo: the window mark and the wordmark */
function svgOf(groups, cls) {
  const ps = LOGO.parts.filter(p => groups.includes(p.group));
  const b = ps.reduce((a, p) => [Math.min(a[0], p.bbox[0]), Math.min(a[1], p.bbox[1]), Math.max(a[2], p.bbox[2]), Math.max(a[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  return `<svg class="${cls}" viewBox="${b[0]} ${b[1]} ${b[2] - b[0]} ${b[3] - b[1]}" aria-hidden="true">${ps.map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('')}</svg>`;
}
$('.brand').innerHTML = svgOf(['sun', 'sky', 'stones', 'waves'], 'bm') + svgOf(['word'], 'bw');

/* 1. the opening. On their avatar's navy, in the avatar colours (stone-grey panels, ochre sun and stones):
   the stone arc is laid block by block, the sun comes up and its rays push the sky panels out from it, the three waves
   draw and roll in like a tide with glints on the water, the wordmark is written and its last letters rise, a shine
   crosses, then the doors part and the window turns to its daytime colours as it settles into the page. */
const sign = $('#sign'), NIGHT = { sun: '#D4925F', stones: '#D4925F', word: '#D4925F', sky: '#D0D3D0', waves: '#D0D3D0' };
const SUN = LOGO.parts.find(p => p.id === 'sun').bbox, SX = (SUN[0] + SUN[2]) / 2, SY = (SUN[1] + SUN[3]) / 2;
const HO = { at: 1.72, dur: .5 };
Sign.intro(sign, LOGO, {
  mount: { label: 'Ocré', glow: false, strokeWidth: 5, strokeColor: '#F6EFE2' },
  exit: 'split',
  handoff: HO,
  beats: [
    /* night colours hold until the doors open, then turn to the day logo */
    { type: 'custom', at: 0, run(c) {
      const T = HO.at + HO.dur;
      c.pick('*').forEach(x => c.animate(x.core, [{ fill: NIGHT[x.p.group] }, { fill: NIGHT[x.p.group], offset: (HO.at + .1) / T }, { fill: x.fill }], { at: 0, dur: T, ease: 'linear' }));
      return T;
    } },
    { type: 'pop', target: 'stones', at: 0, dur: .36, stagger: .06, from: .3, over: 1.12 },
    { type: 'pop', target: 'sun', at: .12, dur: .5, from: 0, over: 1.2 },
    /* rays: each sky panel grows out of the sun */
    { type: 'custom', at: .3, run(c, b) {
      c.pick('sky').forEach((x, k) => {
        const [x0, y0, x1, y1] = x.p.bbox, o = `${((SX - x0) / (x1 - x0) * 100).toFixed(1)}% ${((SY - y0) / (y1 - y0) * 100).toFixed(1)}%`;
        c.animate(x.g, [{ opacity: 0, scale: .2, transformOrigin: o }, { opacity: 1, scale: 1.04, transformOrigin: o, offset: .7 }, { opacity: 1, scale: 1, transformOrigin: o }], { at: b.at + k * .045, dur: .46, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      return b.at + 7 * .045 + .46;
    } },
    { type: 'trace', target: 'waves', at: .62, dur: .42, stagger: .09 },
    { type: 'fill', target: 'waves', at: .9, dur: .3, stagger: .07 },
    /* the tide: the three bands roll in, each a little later than the one above */
    { type: 'custom', at: .92, run(c, b) {
      c.pick('waves').forEach((x, k) => c.animate(x.g, [{ translate: '-26px 0px' }, { translate: '14px 0px', offset: .5 }, { translate: '-5px 0px', offset: .8 }, { translate: '0px 0px' }], { at: b.at + k * .09, dur: .8, ease: 'ease-in-out' }));
      return b.at + .98;
    } },
    { type: 'particles', from: 'waves', shape: 'star', count: 9, size: 13, color: ['#F6EFE2', '#D4925F'], angle: -90, spread: 70, speed: 60, gravity: -20, at: 1.05, dur: .45, life: .7, seed: 5 },
    { type: 'trace', target: 'Oc', at: .78, dur: .5 },
    { type: 'fill', target: 'Oc', at: 1.2, dur: .3 },
    { type: 'rise', target: ['r', 'e'], at: 1.16, stagger: .08, dur: .45, dy: 110 },
    { type: 'sweep', at: 1.28, dur: .44 }
  ],
  onDone() { sign.classList.add('idle'); layStones($('.hero-arch')); }
});

/* 2. stone arches. The photo keeps its whole frame inside an arch crop; the stones around it are drawn, and like the
   stone arc in their logo they run down one side only: from the top of the arch, over the right shoulder, to the floor. */
function drawStones(fig) {
  const img = $('img', fig); if (!img) return;
  const fr = fig.getBoundingClientRect(), r = img.getBoundingClientRect();
  if (!r.width) return;
  const cs = getComputedStyle(fig), t0 = parseFloat(cs.getPropertyValue('--st')) || 18, ryp = parseFloat(cs.getPropertyValue('--ryp')) || .44;
  const g = Math.max(3, t0 * .22), t = t0 - g, x0 = r.left - fr.left, y0 = r.top - fr.top, w = r.width, h = r.height;
  const rx = w / 2, ry = h * ryp, cx = x0 + rx, cy = y0 + ry;
  /* points along the quarter ellipse from the apex to the right springline, by arc length */
  const N = 120, pts = [], len = [0];
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI / 2; pts.push([Math.cos(a), Math.sin(a)]); if (i) len.push(len[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * (rx + g + t / 2), (pts[i][1] - pts[i - 1][1]) * (ry + g + t / 2))); }
  const L = len[N], n = Math.max(3, Math.round(L / (t * 2.5))), seg = L / n, at = s => { let i = 0; while (i < N && len[i] < s) i++; return i; };
  const P = (i, d) => `${(cx + pts[i][0] * (rx + d)).toFixed(1)} ${(cy + pts[i][1] * (ry + d)).toFixed(1)}`;
  const ds = [];
  for (let k = 0; k < n; k++) {
    const a = at(k * seg + (k ? g / 2 : g * 1.5)), b = at((k + 1) * seg - g / 2), fwd = [], back = [];
    for (let i = a; i <= b; i += Math.max(1, Math.round((b - a) / 5))) { fwd.push(P(i, g + t)); back.unshift(P(i, g)); }
    fwd.push(P(b, g + t)); back.unshift(P(b, g));
    ds.push('M' + fwd.join('L') + 'L' + back.join('L') + 'Z');
  }
  /* the jamb: blocks down the right side */
  const jh = h - ry, m = Math.max(1, Math.round(jh / (seg))), bh = (jh - g * m) / m, jx = x0 + w + g;
  for (let k = 0; k < m; k++) { const y = cy + g / 2 + k * (bh + g); ds.push(`M${jx.toFixed(1)} ${y.toFixed(1)}h${t.toFixed(1)}v${bh.toFixed(1)}h${(-t).toFixed(1)}Z`); }
  let svg = $('.stones', fig);
  if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'stones'); svg.setAttribute('aria-hidden', 'true'); fig.appendChild(svg); }
  svg.setAttribute('viewBox', `0 0 ${fr.width.toFixed(1)} ${fr.height.toFixed(1)}`);
  svg.innerHTML = ds.map((d, i) => `<path d="${d}" style="--i:${i}"/>`).join('');
}
function layStones(fig) { if (fig) requestAnimationFrame(() => fig.classList.add('laid')); }
const arches = $$('[data-stones]');
arches.forEach(drawStones);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => arches.forEach(drawStones), 150); });
addEventListener('load', () => arches.forEach(drawStones));
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !document.documentElement.classList.contains('pr-intro')) { layStones(e.target); io.unobserve(e.target); } }), { threshold: .3 });
  arches.forEach(a => io.observe(a));
} else arches.forEach(layStones);

/* 3. waves between the stone and the sea sections: three bands like the logo's, drifting slowly */
function wavePath(y, amp, close) {
  let d = `M-240 ${y}`;
  for (let x = -240; x < 1680; x += 240) d += `q60 ${-amp} 120 0t120 0`;
  return d + (close ? 'V61H-240Z' : '');
}
$$('[data-waves]').forEach(el => {
  el.innerHTML = `<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><g class="w-a"><path class="w-fill" d="${wavePath(13, 11, 1)}"/></g><g class="w-b"><path class="w-line" d="${wavePath(31, 9)}"/></g><g class="w-a"><path class="w-line" d="${wavePath(47, 8)}"/></g></svg>`;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => el.classList.toggle('off', !es[0].isIntersecting)).observe(el);
});

/* 4. the menu, straight from their QR menu. Small numbers are dollars, the big ones are Lebanese pounds. */
const money = p => p >= 1000 ? 'LBP ' + p.toLocaleString('en-US') : '$' + (Number.isInteger(p) ? p : p.toFixed(2));
const ITEMS = {};
C.menu.forEach(g => g.items.forEach(i => ITEMS[i[0]] = i));
const dishEl = $('#dish'), dish = UI.sheet(dishEl, { focus: '[data-close]' });
function openDish(id, from) {
  const [iid, name, price, desc, ph] = ITEMS[id];
  dishEl.innerHTML = `<div class="pr-sheet-top"><h3 id="dish-h">${esc(name)}</h3><button type="button" class="pr-x" data-close aria-label="Close">&times;</button></div>` +
    (ph ? `<img class="it-img" src="media/m/${iid}.webp" width="960" height="539" alt="${esc(name)} on one of Ocré's tables">` : '') +
    `<p class="it-price">${money(price)}</p>${desc ? `<p class="it-desc">${esc(desc)}</p>` : ''}` +
    `<div class="it-act"><button type="button" class="pr-btn pr-btn-main" data-book>Book a table</button><a class="pr-btn" href="tel:${C.phone}">Call ${C.phoneLabel}</a></div>`;
  dish.open(from);
}
function list(root, groups, label) {
  const CAP = 8;
  let cur = groups[0].k;
  root.innerHTML = `<div class="pr-tabs" role="tablist" aria-label="${esc(label)}">` + groups.map(g => `<button type="button" role="tab" data-g="${g.k}">${esc(g.t)}</button>`).join('') + `</div><div class="rows" role="tabpanel" tabindex="-1"></div>`;
  const tabs = $('.pr-tabs', root), rows = $('.rows', root);
  function show(k, all, quiet) {
    cur = k;
    const g = groups.find(x => x.k === k), its = all ? g.items : g.items.slice(0, CAP);
    $$('[role=tab]', tabs).forEach(b => { const on = b.dataset.g === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && !quiet && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' }); });
    rows.setAttribute('aria-label', g.t);
    rows.innerHTML = its.map(([id, name, price, desc, ph], i) => {
      const body = `<span class="r-t"><b>${esc(name)}</b>${desc ? `<small>${esc(desc)}</small>` : ''}</span><span class="r-p">${money(price)}</span>`;
      return ph || desc
        ? `<button type="button" class="row${ph ? '' : ' nop'}" data-id="${id}" style="--i:${i}">${ph ? `<img src="media/m/t${id}.webp" width="56" height="56" loading="lazy" alt="">` : ''}${body}</button>`
        : `<div class="row nop" style="--i:${i}">${body}</div>`;
    }).join('') + (g.items.length > its.length ? `<button type="button" class="more" data-all>Show all ${g.items.length} ${esc(g.t.toLowerCase())}</button>` : '');
    if (!quiet && !RM) { rows.classList.remove('swap'); void rows.offsetWidth; rows.classList.add('swap'); }
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) show(b.dataset.g); });
  tabs.addEventListener('keydown', e => {
    const bs = $$('[role=tab]', tabs), i = bs.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1 }[e.key];
    if (j === undefined || i < 0) return;
    e.preventDefault(); const b = bs[(j + bs.length) % bs.length]; b.focus(); show(b.dataset.g);
  });
  rows.addEventListener('click', e => {
    if (e.target.closest('[data-all]')) { show(cur, true, true); return; }
    const b = e.target.closest('[data-id]'); if (b) openDish(b.dataset.id, b);
  });
  show(cur, false, true);
  return { show };
}
/* the one idea: one table, three cuisines. Pick a kitchen and the table's list changes. */
const main = $('#menu-main'), KLABEL = { it: 'Italian', us: 'American', su: 'Sushi by Sushi Bell' };
function kitchen(k) {
  $$('.kitchens [role=tab]').forEach(b => { const on = b.dataset.kit === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  list(main, C.menu.filter(g => g.kit === k), KLABEL[k]);
  if (!RM) { const r = $('.rows', main); r.classList.add('swap'); }
}
$('.kitchens').addEventListener('click', e => { const b = e.target.closest('[data-kit]'); if (b && b.getAttribute('aria-selected') !== 'true') kitchen(b.dataset.kit); });
$('.kitchens').addEventListener('keydown', e => {
  const bs = $$('.kitchens [role=tab]'), i = bs.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key];
  if (j === undefined || i < 0) return;
  e.preventDefault(); const b = bs[(j + bs.length) % bs.length]; b.focus(); kitchen(b.dataset.kit);
});
kitchen('it');
const more = list($('#menu-more'), C.menu.filter(g => g.kit === 'more'), 'Also on the table');
$$('[data-show]').forEach(b => b.addEventListener('click', () => { more.show(b.dataset.show, true); $('#more-h').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }));

/* 5. booking: a short request that goes to their number on WhatsApp, or a call */
const bookEl = $('#book'), book = UI.sheet(bookEl, { focus: '#bk-name' });
const pad = n => String(n).padStart(2, '0');
function today() { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value); return `${p.year}-${p.month}-${p.day}`; }
let guests = 2;
bookEl.innerHTML = `<div class="pr-sheet-top"><h3 id="book-h">Book a table</h3><button type="button" class="pr-x" data-close aria-label="Close">&times;</button></div>
<form novalidate>
  <div class="pr-field"><label for="bk-name">Your name</label><input id="bk-name" name="name" autocomplete="given-name" required><p class="pr-err" hidden>Add a name for the table.</p></div>
  <div class="bk-two">
    <div class="pr-field"><label for="bk-day">Day</label><input id="bk-day" name="day" type="date" min="${today()}" value="${today()}" required><p class="pr-err" hidden>Pick a day.</p></div>
    <div class="pr-field"><label for="bk-time">Time</label><input id="bk-time" name="time" type="time" value="20:00" required><p class="pr-err" hidden>Pick a time.</p></div>
  </div>
  <div class="bk-guests"><span id="bk-gl">Guests</span><div class="pr-qty" role="group" aria-labelledby="bk-gl"><button type="button" data-g="-1" aria-label="One guest less">&minus;</button><output aria-live="polite">2</output><button type="button" data-g="1" aria-label="One guest more">+</button></div></div>
  <fieldset class="pr-field"><legend>Where would you like to sit?</legend><div class="pr-choices">
    ${['Inside', 'Terrace', 'No preference'].map((s, i) => `<label class="pr-choice"><input type="radio" name="seat" value="${s}"${i === 2 ? ' checked' : ''}><span>${s}</span></label>`).join('')}
  </div></fieldset>
  <div class="pr-field"><label for="bk-note">Anything we should know</label><textarea id="bk-note" name="note" placeholder="Birthday, high chair, allergies"></textarea></div>
  <div class="bk-send"><a class="pr-btn pr-btn-main" data-send href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">Send on WhatsApp</a><a class="pr-btn" href="tel:${C.phone}">Call ${C.phoneLabel}</a></div>
  <p class="bk-note">This sends a request to Ocré. Your table is booked once they reply.</p>
</form>`;
const form = $('form', bookEl);
function message() {
  const f = new FormData(form), d = f.get('day'), t = f.get('time');
  const day = d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const time = t ? Hours.fmt(+t.split(':')[0] * 60 + +t.split(':')[1]) : '';
  return ['Hello Ocré, I would like to book a table.', 'Name: ' + (f.get('name') || '').trim(), 'Day: ' + day, 'Time: ' + time, 'Guests: ' + guests, 'Seating: ' + f.get('seat'), (f.get('note') || '').trim() && 'Note: ' + f.get('note').trim()].filter(Boolean).join('\n');
}
function validate(showErr) {
  let ok = true;
  $$('[required]', form).forEach(i => { const bad = !i.value.trim(); if (bad) ok = false; if (showErr) { i.setAttribute('aria-invalid', bad); i.parentNode.querySelector('.pr-err').hidden = !bad; } });
  return ok;
}
const paintBook = () => { $('output', form).textContent = guests; $('[data-send]', form).href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(message())}`; };
form.addEventListener('input', () => { paintBook(); $$('[aria-invalid=true]', form).forEach(i => { if (i.value.trim()) { i.setAttribute('aria-invalid', 'false'); i.parentNode.querySelector('.pr-err').hidden = true; } }); });
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('click', e => {
  const g = e.target.closest('[data-g]');
  if (g) { guests = Math.max(1, Math.min(30, guests + +g.dataset.g)); paintBook(); }
  if (e.target.closest('[data-send]') && !validate(true)) { e.preventDefault(); const bad = $('[aria-invalid=true]', form); bad && bad.focus(); }
});
paintBook();
document.addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b) { e.preventDefault(); book.open(b.closest('.pr-sheet') ? undefined : b); } });

/* 6. facts into the page */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-wa]').forEach(a => { a.href = 'https://wa.me/' + C.whatsapp; });
$$('[data-mail]').forEach(a => { a.href = 'mailto:' + C.email; });
$('[data-fb]').href = C.facebook; $('[data-tt]').href = C.tiktok;
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.open ? s.text : s.text.replace('Closed now, opens', 'Opens').replace('Closed today, opens', 'Opens'); el.parentNode.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* 7. page machinery */
UI.rail($('#room-rail'), $('#room-dots'));
UI.bar($('.bar'), '#closer, footer');
/* in-page links glide to their section (done here so plain scrolling is never animated) */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'), t = id === '#top' ? document.body : $(id);
  if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}));
UI.reveal();
