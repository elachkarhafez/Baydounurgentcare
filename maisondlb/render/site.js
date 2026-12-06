/* Maison D. The page is their three-tier stand: the monogram sits on top like a finial, their own photo fills the arch,
   and the three plates are the three things they serve on it (Heritage Tea Club, Breakfast à l'Automne, Bridgerton Afternoon Tea). */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;

/* state the onDone callback touches is declared before Sign.intro (on a second visit onDone runs synchronously) */
const stand = $('#stand'), tiersEl = $('#tiers'), arch = $('#arch'), onit = $('#onit');
let pick = 0;

/* 0. the traced wordmark in the nav (lettering is traced, never re-set) */
const W = LOGO.parts.filter(p => p.group === 'word');
const wb = W.reduce((b, p) => [Math.min(b[0], p.bbox[0]), Math.min(b[1], p.bbox[1]), Math.max(b[2], p.bbox[2]), Math.max(b[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
Sign.mount($('#wordmark'), { viewBox: [wb[0] - 6, wb[1] - 6, wb[2] - wb[0] + 12, wb[3] - wb[1] + 12], parts: W }, { label: 'Maison D', glow: false, stroke: false });

/* 1. the opening: the monogram draws in teal ink and fills, MAISON · D rises letter by letter, GOURMET CAFÉ follows,
   blush petals open out of the mark ("where taste blooms"), a shine crosses, then the logo settles on top of the stand
   and the lettering lets go so only the monogram stays as the finial. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Maison D, Gourmet Café', glow: false, strokeWidth: 9, strokeColor: '#083941' },
  exit: 'fade',
  handoff: { at: 1.62, dur: .56 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .78 },
    { type: 'fill', target: 'mark', at: .58, dur: .42 },
    { type: 'particles', from: 'mark', shape: 'petal', count: 18, color: ['#EBA1A4', '#F5D5D2', '#EBA1A4'], angle: -90, spread: 150, speed: 520, gravity: 260, size: 66, life: 1.1, dur: .35, at: .74 },
    { type: 'rise', target: 'word', at: .78, dur: .46, stagger: .055, order: 'x', dy: 90 },
    { type: 'rise', target: 'sub', at: 1.1, dur: .36, stagger: .022, order: 'x', dy: 50 },
    { type: 'sweep', target: 'mark', at: 1.24, dur: .5 },
    { type: 'custom', at: 1.78, run: (c) => { c.pick(['word', 'sub']).forEach(x => c.animate(x.g, [{ opacity: 1 }, { opacity: 0 }], { at: 1.78, dur: .3, ease: 'ease-in' })); return 2.08; } }
  ],
  onDone: () => { stand.classList.add('settle'); }
});

/* 2. the stand: tap a plate, the arch shows that photo and the card below says what comes on it */
const telHref = 'tel:' + C.phone, waHref = t => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t);
arch.innerHTML = C.stands.map((s, i) => `<img src="${s.photo}" alt="${esc(s.alt)}" width="800" height="1200"${i ? ' loading="lazy"' : ''} class="${i ? '' : 'on'}">`).join('');
tiersEl.innerHTML = C.stands.map((s, i) => `<button type="button" class="tier" role="tab" id="tier-${s.id}" aria-controls="onit" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}">${esc(s.tier)}</button>`).join('');
const tiers = $$('.tier', tiersEl), shots = $$('img', arch);

function card(s) {
  const groups = (s.groups || []).map(([h, list]) => `<div class="grp"><h3>${esc(h)}</h3><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
  return `<p class="kicker">On the stand</p>
    <h2>${esc(s.name)}</h2>
    <div class="meta">${s.meta.map(m => `<span>${esc(m)}</span>`).join('')}</div>
    <p class="lead">${esc(s.line)}</p>
    ${s.quote ? `<blockquote>“${esc(s.quote)}”<small>${esc(s.quoteBy)}</small></blockquote>` : ''}
    ${groups ? `<div class="grps">${groups}</div>` : ''}
    ${s.extra ? `<div class="duo">${s.extra.map(([src, alt]) => `<img src="${src}" alt="${esc(alt)}" width="720" height="960" loading="lazy">`).join('')}</div>` : ''}
    ${s.foot ? `<p class="foot">${esc(s.foot)}</p>` : ''}
    ${s.ask ? `<p class="ask">${esc(s.ask)}</p>` : ''}
    <p class="onitact"><a class="btn btn-solid" href="${telHref}">Call to reserve</a><a class="btn" href="${waHref(s.wa)}" target="_blank" rel="noopener">Reserve on WhatsApp</a></p>`;
}
function show(i, focus) {
  pick = i; const s = C.stands[i];
  tiers.forEach((t, j) => { t.setAttribute('aria-selected', i === j ? 'true' : 'false'); t.tabIndex = i === j ? 0 : -1; });
  shots.forEach((im, j) => im.classList.toggle('on', i === j));
  onit.setAttribute('aria-labelledby', 'tier-' + s.id);
  onit.classList.toggle('two', (s.groups || []).length > 1);
  onit.classList.remove('swap'); onit.innerHTML = card(s); void onit.offsetWidth; onit.classList.add('swap');
  if (focus) tiers[i].focus();
}
tiers.forEach((t, i) => {
  t.addEventListener('click', () => show(i));
  t.addEventListener('keydown', e => {
    const k = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (k) { e.preventDefault(); show((pick + k + tiers.length) % tiers.length, true); }
  });
});
show(0);
/* the arch photo is also a way in: tap it to bring the next plate up */
arch.addEventListener('click', () => show((pick + 1) % tiers.length));

/* 3. la carte, set like a page of their printed menu */
const money = n => '$' + (n % 1 ? n.toFixed(2) : n);
const tabs = $('#tabs'), rows = $('#rows'), served = $('#served');
tabs.innerHTML = C.cats.map(([id, label], i) => `<button type="button" class="tab" role="tab" aria-selected="${i ? 'false' : 'true'}" data-cat="${id}">${esc(label)}</button>`).join('');
function carte(id) {
  $$('.tab', tabs).forEach(b => b.setAttribute('aria-selected', b.dataset.cat === id ? 'true' : 'false'));
  const cat = C.cats.find(c => c[0] === id);
  served.hidden = !cat[2]; served.textContent = cat[2];
  rows.innerHTML = C.menu.filter(m => m[0] === id).map(([, name, desc, price], k) =>
    `<li style="animation-delay:${Math.min(k, 10) * 25}ms"><b>${esc(name)}</b><i>${money(price)}</i>${desc ? `<small>${esc(desc)}</small>` : ''}</li>`).join('');
}
tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) carte(b.dataset.cat); });
carte(C.cats[0][0]);

/* 4. cakes and tartes to order, and their feed */
$('#cakerail').innerHTML = C.cakes.map(([name, price, photo]) => `<article class="card"><img src="${photo}" alt="${esc(name)}, as printed on their special order menu" width="600" height="540" loading="lazy"><h3>${esc(name)}</h3><p><span class="price">${money(price)}</span> · serves 7 to 8</p></article>`).join('');
$('#feedrail').innerHTML = C.feed.map(([photo, alt, title, line, post]) => `<article class="card"><img src="${photo}" alt="${esc(alt)}" width="720" height="960" loading="lazy"><h3>${esc(title)}</h3><p>${esc(line)}</p><a href="https://www.instagram.com/p/${post}/" target="_blank" rel="noopener">See the post</a></article>`).join('');
UI.rail($('#cakerail'), $('#cakedots'));
UI.rail($('#feedrail'), $('#feeddots'));

/* 5. hand-offs and page machinery */
$$('[data-call]').forEach(a => { a.href = telHref; });
$$('[data-wa]').forEach(a => { a.href = waHref(a.dataset.wa); });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + C.ig + '/'; });
$$('[data-menu-food]').forEach(a => { a.href = C.menuFood; });
$$('[data-menu-drinks]').forEach(a => { a.href = C.menuDrinks; });
/* smooth in-page jumps in JS only (CSS scroll-behavior trips the QA scroll-lock check) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: UI.RM() ? 'auto' : 'smooth' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
