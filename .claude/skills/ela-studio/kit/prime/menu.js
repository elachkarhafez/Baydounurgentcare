// menu.js: category tabs + item rows + an item sheet (photo, options, quantity, add). Layout only, no look.
// Menu.create(root, { items, cats, money, onAdd, label })
//   items: [{ id, name, desc, price, photo, cat, options: [{ name, choices: [['Regular', 0], ['Large', 2]], multi, required }] }]
//   cats:  [['rolls', 'Rolls'], ...] (default: every item.cat in order)
//   onAdd(item, { qty, opts: [{ group, label, price }] }, addButton)
import { UI } from './ui.js';

const D = document;
let n = 0;
function create(root, o) {
  const { esc, $, $$ } = UI, id = 'prm' + (++n), items = o.items;
  const cats = o.cats || [...new Set(items.map(i => i.cat))].map(c => [c, c]);
  const money = o.money || (v => v == null ? '' : '$' + (+v).toFixed(2));
  const choices = g => g.choices.map(c => Array.isArray(c) ? { label: c[0], price: +c[1] || 0 } : { label: c.label, price: +c.price || 0 });
  let cat = o.start || cats[0][0], cur = null, qty = 1;

  root.innerHTML = `<div class="pr-tabs" role="tablist" aria-label="${esc(o.label || 'Menu')}">` +
    cats.map(([k, t]) => `<button type="button" role="tab" id="${id}-t-${esc(k)}" aria-controls="${id}-p" data-cat="${esc(k)}">${esc(t)}</button>`).join('') +
    `</div><div class="pr-items" role="tabpanel" id="${id}-p" tabindex="0"></div>`;
  const tabs = $('.pr-tabs', root), list = $('.pr-items', root);

  function show(k) {
    cat = k;
    $$('[role=tab]', tabs).forEach(b => { const on = b.dataset.cat === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    list.setAttribute('aria-labelledby', `${id}-t-${k}`);
    list.innerHTML = items.filter(i => i.cat === k).map(i =>
      `<button type="button" class="pr-item" data-id="${esc(i.id)}">${i.photo ? `<img src="${esc(i.photo)}" alt="" width="112" height="112" loading="lazy">` : ''}` +
      `<span class="pr-item-t"><b>${esc(i.name)}</b>${i.desc ? `<small>${esc(i.desc)}</small>` : ''}</span><span class="pr-item-p">${esc(money(i.price))}</span></button>`).join('');
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) show(b.dataset.cat); });
  tabs.addEventListener('keydown', e => {
    const bs = $$('[role=tab]', tabs), i = bs.indexOf(D.activeElement);
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1 }[e.key];
    if (j === undefined || i < 0) return;
    e.preventDefault(); const b = bs[(j + bs.length) % bs.length]; b.focus(); show(b.dataset.cat);
  });
  list.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) open(b.dataset.id, b); });

  // the item sheet
  const el = D.createElement('div');
  el.className = 'pr-item-sheet'; el.setAttribute('aria-labelledby', id + '-h');
  D.body.appendChild(el);
  const sh = UI.sheet(el, { focus: '[data-close]' });
  const pick = () => cur.options ? cur.options.flatMap((g, gi) => choices(g).filter((c, ci) => $(`#${id}-o${gi}-${ci}`, el).checked).map(c => ({ group: g.name, label: c.label, price: c.price }))) : [];
  const unit = () => cur.price == null ? null : cur.price + pick().reduce((a, c) => a + c.price, 0);
  const paint = () => { $('output', el).textContent = qty; const u = unit(); $('.pr-add', el).textContent = (o.addLabel || 'Add to bag') + (u == null ? '' : ', ' + money(u * qty)); };
  function open(iid, from) {
    cur = items.find(i => i.id === iid); if (!cur) return; qty = 1;
    el.innerHTML = `<div class="pr-sheet-top"><h3 id="${id}-h">${esc(cur.name)}</h3><button type="button" class="pr-x" data-close aria-label="Close">&times;</button></div>` +
      (cur.photo ? `<img class="pr-item-img" src="${esc(cur.photo)}" alt="${esc(cur.alt || cur.name)}">` : '') +
      `<p class="pr-item-price">${esc(money(cur.price))}</p>${cur.desc ? `<p class="pr-item-desc">${esc(cur.desc)}</p>` : ''}` +
      (cur.options || []).map((g, gi) => `<fieldset class="pr-field"><legend>${esc(g.name)}</legend><div class="pr-choices">` +
        choices(g).map((c, ci) => `<label class="pr-choice"><input type="${g.multi ? 'checkbox' : 'radio'}" name="${id}-o${gi}" id="${id}-o${gi}-${ci}"${!g.multi && ci === 0 ? ' checked' : ''}><span>${esc(c.label)}${c.price ? ' +' + esc(money(c.price)) : ''}</span></label>`).join('') +
        `</div></fieldset>`).join('') +
      `<div class="pr-item-act"><div class="pr-qty"><button type="button" data-d="-1" aria-label="One less">&minus;</button><output aria-live="polite">1</output><button type="button" data-d="1" aria-label="One more">+</button></div>` +
      `<button type="button" class="pr-btn pr-add"></button></div>`;
    paint(); sh.open(from);
  }
  el.addEventListener('change', paint);
  el.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d) { qty = Math.max(1, Math.min(50, qty + +d.dataset.d)); paint(); }
    const a = e.target.closest('.pr-add');
    if (a) { o.onAdd && o.onAdd(cur, { qty, opts: pick() }, a); sh.close(); }
  });
  show(cat);
  return { show, open, close: () => sh.close(), sheet: sh, el: root };
}

export const Menu = { create };
