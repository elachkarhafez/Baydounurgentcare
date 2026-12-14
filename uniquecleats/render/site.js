/* Unique Cleats storefront. Concept: the page is their cleat wall as a clean shop, browsed by size, because they keep
   stock by size (their IG highlights are size shelves) and sell pair by pair. Data: assets/store.js (edited at /admin). */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, S = window.UCStore;
const LOGO = /*PARTS*/;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = S.money;

/* ---------- 1. the opening: the U shield draws, the wordmark resolves, CLEATS settles between the rules, hand-off ---------- */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Unique Cleats', glow: false, strokeWidth: .9, strokeColor: '#CE1E28' },
  exit: 'fade',
  handoff: { at: 1.28, dur: .38 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .55, stagger: .06 },
    { type: 'fill', target: 'mark', at: .42, dur: .22 },
    { type: 'custom', at: .5, run(c) {
      // UNIQUE resolves: each letter comes in from wider spacing and settles, fast and even
      const parts = c.pick('word'), vb = c.vb, mid = vb[0] + vb[2] / 2;
      parts.forEach((x, k) => {
        const b = x.g.getBBox ? x.g.getBBox() : { x: mid, width: 0 }, off = ((b.x + b.width / 2) - mid) * .22;
        c.animate(x.g, [{ translate: off + 'px 0px', opacity: 0, filter: 'blur(2px)' }, { translate: '0px 0px', opacity: 1, filter: 'blur(0px)' }], { at: .5 + k * .035, dur: .42, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      return 1.1;
    } },
    { type: 'custom', at: .82, run(c) {
      const [l, r] = [c.pick('rule-l')[0], c.pick('rule-r')[0]];
      if (l) { l.g.style.transformOrigin = '100% 50%'; c.animate(l.g, [{ scale: '0 1', opacity: 0 }, { scale: '1 1', opacity: 1 }], { at: .82, dur: .36, ease: 'cubic-bezier(.2,.8,.2,1)' }); }
      if (r) { r.g.style.transformOrigin = '0% 50%'; c.animate(r.g, [{ scale: '0 1', opacity: 0 }, { scale: '1 1', opacity: 1 }], { at: .82, dur: .36, ease: 'cubic-bezier(.2,.8,.2,1)' }); }
      return 1.18;
    } },
    { type: 'rise', target: 'sub', order: 'x', at: .9, dur: .3, stagger: .03, dy: 5 },
    { type: 'sweep', at: 1.0, dur: .34 }
  ]
});

/* ---------- 2. viewer prefs ---------- */
const pref = { get(k, d) { try { const v = localStorage.getItem('uc-' + k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('uc-' + k, v); } catch (e) { } } };
let unit = pref.get('unit', 'us');
const F = { size: new Set(), brand: new Set(), silo: new Set(), cond: new Set(), instock: false };
const num = v => parseFloat(v) || 0;
const sizeLabel = z => unit === 'eu' ? (z.eu ? 'EU ' + z.eu : (z.us ? 'US ' + z.us : '')) : (z.us ? 'US ' + z.us : (z.eu ? 'EU ' + z.eu : ''));
const sizeShort = z => (unit === 'eu' ? (z.eu || (z.us && 'US ' + z.us)) : (z.us || (z.eu && 'EU ' + z.eu))) || '';
const hasSizes = p => (p.sizes || []).some(z => z.us || z.eu);
const inStock = p => S.qtyOf(p) > 0;
const photo = p => (p.photos && p.photos[0]) || '';
const settings = () => S.get().settings;

/* ---------- 3. filters ---------- */
function facet(list, fn) { const m = new Map(); list.forEach(p => fn(p).forEach(([k, label, sort]) => { if (k && !m.has(k)) m.set(k, { label, sort }); })); return [...m.entries()].sort((a, b) => (a[1].sort ?? 0) - (b[1].sort ?? 0) || a[1].label.localeCompare(b[1].label)); }
function chipRow(el, key, entries) {
  // drop selections that no longer exist
  [...F[key]].forEach(v => { if (!entries.some(([k]) => k === v)) F[key].delete(v); });
  el.innerHTML = entries.map(([k, o]) => `<button type="button" class="chip" data-k="${esc(k)}" aria-pressed="${F[key].has(k)}">${esc(o.label)}</button>`).join('') || '<span class="small">None yet</span>';
  el.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k; F[key].has(k) ? F[key].delete(k) : F[key].add(k); b.setAttribute('aria-pressed', F[key].has(k)); renderGrid(true); };
}
function renderFilters() {
  const list = S.visible();
  chipRow($('[data-f=size]'), 'size', facet(list, p => p.sizes.filter(z => z.us || z.eu).map(z => [S.sizeKey(z), sizeShort(z), num(z.us) || num(z.eu) - 33])));
  chipRow($('[data-f=brand]'), 'brand', facet(list, p => [[p.brand, p.brand]]));
  chipRow($('[data-f=silo]'), 'silo', facet(list, p => [[p.silo, p.silo]]));
  chipRow($('[data-f=cond]'), 'cond', facet(list, p => [[p.condition, S.COND[p.condition] || p.condition, { 'new': 0, used: 1, ask: 2 }[p.condition]]]));
  $('[data-unit-label]').textContent = unit.toUpperCase();
}
function matches(p) {
  if (F.brand.size && !F.brand.has(p.brand)) return false;
  if (F.silo.size && !F.silo.has(p.silo)) return false;
  if (F.cond.size && !F.cond.has(p.condition)) return false;
  if (F.size.size && !p.sizes.some(z => F.size.has(S.sizeKey(z)) && (!F.instock || +z.qty > 0))) return false;
  if (F.instock && !inStock(p)) return false;
  return true;
}
const fcount = () => F.size.size + F.brand.size + F.silo.size + F.cond.size + (F.instock ? 1 : 0);

/* ---------- 4. the grid ---------- */
function priceHTML(p) {
  if (p.price != null && p.price !== '') return `<p class="pr">${money(p.price)}</p>`;
  return `<p class="pr none">Price coming soon · <em>DM us</em></p>`;
}
function cardHTML(p) {
  const n = S.qtyOf(p), b = [];
  if (p.demo) b.push('<span class="badge demo">Demo item</span>');
  if (!n) b.push('<span class="badge dark">Sold out</span>');
  else if (p.featured && !p.demo) b.push('<span class="badge">Featured</span>');
  if (n === 1 && hasSizes(p) && p.price != null) b.push('<span class="badge red">Last one</span>');
  const sizes = p.sizes.filter(z => (z.us || z.eu) && +z.qty > 0);
  const sub = [p.silo, p.colorway].filter(Boolean).join(' · ');
  const sz = sizes.length ? sizes.map(sizeShort).join(', ') : (hasSizes(p) ? 'Sold out' : 'Sizes: ask us');
  return `<li class="card" data-id="${esc(p.id)}"><a href="#p/${encodeURIComponent(p.id)}" aria-label="${esc(p.name)}">
    <div class="ph"><img src="${esc(photo(p))}" alt="${esc(p.name)}" width="600" height="600" loading="lazy">${p.photos[1] ? `<img class="alt" src="${esc(p.photos[1])}" alt="" width="600" height="600" loading="lazy">` : ''}<div class="badges">${b.join('')}</div></div>
    <div class="meta"><p class="nm">${esc(p.name)}</p><p class="sub">${esc(sub)}</p><p class="sub">${esc(sz)}</p>${priceHTML(p)}</div></a></li>`;
}
let gridTimer = 0;
function renderGrid(animate) {
  const grid = $('[data-grid]');
  const list = S.visible().filter(matches).sort((a, b) => (inStock(b) - inStock(a)) || ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)) || ((a.demo ? 1 : 0) - (b.demo ? 1 : 0)) || (b.added - a.added));
  const paint = () => {
    grid.innerHTML = list.map(cardHTML).join('');
    $('[data-empty]').hidden = !!list.length;
    const total = S.visible().length;
    $('[data-count]').textContent = list.length === total ? `(${total})` : `(${list.length} of ${total})`;
    $('[data-count-n]').textContent = list.length;
    $('[data-fcount]').textContent = fcount() || '';
    if (animate && !RM()) [...grid.children].forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: Math.min(i, 8) * 35, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  };
  clearTimeout(gridTimer);
  if (animate && !RM() && grid.children.length) { [...grid.children].forEach(li => li.classList.add('leaving')); gridTimer = setTimeout(paint, 170); }
  else paint();
}

