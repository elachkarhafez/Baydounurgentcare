// order.js: the bag (localStorage), a step checkout from config fields, one plain-text order message and the hand-offs:
// WhatsApp, SMS, call, Instagram DM (copy, then open), email, an external order page (copy, then open).
// The site can draw its own UI from the events; Order.ui() is an optional plain default styled by the --pr-* variables.
import { UI } from './ui.js';

const D = document, CH = { wa: 'whatsapp', sms: 'sms', tel: 'tel', ig: 'ig', email: 'email', url: 'url' };
const STEPS = [
  { id: 'details', title: 'Your details', fields: [{ name: 'name', label: 'Name', required: true, autocomplete: 'given-name' }, { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' }] },
  { id: 'when', title: 'Pickup or delivery', fields: [
    { name: 'mode', label: 'How', type: 'choice', options: ['Pickup', 'Delivery'], required: true },
    { name: 'address', label: 'Delivery address', showIf: { mode: 'Delivery' }, required: true, autocomplete: 'street-address' },
    { name: 'time', label: 'When', type: 'choice', options: ['As soon as it is ready', 'Later today'] },
    { name: 'later', label: 'What time', showIf: { time: 'Later today' }, required: true },
    { name: 'note', label: 'Anything else', type: 'textarea' }] },
  { id: 'review', title: 'Review and send', review: true }];
const LABELS = { wa: 'Send on WhatsApp', sms: 'Send as a text', ig: 'Copy it and DM us on Instagram', tel: 'Call us instead', email: 'Send by email', url: 'Copy it and open the order page' };

// synchronous copy first (works inside the tap on iOS and keeps the tap's permission to open a tab), clipboard API second
function copy(text) {
  let ok = false;
  try { const t = D.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(t); t.select(); ok = D.execCommand('copy'); t.remove(); } catch (e) { }
  if (!ok && navigator.clipboard) { navigator.clipboard.writeText(text).catch(() => { }); ok = true; }
  return ok;
}

// cfg: { key, name, currency, locale, items, channels: { whatsapp, sms, tel, ig, email, url }, steps, greeting, signoff, subject, format(order) }
function create(cfg) {
  const key = 'pr-bag:' + (cfg.key || location.pathname), ch = cfg.channels || {}, steps = cfg.steps || STEPS, ev = new EventTarget();
  const nf = new Intl.NumberFormat(cfg.locale || 'en-US', { style: 'currency', currency: cfg.currency || 'USD' });
  const money = v => v == null ? 'price to confirm' : nf.format(v), cat = {};
  (cfg.items || []).forEach(i => cat[i.id] = i);
  let st = { lines: [], values: {} };
  try { Object.assign(st, JSON.parse(localStorage.getItem(key))); } catch (e) { }
  // a saved bag is re-priced from today's menu; items that left the menu drop out
  if (cfg.items) st.lines = st.lines.filter(l => cat[l.id]).map(l => Object.assign(l, { name: cat[l.id].name, base: cat[l.id].price == null ? null : +cat[l.id].price }));
  const emit = (type, detail = {}) => {
    try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) { }
    ev.dispatchEvent(new CustomEvent(type, { detail }));
    if (type !== 'change') ev.dispatchEvent(new CustomEvent('change', { detail: Object.assign({ type }, detail) }));
  };
  const unit = l => l.base == null ? null : l.base + (l.opts || []).reduce((a, x) => a + (+x.price || 0), 0);
  const find = k => st.lines.find(l => l.key === k), num = n => String(n).replace(/[^\d+]/g, '');
  const val = v => Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v).trim();
  const shown = f => !f.showIf || (typeof f.showIf === 'function' ? f.showIf(st.values) : Object.keys(f.showIf).every(k => st.values[k] === f.showIf[k]));

  const api = {
    money, steps, shown,
    get lines() { return st.lines.map(l => { const u = unit(l); return Object.assign({}, l, { unit: u, total: u == null ? null : u * l.qty }); }); },
    get count() { return st.lines.reduce((a, l) => a + l.qty, 0); },
    get subtotal() { return api.lines.reduce((a, l) => a + (l.total || 0), 0); },
    get unpriced() { return api.lines.some(l => l.total == null); },
    get values() { return st.values; },
    // item: an item object or its id; o: { qty, opts: [{ group, label, price }], note }. Same item + options = same line.
    add(item, o = {}) {
      const it = typeof item === 'string' ? cat[item] : item; if (!it) return null;
      const opts = o.opts || [], note = o.note || '', qty = Math.max(1, o.qty || 1), k = [it.id, opts.map(x => x.group + ':' + x.label), note].join('|');
      let l = find(k);
      if (l) l.qty += qty; else st.lines.push(l = { key: k, id: it.id, name: it.name, base: it.price == null ? null : +it.price, opts, note, qty });
      emit('add', { line: l, qty }); return l;
    },
    qty(k, q) { const l = find(k); if (!l) return; l.qty = q; if (q <= 0) st.lines = st.lines.filter(x => x !== l); emit('change'); },
    inc(k, d) { const l = find(k); if (l) api.qty(k, l.qty + d); },
    remove(k) { api.qty(k, 0); },
    clear() { st.lines = []; emit('change'); },
    set(name, v) { st.values[name] = v; emit('field', { name }); },
    // -> { fieldName: message } for a step (index or id); {} means it passes
    validate(s) {
      const step = typeof s === 'number' ? steps[s] : steps.find(x => x.id === s), err = {};
      ((step && step.fields) || []).filter(shown).forEach(f => {
        const v = val(st.values[f.name]), lb = f.label.toLowerCase();
        if (!v) { if (f.required) err[f.name] = f.error || 'Please add your ' + lb + '.'; }
        else if (f.type === 'tel' && v.replace(/\D/g, '').length < 7) err[f.name] = 'That number looks too short.';
        else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err[f.name] = 'That email doesn\'t look right.';
        else if (f.pattern && !new RegExp(f.pattern).test(v)) err[f.name] = f.error || 'Please check your ' + lb + '.';
      });
      return err;
    },
    message() {
      if (cfg.format) return cfg.format(api);
      const L = api.lines, out = [cfg.greeting || `Hi ${cfg.name || 'there'}! I'd like to order from your website:`];
      if (!L.length) out.push(cfg.empty || '(Nothing picked yet. What do you recommend?)');
      L.forEach(l => out.push(`- ${l.qty}x ${l.name}${l.opts.length ? ' (' + l.opts.map(x => x.label).join(', ') + ')' : ''}${l.note ? ', ' + l.note : ''}: ${money(l.total)}`));
      if (api.subtotal) out.push(`Subtotal: ${money(api.subtotal)}${api.unpriced ? ' plus the items to price' : ''}, before tax`);
      steps.forEach(s => (s.fields || []).forEach(f => { const v = val(st.values[f.name]); if (v && shown(f) && f.msg !== false) out.push((f.msgLabel || f.label) + ': ' + v); }));
      if (cfg.signoff) out.push(cfg.signoff);
      return out.join('\n');
    },
    subject() { return cfg.subject || 'Order for ' + (cfg.name || 'pickup') + (st.values.name ? ' from ' + val(st.values.name) : ''); },
    channels() { return Object.keys(CH).filter(c => ch[CH[c]] || ch[c]); },
    // the hand-off url: wa, sms, tel, ig, email or url ('' when that channel isn't configured)
    link(c) {
      const v = ch[CH[c]] || ch[c], m = encodeURIComponent(api.message());
      if (!v) return '';
      return c === 'wa' ? 'https://wa.me/' + String(v).replace(/\D/g, '') + '?text=' + m
        : c === 'sms' ? 'sms:' + num(v) + '?&body=' + m // '?&body=' opens prefilled on both iOS and Android
        : c === 'tel' ? 'tel:' + num(v)
        : c === 'ig' ? 'https://ig.me/m/' + String(v).replace(/^@/, '')
        : c === 'email' ? 'mailto:' + v + '?subject=' + encodeURIComponent(api.subject()) + '&body=' + encodeURIComponent(api.message().replace(/\n/g, '\r\n'))
        : v;
    },
    // call it inside the tap. IG and the order page get the message copied first (they can't be prefilled).
    // opened=true when a plain <a href> is doing the opening itself (the default UI)
    send(c, opened) {
      const url = api.link(c), text = api.message(); if (!url) return false;
      if (c === 'ig' || c === 'url') UI.toast(copy(text) ? 'Order copied. Paste it ' + (c === 'ig' ? 'in the DM.' : 'in the order notes.') : 'Opening it now');
      emit('send', { channel: c, url, text });
      if (!opened) Order.open(url, /^https?:/.test(url));
      return true;
    },
    on(type, fn) { ev.addEventListener(type, e => fn(e.detail)); return api; },
    fly
  };
  return api;
}

// a dot (or the item's photo) arcs from the button into the bag, then the bag bumps
function fly(from, to, o = {}) {
  const bump = () => to && to.animate && !UI.RM() && to.animate([{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], { duration: 320, easing: 'ease-out' });
  if (!from || !to || UI.RM() || !from.isConnected) return bump();
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), s = Math.min(o.size || 44, a.width, a.height) || 28;
  const img = o.src || (from.tagName === 'IMG' ? from : from.querySelector('img') || {}).currentSrc;
  const n = D.createElement('div'), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, h = Math.min(160, Math.abs(dx) * .4 + 60);
  n.className = 'pr-fly';
  n.style.cssText = `left:${a.left + a.width / 2 - s / 2}px;top:${a.top + a.height / 2 - s / 2}px;width:${s}px;height:${s}px` + (img ? `;background-image:url("${img}")` : '');
  D.body.appendChild(n);
  n.animate([0, .2, .4, .6, .8, 1].map(t => ({ translate: `${dx * t}px ${dy * t - 4 * h * t * (1 - t)}px`, scale: 1 - .75 * t, opacity: t < .85 ? 1 : .4 })),
    { duration: 620, easing: 'cubic-bezier(.4,.1,.6,1)' }).onfinish = () => { n.remove(); bump(); };
}

// the plain default UI: a sheet with the bag, each step, then the message and every configured hand-off as a real link
// o: { open: '[data-bag]', count: '[data-bag-count]', channels: ['wa', ...], primary: 'wa', labels, bagTitle, empty, note }
function ui(order, o = {}) {
  const { esc, $, $$ } = UI, L = Object.assign({}, LABELS, o.labels), id = 'prb' + Math.random().toString(36).slice(2, 7);
  const steps = [{ title: o.bagTitle || 'Your bag', bag: true }].concat(order.steps), btn = (cls, attr, t) => `<button type="button" class="pr-btn ${cls}" ${attr}>${t}</button>`;
  let at = 0, errs = {};
  const el = D.createElement('div');
  el.className = 'pr-bag'; el.setAttribute('aria-labelledby', id + '-h'); D.body.appendChild(el);
  const sh = UI.sheet(el);
  const field = f => {
    const v = order.values[f.name], e = errs[f.name], fid = `${id}-${f.name}`, multi = f.type === 'multi';
    const inv = e ? ` aria-invalid="true" aria-describedby="${fid}-e"` : '', err = e ? `<p class="pr-err" id="${fid}-e">${esc(e)}</p>` : '';
    if (f.type === 'choice' || multi) return `<fieldset class="pr-field" data-f="${f.name}"${inv}><legend>${esc(f.label)}</legend><div class="pr-choices">` + f.options.map(op =>
      `<label class="pr-choice"><input type="${multi ? 'checkbox' : 'radio'}" name="${fid}" value="${esc(op)}"${(multi ? (v || []).includes(op) : v === op) ? ' checked' : ''}><span>${esc(op)}</span></label>`).join('') + `</div>${err}</fieldset>`;
    const a = `id="${fid}"${f.autocomplete ? ` autocomplete="${f.autocomplete}"` : ''}${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ''}${f.required ? ' required' : ''}${inv}`;
    return `<div class="pr-field" data-f="${f.name}"><label for="${fid}">${esc(f.label)}</label>` +
      (f.type === 'textarea' ? `<textarea ${a} rows="3">${esc(v)}</textarea>` : `<input type="${f.type || 'text'}" ${a} value="${esc(v)}">`) + err + '</div>';
  };
  function render() {
    const s = steps[at], n = order.count;
    const body = s.bag ? (n ? order.lines.map(l => `<div class="pr-line"><div><b>${esc(l.name)}</b><small>${esc(l.opts.map(x => x.label).concat(order.money(l.total)).join(', '))}</small></div>` +
        `<div class="pr-qty">${['-1', '1'].map(d => `<button type="button" data-k="${esc(l.key)}" data-d="${d}" aria-label="${d < 0 ? 'One less' : 'One more'} ${esc(l.name)}">${d < 0 ? '&minus;' : '+'}</button>`).join(`<output>${l.qty}</output>`)}</div></div>`).join('') +
        `<p class="pr-sum"><span>Subtotal</span><b>${esc(order.money(order.subtotal))}</b></p>` : `<p class="pr-empty">${esc(o.empty || 'Your bag is empty.')}</p>`)
      : s.review ? `<pre class="pr-msg" aria-label="Your message">${esc(order.message())}</pre><div class="pr-chan">` + (o.channels || order.channels()).map(c => order.link(c) &&
        `<a class="pr-btn${c === (o.primary || 'wa') ? ' pr-btn-main' : ''}" data-ch="${c}" href="${esc(order.link(c))}"${/^https?:/.test(order.link(c)) ? ' target="_blank" rel="noopener"' : ''}>${esc(L[c])}</a>`).join('') +
        `</div><p class="pr-note">${esc(o.note || 'Nothing is sent until you press send in your own app.')}</p>`
      : (s.fields || []).filter(order.shown).map(field).join('');
    el.innerHTML = `<div class="pr-sheet-top"><h2 id="${id}-h">${esc(s.title)}</h2><button type="button" class="pr-x" data-close aria-label="Close">&times;</button></div>` +
      `<p class="pr-progress">Step ${at + 1} of ${steps.length}</p><div class="pr-step">${body}</div><div class="pr-foot">` +
      (at ? btn('', 'data-nav="-1"', 'Back') : '') + (s.review ? '' : btn('pr-btn-main', `data-nav="1"${s.bag && !n ? ' disabled' : ''}`, at === steps.length - 2 ? 'Review' : 'Next')) + '</div>';
  }
  const focus = q => { const f = $(q, el); if (f) f.focus({ preventScroll: true }); return !!f; };
  function go(d) {
    errs = d > 0 && !steps[at].bag ? order.validate(at - 1) : {};
    if (Object.keys(errs).length) { render(); return focus('[aria-invalid] input, [aria-invalid]'); }
    at = Math.max(0, Math.min(steps.length - 1, at + d)); render(); focus('.pr-step input, .pr-step a, .pr-step button, [data-nav]');
  }
  el.addEventListener('input', e => {
    const w = e.target.closest('[data-f]'); if (!w) return;
    const f = steps[at].fields.find(x => x.name === w.dataset.f), box = $$('input', w);
    if (f.type !== 'choice' && f.type !== 'multi') return order.set(f.name, e.target.value);
    order.set(f.name, f.type === 'multi' ? box.filter(b => b.checked).map(b => b.value) : e.target.value);
    render(); focus(`[data-f="${f.name}"] input:checked`); // re-render: a choice can show or hide other fields
  });
  el.addEventListener('click', e => {
    const q = e.target.closest('[data-k]'), nv = e.target.closest('[data-nav]'), c = e.target.closest('[data-ch]');
    if (q) { order.inc(q.dataset.k, +q.dataset.d); render(); focus(`[data-k="${CSS.escape(q.dataset.k)}"][data-d="${q.dataset.d}"]`) || focus('[data-nav], [data-close]'); }
    if (nv) go(+nv.dataset.nav);
    if (c) order.send(c.dataset.ch, true);
  });
  const count = () => $$(o.count || '[data-bag-count]').forEach(c => c.textContent = order.count || '');
  $$(o.open || '[data-bag]').forEach(b => b.addEventListener('click', () => api.open(0, b)));
  order.on('change', count); count();
  const api = { open(step = 0, from) { at = step; errs = {}; render(); sh.open(from); }, close: () => sh.close(), render, sheet: sh, el };
  return api;
}

export const Order = { create, ui, fly, copy, STEPS, LABELS, open: (url, tab) => tab ? window.open(url, '_blank', 'noopener') : (location.href = url) };
