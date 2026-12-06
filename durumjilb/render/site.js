/* Dürümji. The engine (window.Prime) gives the machinery; the choreography, the mangal and the branch logic are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM();
const LOGO = /*PARTS*/;
const money = n => '$' + String(n);                       // printed the way their menu prints it: $9.5, $12
const byId = id => C.menu.find(m => m.id === id);

/* ---------- 1. the opening: their logo is a skewer, so it gets threaded, then the flame catches ---------- */
const sign = $('#sign');
const startVideo = () => {
  const v = $('.hero-vid video'); if (!v || RM) return;
  new IntersectionObserver(es => { es[0].isIntersecting ? v.play().catch(() => { }) : v.pause(); }, { threshold: .2 }).observe(v);
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glass: false, hot: false, blur: 9, glowColors: { body: '#FF2B3A', flame: '#F8B533', script: '#FFD9D9', dots: '#FFD9D9', reg: '#FFD9D9' } },
  exit: 'lift', handoff: { at: 1.6, dur: .5 },
  beats: [
    // the hook and the D draw first: the handle end of the skewer
    { type: 'trace', target: 'D', at: 0, dur: .42 },
    { type: 'fill', target: 'D', at: .3, dur: .25 },
    // the rest of the word slides on from the handle to the point, the way meat goes on a skewer
    { type: 'custom', at: .22, run(c) {
      const w = c.S.parts.word;
      c.animate(w.lit, [{ clipPath: 'inset(-30% 100% -30% -10%)' }, { clipPath: 'inset(-30% -10% -30% -10%)' }], { at: .22, dur: .58, ease: 'cubic-bezier(.5,0,.2,1)' });
      c.animate(w.g, [{ translate: '-46px 0px' }, { translate: '7px 0px', offset: .82 }, { translate: '0px 0px' }], { at: .22, dur: .7, ease: 'cubic-bezier(.3,.7,.3,1)' });
      return .92;
    } },
    { type: 'pop', target: 'dots', at: .66, dur: .26, stagger: .035, order: 'x', over: 1.35 },
    // the point lands: a few steel sparks off the tip
    { type: 'particles', from: [1318, 478], shape: 'spark', count: 10, color: ['#fff', '#F8B533'], at: .8, dur: .08, angle: 0, spread: 120, speed: 460, gravity: 500, size: 15, life: .4 },
    // the red body swells out from behind the lettering
    { type: 'custom', at: .72, run(c) {
      const b = c.S.parts.body;
      c.animate(b.g, [{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1.03, offset: .7 }, { opacity: 1, scale: 1 }], { at: .72, dur: .36, ease: 'ease-out' });
      return 1.08;
    } },
    // the flame catches at the handle and licks up, embers lift off it
    { type: 'custom', at: 1.0, run(c) {
      ['flameO', 'flameY'].forEach((id, k) => c.animate(c.S.parts[id].g,
        [{ opacity: 0, scale: '.5 0' }, { opacity: 1, scale: '1.08 1.22', offset: .45 }, { opacity: 1, scale: '.96 .92', offset: .7 }, { opacity: 1, scale: '1 1' }],
        { at: 1.0 + k * .07, dur: .46, ease: 'ease-out' }));
      return 1.55;
    } },
    { type: 'particles', from: 'flame', shape: 'dot', count: 22, color: ['#F8B533', '#F08231', '#FFE08A'], at: 1.06, dur: .34, angle: -78, spread: 80, speed: 330, gravity: -160, size: 15, life: .75 },
    { type: 'pop', target: 'reg', at: 1.12, dur: .25 },
    { type: 'sweep', at: 1.22, dur: .5 }
  ],
  onDone: () => { Sign.live(sign, { toggle: false, flicker: true, every: 7, flickerParts: 'script' }); startVideo(); }
});

/* ---------- 2. branches: four grills, four phone lines. The one you pick drives every order button ---------- */
const KEY = 'durumji:branch';
let branch = null, pending = null;                        // pending = the menu item the visitor is ordering, if any
try { branch = C.branches.find(b => b.id === localStorage.getItem(KEY)) || null; } catch (e) { }
const waText = (b, item) => 'Merhaba Dürümji ' + b.name + '! ' + (item ? "I'd like to order: " + item.name + (item.cat === 'durum' ? ' dürüm' : item.grill ? ' mixed grill' : '') + '.' : "I'd like to order.");
const waLink = (b, item) => 'https://wa.me/' + b.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(waText(b, item));
const sheetEl = $('#branch-sheet'), sheet = UI.sheet(sheetEl, { onClose: () => { pending = null; } });

