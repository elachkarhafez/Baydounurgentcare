// hours.js: open-now in the business's own timezone, whatever timezone the visitor is in.
// hours: { mon: ['11:00', '21:00'], fri: [['11:00', '15:00'], ['17:00', '23:30']], sun: null, ... }  (or 0..6 keys, Sunday = 0)
//   times are 'HH:MM' or decimal hours (21.5). A close at or before the open runs past midnight: sat: ['18:00', '02:00'].
// holidays: { '2026-12-25': null, '2026-12-24': ['10:00', '14:00'] } override that date.
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const mins = t => typeof t === 'number' ? Math.round(t * 60) : (([h, m]) => +h * 60 + +(m || 0))(String(t).split(':'));
function fmt(m) {
  m = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  return (h % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM');
}
function spans(v) {
  if (!v || v === 'closed' || !v.length) return [];
  if (!Array.isArray(v[0])) v = [v];
  return v.map(([a, b]) => { const o = mins(a); let c = mins(b); if (c <= o) c += 1440; return [o, c]; }).sort((a, b) => a[0] - b[0]);
}
function local(now, tz) {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(now).forEach(x => p[x.type] = x.value);
  return { y: +p.year, mo: +p.month, d: +p.day, wd: KEYS.indexOf(p.weekday.toLowerCase().slice(0, 3)), m: (+p.hour % 24) * 60 + +p.minute };
}
function day(hours, holidays, L, i) {
  const iso = new Date(Date.UTC(L.y, L.mo - 1, L.d + i)).toISOString().slice(0, 10), wd = (L.wd + i % 7 + 7) % 7;
  if (holidays && iso in holidays) return spans(holidays[iso]);
  const v = hours[KEYS[wd]] !== undefined ? hours[KEYS[wd]] : hours[wd];
  return spans(v);
}

// -> { open, soon, text }  text: 'Open now until 9 PM' / 'Closed now, opens at 11 AM' / 'Closed today, opens Tuesday at 12 PM'
function openNow(hours, tz, holidays, now = new Date()) {
  const L = local(now, tz), t = L.m, today = day(hours, holidays, L, 0);
  for (const [, c] of day(hours, holidays, L, -1)) if (c > 1440 && t < c - 1440) return { open: true, soon: c - 1440 - t <= 60, text: 'Open now until ' + fmt(c) };
  for (const [o, c] of today) if (t >= o && t < c) return { open: true, soon: c - t <= 60, text: 'Open now until ' + fmt(c) };
  for (const [o] of today) if (t < o) return { open: false, text: 'Closed now, opens at ' + fmt(o) };
  for (let i = 1; i <= 7; i++) {
    const s = day(hours, holidays, L, i);
    if (s.length) return { open: false, text: (today.length ? 'Closed now' : 'Closed today') + ', opens ' + (i === 1 ? 'tomorrow' : DAYS[(L.wd + i) % 7]) + ' at ' + fmt(s[0][0]) };
  }
  return { open: false, text: 'Closed' };
}

// the next 7 days from `from` (1 = Monday first), for an hours table: [{ day, text, today }]
function week(hours, tz, holidays, from = 1, now = new Date()) {
  const L = local(now, tz);
  return [0, 1, 2, 3, 4, 5, 6].map(k => {
    const wd = (from + k) % 7, i = (wd - L.wd + 7) % 7, s = day(hours, holidays, L, i);
    return { day: DAYS[wd], today: i === 0, text: s.length ? s.map(([o, c]) => fmt(o) + ' to ' + fmt(c)).join(', ') : 'Closed' };
  });
}

// calls fn(status) now and every minute
function live(fn, hours, tz, holidays) { const f = () => fn(openNow(hours, tz, holidays)); f(); return setInterval(f, 60000); }

export const Hours = { openNow, week, live, fmt };
