// ui.js: small page machinery. Sticky phone bar, toast, reveal on enter, swipe rail with dots, sheets with a focus trap.
// No look of its own: prime.css gives layout only, colours come from the site's --pr-* variables.
const D = document, H = D.documentElement;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

let toastEl, toastT;
function toast(text, ms = 2400) {
  if (!toastEl) {
    toastEl = D.createElement('div'); toastEl.className = 'pr-toast';
    toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); D.body.appendChild(toastEl);
  }
  toastEl.textContent = text; toastEl.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms);
}

// the sticky phone bar hides while any closing element (the closing CTA, the footer) is on screen
function bar(el, closing) {
  el.classList.add('pr-bar');
  const els = typeof closing === 'string' ? $$(closing) : [].concat(closing).filter(Boolean), on = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target));
    el.classList.toggle('pr-hide', on.size > 0);
  }, { threshold: .15 });
  els.forEach(x => io.observe(x));
  return io;
}

// fade/rise once when an element enters; never scroll-linked. Delay per element with style="--d:.1s"
function reveal(sel = '[data-reveal]') {
  const els = $$(sel);
  if (RM() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
  els.forEach(e => io.observe(e));
}

// sideways card row: one card plus a peek, with dots that follow and jump
function rail(el, dots) {
  const cards = [...el.children];
  if (dots) dots.innerHTML = cards.map((_, i) => `<button type="button" aria-label="Show ${i + 1} of ${cards.length}"></button>`).join('');
  const B = dots ? [...dots.children] : [];
  const x0 = () => cards[0].offsetLeft;
  const idx = () => {
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) return cards.length - 1;
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - x0() - el.scrollLeft); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const paint = () => {
    const i = idx(); B.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-current', i === j ? 'true' : 'false'); });
    if (dots) dots.hidden = el.scrollWidth <= el.clientWidth + 2;
  };
  const go = i => el.scrollTo({ left: cards[i].offsetLeft - x0(), behavior: RM() ? 'auto' : 'smooth' });
  B.forEach((b, i) => b.addEventListener('click', () => go(i)));
  el.addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true });
  addEventListener('resize', paint); paint();
  return { go, index: idx };
}

// a bottom sheet / dialog: scrim, Esc, focus trap, focus restored, page scroll locked while open
let openSheet = null, scrim = null;
function sheet(el, o = {}) {
  let last = null;
  el.classList.add('pr-sheet'); el.hidden = true;
  el.setAttribute('role', el.getAttribute('role') || 'dialog'); el.setAttribute('aria-modal', 'true');
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); api.close(); return; }
    if (e.key !== 'Tab') return;
    const f = $$(FOCUSABLE, el).filter(x => x.offsetParent !== null || x === D.activeElement);
    if (!f.length) { e.preventDefault(); return; }
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
    else if (!el.contains(D.activeElement)) { e.preventDefault(); a.focus(); }
  };
  const api = {
    el,
    get isOpen() { return openSheet === api; },
    // from: the element focus goes back to on close (default: whatever had focus; iOS doesn't focus tapped buttons)
    open(from) {
      if (openSheet && openSheet !== api) openSheet.close(true);
      if (!scrim) { scrim = D.createElement('div'); scrim.className = 'pr-scrim'; D.body.appendChild(scrim); }
      last = from || D.activeElement; openSheet = api; scrim.onclick = () => api.close();
      el.hidden = false; void el.offsetWidth;
      el.classList.add('open'); scrim.classList.add('open'); H.classList.add('pr-modal');
      D.addEventListener('keydown', key);
      const f = $(o.focus || '[data-autofocus]', el) || $$(FOCUSABLE, el)[0];
      setTimeout(() => openSheet === api && f && f.focus({ preventScroll: true }), 60);
    },
    close(quiet) {
      if (openSheet !== api) return;
      openSheet = null; el.classList.remove('open'); scrim.classList.remove('open'); H.classList.remove('pr-modal');
      D.removeEventListener('keydown', key);
      setTimeout(() => { if (!el.classList.contains('open')) el.hidden = true; }, RM() ? 0 : 320);
      if (!quiet && last && last.focus) last.focus({ preventScroll: true });
      o.onClose && o.onClose();
    }
  };
  el.addEventListener('click', e => { if (e.target.closest('[data-close]')) api.close(); });
  return api;
}

export const UI = { $, $$, esc, RM, toast, bar, reveal, rail, sheet };