function paintBranch() {
  // the list on the page
  $('#br-list').innerHTML = C.branches.map(b => `<li class="br${branch === b ? ' mine' : ''}" data-reveal>
    <button class="br-pick" type="button" data-pick="${b.id}" aria-pressed="${branch === b}"><b>${esc(b.name)}</b><small>${esc(b.area)} · ${esc(b.label)}</small></button>
    <div class="br-acts">
      <a class="call" href="tel:${b.phone}" aria-label="Call ${esc(b.name)}">Call</a>
      ${b.wa ? `<a href="${waLink(b)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(b.name)}">WhatsApp</a>` : ''}
      <a href="${b.maps}" target="_blank" rel="noopener" aria-label="Map to ${esc(b.name)}">Map</a>
    </div></li>`).join('');
  $$('#br-list [data-reveal]').forEach(e => e.classList.add('in'));
  // the phone bar
  $$('[data-branch-name]').forEach(e => { e.textContent = branch ? branch.name : 'Pick one'; });
  const call = $('.bar [data-call]'), alt = $('.bar [data-alt]');
  call.href = branch ? 'tel:' + branch.phone : '#branches';
  call.setAttribute('aria-label', branch ? 'Call ' + branch.name : 'Call a branch');
  if (branch && branch.wa) { alt.textContent = 'WhatsApp'; alt.href = waLink(branch); alt.target = '_blank'; alt.rel = 'noopener'; }
  else { alt.textContent = 'Menü'; alt.href = '#menu'; alt.removeAttribute('target'); alt.removeAttribute('rel'); }
  // the sheet
  $('#bs-list').innerHTML = C.branches.map(b => `<button type="button" role="radio" aria-checked="${branch === b}" data-pick="${b.id}"><b>${esc(b.name)}</b><small>${esc(b.label)}</small></button>`).join('');
  const it = $('#bs-item');
  it.hidden = !pending; if (pending) it.textContent = 'Ordering: ' + pending.name + ' (' + money(pending.price) + ')';
  $('#bs-act').innerHTML = branch
    ? `<a class="cta" href="tel:${branch.phone}">Call ${esc(branch.name)}</a>
       ${branch.wa ? `<a class="cta ghost" href="${waLink(branch, pending)}" target="_blank" rel="noopener">WhatsApp ${esc(branch.name)}</a>` : ''}
       <a class="cta ghost" href="${branch.maps}" target="_blank" rel="noopener">Open the map</a>
       <p>${esc(branch.label)}${pending && !branch.wa ? '. Tell them what you picked when they answer.' : ''}</p>`
    : '<p>Pick a branch and its call button shows up here.</p>';
  paintPlateCta();
}
function setBranch(id) {
  branch = C.branches.find(b => b.id === id) || null;
  try { branch ? localStorage.setItem(KEY, branch.id) : localStorage.removeItem(KEY); } catch (e) { }
  paintBranch();
}
document.addEventListener('click', e => {
  const pick = e.target.closest('[data-pick]');
  if (pick) { const inSheet = sheetEl.contains(pick); setBranch(pick.dataset.pick); if (inSheet) { const f = $('#bs-list [aria-checked=true]'); f && f.focus({ preventScroll: true }); } else UI.toast(branch.name + ' is your branch now'); return; }
  const open = e.target.closest('[data-branch-open]');
  if (open) { pending = open.dataset.item ? byId(open.dataset.item) : null; paintBranch(); sheet.open(open); return; }
  const call = e.target.closest('.bar [data-call]');
  if (call && !branch) { e.preventDefault(); pending = null; paintBranch(); sheet.open(call); }
});