/* filter panel: a sheet on phones, a sidebar on desktop */
const fpanel = $('#filters'), fscrim = Object.assign(document.createElement('div'), { className: 'fscrim' });
document.body.appendChild(fscrim);
const desk = () => matchMedia('(min-width:1000px)').matches;
function fopen() { if (desk()) return; fpanel.classList.add('open'); fscrim.classList.add('open'); document.documentElement.classList.add('pr-modal'); setTimeout(() => $('.f-top .pr-x', fpanel).focus({ preventScroll: true }), 60); }
function fclose() { fpanel.classList.remove('open'); fscrim.classList.remove('open'); document.documentElement.classList.remove('pr-modal'); }
$('[data-fopen]').addEventListener('click', fopen);
$$('[data-fclose]').forEach(b => b.addEventListener('click', fclose));
fscrim.addEventListener('click', fclose);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && fpanel.classList.contains('open')) fclose(); });
$$('[data-fclear]').forEach(b => b.addEventListener('click', () => { ['size', 'brand', 'silo', 'cond'].forEach(k => F[k].clear()); F.instock = false; $('[data-instock]').checked = false; renderFilters(); renderGrid(true); }));
$('[data-instock]').addEventListener('change', e => { F.instock = e.target.checked; renderGrid(true); });

function setUnit(u) {
  unit = u; pref.set('unit', u);
  $$('[data-unit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.unit === u));
  renderFilters(); renderGrid(false); if (pvId) renderPV();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-unit]'); if (b) setUnit(b.dataset.unit); });

/* ---------- 5. product page (#p/<id>) ---------- */
const pv = $('[data-pv]');
let pvId = null, pvSize = null, pvLast = null;
function renderPV() {
  const p = S.product(pvId);
  if (!p || p.hidden) { closePV(true); return; }
  const sized = p.sizes.filter(z => z.us || z.eu), priced = p.price != null && p.price !== '';
  if (pvSize && !sized.some(z => S.sizeKey(z) === pvSize && +z.qty > 0)) pvSize = null;
  const b = [];
  if (p.demo) b.push('<span class="badge demo">Demo item</span>');
  if (!S.qtyOf(p)) b.push('<span class="badge dark">Sold out</span>');
  const sizesHTML = sized.length ? `<div class="sizegrid" role="radiogroup" aria-label="Pick a size">${sized.map(z => {
      const k = S.sizeKey(z), q = +z.qty || 0;
      return `<button type="button" class="sz" role="radio" data-size="${esc(k)}" aria-checked="${pvSize === k}" ${q ? '' : 'disabled'} aria-label="${esc(sizeLabel(z))}${q ? (q === 1 ? ', last one' : ', ' + q + ' in stock') : ', sold out'}">${esc(sizeShort(z))}${q === 1 ? '<small>Last one</small>' : ''}</button>`;
    }).join('')}</div>`
    : `<p class="sz-ask">Sizes for this pair aren't listed yet. DM us your size and we'll tell you if it's there.</p>`;
  const canAdd = priced && sized.length && S.qtyOf(p) > 0;
  const condTxt = (S.COND[p.condition] || '') + (p.condNotes ? ` · ${p.condNotes}` : '');
  const st = settings();
  $('[data-pv-body]').innerHTML = `
    <div class="gal"><div class="gal-rail" data-galrail>${p.photos.map((src, i) => `<figure><img src="${esc(src)}" alt="${esc(p.name)}${p.photos.length > 1 ? `, photo ${i + 1}` : ''}" width="900" height="900"></figure>`).join('')}</div><div class="gal-dots" data-galdots></div></div>
    <div class="pv-info">
      <div class="badges">${b.join('')}</div>
      <h2 id="pv-name">${esc(p.name)}</h2>
      <p class="pv-sub">${esc([p.brand, p.silo, p.colorway].filter(Boolean).join(' · '))}</p>
      ${priced ? `<p class="pv-price">${money(p.price)}</p>` : `<p class="pv-price none">Price coming soon. DM us for the price.</p>`}
      ${condTxt ? `<p class="pv-cond"><b>Condition:</b> ${esc(condTxt)}</p>` : ''}
      <div class="pv-sizes-h"><span>Select size</span><span class="unit" role="group" aria-label="Size system"><button type="button" data-unit="us" aria-pressed="${unit === 'us'}">US</button><button type="button" data-unit="eu" aria-pressed="${unit === 'eu'}">EU</button></span></div>
      ${sizesHTML}
      <div class="pv-actions">
        ${canAdd ? `<button class="btn wide" type="button" data-add ${pvSize ? '' : 'disabled'}>${pvSize ? 'Add to bag' : 'Select a size'}</button>` : ''}
        <a class="btn ${canAdd ? 'line dark' : ''} wide" href="${C.dm}" target="_blank" rel="noopener" data-askdm>Ask about this pair in DMs</a>
      </div>
      <p class="pv-note"><b>${esc(st.finalText || 'All sales are final.')}</b> Check your size with us before you pay.</p>
      <div class="pv-desc">${p.desc ? `<p>${esc(p.desc)}</p>` : ''}${p.post ? `<p><a class="tlink" href="${esc(p.post)}" target="_blank" rel="noopener">See the post on Instagram</a></p>` : ''}</div>
    </div>`;
  const rail = $('[data-galrail]'), dots = $('[data-galdots]');
  if (p.photos.length > 1) UI.rail(rail, dots); else dots.hidden = true;
  if (!RM()) $$('.gal-rail figure img, .pv-info > *', pv).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: Math.min(i, 10) * 30, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
}
function openPV(id) {
  pvId = id; pvSize = null; pvLast = document.activeElement;
  renderPV(); if (!pvId) return;
  pv.hidden = false; void pv.offsetWidth; pv.classList.add('open'); pv.scrollTop = 0;
  document.documentElement.classList.add('pr-modal');
  setTimeout(() => $('.pv-back', pv).focus({ preventScroll: true }), 60);
}
function closePV(fromRoute) {
  if (!pvId) return;
  pvId = null; pv.classList.remove('open'); document.documentElement.classList.remove('pr-modal');
  setTimeout(() => { if (!pv.classList.contains('open')) pv.hidden = true; }, RM() ? 0 : 280);
  if (!fromRoute && location.hash.startsWith('#p/')) history.pushState(null, '', location.pathname + location.search + '#shop');
  if (pvLast && pvLast.focus) pvLast.focus({ preventScroll: true });
}
function route() { const m = location.hash.match(/^#p\/(.+)$/); if (m) openPV(decodeURIComponent(m[1])); else if (pvId) closePV(true); }
addEventListener('hashchange', route);
$('[data-pv-close]').addEventListener('click', () => closePV());
pv.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.pr-sheet.open')) closePV(); });
pv.addEventListener('click', e => {
  const sz = e.target.closest('.sz');
  if (sz && !sz.disabled) { pvSize = sz.dataset.size; $$('.sz', pv).forEach(x => x.setAttribute('aria-checked', x === sz)); const a = $('[data-add]', pv); if (a) { a.disabled = false; a.textContent = 'Add to bag'; } return; }
  if (e.target.closest('[data-add]')) { addToBag(pvId, pvSize); return; }
  const dm = e.target.closest('[data-askdm]');
  if (dm) {
    const p = S.product(pvId), z = p.sizes.find(x => S.sizeKey(x) === pvSize);
    const msg = `Hi Unique Cleats! I'm interested in the ${p.name}${p.colorway ? ' (' + p.colorway + ')' : ''}. My size is ${z ? sizeLabel(z) : '___'}. Shipping to ___. Is it available and what's the price?`;
    UI.toast(copy(msg) ? 'Message copied. Paste it in the DM.' : 'Opening our DMs');
  }
});
function copy(text) { let ok = false; try { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove(); } catch (e) { } try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => { }); ok = true; } catch (e) { } return ok; }

/* ---------- 6. bag ---------- */
const bagSheet = UI.sheet($('[data-bagsheet]'));
function addToBag(id, size) {
  const p = S.product(id); if (!p || p.price == null || !size) return;
  const z = p.sizes.find(x => S.sizeKey(x) === size); if (!z || !(+z.qty > 0)) return;
  const bag = S.bag(), have = bag.find(l => l.id === id && l.size === size);
  if (have) have.qty = Math.min(+z.qty, (+have.qty || 1) + 1); else bag.push({ id, size, qty: 1 });
  S.setBag(bag); UI.toast(`${p.name}, ${sizeLabel(z)} is in your bag`);
  renderBag(); bagSheet.open();
}
function paintBagCount() { const n = S.bagLines().reduce((a, l) => a + l.qty, 0); $$('[data-bag-count]').forEach(b => b.textContent = n || ''); }
function shipFor(country) { return S.shipFee(country); }
function renderBag() {
  const lines = S.bagLines(), body = $('[data-bag-body]');
  paintBagCount();
  if (!lines.length) { body.innerHTML = `<p class="bagempty">Your bag is empty. Pairs with a price can go in the bag; for the rest, DM us.</p><a class="btn wide" href="#shop" data-close>Shop the pairs</a>`; return; }
  const sub = lines.reduce((a, l) => a + l.line, 0);
  body.innerHTML = lines.map(l => `<div class="bline" data-line="${esc(l.id)}" data-size="${esc(l.size)}"><img src="${esc(photo(l.p))}" alt="" width="72" height="72">
      <div><p class="nm">${esc(l.p.name)}</p><p class="sub">${esc(sizeLabel(l.z))}${l.p.demo ? ' · Demo item' : ''}</p>
      <span class="qty"><button type="button" data-q="-1" aria-label="One less">−</button><span>${l.qty}</span><button type="button" data-q="1" aria-label="One more" ${l.qty >= +l.z.qty ? 'disabled' : ''}>+</button></span><button class="rm" type="button" data-rm>Remove</button></div>
      <b>${money(l.line)}</b></div>`).join('') +
    `<div class="sum"><div><span>Subtotal</span><b>${money(sub)}</b></div><div><span>Shipping</span><span>Worked out at checkout</span></div></div>
     <p class="small" style="margin-bottom:12px">${esc(settings().finalText || 'All sales are final.')}</p>
     <button class="btn wide" type="button" data-checkout>Checkout</button>`;
}
$('[data-bag-body]').addEventListener('click', e => {
  const line = e.target.closest('[data-line]');
  if (e.target.closest('[data-checkout]')) { bagSheet.close(true); startCheckout(); return; }
  if (!line) return;
  const bag = S.bag(), l = bag.find(x => x.id === line.dataset.line && x.size === line.dataset.size); if (!l) return;
  if (e.target.closest('[data-rm]')) bag.splice(bag.indexOf(l), 1);
  const q = e.target.closest('[data-q]'); if (q) { l.qty = Math.max(1, (+l.qty || 1) + +q.dataset.q); }
  S.setBag(bag); renderBag();
});
document.addEventListener('click', e => { if (e.target.closest('[data-bag]')) { renderBag(); bagSheet.open(e.target.closest('[data-bag]')); } });

/* ---------- 7. checkout: details, then Pay with Zelle, then confirmation ---------- */
const coSheet = UI.sheet($('[data-cosheet]'));
let co = { step: 0, data: {}, code: '' };
function startCheckout() { if (!S.bagLines().length) return; co = { step: 0, data: co.data || {}, code: '' }; renderCO(); coSheet.open(); }
function totals() {
  const lines = S.bagLines(), sub = lines.reduce((a, l) => a + l.line, 0), fee = shipFor(co.data.country || 'US');
  return { lines, sub, fee, total: sub + (fee || 0) };
}
function steps(n) { return `<div class="co-steps" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`; }
function renderCO() {
  const body = $('[data-co-body]'), st = settings(), d = co.data, t = totals();
  if (co.step === 0) {
    const countries = (st.countries && st.countries.length ? st.countries : ['US', 'EU', 'UK', 'CA']);
    body.innerHTML = steps(0) + `<form class="cofields" data-coform novalidate>
      <label class="f wide"><span>Full name</span><input name="name" autocomplete="name" value="${esc(d.name || '')}" required></label>
      <label class="f"><span>Email</span><input name="email" type="email" autocomplete="email" value="${esc(d.email || '')}" required></label>
      <label class="f"><span>Phone</span><input name="phone" type="tel" autocomplete="tel" value="${esc(d.phone || '')}" required></label>
      <label class="f wide"><span>Country</span><select name="country" required>${countries.map(c => `<option value="${c}" ${d.country === c ? 'selected' : ''}>${esc(S.COUNTRIES[c] || c)}</option>`).join('')}</select></label>
      <label class="f wide"><span>Address</span><input name="addr1" autocomplete="address-line1" value="${esc(d.addr1 || '')}" required></label>
      <label class="f wide"><span>Apartment, suite (optional)</span><input name="addr2" autocomplete="address-line2" value="${esc(d.addr2 || '')}"></label>
      <label class="f"><span>City</span><input name="city" autocomplete="address-level2" value="${esc(d.city || '')}" required></label>
      <label class="f"><span>State / region</span><input name="region" autocomplete="address-level1" value="${esc(d.region || '')}"></label>
      <label class="f"><span>ZIP / postcode</span><input name="zip" autocomplete="postal-code" value="${esc(d.zip || '')}" required></label>
      <div class="f wide"><label class="check"><input type="checkbox" name="final" required ${d.final ? 'checked' : ''}><span>I understand all sales are final</span></label></div>
      <p class="err f wide" data-coerr hidden></p>
      <div class="f wide sum"><div><span>Subtotal</span><b>${money(t.sub)}</b></div><div><span>Shipping</span><span data-coship></span></div></div>
      <button class="btn wide f" type="submit" style="grid-column:1/-1">Continue to payment</button>
      <p class="small f wide">We ship only to the US, EU, UK and Canada.</p></form>`;
    const form = $('[data-coform]', body), shipEl = $('[data-coship]', body);
    const paintShip = () => { const f = shipFor(form.country.value); shipEl.textContent = f == null ? 'Confirmed by email after you order' : money(f); };
    form.country.addEventListener('change', paintShip); paintShip();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(form)); fd.final = form.final.checked;
      const bad = [];
      ['name', 'email', 'phone', 'addr1', 'city', 'zip'].forEach(k => { const ok = (fd[k] || '').trim() && (k !== 'email' || /^\S+@\S+\.\S+$/.test(fd[k])); form[k].classList.toggle('bad', !ok); if (!ok) bad.push(k); });
      const err = $('[data-coerr]', body);
      if (bad.length) { err.hidden = false; err.textContent = 'Fill in ' + bad.map(k => ({ addr1: 'address', zip: 'ZIP / postcode' })[k] || k).join(', ') + '.'; form[bad[0]].focus(); return; }
      if (!fd.final) { err.hidden = false; err.textContent = 'Tick the box to confirm you understand all sales are final.'; form.final.focus(); return; }
      co.data = fd; co.code = co.code || S.code(); co.step = 1; renderCO(); body.scrollIntoView && $('.pr-sheet-top', $('[data-cosheet]')).scrollIntoView({ block: 'start' });
    });
  } else if (co.step === 1) {
    const rec = st.zelleRecipient, intl = d.country && d.country !== 'US';
    body.innerHTML = steps(1) + `<div class="zelle">
        <h3>Pay with Zelle</h3>
        <p class="small" style="margin:4px 0 6px">Send the exact amount in your bank app and put the order code in the memo.</p>
        <div class="zrow"><div><span>Send to</span><br><b>${rec ? esc(rec) : 'Zelle recipient not set'}</b>${rec ? '' : '<span class="ph-note">Demo placeholder</span>'}${st.zelleName ? `<br><span>${esc(st.zelleName)}</span>` : ''}</div>${rec ? `<button class="copy" type="button" data-copy="${esc(rec)}">Copy</button>` : ''}</div>
        <div class="zrow"><div><span>Amount</span><br><b>${money(t.total)}</b>${t.fee == null ? '<br><span>Items only. Shipping is confirmed by email.</span>' : ''}</div><button class="copy" type="button" data-copy="${(t.total).toFixed(2)}">Copy</button></div>
        <div class="zrow"><div><span>Memo (order code)</span><br><b>${esc(co.code)}</b></div><button class="copy" type="button" data-copy="${esc(co.code)}">Copy</button></div>
      </div>
      ${intl ? `<p class="pv-note">Shipping outside the US? ${esc(st.intlNote || '')} DM us with your order code and we'll send the details.</p>` : `<p class="small">${esc(st.intlNote || '')}</p>`}
      <div class="sum">${t.lines.map(l => `<div><span>${esc(l.p.name)}, ${esc(sizeLabel(l.z))} × ${l.qty}</span><span>${money(l.line)}</span></div>`).join('')}<div class="tot"><span>Total</span><span>${money(t.total)}</span></div></div>
      <button class="btn red wide" type="button" data-sent>I've sent the payment</button>
      <button class="btn line dark wide" type="button" data-coback style="margin-top:8px">Back to details</button>`;
  } else {
    body.innerHTML = steps(2) + `<div class="done"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.4"/></svg></div>
      <h3>Order placed</h3><p class="code">${esc(co.code)}</p>
      <p>Status: <b>Awaiting Zelle confirmation</b>. Once the payment shows up, we confirm it and ship. A copy goes to ${esc(co.data.email || 'your email')} in the live version.</p>
      <p class="small" style="margin-top:10px">${esc(st.finalText || 'All sales are final.')} Questions? DM us with your order code.</p>
      <a class="btn wide" href="${C.dm}" target="_blank" rel="noopener" style="margin-top:14px">DM @uniquecleats</a>
      <button class="btn line dark wide" type="button" data-close style="margin-top:8px">Keep shopping</button></div>`;
  }
}
$('[data-co-body]').addEventListener('click', e => {
  const c = e.target.closest('[data-copy]'); if (c) { UI.toast(copy(c.dataset.copy) ? 'Copied' : c.dataset.copy); return; }
  if (e.target.closest('[data-coback]')) { co.step = 0; renderCO(); return; }
  if (e.target.closest('[data-sent]')) {
    const t = totals(); if (!t.lines.length) return;
    const d = co.data;
    S.placeOrder({ code: co.code, customer: { name: d.name, email: d.email, phone: d.phone, country: d.country, addr1: d.addr1, addr2: d.addr2, city: d.city, region: d.region, zip: d.zip },
      items: t.lines.map(l => ({ id: l.id, name: l.p.name, size: l.size, sizeLabel: [l.z.us && 'US ' + l.z.us, l.z.eu && 'EU ' + l.z.eu].filter(Boolean).join(' / '), qty: l.qty, price: l.p.price, demo: !!l.p.demo })),
      subtotal: t.sub, shipping: t.fee, total: t.total });
    S.setBag([]); paintBagCount(); co.step = 2; renderCO();
  }
});

/* ---------- 8. sell us a pair (demo: mailto + Web Share, saved for /admin) ---------- */
const sellForm = $('[data-sell]'), thumbs = $('[data-thumbs]');
let picked = []; // { file, thumb }
function paintThumbs() {
  thumbs.innerHTML = picked.map((x, i) => `<li><img src="${x.thumb}" alt="Your photo ${i + 1}"><button type="button" data-rmph="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
}
$('[data-files]').addEventListener('change', async e => {
  const files = [...e.target.files].filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)).slice(0, 10 - picked.length);
  e.target.value = '';
  for (const f of files) { try { picked.push({ file: f, thumb: await S.resize(f, 360, .72) }); } catch (err) { picked.push({ file: f, thumb: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#ddd"/></svg>') }); } paintThumbs(); }
});
thumbs.addEventListener('click', e => { const b = e.target.closest('[data-rmph]'); if (b) { picked.splice(+b.dataset.rmph, 1); paintThumbs(); } });
function sellNote() {
  const em = settings().inquiryEmail;
  $('[data-sellnote]').textContent = em ? `Opens an email to ${em}. On phones that can share photos, your share sheet opens with them attached.`
    : `Demo: the shop's email isn't set yet, so the email is addressed to a placeholder (${C.placeholderEmail}). On phones that can share photos, your share sheet opens with them attached.`;
}
sellForm.addEventListener('submit', e => {
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(sellForm)), err = $('[data-err]');
  const bad = ['name', 'email', 'model', 'size'].filter(k => !(fd[k] || '').trim() || (k === 'email' && !/^\S+@\S+\.\S+$/.test(fd[k])));
  ['name', 'email', 'model', 'size'].forEach(k => sellForm[k].classList.toggle('bad', bad.includes(k)));
  if (bad.length) { err.hidden = false; err.textContent = 'Fill in your ' + bad.join(', ') + '.'; sellForm[bad[0]].focus(); return; }
  err.hidden = true;
  const to = settings().inquiryEmail || C.placeholderEmail;
  const subject = `Sell my pair: ${fd.model} (${fd.size})`;
  const text = [`Hi Unique Cleats, I want to sell a pair.`, '', `Model: ${fd.model}`, `Size: ${fd.size}`, `Condition: ${fd.cond}`, `Box: ${fd.box}`, `Asking price: ${fd.ask || 'Open to offers'}`, `Notes: ${fd.notes || '-'}`, '', `Name: ${fd.name}`, `Email: ${fd.email}`, `Phone: ${fd.phone || '-'}`, '', picked.length ? `${picked.length} photo${picked.length > 1 ? 's' : ''} attached.` : 'No photos yet.'].join('\n');
  // save first so it shows in /admin → Sell inquiries (thumbnails stored locally); drop photos if storage is full
  const q = { name: fd.name, email: fd.email, phone: fd.phone, model: fd.model, size: fd.size, cond: fd.cond, box: fd.box, ask: fd.ask, notes: fd.notes, photos: picked.map(x => x.thumb) };
  let saved = S.addInquiry(q);
  if (!saved.ok) { saved.q.photos = []; saved.q.photosDropped = picked.length; S.save(); }
  const files = picked.map(x => x.file), canShareFiles = files.length && navigator.canShare && (() => { try { return navigator.canShare({ files }); } catch (er) { return false; } })();
  const coarse = matchMedia('(pointer:coarse)').matches;
  window.__lastSell = { to, subject, text, mailto: `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}` };
  if (canShareFiles && coarse) {
    navigator.share({ files, title: subject, text: `To: ${to}\n\n${text}` }).then(() => UI.toast('Sent. Thanks, we\'ll take a look.')).catch(() => { location.href = window.__lastSell.mailto; });
  } else {
    if (!window.__qaNoNav) location.href = window.__lastSell.mailto;
    UI.toast(files.length ? 'Your email app is opening. Attach your photos there.' : 'Your email app is opening.', 4200);
  }
  sellForm.reset(); picked = []; paintThumbs();
});

/* ---------- 9. buying info from settings ---------- */
function renderInfo() {
  const st = settings();
  $('[data-ships]').innerHTML = (st.countries || []).map(c => `<li title="${esc(S.COUNTRIES[c] || c)}">${esc(c)}</li>`).join('');
  $('[data-intl]').textContent = st.intlNote || '';
  $('[data-final-h]').textContent = (st.finalText || 'All sales are final.').replace(/\.$/, '');
  const pr = $('.promo'); if (pr) pr.textContent = `Shipping only to the ${(st.countries || []).join(', ').replace(/, ([^,]*)$/, ' and $1')}. ${st.finalText || 'All sales are final.'}`;
  sellNote();
}

/* ---------- 10. boot + live updates from /admin (same tab or other tabs) ---------- */
$$('[data-unit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.unit === unit));
renderInfo(); renderFilters(); renderGrid(false); paintBagCount(); route();
S.on((state, src) => {
  if (src === 'bag') { paintBagCount(); return; }
  renderInfo(); renderFilters(); renderGrid(src === 'remote'); paintBagCount();
  if (pvId) renderPV();
  if ($('[data-bagsheet]').classList.contains('open')) renderBag();
});
UI.bar($('.bar'), '#sell, footer');
UI.reveal();
