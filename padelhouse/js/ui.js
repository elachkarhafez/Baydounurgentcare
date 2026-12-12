/* Small shared UI helpers for the site, /account and /admin: toast, sheet, the drawn mark, court drawings, .ics, links. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* the traced ball-H mark (paths from render/parts.json, ring + seams + bar), as an inline SVG string */
  const MARK = window.PH_MARK || null;
  function mark(cls = 'mark', ringColor = '#fff', bg = null) {
    if (!MARK) return '';
    return `<svg class="${cls}" viewBox="${MARK.vb}" aria-hidden="true">${bg ? `<circle cx="${MARK.cx}" cy="${MARK.cy}" r="${MARK.r}" fill="${bg}"/>` : ''}<path d="${MARK.ring}" fill="${ringColor}"/><path d="${MARK.seams}" fill="#C9DF48"/></svg>`;
  }

  /* toast */
  let tbox;
  function toast(text, ms = 3200) {
    if (!tbox) { tbox = document.createElement('div'); tbox.className = 'toasts'; tbox.setAttribute('role', 'status'); tbox.setAttribute('aria-live', 'polite'); document.body.appendChild(tbox); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = '<i></i><span></span>'; t.lastChild.textContent = text;
    tbox.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms);
    return t;
  }

  /* sheet: one scrim, many sheets. Esc closes, focus is trapped and restored. */
  let scrim, stack = [];
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length && !stack[stack.length - 1].el.contains(e.target)) stack[stack.length - 1].close(); });
  function sheet(el) {
    if (!scrim) { scrim = document.createElement('div'); scrim.className = 'scrim'; document.body.appendChild(scrim); scrim.addEventListener('click', () => stack.length && stack[stack.length - 1].close()); }
    if (el.__sheet) return el.__sheet;
    let back = null;
    const api = {
      el,
      open() {
        if (stack.includes(api)) return api;
        back = document.activeElement; stack.push(api);
        el.classList.add('open'); scrim.classList.add('open'); el.setAttribute('aria-hidden', 'false');
        document.documentElement.style.overflow = 'hidden';
        setTimeout(() => { const f = el.querySelector('[autofocus], input, button:not(.x), select, textarea'); (f || el).focus({ preventScroll: true }); }, 60);
        el.dispatchEvent(new CustomEvent('sheet:open'));
        return api;
      },
      close() {
        el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
        stack = stack.filter(s => s !== api);
        if (!stack.length) { scrim.classList.remove('open'); document.documentElement.style.overflow = ''; }
        if (back && back.focus) back.focus({ preventScroll: true });
        el.dispatchEvent(new CustomEvent('sheet:close'));
        return api;
      }
    };
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1;
    el.addEventListener('click', e => { if (e.target.closest('[data-close]')) api.close(); });
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); api.close(); }
      if (e.key === 'Tab') {
        const f = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]', el).filter(x => x.offsetParent !== null);
        if (!f.length) return; const a = f[0], b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    });
    return el.__sheet = api;
  }

  /* a padel court seen from above: glass walls, service lines, net. state: free | taken | picked */
  function courtSVG(n, state = 'free', indoor = true) {
    const turf = state === 'taken' ? '#9aa3a8' : '#2E63B8', glass = indoor ? '#191D26' : '#2E4C34';
    return `<svg viewBox="0 0 200 104" aria-hidden="true"><rect width="200" height="104" rx="8" fill="${glass}"/>
<rect x="8" y="8" width="184" height="88" rx="3" fill="${turf}"/>
<g stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"><rect x="8" y="8" width="184" height="88"/><line x1="40" y1="8" x2="40" y2="96"/><line x1="160" y1="8" x2="160" y2="96"/><line x1="40" y1="52" x2="160" y2="52"/></g>
<line x1="100" y1="4" x2="100" y2="100" stroke="#fff" stroke-width="3"/><line x1="100" y1="4" x2="100" y2="100" stroke="#191D26" stroke-width="1" stroke-dasharray="2 2"/>
${state === 'picked' ? '<circle cx="132" cy="34" r="9" fill="#C9DF48" stroke="#191D26" stroke-width="1.5"/><path d="M125 31 q7 3 14 0 M125 37 q7 -3 14 0" stroke="#fff" stroke-width="1.4" fill="none"/>' : ''}
${state === 'taken' ? '<g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"><line x1="86" y1="38" x2="114" y2="66"/><line x1="114" y1="38" x2="86" y2="66"/></g>' : ''}
<text x="22" y="58" font-family="Figtree,system-ui,sans-serif" font-size="18" font-weight="800" fill="#fff" text-anchor="middle">${n}</text></svg>`;
  }

  /* .ics for "Add to calendar" */
  function ics(b) {
    const PH = window.PH, br = PH.branch(b.branch), end = b.startMs + (b.dur + (b.extra || 0)) * 60000;
    const f = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Padel House//Booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + b.code + '@padelhouse', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(b.startMs), 'DTEND:' + f(end),
      'SUMMARY:Padel at Padel House ' + br.name + ' (court ' + b.court + ')',
      'LOCATION:Padel House ' + br.name + '\\, ' + br.area.replace(/,/g, '\\,'),
      'DESCRIPTION:Booking ' + b.code + '. ' + b.players + ' players. Pay at the club. Call ' + PH.lineOf(b.branch).show + '.',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Padel in 2 hours', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'padel-house-' + b.code + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const wa = (digits, text) => 'https://wa.me/' + String(digits).replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
  const money = n => '$' + (Math.round(n * 100) / 100).toFixed(Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2);

  window.PHUI = { $, $$, esc, mark, toast, sheet, courtSVG, ics, wa, money };
})();