/* ---------- 3. the mangal: the menu counts every dürüm in skewers, so each pick lays that many on the coals ---------- */
const mangal = $('#mangal'), picks = $('#picks'), plate = $('#plate');
const rnd = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const f1 = n => (+n).toFixed(1);
// a hand-pressed kebap: a long body with a scalloped edge, finger ridges and char
function kebap(L, w, grad, r, flecks) {
  const n = Math.round(L / 9.5), hh = (L - 6) / n, a = 2.2;
  let d = `M${-w / 2 + 2} 3Q0 -3 ${w / 2 - 2} 3`;
  for (let i = 0; i < n; i++) d += `Q${f1(w / 2 + a)} ${f1(3 + i * hh + hh / 2)} ${f1(w / 2 - 1.5)} ${f1(3 + (i + 1) * hh)}`;
  d += `Q0 ${L + 3} ${f1(-w / 2 + 1.5)} ${L - 3}`;
  for (let i = n - 1; i >= 0; i--) d += `Q${f1(-w / 2 - a)} ${f1(3 + i * hh + hh / 2)} ${f1(-w / 2 + 1.5)} ${f1(3 + i * hh)}`;
  let s = `<path d="${d}Z" transform="translate(3 4)" fill="#000" opacity=".4"/><path d="${d}Z" fill="url(#${grad})"/>`;
  for (let i = 1; i < n; i++) s += `<path d="M${f1(-w / 2 + 2.5)} ${f1(3 + i * hh)}q${f1(w / 2 - 2.5)} 2.6 ${f1(w - 5)} 0" fill="none" stroke="#2a0d05" stroke-opacity=".38" stroke-width="1.1"/>`;
  for (let i = 0; i < n; i++) s += `<ellipse cx="${f1((r() - .5) * w * .5)}" cy="${f1(6 + r() * (L - 12))}" rx="${f1(1 + r() * 1.6)}" ry="${f1(.8 + r())}" fill="#1c0904" opacity=".5"/>`;
  (flecks || []).forEach(col => { for (let i = 0; i < 7; i++) s += `<circle cx="${f1((r() - .5) * w * .6)}" cy="${f1(6 + r() * (L - 12))}" r="${f1(.7 + r() * .6)}" fill="${col}"/>`; });
  s += `<path d="M${f1(-w / 5)} 8V${L - 8}" stroke="#fff" stroke-opacity=".13" stroke-width="2" stroke-linecap="round"/>`;
  return { L, s };
}
// cubes on the skewer, each a little off square, with grill marks
function cubes(n, w, h, grad, r, mark) {
  let s = '', y = 0;
  for (let i = 0; i < n; i++) {
    const hh = h + (r() - .5) * 3, rot = f1((r() - .5) * 12);
    s += `<g transform="translate(0 ${f1(y + hh / 2)}) rotate(${rot})"><rect x="${f1(-w / 2 + 3)}" y="${f1(-hh / 2 + 4)}" width="${w}" height="${f1(hh)}" rx="4" fill="#000" opacity=".4"/>
      <rect x="${-w / 2}" y="${f1(-hh / 2)}" width="${w}" height="${f1(hh)}" rx="4.2" fill="url(#${grad})"/>
      <path d="M${-w / 2 + 2} ${f1(-hh / 5)}l${w - 4} -2.2M${-w / 2 + 2} ${f1(hh / 4)}l${w - 4} -2.2" stroke="${mark}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M${-w / 2 + 3} ${f1(-hh / 2 + 3)}h${w * .4}" stroke="#fff" stroke-opacity=".2" stroke-width="1.6" stroke-linecap="round"/></g>`;
    y += hh + 2.6;
  }
  return { L: y - 2.6, s };
}
// eggplant rounds with lamb between them
function patlican(r) {
  let s = '', y = 0;
  for (let i = 0; i < 9; i++) {
    if (i % 2 === 0) {
      s += `<g transform="translate(0 ${f1(y + 5.2)}) rotate(${f1((r() - .5) * 8)})"><ellipse cx="3" cy="4" rx="10.5" ry="5.2" fill="#000" opacity=".4"/><ellipse rx="10.5" ry="5.2" fill="#1F1126"/><ellipse rx="8.2" ry="3.4" fill="url(#g-egg)"/><path d="M-5 -.6h10M-4 1.4h8" stroke="#3a2208" stroke-opacity=".55" stroke-width="1"/></g>`;
      y += 10.4 + 2;
    } else {
      s += `<g transform="translate(0 ${f1(y + 6.5)})"><rect x="-4" y="-2.5" width="15" height="13" rx="5.5" fill="#000" opacity=".4"/><rect x="-7.5" y="-6.5" width="15" height="13" rx="5.5" fill="url(#g-kebap)"/><ellipse cx="${f1((r() - .5) * 6)}" cy="${f1((r() - .5) * 5)}" rx="1.8" ry="1.2" fill="#1c0904" opacity=".5"/></g>`;
      y += 13 + 2;
    }
  }
  return { L: y - 2, s };
}
const MEAT = {
  kebap: (r, k) => kebap(116, 15 * k, 'g-kebap', r),
  adana: (r, k) => kebap(130, 20 * k, 'g-adana', r, ['#F0472B', '#F8B533']),
  chickenkebap: (r, k) => kebap(116, 15 * k, 'g-ckebap', r, ['#B5371A']),
  lamb: (r, k) => cubes(6, 15.5 * k, 16.4, 'g-lamb', r, '#1c0904'),
  chicken: (r, k) => cubes(6, 15.5 * k, 16.4, 'g-chicken', r, '#6b2c06'),
  patlican: r => patlican(r)
};
const MIX = ['kebap', 'chicken', 'lamb', 'chickenkebap'];
function skewer(kind, x, i, seed, k) {
  const m = MEAT[kind](rnd(seed), k), y0 = 105 - m.L / 2, b = k > 1 ? 3.3 : 2.5;
  return `<g transform="translate(${f1(x)} 0)"><g class="sk" style="--i:${i}">
    <path d="M3 34V222Q${f1(3 + b)} 226 ${f1(3 + 2 * b)} 222V34Z" fill="#000" opacity=".3"/>
    <path d="M0 18L${f1(b)} 31V222Q0 227 ${f1(-b)} 222V31Z" fill="url(#g-blade)"/><path d="M${f1(-b * .36)} 30V221" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>
    <g transform="translate(0 ${f1(y0)})">${m.s}</g></g></g>`;
}
function bed() {
  const r = rnd(41), ash = ['#CFC8C0', '#BDB6AE', '#A9A29B', '#8D8680', '#77706A', '#DDD7D0', '#9A938C'];
  let lumps = '', sparks = '', under = '';
  for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 17; gx++) {
    const cx = 14 + gx * 20.8 + (r() - .5) * 8, cy = 40 + gy * 22 + (r() - .5) * 8, rad = 10 + r() * 4, n = 6, rot = r() * 6.28;
    const pts = Array.from({ length: n }, (_, k) => { const a = rot + k / n * 6.283, d = rad * (.75 + r() * .3); return f1(cx + Math.cos(a) * d) + ',' + f1(cy + Math.sin(a) * d * .9); }).join(' ');
    under += `<polygon points="${pts}" fill="${r() < .5 ? '#2A2321' : '#3A3230'}" stroke="#F08231" stroke-opacity=".55" stroke-width=".9"/>`;
  }
  for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 16; gx++) {
    const cx = 24 + gx * 20.8 + (r() - .5) * 9, cy = 51 + gy * 22 + (r() - .5) * 9, rad = 9 + r() * 4.5, n = 5 + Math.floor(r() * 3), rot = r() * 6.28;
    const pts = Array.from({ length: n }, (_, k) => { const a = rot + k / n * 6.283, d = rad * (.72 + r() * .38); return f1(cx + Math.cos(a) * d) + ',' + f1(cy + Math.sin(a) * d * .9); }).join(' ');
    const dark = r() < .1;
    lumps += `<polygon points="${pts}" fill="${dark ? '#2B2422' : ash[Math.floor(r() * ash.length)]}" stroke="${dark ? '#F08231' : '#4a4441'}" stroke-opacity="${dark ? .8 : .7}" stroke-width="${dark ? 1.2 : .9}"/>`;
    if (r() < .2) sparks += `<circle class="glow${r() < .5 ? ' g2' : ''}" cx="${f1(cx + rad * .8)}" cy="${f1(cy + rad * .5)}" r="${f1(1.6 + r() * 1.8)}" fill="#F8B533"/>`;
  }
  const grad = (id, a, b, c) => `<linearGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  mangal.innerHTML = `<defs>
    <linearGradient id="g-steel" x2="0" y2="1"><stop offset="0" stop-color="#B4BAC0"/><stop offset=".5" stop-color="#70757B"/><stop offset="1" stop-color="#3C4044"/></linearGradient>
    <linearGradient id="g-blade"><stop offset="0" stop-color="#7B8187"/><stop offset=".45" stop-color="#EEF1F3"/><stop offset="1" stop-color="#8E949A"/></linearGradient>
    <radialGradient id="g-glow"><stop offset="0" stop-color="#F8B533"/><stop offset=".4" stop-color="#F08231" stop-opacity=".85"/><stop offset="1" stop-color="#DC212B" stop-opacity="0"/></radialGradient>
    ${grad('g-kebap', '#571C0C', '#B8531F', '#64210E')}${grad('g-adana', '#6A130A', '#C9401B', '#74180C')}${grad('g-ckebap', '#A0521A', '#EBA13E', '#98501A')}
    ${grad('g-lamb', '#4A2013', '#A05A32', '#532618')}${grad('g-chicken', '#B8651B', '#F4B550', '#AE5E18')}${grad('g-egg', '#8C6A32', '#D9B36C', '#8A6630')}
    <clipPath id="c-bed"><rect x="14" y="40" width="332" height="130" rx="5"/></clipPath>
    <filter id="f-puff" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect x="7" y="36" width="352" height="150" rx="10" fill="#000" opacity=".45"/>
  <rect x="4" y="30" width="352" height="150" rx="10" fill="url(#g-steel)"/>
  <rect x="4.5" y="30.5" width="351" height="149" rx="9.5" fill="none" stroke="#E7EAEC" stroke-opacity=".35"/>
  <rect x="14" y="40" width="332" height="130" rx="5" fill="#0E0908"/>
  <g clip-path="url(#c-bed)">
    <rect x="14" y="40" width="332" height="130" fill="#8A2410" opacity=".7"/>
    <ellipse class="glow" cx="80" cy="96" rx="92" ry="58" fill="url(#g-glow)"/><ellipse class="glow g2" cx="196" cy="118" rx="100" ry="60" fill="url(#g-glow)"/><ellipse class="glow" cx="300" cy="88" rx="84" ry="56" fill="url(#g-glow)"/>
    ${under}${lumps}
    <g style="mix-blend-mode:soft-light"><ellipse class="glow g2" cx="120" cy="112" rx="130" ry="64" fill="url(#g-glow)"/><ellipse class="glow" cx="262" cy="100" rx="120" ry="64" fill="url(#g-glow)"/></g>
    ${sparks}
    <rect x="14" y="40" width="332" height="14" fill="#000" opacity=".35"/><rect x="14" y="40" width="10" height="130" fill="#000" opacity=".25"/>
  </g>
  <rect x="14" y="40" width="332" height="130" rx="5" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="2"/>
  <g id="sks"></g><g id="puffs"></g>`;
}
let current = null, cntNow = 0, cntT = 0;
function lay(item, animate) {
  const g = item.grill, N = g.n, pitch = N <= 3 ? 54 : N <= 6 ? 46 : 26.6, holder = $('#sks', mangal), old = [...holder.children];
  let html = '';
  for (let i = 0; i < N; i++) html += skewer(g.kind === 'mixed' ? MIX[i % MIX.length] : g.kind, 180 + (i - (N - 1) / 2) * pitch, i, 7 + i * 13 + N, N <= 6 ? 1.38 : 1);
  const put = () => { old.forEach(o => o.remove()); holder.insertAdjacentHTML('beforeend', html); if (!animate) $$('.sk', holder).forEach(s => s.style.animation = 'none'); };
  if (animate && old.length) { old.forEach(o => o.firstElementChild.classList.add('sk-out')); setTimeout(put, 200); } else put();
  if (animate) {
    mangal.classList.remove('flare'); void mangal.getBoundingClientRect(); mangal.classList.add('flare');
    const P = $('#puffs', mangal); P.innerHTML = '';
    for (let i = 0; i < Math.min(N, 5); i++) P.insertAdjacentHTML('beforeend', `<ellipse class="puff" style="--i:${i}" cx="${f1(180 + (i - (Math.min(N, 5) - 1) / 2) * (N > 5 ? 60 : pitch))}" cy="${84 + (i % 2) * 26}" rx="15" ry="20" fill="#fff" filter="url(#f-puff)"/>`);
  }
}
function paintPlateCta() {
  const b = $('.cta', plate); if (!b || !current) return;
  b.textContent = branch ? 'Order it from ' + branch.name : 'Pick your branch to order it';
}
function select(id, animate = true) {
  const item = byId(id); if (!item || !item.grill) return;
  const moved = current !== item; current = item; animate = animate && !RM;
  $$('.pick', picks).forEach(p => p.setAttribute('aria-pressed', p.dataset.id === id));
  if (moved || !$('#sks', mangal).children.length) lay(item, animate);
  // the count ticks to the new number
  const out = $('#cnt'), to = item.grill.n, from = cntNow; clearInterval(cntT);
  if (animate && from !== to) { let v = from; cntT = setInterval(() => { v += to > v ? 1 : -1; out.textContent = v; if (v === to) clearInterval(cntT); }, Math.max(28, 260 / Math.abs(to - from))); }
  else out.textContent = to;
  cntNow = to; $('#cnt-say').textContent = item.grill.say;
  plate.className = 'plate' + (item.photo ? ' has-photo' : '') + (animate ? ' swap' : '') + ' in';
  plate.innerHTML = (item.photo ? `<img src="media/p/${item.photo}.webp" alt="${esc(item.alt)}" width="208" height="208" loading="lazy">` : '') +
    `<div><h3>${esc(item.name)} <span>${money(item.price)}</span></h3><p class="desc">${esc(item.desc)}</p><p class="where">${item.cat === 'durum' ? 'Dürüm, wrapped in lavaş bread' : 'Tabak, a platter'}</p></div>
     <button class="cta" type="button" data-branch-open data-item="${item.id}"></button>`;
  paintPlateCta();
}
bed();
picks.innerHTML = C.menu.filter(m => m.grill).map(m => `<button class="pick" type="button" data-id="${m.id}" aria-pressed="false">${esc(m.name)} <small>${m.grill.n}</small></button>`).join('');
picks.addEventListener('click', e => { const p = e.target.closest('.pick'); if (!p) return; select(p.dataset.id); p.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); });
select('uc', false);                                     // "Our famous UC Kuzu Kebap" (their caption) is the one on the grill first
if ('IntersectionObserver' in window && !RM) {            // the grill starts empty and the three skewers land when you reach it
  $('#sks', mangal).innerHTML = '';
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); if (!$('#sks', mangal).children.length) lay(current, true); } }, { threshold: .45 });
  io.observe(mangal);
}

/* ---------- 4. the menü, in the order and words of their printed one ---------- */
const CHILI = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="#DC212B" d="M15.5 5.5c3.6 1.8 4.8 6.200 2.600 10.200C15.800 19.800 10.500 21.800 4 21.500c5.200-2 8.400-5 9.300-9.200.4-2.100.2-4.300-.8-5.600z"/><path fill="none" stroke="#4E9A3B" stroke-width="2.200" stroke-linecap="round" d="M14.500 6.200c.2-2 1.300-3.300 3.300-4"/></svg>';
$('#menu-cols').innerHTML = C.cats.map(([id, label], k) => `<div class="cat" data-reveal style="--d:${k * .06}s"><h3>${esc(label)}</h3>` +
  C.menu.filter(m => m.cat === id).map(m => `<div class="row"><div class="row-top"><b>${esc(m.name)}</b>${m.star ? '<i class="star" aria-hidden="true">★</i>' : ''}${m.hot ? '<i>' + CHILI + '</i>' : ''}<span>${money(m.price)}</span></div>
    <p>${esc(m.desc)}</p></div>`).join('') + (id === 'durum' ? '<p class="back"><a href="#grill">See them on the grill</a></p>' : '') + '</div>').join('');
$('#notes').innerHTML = C.notes.map(n => `<li>${esc(n)}</li>`).join('');
$('#pdf').href = C.menuPdf;
const go = el => el && el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });

/* ---------- 5. page machinery ---------- */
paintBranch();
document.addEventListener('click', e => {                 // smooth scrolling for in-page links only (never on html: it trips the scroll lock check)
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href') === '#' || e.defaultPrevented) return;
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); go(t); history.replaceState(null, '', a.getAttribute('href'));
});
new IntersectionObserver(es => $('.nav').classList.toggle('scrolled', !es[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);
UI.rail($('#how-rail'), $('#how-dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
