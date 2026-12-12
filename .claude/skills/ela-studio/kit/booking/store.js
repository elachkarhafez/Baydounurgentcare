/* kit/booking/store.js: the club booking + members data layer (brand-agnostic). One module, one small API.
   Demo backend: everything lives in localStorage under one key (cfg.key), wrapped in try/catch with an in-memory
   fallback, and storage events keep the site, /account and /admin live across tabs. To go real, swap the read()/write()
   pair and the auth hashing for Supabase calls: the API below stays the same.

   const S = ClubKit.create(CLUB)   // CLUB: see README.md
   S.auth.signup/login/logout/me/update     S.bookings.create/list/cancel/updateStatus/find
   S.slots.available/why/free/nearest/nextFree   S.blocks.create/remove/list
   S.coupons.create/list/wallet/check/redeem/give   S.mail.send/listFor/markRead/offer/segment/auto/preview
   S.members.list/get/stats   S.loyalty.progress   S.stats()   S.tick()   S.on(fn)   S.reset()
*/
(function () {
  'use strict';
  var DAY = 1440;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayIndex(date) { var p = date.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function fromDay(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function addDays(date, n) { return fromDay(dayIndex(date) + n); }
  function abs(date, min) { return dayIndex(date) * DAY + min; }
  function fromAbs(a) { var d = Math.floor(a / DAY); return { date: fromDay(d), min: a - d * DAY }; }
  function dow(date) { return (dayIndex(date) % 7 + 11) % 7; }
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  function fmtTime(min) { min = ((min % DAY) + DAY) % DAY; var h = Math.floor(min / 60), m = min % 60; return (h % 12 || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function fmtDate(date, long) { var p = date.split('-'); return (long ? DOWL : DOW)[dow(date)] + ' ' + (+p[2]) + ' ' + MON[+p[1] - 1]; }
  function hm(s) { var p = String(s).split(':'); return +p[0] * 60 + +(p[1] || 0); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // tiny SHA-256 for browsers without SubtleCrypto (plain http, old webviews); SubtleCrypto is used when present
  function sha256js(str) {
    var K = [], H = [], i, j; function frac(x) { return (x - Math.floor(x)) * 4294967296 | 0; }
    for (var n = 2, c = 0; c < 64; n++) { var p = true; for (i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c++] = frac(Math.pow(n, 1 / 3)); } }
    var b = unescape(encodeURIComponent(str)), w = [], l = b.length * 8;
    for (i = 0; i < b.length; i++) w[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
    w[l >> 5] |= 0x80 << (24 - l % 32); w[((l + 64 >> 9) << 4) + 15] = l;
    for (i = 0; i < w.length; i += 16) {
      var a = H.slice(0), W = [];
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = w[i + j] | 0; else { var x = W[j - 15], y = W[j - 2]; W[j] = (((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + W[j - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10)) + W[j - 16]) | 0; }
        var e = a[4], t1 = a[7] + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & a[5]) ^ (~e & a[6])) + K[j] + W[j], A = a[0];
        var t2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + ((A & a[1]) ^ (A & a[2]) ^ (a[1] & a[2]));
        a = [(t1 + t2) | 0].concat(a); a[4] = (a[4] + t1) | 0; a.length = 8;
      }
      for (j = 0; j < 8; j++) H[j] = (H[j] + a[j]) | 0;
    }
    return H.map(function (v) { return ('00000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }
  function hash(salt, pw) {
    var s = salt + ':' + pw;
    try {
      if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (d) { return [].map.call(new Uint8Array(d), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    } catch (e) { }
    return Promise.resolve(sha256js(s));
  }
  function salt() { var a = new Uint8Array(16); try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 16; i++) a[i] = Math.random() * 256 | 0; } return [].map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  function create(cfg) {
    var KEY = cfg.key + ':club:v2', SESSION = cfg.key + ':club:session', TZ = cfg.tz || 'UTC';
    var COURTS = [], BR = cfg.branches || [];
    BR.forEach(function (b) { (b.courts || []).forEach(function (c) { COURTS.push({ id: c.id, name: c.name, short: c.short || c.name, note: c.note || '', branch: b.id, branchName: b.name }); }); });
    var DURS = cfg.durations || [60, 90, 120], STEP = cfg.step || 30, HORIZON = cfg.horizonDays || 7;
    var STATUS = { reserved: 'Reserved, pay at the club', 'checked-in': 'Checked in', paid: 'Paid at club', 'no-show': 'No-show', cancelled: 'Cancelled' };
    var AUTO = { welcome: 'Welcome email on signup', confirmation: 'Booking confirmation', reminder: 'Reminder the day before', reward: 'Reward unlocked', missyou: 'We miss you (30 days without a visit)', birthday: 'Birthday offer' };
    var mem = null, subs = [], memSession = null;

    // ---------- time: ONE clock (demo speed 1x/10x/60x; ?now=YYYY-MM-DDTHH:MM pins the start for QA) ----------
    var pin = window.__clubNow || (/[?&]now=([\dT:-]+)/.exec(location.search) || [])[1];
    var CLK = { speed: 1, baseReal: Date.now(), baseMs: null };
    function ms() { if (CLK.baseMs == null) { var m = pin && /^(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)/.exec(pin); CLK.baseMs = m ? toUTC(m[1], +m[2] * 60 + +m[3]) : quiet(Date.now()); CLK.baseReal = Date.now(); } return CLK.baseMs + (Date.now() - CLK.baseReal) * CLK.speed; }
    // cfg.demoTime ('19:10'): when the club is closed (or has only just opened) the demo runs at that club time today, so the
    // seeded board is alive and inside opening hours. Every page applies the same rule, so they agree. CLK.shifted says so.
    function quiet(t) {
      if (!cfg.demoTime || !cfg.hours || cfg.hours === '24/7') return t;
      var o = parts(new Date(t)), d = o.year + '-' + o.month + '-' + o.day, mn = (+o.hour % 24) * 60 + +o.minute, w = cfg.hours[KEYS[dow(d)]];
      if (w && isOpen(d, mn, 1) && mn - hm(w[0]) >= 300) return t;
      CLK.shifted = true; return toUTC(d, hm(cfg.demoTime));
    }
    function setSpeed(x) { var t = ms(); CLK.baseMs = t; CLK.baseReal = Date.now(); CLK.speed = x; emit({ local: true, clock: true }); }
    function realTime() { CLK.baseMs = Date.now(); CLK.baseReal = Date.now(); CLK.speed = 1; CLK.shifted = false; emit({ local: true, clock: true }); }
    function now() {
      var t = ms(), o = parts(new Date(t));
      var date = o.year + '-' + o.month + '-' + o.day, min = (+o.hour % 24) * 60 + +o.minute;
      return { date: date, min: min, abs: abs(date, min), ms: t, sec: +o.second || 0 };
    }
    function parts(d) {
      var o = {};
      try { new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); }
      catch (e) { o = { year: d.getFullYear(), month: pad(d.getMonth() + 1), day: pad(d.getDate()), hour: pad(d.getHours()), minute: pad(d.getMinutes()), second: pad(d.getSeconds()) }; }
      return o;
    }
    function toUTC(date, min) {
      var p = date.split('-'), wall = Date.UTC(+p[0], +p[1] - 1, +p[2], 0, min), t = wall;
      for (var k = 0; k < 3; k++) { var o = parts(new Date(t)); t += wall - Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute); }
      return t;
    }
    function rel(date) { var d = dayIndex(date) - dayIndex(now().date); return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d === -1 ? 'Yesterday' : fmtDate(date); }
    function dateOfMs(ms) { var o = parts(new Date(ms)); return o.year + '-' + o.month + '-' + o.day; }
    // opening hours: '24/7' or { mon: ['08:00','24:00'] | null, ... } (close after midnight allowed: ['08:00','01:00'])
    function isOpen(date, min, d) {
      var H = cfg.hours; if (!H || H === '24/7') return true;
      // a game must start and end inside one opening window (windows can run past midnight)
      for (var back = 0; back <= 1; back++) {
        var day = addDays(date, -back), w = H[KEYS[dow(day)]]; if (!w) continue;
        var o = hm(w[0]), c = hm(w[1]); if (c <= o) c += DAY;
        var s = min + back * DAY; if (s >= o && s + d <= c) return true;
      }
      return false;
    }
    function hoursText() {
      var H = cfg.hours; if (!H || H === '24/7') return 'Open 24/7';
      return KEYS.map(function (k, i) { var w = H[k]; return DOW[i] + ' ' + (w ? fmtTime(hm(w[0])) + ' to ' + fmtTime(hm(w[1])) : 'closed'); }).join(', ');
    }

    // ---------- storage ----------
    function read() { try { var s = localStorage.getItem(KEY); if (s) { var j = JSON.parse(s); if (j && j.v === 2) { mem = j; return j; } } } catch (e) { } return mem; }
    function write(st, info) { st.updated = Date.now(); mem = st; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } emit(info || { local: true }); }
    function emit(info) { subs.slice().forEach(function (f) { try { f(state(), info || {}); } catch (e) { if (window.console) console.error(e); } }); }
    function on(f) { subs.push(f); return function () { subs = subs.filter(function (g) { return g !== f; }); }; }
    try { addEventListener('storage', function (e) { if (e.key === KEY || e.key === SESSION || e.key === null) { if (e.key !== SESSION) { mem = null; read(); } emit({ remote: true }); } }); } catch (e) { }
    var ALPHA = 'ACDEFHJKMNPQRTUVWXY34679';
    function rcode(prefix, taken, n) { for (;;) { var c = prefix; for (var i = 0; i < (n || 4); i++) c += ALPHA[Math.floor(Math.random() * ALPHA.length)]; if (!taken(c)) return c; } }
    function bcode(st) { return rcode((cfg.codePrefix || 'BK') + '-', function (c) { return st.bookings.some(function (b) { return b.code === c; }); }); }

    // ---------- seed (obviously demo, generic first names) ----------
    function seed() {
      var n = now(), t = n.date, nowA = n.abs, st = { v: 2, bookings: [], blocks: [], members: [], coupons: [], wallet: [], mail: [], sent: [], redemptions: [], settings: { auto: {}, welcomeCoupon: null }, seededAt: Date.now() };
      Object.keys(AUTO).forEach(function (k) { st.settings.auto[k] = true; });
      var c0 = COURTS[0] ? COURTS[0].id : 'court1', c1 = COURTS[1] ? COURTS[1].id : c0;
      var D = cfg.demo || {};
      // members
      var people = (D.members || [
        { name: 'Lea', email: 'lea@demo.club', phone: '70 000 201', optIn: true, visits: 9, lastAgo: 3 },
        { name: 'Sami', email: 'sami@demo.club', phone: '70 000 202', optIn: true, visits: 6, lastAgo: 1 },
        { name: 'Maya', email: 'maya@demo.club', phone: '70 000 203', optIn: true, visits: 2, lastAgo: 8, tags: ['academy'] },
        { name: 'Hadi', email: 'hadi@demo.club', phone: '70 000 204', optIn: true, visits: 3, lastAgo: 41 },
        { name: 'Omar', email: 'omar@demo.club', phone: '70 000 205', optIn: false, visits: 4, lastAgo: 5 }
      ]);
      people.forEach(function (p, i) {
        var m = { id: 'm' + i, name: p.name, email: p.email.toLowerCase(), phone: p.phone, optIn: !!p.optIn, tags: p.tags || [], birthday: p.birthday || '', salt: '', hash: '', createdAt: Date.now() - (60 + i * 9) * 864e5, demo: true, rewardsGiven: 0, lastMissYou: 0 };
        if (p.password) m.pending = p.password; // hashed on first use (see ensureDemoPasswords)
        st.members.push(m);
        for (var k = 0; k < p.visits; k++) {
          var ago = p.lastAgo + k * 4, date = addDays(t, -ago), min = (17 + (k % 5)) * 60;
          st.bookings.push({ id: 'h' + i + '-' + k, code: bcode(st), court: k % 2 ? c1 : c0, date: date, min: min, dur: 90, players: 4, name: p.name, phone: p.phone, memberId: m.id,
            status: k === 1 && i === 4 ? 'no-show' : 'paid', via: k % 3 ? 'picker' : 'assistant', createdAt: Date.now() - (ago + 1) * 864e5, demo: true, pointed: k === 1 && i === 4 ? false : true });
        }
      });
      // around now, relative to the current time so the board looks alive when opened (see README: demo seed)
      var base = Math.floor(n.min / 30) * 30, T0 = n.ms;
      var R = function (off, court, dur, players, name, extra) {
        var p = fromAbs(abs(t, base + off)), m = extra && extra.member ? st.members.filter(function (x) { return x.id === extra.member; })[0] : null;
        var bk = Object.assign({ id: 'now' + st.bookings.length, code: bcode(st), court: court, date: p.date, min: p.min, dur: dur, players: players, name: m ? m.name : name, phone: m ? m.phone : '70 000 ' + (300 + st.bookings.length),
          memberId: m ? m.id : null, status: 'reserved', via: st.bookings.length % 2 ? 'assistant' : 'picker', createdAt: Date.now() - 36e5 * 5, demo: true }, extra || {});
        delete bk.member; st.bookings.push(bk); return bk;
      };
      R(-270, c1, 90, 4, 'Lina', { status: 'checked-in', paid: { method: 'card', amount: null, at: T0 - 220 * 6e4 }, session: { startMs: T0 - 270 * 6e4, endedMs: T0 - 180 * 6e4 }, pointed: true });
      R(-240, c0, 90, 4, 'Hadi', { member: 'm3', status: 'checked-in', paid: { method: 'cash', amount: null, at: T0 - 200 * 6e4 }, session: { startMs: T0 - 238 * 6e4, endedMs: T0 - 148 * 6e4 }, pointed: true });
      R(-150, c1, 60, 2, 'Joe', {});                                                        // never checked in: no-show
      R(-90, c0, 90, 4, 'Rana', { status: 'checked-in', paid: { method: 'cash', amount: null, at: T0 - 92 * 6e4 }, session: { startMs: T0 - 93 * 6e4 } }); // time's up
      R(-30, c1, 90, 4, 'Sami', { member: 'm1', status: 'checked-in', session: { startMs: T0 - 25 * 6e4 }, pointed: true });   // playing, unpaid
      R(30, c0, 90, 4, 'Ali', { note: 'Birthday game' });                                  // up next, waiting
      R(90, c1, 60, 2, 'Nour', {});
      R(150, c0, 120, 4, 'Karim', {});
      R(24 * 60 - base + 8 * 60, c1, 90, 2, 'Maya', { member: 'm2' });
      R(24 * 60 - base + 19 * 60, c0, 90, 4, 'Tala', {});
      R(24 * 60 - base + 18 * 60 + 30, c1, 90, 4, 'Lea', { member: 'm0' });
      R(48 * 60 - base + 13 * 60, c0, 60, 2, 'Jad', {});
      R(72 * 60 - base + 20 * 60, c1, 90, 4, 'Ziad', {});
      st.blocks.push({ id: 'seedblk', court: c1, date: addDays(t, 1), min: 6 * 60, dur: 60, reason: 'Maintenance', note: 'Court sweep (demo)', demo: true, createdAt: Date.now() });
      // mark the 'missyou' as not yet sent for Hadi so the first tick sends it; Lea's history gives her 9 points
      return st;
    }
    function state() { var s = read(); if (!s) { s = seed(); mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } } return s; }
    function reset() { try { localStorage.removeItem(SESSION); } catch (e) { } memSession = null; var s = seed(); write(s); ensureDemoPasswords(); return s; }
    // demo member passwords are hashed on first load (never stored in plain text in the club data)
    function ensureDemoPasswords() {
      var D = cfg.demo || {}, dm = D.member; if (!dm) return Promise.resolve();
      var st = state(), m = st.members.filter(function (x) { return x.email === dm.email.toLowerCase(); })[0];
      if (!m || m.hash) return Promise.resolve();
      m.salt = salt(); return hash(m.salt, dm.password).then(function (h) { var s2 = state(); s2.members.forEach(function (x) { if (x.id === m.id) { x.salt = m.salt; x.hash = h; } }); write(s2, { local: true, quiet: true }); });
    }

    // ---------- courts / slots ----------
    function court(id) { for (var i = 0; i < COURTS.length; i++) if (COURTS[i].id === id) return COURTS[i]; return { id: id, name: 'All courts', short: 'All' }; }
    var LIVE = function (b) { return b.status !== 'cancelled'; };
    function span(b) { return b.dur + (b.extra || 0); }
    // where a booking really stops holding its court: a session ended early frees the rest; a no-show frees it all
    function effEnd(b) { var s0 = abs(b.date, b.min), e = s0 + span(b); if (b.status === 'no-show') return s0; if (b.session && b.session.endedMs) { var endAbs = Math.floor(now().abs - (ms() - b.session.endedMs) / 6e4); e = Math.max(s0, Math.min(e, endAbs)); } return e; }
    function clash(courtId, a, d, ignore) {
      var st = state(), e = a + d, hit = null;
      st.bookings.forEach(function (b) { if (hit || !LIVE(b) || b.id === ignore || b.court !== courtId) return; var s = abs(b.date, b.min); if (a < effEnd(b) && s < e) hit = { kind: 'booking', item: b }; });
      st.blocks.forEach(function (k) { if (hit || (k.court !== courtId && k.court !== 'all' && k.court !== 'both' && k.court !== 'branch:' + court(courtId).branch)) return; var s = abs(k.date, k.min); if (a < s + k.dur && s < e) hit = { kind: 'block', item: k }; });
      return hit;
    }
    function why(courtId, date, min, d) {
      var a = abs(date, min), n = now();
      if (a < n.abs) return 'past';
      if (dayIndex(date) - dayIndex(n.date) > HORIZON - 1) return 'far';
      if (!isOpen(date, min, d)) return 'closed';
      var c = clash(courtId, a, d); return c ? (c.kind === 'block' ? 'blocked' : 'booked') : null;
    }
    function free(courtId, date, min, d) { return !why(courtId, date, min, d); }
    function available(courtId, date, d) { var out = []; for (var m = 0; m < DAY; m += STEP) out.push({ min: m, status: why(courtId, date, m, d) || 'free' }); return out; }
    function nearest(courtId, date, min, d, n) {
      n = n || 3; var want = abs(date, min), out = [], same = courtId === 'any' ? null : court(courtId);
      var ids = courtId === 'any' ? COURTS.map(function (c) { return c.id; }) : [courtId];
      var others = same ? COURTS.filter(function (c) { return c.id !== courtId && c.branch === same.branch; }).map(function (c) { return c.id; }) : [];
      others.forEach(function (o) { if (out.length < n && free(o, date, min, d)) out.push({ court: o, date: date, min: min }); });
      for (var step = 1; step <= 48 && out.length < n; step++) {
        [want - step * STEP, want + step * STEP].forEach(function (a) { if (out.length >= n) return; var p = fromAbs(a); for (var i = 0; i < ids.length; i++) if (free(ids[i], p.date, p.min, d)) { out.push({ court: ids[i], date: p.date, min: p.min }); break; } });
      }
      return out.sort(function (x, y) { return Math.abs(abs(x.date, x.min) - want) - Math.abs(abs(y.date, y.min) - want); }).slice(0, n);
    }
    function nextFree(courtId, d, count, fromAbsMin) {
      var n = now(), a = Math.ceil((fromAbsMin || n.abs) / STEP) * STEP, out = [];
      for (var k = 0; k < (HORIZON * DAY / STEP) && out.length < (count || 1); k++, a += STEP) { var p = fromAbs(a); if (free(courtId, p.date, p.min, d)) out.push(p); }
      return out;
    }
    // "Book again": same court, length and players, the next free day at the same time
    function again(b) {
      var n = now();
      for (var i = 0; i < HORIZON; i++) { var d = addDays(n.date, i); if (free(b.court, d, b.min, b.dur)) return { court: b.court, date: d, min: b.min, dur: b.dur, players: b.players }; }
      var f = nextFree(b.court, b.dur, 1)[0]; return f ? { court: b.court, date: f.date, min: f.min, dur: b.dur, players: b.players } : null;
    }

    // ---------- auth ----------
    function sessionId() { try { var s = localStorage.getItem(SESSION); if (s) return s; } catch (e) { } return memSession; }
    function setSession(id) { memSession = id; try { id ? localStorage.setItem(SESSION, id) : localStorage.removeItem(SESSION); } catch (e) { } emit({ local: true, auth: true }); }
    function pub(m) { if (!m) return null; var o = clone(m); delete o.salt; delete o.hash; delete o.pending; return o; }
    function me() { var id = sessionId(); if (!id) return null; var m = state().members.filter(function (x) { return x.id === id; })[0]; return pub(m); }
    function emailOk(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
    function signup(o) {
      o = o || {}; var email = String(o.email || '').trim().toLowerCase(), name = String(o.name || '').trim().slice(0, 40), phone = String(o.phone || '').trim().slice(0, 24);
      if (name.length < 2) return Promise.resolve({ error: 'Add your name.', field: 'name' });
      if (!emailOk(email)) return Promise.resolve({ error: 'Add a valid email.', field: 'email' });
      if (phone.replace(/\D/g, '').length < 7) return Promise.resolve({ error: 'Add a phone number the club can reach.', field: 'phone' });
      if (String(o.password || '').length < 6) return Promise.resolve({ error: 'Use at least 6 characters for the password.', field: 'password' });
      if (state().members.some(function (m) { return m.email === email; })) return Promise.resolve({ error: 'There\'s already an account with that email. Sign in instead.', field: 'email' });
      var s = salt();
      return hash(s, o.password).then(function (h) {
        var st = state(), m = { id: 'mb' + uid(), name: name, email: email, phone: phone, optIn: !!o.optIn, tags: o.tags || [], birthday: o.birthday || '', salt: s, hash: h, createdAt: Date.now(), rewardsGiven: 0, lastMissYou: 0 };
        st.members.push(m); write(st); setSession(m.id);
        if (autoOn('welcome')) {
          var cp = null;
          if (st.settings.welcomeCoupon) { cp = createCoupon(Object.assign({}, st.settings.welcomeCoupon, { source: 'welcome' })); give(cp.id, [m.id]); }
          sendMail(m.id, 'welcome', { member: pub(m), coupon: cp });
        }
        return { member: pub(m) };
      });
    }
    function login(o) {
      var email = String((o && o.email) || '').trim().toLowerCase(), m = state().members.filter(function (x) { return x.email === email; })[0];
      if (!m) return Promise.resolve({ error: 'No account with that email yet. Create one?', field: 'email' });
      return ensureDemoPasswords().then(function () {
        m = state().members.filter(function (x) { return x.email === email; })[0];
        if (!m.hash) return { error: 'This demo account has no password set.', field: 'password' };
        return hash(m.salt, String(o.password || '')).then(function (h) { if (h !== m.hash) return { error: 'That password doesn\'t match.', field: 'password' }; setSession(m.id); return { member: pub(m) }; });
      });
    }
    function logout() { setSession(null); }
    function update(patch) {
      var id = sessionId(); if (!id) return { error: 'Not signed in.' };
      var st = state(); st.members.forEach(function (m) { if (m.id === id) ['name', 'phone', 'optIn', 'birthday', 'tags'].forEach(function (k) { if (k in patch) m[k] = patch[k]; }); }); write(st); return { member: me() };
    }

    // ---------- bookings ----------
    function createBooking(o) {
      var st = state();
      if (!o || !court(o.court).branch || DURS.indexOf(+o.dur) < 0) return { error: 'Pick a court and a length.' };
      var w = why(o.court, o.date, +o.min, +o.dur);
      if (w === 'past') return { error: 'That time has already gone. Pick a later one.' };
      if (w === 'far') return { error: 'Bookings open ' + HORIZON + ' days ahead.' };
      if (w === 'closed') return { error: 'The club is closed then.' };
      if (w) return { error: w === 'blocked' ? 'The club has blocked that time.' : 'Someone just took that slot.', taken: true };
      var m = o.memberId ? st.members.filter(function (x) { return x.id === o.memberId; })[0] : null;
      var name = String(o.name || (m && m.name) || '').trim(), phone = String(o.phone || (m && m.phone) || '').trim();
      if (!name || phone.replace(/\D/g, '').length < 7) return { error: 'Add your name and phone.' };
      var cp = null;
      if (o.coupon) { var chk = checkCoupon(o.coupon, m ? m.id : null); if (chk.error) return { error: chk.error, coupon: true }; cp = chk.coupon; }
      var b = { id: uid(), code: bcode(st), court: o.court, date: o.date, min: +o.min, dur: +o.dur, players: +o.players || 4, name: name.slice(0, 40), phone: phone.slice(0, 24),
        memberId: m ? m.id : null, status: 'reserved', via: o.via || 'picker', createdAt: Date.now(), note: o.note ? String(o.note).slice(0, 200) : '', coupon: cp ? cp.code : null };
      st.bookings.push(b); write(st);
      if (cp) redeem(cp.code, m ? m.id : null, b.id);
      if (m && autoOn('confirmation')) sendMail(m.id, 'confirmation', { booking: b });
      return { booking: b };
    }
    function listBookings(f) {
      f = f || {}; var st = state();
      return st.bookings.filter(function (b) { return (!f.memberId || b.memberId === f.memberId) && (!f.date || b.date === f.date) && (!f.court || b.court === f.court) && (!f.status || b.status === f.status); })
        .sort(function (a, b) { return abs(a.date, a.min) - abs(b.date, b.min); });
    }
    function find(x) { var st = state(); for (var i = 0; i < st.bookings.length; i++) { var b = st.bookings[i]; if (b.id === x || b.code === x) return b; } return null; }
    function updateStatus(id, s) {
      var st = state(), hit = null;
      st.bookings.forEach(function (b) { if (b.id === id) { if (s === 'paid') { b.paid = b.paid || { method: 'cash', amount: null, at: ms() }; if (b.status === 'reserved') b.status = 'checked-in'; } else b.status = s; b.changedAt = Date.now(); hit = b; } });
      write(st);
      if (hit && hit.memberId && (s === 'paid' || s === 'checked-in')) award(hit.id);
      return hit;
    }
    function cancel(id, by) {
      var b = find(id); if (!b) return { error: 'Booking not found.' };
      if (by && by !== 'club') { var m = me(); if (!m || b.memberId !== m.id) return { error: 'You can only cancel your own bookings.' }; if (abs(b.date, b.min) < now().abs) return { error: 'That game has already started.' }; }
      updateStatus(b.id, 'cancelled'); return { booking: find(b.id) };
    }

    // ---------- loyalty (points = attended bookings; a reward every N points) ----------
    var L = cfg.loyalty || null;
    function points(memberId) { return state().bookings.filter(function (b) { return b.memberId === memberId && b.pointed; }).length; }
    function progress(memberId) {
      var p = points(memberId); if (!L || !L.every) return { points: p, every: 0, toNext: 0, rule: null };
      var inCard = p % L.every, tiers = (L.tiers || []).map(function (t) { return Object.assign({ got: inCard >= t.at }, t); }), nextT = tiers.filter(function (t) { return t.at > inCard; })[0];
      return { points: p, every: L.every, inCard: inCard, toNext: nextT ? nextT.at - inCard : L.every - inCard, next: nextT || null, tiers: tiers, earned: Math.floor(p / L.every), reward: L.reward, example: !!L.example, rule: L };
    }
    // loyalty.tiers: several rewards on one card, e.g. [{ at: 5, kind: 'percent', value: 50, label: '50% off a court' }, { at: 10, kind: 'freehour', value: 60, label: 'A free court' }]
    function awardTiers(m, p) {
      var st = state(), given = m.tiersGiven || {}, out = [];
      for (var k = 0; k * L.every < p; k++) L.tiers.forEach(function (t) {
        var key = k + ':' + t.at; if (p < k * L.every + t.at || given[key]) return;
        given[key] = true;
        var cp = createCoupon({ kind: t.kind || 'freehour', value: t.kind === 'percent' || t.kind === 'fixed' ? t.value : 60, multi: false, days: 60, note: t.label, source: 'reward', prefix: 'REWARD' });
        give(cp.id, [m.id]); out.push({ cp: cp, t: t });
      });
      st = state(); st.members.forEach(function (x) { if (x.id === m.id) x.tiersGiven = given; }); write(st);
      out.forEach(function (o) { if (autoOn('reward')) sendMail(m.id, 'reward', { member: pub(m), coupon: o.cp, points: p, tier: o.t }); });
    }
    function award(bookingId) {
      var st = state(), b = st.bookings.filter(function (x) { return x.id === bookingId; })[0]; if (!b || b.pointed || !b.memberId) return;
      b.pointed = true; write(st);
      if (!L || !L.every) return;
      var p = points(b.memberId), m = state().members.filter(function (x) { return x.id === b.memberId; })[0], due = Math.floor(p / L.every);
      if (L.tiers && L.tiers.length) return awardTiers(m, p);
      if (due > (m.rewardsGiven || 0)) {
        var st2 = state(); st2.members.forEach(function (x) { if (x.id === m.id) x.rewardsGiven = due; }); write(st2);
        var cp = createCoupon({ kind: 'freehour', value: 60, multi: false, days: 60, note: L.reward, source: 'reward', prefix: 'REWARD' });
        give(cp.id, [m.id]);
        if (autoOn('reward')) sendMail(m.id, 'reward', { member: pub(m), coupon: cp, points: p });
      }
    }

    // ---------- coupons ----------
    function couponLabel(c) { return c.kind === 'percent' ? c.value + '% off' : c.kind === 'fixed' ? (cfg.currencySymbol || '$') + c.value + ' off' : 'Free court hour'; }
    function createCoupon(o) {
      var st = state();
      var code = String(o.code || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || rcode((o.prefix || 'CLUB') + '-', function (c) { return st.coupons.some(function (x) { return x.code === c; }); });
      if (st.coupons.some(function (x) { return x.code === code; })) return { error: 'That code exists already.' };
      var expires = o.expires || (o.days ? addDays(now().date, o.days) : addDays(now().date, 30));
      var c = { id: 'cp' + uid(), code: code, kind: o.kind || 'percent', value: +o.value || 0, expires: expires, multi: !!o.multi, note: o.note || '', source: o.source || 'admin', createdAt: Date.now(), uses: 0 };
      c.label = couponLabel(c); st.coupons.push(c); write(st); return c;
    }
    function give(couponId, memberIds) { var st = state(); memberIds.forEach(function (id) { if (!st.wallet.some(function (w) { return w.memberId === id && w.couponId === couponId; })) st.wallet.push({ memberId: id, couponId: couponId, usedAt: null, at: Date.now() }); }); write(st); }
    function wallet(memberId) { var st = state(); return st.wallet.filter(function (w) { return w.memberId === memberId; }).map(function (w) { var c = st.coupons.filter(function (x) { return x.id === w.couponId; })[0]; return c ? Object.assign({ usedAt: w.usedAt, expired: dayIndex(c.expires) < dayIndex(now().date) }, c) : null; }).filter(Boolean); }
    function checkCoupon(code, memberId) {
      code = String(code || '').trim().toUpperCase(); var st = state(), c = st.coupons.filter(function (x) { return x.code === code; })[0];
      if (!c) return { error: 'That coupon code isn\'t valid.' };
      if (dayIndex(c.expires) < dayIndex(now().date)) return { error: 'That coupon expired on ' + fmtDate(c.expires) + '.' };
      var w = memberId ? st.wallet.filter(function (x) { return x.memberId === memberId && x.couponId === c.id; })[0] : null;
      if (!c.multi) {
        if (!w) return { error: 'That coupon belongs to a member account. Sign in to use it.' };
        if (w.usedAt) return { error: 'You\'ve already used that coupon.' };
      } else if (w && w.usedAt) return { error: 'You\'ve already used that coupon.' };
      return { coupon: c };
    }
    function redeem(code, memberId, bookingId) {
      var chk = checkCoupon(code, memberId); if (chk.error) return chk;
      var st = state(), c = chk.coupon;
      st.coupons.forEach(function (x) { if (x.id === c.id) x.uses = (x.uses || 0) + 1; });
      st.wallet.forEach(function (w) { if (w.memberId === memberId && w.couponId === c.id) w.usedAt = Date.now(); });
      if (c.multi && memberId && !st.wallet.some(function (w) { return w.memberId === memberId && w.couponId === c.id; })) st.wallet.push({ memberId: memberId, couponId: c.id, usedAt: Date.now(), at: Date.now() });
      st.redemptions.push({ code: c.code, couponId: c.id, memberId: memberId, bookingId: bookingId, at: Date.now() }); write(st); return { coupon: c };
    }

    // ---------- mail (demo: lands in the member's inbox; templates are real HTML emails) ----------
    function autoOn(k) { var s = state().settings; return !s.auto || s.auto[k] !== false; }
    function brandFor() { var b = Object.assign({}, cfg.brand || {}); if (!b.logoUrl && b.logoPath) { try { b.logoUrl = new URL(b.logoPath, window.CLUB_ROOT || cfg.siteUrl || location.href).href; } catch (e) { } } b.name = cfg.name; b.siteUrl = cfg.siteUrl || ''; b.contact = cfg.contact || {}; b.address = (BR[0] && BR[0].address) || ''; b.hours = hoursText(); return b; }
    function render(kind, data) {
      var d = Object.assign({ club: cfg, fmtDate: fmtDate, fmtTime: fmtTime, court: court, dur: durText, status: STATUS, loyalty: L }, data || {});
      if (window.ClubMail) return window.ClubMail.render(kind, brandFor(), d);
      return { subject: cfg.name + ': ' + kind, html: '<p>' + kind + '</p>' };
    }
    function sendMail(memberId, kind, data, opts) {
      var st = state(), m = st.members.filter(function (x) { return x.id === memberId; })[0]; if (!m) return null;
      var r = render(kind, Object.assign({ member: pub(m) }, data || {}));
      var e = { id: 'ml' + uid(), to: m.id, email: m.email, kind: kind, subject: (opts && opts.subject) || r.subject, html: r.html, at: Date.now(), read: false, campaign: (opts && opts.campaign) || null };
      st.mail.push(e); write(st); return e;
    }
    function listFor(memberId) { return state().mail.filter(function (e) { return e.to === memberId; }).sort(function (a, b) { return b.at - a.at; }); }
    function markRead(id) { var st = state(); st.mail.forEach(function (e) { if (e.id === id) e.read = true; }); write(st); }
    var SEGMENTS = { all: 'All opted-in members', new: 'New members (last 14 days)', regulars: 'Regulars (5+ bookings)', inactive: 'Inactive 30+ days', academy: 'Academy parents' };
    function segment(name) {
      var st = state(), n = now();
      return st.members.filter(function (m) {
        if (!m.optIn) return false; // marketing only ever goes to people who opted in
        var s = memberStats(m.id);
        if (name === 'new') return Date.now() - m.createdAt < 14 * 864e5;
        if (name === 'regulars') return s.bookings >= 5;
        if (name === 'inactive') return !s.lastVisit || dayIndex(n.date) - dayIndex(s.lastVisit) >= 30;
        if (name === 'academy') return (m.tags || []).indexOf('academy') >= 0;
        return true;
      });
    }
    function offer(o) {
      var list = segment(o.segment || 'all'), cp = null;
      if (o.couponId) cp = state().coupons.filter(function (c) { return c.id === o.couponId; })[0] || null;
      var campaign = 'cg' + uid();
      list.forEach(function (m) { sendMail(m.id, 'offer', { headline: o.headline, body: o.body, coupon: cp, cta: o.cta }, { subject: o.subject, campaign: campaign }); });
      if (cp) give(cp.id, list.map(function (m) { return m.id; }));
      var st = state(); st.sent.push({ id: campaign, subject: o.subject, segment: o.segment || 'all', count: list.length, coupon: cp ? cp.code : null, at: Date.now() }); write(st);
      return { count: list.length, campaign: campaign };
    }
    function setAuto(k, v) { var st = state(); st.settings.auto[k] = !!v; write(st); }
    function setWelcomeCoupon(o) { var st = state(); st.settings.welcomeCoupon = o; write(st); }
    // scheduled emails, run on page load and every minute (the real version runs these server-side on a schedule)
    function tick() {
      var st = state(), n = now(), changed = false;
      st.bookings.forEach(function (b) {
        if (!b.memberId || b.status !== 'reserved' || b.reminded) return;
        var a = abs(b.date, b.min) - n.abs;
        if (a > 0 && a <= DAY) { b.reminded = true; changed = true; if (autoOn('reminder')) setTimeout(function () { sendMail(b.memberId, 'reminder', { booking: b }); }, 0); }
      });
      st.members.forEach(function (m) {
        var s = memberStats(m.id);
        if (m.optIn && s.lastVisit && dayIndex(n.date) - dayIndex(s.lastVisit) >= 30 && Date.now() - (m.lastMissYou || 0) > 30 * 864e5 && autoOn('missyou')) { m.lastMissYou = Date.now(); changed = true; setTimeout(function () { sendMail(m.id, 'missyou', { lastVisit: s.lastVisit }); }, 0); }
        if (m.optIn && m.birthday && m.birthday.slice(5) === n.date.slice(5) && m.lastBirthday !== n.date.slice(0, 4) && autoOn('birthday')) { m.lastBirthday = n.date.slice(0, 4); changed = true; setTimeout(function () { sendMail(m.id, 'birthday', {}); }, 0); }
      });
      if (changed) write(st);
    }

    // ---------- members + stats ----------
    function memberStats(id) {
      var st = state(), n = now(), bs = st.bookings.filter(function (b) { return b.memberId === id; });
      var past = bs.filter(function (b) { return abs(b.date, b.min) < n.abs && b.status !== 'cancelled'; }).sort(function (a, b) { return abs(b.date, b.min) - abs(a.date, a.min); });
      return { bookings: bs.filter(function (b) { return b.status !== 'cancelled'; }).length, lastVisit: past.length ? past[0].date : null, points: points(id),
        noShows: bs.filter(function (b) { return b.status === 'no-show'; }).length, upcoming: bs.filter(function (b) { return abs(b.date, b.min) >= n.abs && b.status !== 'cancelled'; }).length };
    }
    function listMembers(f) {
      var q = String((f && f.q) || '').toLowerCase();
      return state().members.filter(function (m) { return !q || (m.name + ' ' + m.email + ' ' + m.phone).toLowerCase().indexOf(q) >= 0; })
        .map(function (m) { return Object.assign(pub(m), memberStats(m.id)); }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    }
    function stats() {
      var st = state(), n = now(), live = st.bookings.filter(LIVE), wk0 = abs(addDays(n.date, -6), 0), wk1 = abs(addDays(n.date, 7), 0);
      var today = live.filter(function (b) { return b.date === n.date; });
      var week = live.filter(function (b) { var a = abs(b.date, b.min); return a >= abs(n.date, 0) && a < wk1; });
      var hours = week.reduce(function (s, b) { return s + b.dur; }, 0) / 60, cap = 0;
      for (var i = 0; i < 7; i++) { var d = addDays(n.date, i); COURTS.forEach(function (c) { for (var m = 0; m < DAY; m += 60) if (isOpen(d, m, 60)) cap++; }); }
      return {
        today: today.length, todayHours: today.reduce(function (s, b) { return s + b.dur; }, 0) / 60, week: week.length,
        occupancy: cap ? Math.round(hours / cap * 100) : 0, newMembers: st.members.filter(function (m) { return Date.now() - m.createdAt < 7 * 864e5; }).length,
        redemptions: st.redemptions.length, noShowsWeek: st.bookings.filter(function (b) { return b.status === 'no-show' && abs(b.date, b.min) >= wk0; }).length,
        next24: live.filter(function (b) { var a = abs(b.date, b.min); return a >= n.abs && a < n.abs + DAY; }).length
      };
    }

    // ---------- prices (real ones in cfg.prices; if the club's aren't public, admin edits example numbers in settings) ----------
    function prices() { var st = state(); return (st.settings && st.settings.prices) || cfg.prices || cfg.examplePrices || null; }
    function setPrices(p) { var st = state(); st.settings.prices = p; write(st); }
    function money(v) { var c = (prices() || {}).currency || cfg.currencySymbol || '$'; return c + (Math.round(v * 100) / 100).toFixed(v % 1 ? 2 : 0); }
    function inWindow(w, date, min) { if (w.days && w.days.indexOf(dow(date)) < 0) return false; return min >= hm(w.from) && min < hm(w.to); }
    // quote({ court, date, min, dur, players, extras: { id: qty }, coupon, memberId }) -> { lines, total, example }
    function quote(o) {
      var P = prices(); if (!P) return { lines: [], total: null, missing: true };
      var lines = [], d = +o.dur, c = court(o.court), base;
      var rate = (P.perHour && (P.perHour[o.court] != null ? P.perHour[o.court] : P.perHour['*'])) || 0;
      if (P.mode === 'player') { base = rate * (o.players || 4) * d / 60; lines.push({ label: (o.players || 4) + ' players x ' + durText(d) + ' at ' + money(rate) + '/player/hour', amount: base }); }
      else if (P.byDuration && P.byDuration[o.court] && P.byDuration[o.court][d] != null) { base = P.byDuration[o.court][d]; lines.push({ label: c.short + ', ' + durText(d), amount: base }); }
      // longer than the club's table (a walk-in with extra time): the longest table price that fits, plus the rest at the hourly rate
      else if (P.byDuration && P.byDuration[o.court] && Object.keys(P.byDuration[o.court]).some(function (k) { return +k < d; })) {
        var tk = Object.keys(P.byDuration[o.court]).map(Number).filter(function (k) { return k < d; }).sort(function (x, y) { return y - x; })[0], restM = d - tk;
        base = P.byDuration[o.court][tk] + rate * restM / 60;
        lines.push({ label: c.short + ', ' + durText(tk), amount: P.byDuration[o.court][tk] }); lines.push({ label: '+' + restM + ' min at ' + money(rate) + '/hour', amount: rate * restM / 60 });
      }
      else { base = rate * d / 60; lines.push({ label: c.short + ', ' + durText(d) + ' at ' + money(rate) + '/hour', amount: base }); }
      (P.discounts || []).forEach(function (w) { if (inWindow(w, o.date, o.min)) { var x = -base * w.pct / 100; lines.push({ label: (w.label || w.pct + '% off'), amount: x }); base += x; } });
      var sub = base;
      (P.extras || []).forEach(function (x) { var q = (o.extras || {})[x.id]; if (q) { var amt = x.price * q * (x.per === 'player' ? 1 : 1); lines.push({ label: x.name + (q > 1 ? ' x ' + q : ''), amount: amt }); sub += amt; } });
      if (o.coupon) {
        var chk = checkCoupon(o.coupon, o.memberId || null);
        if (chk.error) lines.push({ label: 'Coupon ' + String(o.coupon).toUpperCase() + ': ' + chk.error, amount: 0, error: true });
        else { var cp = chk.coupon, off = cp.kind === 'percent' ? sub * cp.value / 100 : cp.kind === 'fixed' ? cp.value : Math.min(sub, rate * (P.mode === 'player' ? (o.players || 4) : 1)); lines.push({ label: 'Coupon ' + cp.code + ' (' + cp.label + ')', amount: -Math.min(off, sub), coupon: cp.code }); sub -= Math.min(off, sub); }
      }
      return { lines: lines, total: Math.max(0, Math.round(sub * 100) / 100), example: !!P.example, currency: P.currency || '$' };
    }
    function extraQuote(b, mins) { var q = quote({ court: b.court, date: b.date, min: b.min + span(b), dur: mins, players: b.players }); if (q.total == null) return q; return { lines: [{ label: '+' + mins + ' min', amount: q.total }], total: q.total, example: q.example }; }

    // ---------- live sessions (the front desk) ----------
    var GRACE = (cfg.noShowMinutes || 15), SOON = (cfg.endingSoonMinutes || 10), NEXT = (cfg.upNextMinutes || 30);
    function bStartMs(b) { return toUTC(b.date, b.min); }
    function sessEndMs(b) { var s = b.session; if (!s || s.startMs == null) return null; var paused = (s.pausedMs || 0) + (s.pausedAt ? ms() - s.pausedAt : 0); return s.startMs + span(b) * 6e4 + paused; }
    function upd(id, fn, info) { var st = state(), hit = null; st.bookings.forEach(function (b) { if (b.id === id) { fn(b); hit = b; } }); write(st, info); return hit; }
    function logTo(b, text) { (b.log = b.log || []).push({ at: ms(), text: text }); }
    // the board model for one court at the current clock
    function board(courtId) {
      var t = ms(), n = now(), st = state(), mine = st.bookings.filter(function (b) { return b.court === courtId && LIVE(b) && b.status !== 'no-show'; });
      var blk = st.blocks.filter(function (k) { var s0 = abs(k.date, k.min); return (k.court === courtId || k.court === 'all' || k.court === 'both') && s0 <= n.abs && n.abs < s0 + k.dur; })[0];
      var running = mine.filter(function (b) { return b.session && b.session.startMs != null && !b.session.endedMs; }).sort(function (a, b) { return a.session.startMs - b.session.startMs; })[0];
      var future = mine.filter(function (b) { return !(b.session && b.session.endedMs) && b !== running && bStartMs(b) + span(b) * 6e4 > t - GRACE * 6e4 * 8; }).sort(function (a, b) { return bStartMs(a) - bStartMs(b); });
      var lateNoShow = mine.filter(function (b) { return b.status === 'reserved' && !(b.session && b.session.startMs) && t > bStartMs(b) + GRACE * 6e4 && t < bStartMs(b) + span(b) * 6e4; })[0];
      var waiting = future.filter(function (b) { return !(b.session && b.session.startMs) && bStartMs(b) - t <= NEXT * 6e4 && t <= bStartMs(b) + GRACE * 6e4; })[0];
      var nextB = future.filter(function (b) { return bStartMs(b) > t && b !== running; })[0] || null;
      var o = { court: court(courtId), next: nextB, waiting: waiting || null, block: blk || null, t: t };
      if (running) {
        var end = sessEndMs(running), left = end - t;
        o.booking = running; o.endMs = end; o.leftMs = left; o.paused = !!running.session.pausedAt;
        o.state = running.session.startMs > t ? 'ready' : left <= 0 ? 'over' : left <= SOON * 6e4 ? 'soon' : 'playing';
        if (running.session.startMs > t) o.startsInMs = running.session.startMs - t;
        return o;
      }
      if (blk) { o.state = 'blocked'; o.until = toUTC(blk.date, blk.min) + blk.dur * 6e4; return o; }
      if (lateNoShow) { o.state = 'noshow'; o.booking = lateNoShow; return o; }
      if (waiting) { o.state = waiting.status === 'checked-in' ? 'ready' : 'next'; o.booking = waiting; o.startsInMs = bStartMs(waiting) - t; return o; }
      o.state = 'free'; o.freeUntil = nextB ? bStartMs(nextB) : null; o.booking = null; return o;
    }
    function maxFit(courtId, fromAbsMin, ignore) {
      // minutes the court is free from a time (null = rest of the horizon)
      var st = state(), lim = null;
      st.bookings.forEach(function (b) { if (!LIVE(b) || b.court !== courtId || b.id === ignore || b.status === 'no-show') return; var s0 = abs(b.date, b.min); if (effEnd(b) <= fromAbsMin) return; if (s0 <= fromAbsMin) { lim = 0; return; } lim = lim == null ? s0 - fromAbsMin : Math.min(lim, s0 - fromAbsMin); });
      st.blocks.forEach(function (k) { if (k.court !== courtId && k.court !== 'all' && k.court !== 'both') return; var s0 = abs(k.date, k.min); if (s0 + k.dur <= fromAbsMin) return; lim = s0 <= fromAbsMin ? 0 : lim == null ? s0 - fromAbsMin : Math.min(lim, s0 - fromAbsMin); });
      return lim;
    }
    function nextAfter(courtId, fromAbsMin, ignore) { return state().bookings.filter(function (b) { return LIVE(b) && b.court === courtId && b.id !== ignore && b.status !== 'no-show' && abs(b.date, b.min) >= fromAbsMin; }).sort(function (a, b) { return abs(a.date, a.min) - abs(b.date, b.min); })[0] || null; }
    function payment(b, amount, method, kind, note) { var st = state(); (st.payments = st.payments || []).push({ id: 'py' + uid(), bookingId: b.id, code: b.code, court: b.court, amount: amount, method: method, kind: kind, note: note || '', at: ms() }); write(st); }
    var sessions = {
      board: board, maxFit: maxFit, endMs: sessEndMs, startMs: bStartMs, quote: quote, extraQuote: extraQuote,
      checkIn: function (id) { var b = upd(id, function (b) { b.status = 'checked-in'; b.checkedInAt = ms(); logTo(b, 'Checked in'); }); if (b && b.memberId) award(b.id); return b; },
      start: function (id, atMs) { return upd(id, function (b) { if (b.status === 'reserved') b.status = 'checked-in'; b.session = { startMs: atMs || ms(), pausedMs: 0 }; logTo(b, atMs && atMs > ms() ? 'Timer set to start at ' + new Date(atMs).toISOString() : 'Timer started'); }); },
      pause: function (id) { return upd(id, function (b) { if (b.session && !b.session.pausedAt) { b.session.pausedAt = ms(); logTo(b, 'Paused'); } }); },
      resume: function (id) { return upd(id, function (b) { var s0 = b.session; if (s0 && s0.pausedAt) { s0.pausedMs = (s0.pausedMs || 0) + ms() - s0.pausedAt; s0.pausedAt = null; logTo(b, 'Resumed'); } }); },
      end: function (id) { return upd(id, function (b) { if (!b.session) b.session = { startMs: ms() }; b.session.endedMs = ms(); logTo(b, 'Ended'); }); },
      noShow: function (id) { return upd(id, function (b) { b.status = 'no-show'; logTo(b, 'Marked no-show'); }); },
      markPaid: function (id, method, amount) {
        var b = find(id); if (!b) return null; var q = amount != null ? amount : (quote({ court: b.court, date: b.date, min: b.min, dur: span(b), players: b.players, coupon: b.coupon, memberId: b.memberId }).total);
        upd(id, function (x) { x.paid = { method: method || 'cash', amount: q, at: ms() }; logTo(x, 'Paid ' + (q != null ? money(q) : '') + ' by ' + (method || 'cash')); });
        payment(b, q, method || 'cash', 'payment'); if (b.memberId) award(b.id); return find(id);
      },
      // extend a booking/session; refuses if the next booking or a block would be hit
      extend: function (id, mins, method, amount) {
        var b = find(id); if (!b) return { error: 'Not found.' };
        var slotEnd = abs(b.date, b.min) + span(b), se = sessEndMs(b), sessAbs = se ? Math.ceil((se - ms()) / 6e4) + now().abs : slotEnd;
        var from = Math.max(slotEnd, sessAbs), fit = maxFit(b.court, from, b.id);
        if (fit != null && fit < mins) { var nx = nextAfter(b.court, from, b.id); return { error: 'Can\'t add ' + mins + ' min: ' + (nx ? nx.name + ' (' + nx.players + ' players) has ' + court(b.court).short + ' at ' + fmtTime(nx.min) : 'the court is blocked') + '.', fit: Math.max(0, fit), next: nx }; }
        upd(id, function (x) { x.extra = (x.extra || 0) + mins + Math.max(0, from - slotEnd); logTo(x, 'Extended +' + mins + ' min'); });
        if (method) payment(b, amount, method, 'extension');
        return { booking: find(id) };
      },
      move: function (id, to) {
        var b = find(id); if (!b) return { error: 'Not found.' };
        var n = now(), from = Math.max(n.abs, abs(b.date, b.min)), endAbs = abs(b.date, b.min) + span(b), need = endAbs - from, fit = maxFit(to, from, b.id);
        if (fit != null && fit < need) { var nx = nextAfter(to, from, b.id); return { error: court(to).short + ' isn\'t free for the rest of this session' + (nx ? ' (' + nx.name + ' at ' + fmtTime(nx.min) + ')' : '') + '.' }; }
        upd(id, function (x) { logTo(x, 'Moved from ' + court(x.court).short + ' to ' + court(to).short); x.court = to; }); return { booking: find(id) };
      },
      // walk-in: { court, players: [{ name, phone }], dur, extras, coupon, method, amount, note } -> starts now (timer waits for Start)
      walkin: function (o) {
        var n = now(), fit = maxFit(o.court, n.abs);
        if (fit != null && fit < o.dur) return { error: 'Only ' + fit + ' min free on ' + court(o.court).short + ' before the next booking.', fit: fit };
        var st = state(), ps = (o.players || []).filter(function (p) { return p && String(p.name || '').trim(); });
        if (!ps.length) return { error: 'Add at least one player name.' };
        var b = { id: uid(), code: bcode(st), court: o.court, date: n.date, min: n.min, dur: +o.dur, players: Math.max(ps.length, 1), playerNames: ps.map(function (p) { return String(p.name).trim().slice(0, 30); }),
          name: String(ps[0].name).trim().slice(0, 40), phone: String(ps[0].phone || '').trim(), memberId: null, status: 'checked-in', via: 'walk-in', createdAt: Date.now(), note: o.note || '',
          extras: o.extras || {}, coupon: o.coupon || null, paid: { method: o.method, amount: o.amount, at: ms() }, session: null, log: [{ at: ms(), text: 'Walk-in booked, paid ' + (o.amount != null ? money(o.amount) : '') + ' by ' + o.method }] };
        st.bookings.push(b); write(st); payment(b, o.amount, o.method, 'walk-in');
        if (o.coupon) redeem(o.coupon, null, b.id);
        return { booking: b };
      },
      summary: function (date) {
        var st = state(), d = date || now().date, day0 = toUTC(d, 0), day1 = day0 + 864e5;
        var pays = (st.payments || []).filter(function (p) { return p.at >= day0 && p.at < day1; }), by = {};
        pays.forEach(function (p) { by[p.method] = (by[p.method] || 0) + (p.amount || 0); });
        var today = st.bookings.filter(function (b) { return b.date === d && LIVE(b); });
        var played = today.filter(function (b) { return b.session && b.session.startMs != null; });
        var hours = played.reduce(function (a, b) { var e = b.session.endedMs || Math.min(ms(), sessEndMs(b)); return a + Math.max(0, e - b.session.startMs) / 36e5; }, 0);
        return { date: d, sessions: played.length, hours: Math.round(hours * 10) / 10, byMethod: by, total: pays.reduce(function (a, p) { return a + (p.amount || 0); }, 0), payments: pays.length,
          unpaid: today.filter(function (b) { return b.session && b.session.endedMs && !b.paid; }), noShows: st.bookings.filter(function (b) { return b.date === d && b.status === 'no-show'; }).length };
      }
    };

    // ---------- requests: membership, academy and tournament sign-ups from the site (the desk sees them in Requests) ----------
    function requestCreate(type, data) {
      var st = state(), m = me(), r = { id: 'rq' + uid(), type: type, data: data || {}, memberId: m ? m.id : null, status: 'new', at: Date.now() };
      (st.requests = st.requests || []).unshift(r);
      if (m) st.members.forEach(function (x) { if (x.id !== m.id) return; if (type === 'membership') x.membership = { status: 'requested', at: Date.now() }; if (type === 'academy' && (x.tags || []).indexOf('academy') < 0) (x.tags = x.tags || []).push('academy'); });
      write(st, { local: true, request: r }); return r;
    }
    function requestList(type) { return (state().requests || []).filter(function (r) { return !type || r.type === type; }); }
    function setMembership(memberId, status) { var st = state(); st.members.forEach(function (x) { if (x.id === memberId) x.membership = { status: status, since: status === 'active' ? now().date : '', at: Date.now() }; }); write(st); }
    function requestSet(id, status) {
      var st = state(), r = (st.requests || []).filter(function (x) { return x.id === id; })[0]; if (!r) return null;
      r.status = status; r.changedAt = Date.now(); write(st);
      if (r.type === 'membership' && r.memberId) setMembership(r.memberId, status === 'approved' ? 'active' : status === 'declined' ? 'none' : 'requested');
      return r;
    }

    // ---------- blocks ----------
    function block(o) { var st = state(), k = { id: 'bk' + uid(), court: o.court, date: o.date, min: +o.min, dur: +o.dur, reason: o.reason || 'Maintenance', note: o.note || '', createdAt: Date.now() }; st.blocks.push(k); write(st); return k; }
    function unblock(id) { var st = state(); st.blocks = st.blocks.filter(function (k) { return k.id !== id; }); write(st); }

    // ---------- hand-offs ----------
    function durText(m) { return m === 60 ? '60 min' : m === 90 ? '90 min' : m === 120 ? '2 hours' : m + ' min'; }
    var WA = (cfg.contact && cfg.contact.whatsapp) || '';
    function waText(b) {
      return 'Hi ' + cfg.name + '! I reserved a court on your website.\nCode: ' + b.code + '\n' + court(b.court).name + (BR.length > 1 ? ' (' + court(b.court).branchName + ')' : '') + '\n' +
        fmtDate(b.date, true) + ', ' + fmtTime(b.min) + ' to ' + fmtTime(b.min + b.dur) + ' (' + durText(b.dur) + ')\n' + b.players + ' players\nName: ' + b.name + '\nPhone: ' + b.phone +
        (b.coupon ? '\nCoupon: ' + b.coupon : '') + '\nI\'ll pay at the club.';
    }
    function wa(text) { return WA ? 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text) : '#'; }
    function ics(b) {
      var s = new Date(toUTC(b.date, b.min)), e = new Date(toUTC(b.date, b.min) + b.dur * 6e4), f = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
      var esc = function (t) { return String(t).replace(/[\\,;]/g, function (c) { return '\\' + c; }); };
      var c = court(b.court), loc = (BR.filter(function (x) { return x.id === c.branch; })[0] || {}).address || cfg.name;
      return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + cfg.name + '//Booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
        'UID:' + b.code + '@' + cfg.key + '.club', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(e),
        'SUMMARY:' + esc('Padel at ' + cfg.name + ' (' + c.short + ')'),
        'DESCRIPTION:' + esc('Booking ' + b.code + ' for ' + b.players + ' players. ' + STATUS.reserved + '. Held ' + (cfg.holdMinutes || 15) + ' minutes past start.' + (cfg.contact && cfg.contact.phoneLabel ? ' Questions: ' + cfg.contact.phoneLabel : '')),
        'LOCATION:' + esc(cfg.name + ', ' + loc), 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Padel in an hour', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    }
    function downloadIcs(b) {
      try { var blob = new Blob([ics(b)], { type: 'text/calendar;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = cfg.key + '-' + b.code + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); return true; } catch (e) { return false; }
    }

    var api = {
      cfg: cfg, KEY: KEY, TZ: TZ, COURTS: COURTS, BRANCHES: BR, STATUS: STATUS, AUTO: AUTO, SEGMENTS: SEGMENTS, DURATIONS: DURS, STEP: STEP, HORIZON: HORIZON, WA: WA,
      now: now, abs: abs, fromAbs: fromAbs, addDays: addDays, dayIndex: dayIndex, dow: dow, fmtTime: fmtTime, fmtDate: fmtDate, rel: rel, court: court, dur: durText, dateOfMs: dateOfMs, hoursText: hoursText, isOpen: isOpen,
      state: state, on: on, reset: reset, tick: tick, stats: stats,
      auth: { signup: signup, login: login, logout: logout, me: me, update: update },
      bookings: { create: createBooking, list: listBookings, cancel: cancel, updateStatus: updateStatus, find: find, again: again },
      slots: { available: available, why: why, free: free, nearest: nearest, nextFree: nextFree },
      blocks: { create: block, remove: unblock, list: function () { return state().blocks.slice(); } },
      coupons: { create: createCoupon, list: function () { return state().coupons.slice(); }, wallet: wallet, check: checkCoupon, redeem: redeem, give: give, label: couponLabel },
      mail: { send: sendMail, listFor: listFor, markRead: markRead, offer: offer, segment: segment, setAuto: setAuto, autoOn: autoOn, setWelcomeCoupon: setWelcomeCoupon, preview: render, brand: brandFor },
      members: { list: listMembers, get: function (id) { return pub(state().members.filter(function (m) { return m.id === id; })[0]); }, stats: memberStats, setMembership: setMembership },
      requests: { create: requestCreate, list: requestList, set: requestSet },
      loyalty: { progress: progress, points: points },
      sessions: sessions, prices: { get: prices, set: setPrices, quote: quote, money: money }, clock: { ms: ms, setSpeed: setSpeed, real: realTime, get speed() { return CLK.speed; }, get shifted() { return !!CLK.shifted && CLK.speed === 1; } }, span: span,
      // short names the site code uses
      why: why, free: free, nearest: nearest, nextFree: nextFree, reserve: createBooking, setStatus: updateStatus, block: block, unblock: unblock, find: find,
      waText: waText, wa: wa, ics: ics, downloadIcs: downloadIcs
    };
    state(); ensureDemoPasswords();
    return api;
  }
  window.ClubKit = { create: create, version: 1 };
})();
