/* Padel House demo data layer. ONE module, ONE storage key.
   API (kit/booking/SPEC.md): auth.signup/login/logout/me, bookings.create/list/cancel/updateStatus, slots.available,
   coupons.create/redeem, mail.send/listFor, members.list, plus the staff extras (sessions, blocks, prices, ledger, alerts).
   Swapping localStorage for Supabase later touches this file only: every page goes through window.PH.
   DEMO: everything lives in this browser. Nothing is sent anywhere. Passwords are salted SHA-256 hashes, never plain text. */
(function () {
  'use strict';
  const C = window.PH_CONFIG;
  const KEY = 'padelhouse:db:v1', SKEY = 'padelhouse:session:v1';
  const MIN = 60000, DAY = 86400000;
  let mem = null;                // in-memory fallback when localStorage is blocked
  const subs = new Set();

  /* ---------- storage ---------- */
  let lastRaw = null, lastObj = null;
  function read() {
    try { const s = localStorage.getItem(KEY); if (s) { if (s === lastRaw && lastObj) return lastObj; lastObj = JSON.parse(s); lastRaw = s; return lastObj; } } catch (e) {}
    return mem ? JSON.parse(JSON.stringify(mem)) : null;
  }
  let clockCache = null;
  function write(db) {
    mem = db; clockCache = db.clock;
    try { const raw = JSON.stringify(db); localStorage.setItem(KEY, raw); lastRaw = raw; lastObj = db; } catch (e) {}
  }
  function emit(what) { subs.forEach(fn => { try { fn(what || 'change'); } catch (e) { console.error(e); } }); }
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === SKEY) { clockCache = null; emit('remote'); } });
  function db() { return read() || blank(); }
  function mutate(fn, what, touch = true) {
    const d = db(); const r = fn(d); if (touch) d.touched = true; write(d); emit(what); return r;
  }
  function blank() {
    return { v: 1, members: [], bookings: [], blocks: [], coupons: [], wallets: {}, mail: [], alerts: [], alertKeys: {}, ledger: [],
      leads: [], signups: [], audit: [], missed: [], shifts: [], settings: defaults(), clock: { speed: 1, anchorReal: Date.now(), anchorDemo: Date.now() }, seed: null, touched: false };
  }
  function defaults() {
    const courts = {}, prices = {}, hours = {};
    C.branches.forEach(b => { courts[b.id] = b.courts; prices[b.id] = { perHour: C.prices.perHour, extras: C.prices.extras.map(x => ({ ...x })) }; hours[b.id] = { open: C.hours.open, close: C.hours.close }; });
    return { courts, prices, hours, pricesConfirmed: false, welcomeCoupon: true, staff: ['Rita', 'Tony', 'Nadia', 'Elie'], thresholds: { amber: 10, noshow: 15, upnext: 30 },
      auto: { welcome: true, confirm: true, reminder: true, reward: true, missyou: true, birthday: true } };
  }

  /* ---------- time: one clock, club wall time in Asia/Beirut ---------- */
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short' });
  const DOW = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function wall(ms) {
    const p = {}; fmt.formatToParts(new Date(ms)).forEach(x => p[x.type] = x.value);
    const h = +p.hour % 24;
    return { date: `${p.year}-${p.month}-${p.day}`, min: h * 60 + +p.minute, sec: +p.second, dow: DOW[p.weekday], y: +p.year, m: +p.month, d: +p.day };
  }
  function at(date, min) {
    const [y, m, d] = date.split('-').map(Number);
    let guess = Date.UTC(y, m - 1, d, 0, min);
    for (let i = 0; i < 2; i++) { const w = wall(guess); const diff = (Date.UTC(w.y, w.m - 1, w.d, 0, w.min) - Date.UTC(y, m - 1, d, 0, min)); guess -= diff; }
    return guess;
  }
  const time = {
    now() { const c = clockCache || (clockCache = (read() || {}).clock); if (!c || c.speed === 1 && c.anchorReal === c.anchorDemo) return Date.now(); return c.anchorDemo + (Date.now() - c.anchorReal) * c.speed; },
    speed() { const c = clockCache || (clockCache = (read() || {}).clock); return c ? c.speed : 1; },
    setSpeed(s) { mutate(d => { const n = time.now(); d.clock = { speed: s, anchorReal: Date.now(), anchorDemo: n }; }, 'clock', false); },
    jump(mins) { mutate(d => { const n = time.now(); d.clock = { speed: d.clock.speed, anchorReal: Date.now(), anchorDemo: n + mins * MIN }; }, 'clock', false); },
    real() { mutate(d => { d.clock = { speed: 1, anchorReal: Date.now(), anchorDemo: Date.now() }; }, 'clock', false); },
    wall, at,
    today() { return wall(time.now()).date; },
    addDays(date, n) { const ms = at(date, 12 * 60) + n * DAY; return wall(ms).date; },
    dow(date) { return wall(at(date, 12 * 60)).dow; },
    hm(min) { min = ((min % 1440) + 1440) % 1440; let h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap; },
    hm24(min) { min = ((min % 1440) + 1440) % 1440; return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); },
    clockOf(ms) { return time.hm(wall(ms).min); },
    dayName(date, long) { const ms = at(date, 12 * 60); return new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: long ? 'long' : 'short' }).format(ms); },
    dateLabel(date, opts) { const ms = at(date, 12 * 60); return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: C.tz, weekday: 'short', month: 'short', day: 'numeric' }, opts || {})).format(ms); },
    rel(date) { const t = time.today(); if (date === t) return 'Today'; if (date === time.addDays(t, 1)) return 'Tomorrow'; return time.dateLabel(date); },
    dur(min) { const h = Math.floor(min / 60), m = min % 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : ''); }
  };

  /* ---------- helpers ---------- */
  const uid = (p) => (p || '') + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  const code = () => 'PH-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  const branch = id => C.branches.find(b => b.id === id);
  const lineOf = id => C.lines[(branch(id) || {}).line] || C.lines.north;
  const norm = s => String(s || '').trim().toLowerCase();
  function hex(buf) { return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function hash(pw, salt) {
    if (!(window.crypto && crypto.subtle)) throw new Error('This browser blocks secure hashing here. Open the site over https.');
    return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)));
  }
  function salt() { const a = new Uint8Array(16); crypto.getRandomValues(a); return hex(a); }

  /* ---------- session (who is logged in) ---------- */
  function sessionId() { try { return localStorage.getItem(SKEY); } catch (e) { return mem && mem._sid; } }
  function setSession(id) { try { id ? localStorage.setItem(SKEY, id) : localStorage.removeItem(SKEY); } catch (e) { if (mem) mem._sid = id; } emit('auth'); }

  /* ---------- members ---------- */
  function publicMember(m) { if (!m) return null; const { hash: h, salt: s, ...rest } = m; return rest; }
  function memberStats(d, id) {
    const bs = d.bookings.filter(b => b.memberId === id && b.status !== 'cancelled');
    const n = time.now();
    const past = bs.filter(b => b.startMs < n);
    return { bookings: bs.length, played: past.filter(b => !b.noShow).length, noShows: bs.filter(b => b.noShow).length,
      lastVisit: past.filter(b => !b.noShow).reduce((a, b) => Math.max(a, b.startMs), 0) || null };
  }
  const tierRate = m => (C.loyalty.tiers.find(t => t.id === m.tier) || C.loyalty.tiers[0]).rate;

  const auth = {
    async signup({ name, email, phone, password, optIn, birthday }) {
      email = norm(email); name = String(name || '').trim(); phone = String(phone || '').trim();
      if (!name || !email || !password) throw new Error('Name, email and password are needed.');
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('That email doesn’t look right.');
      if (password.length < 6) throw new Error('Use at least 6 characters for the password.');
      if (db().members.some(m => m.email === email)) throw new Error('There’s already an account with that email. Log in instead.');
      const s = salt(), h = await hash(password, s);
      const m = { id: uid('m_'), name, email, phone, salt: s, hash: h, optIn: !!optIn, birthday: birthday || '', tier: 'gold', points: 0,
        createdAt: time.now(), rewardsSent: [], academy: false };
      mutate(d => { d.members.push(m); }, 'members');
      setSession(m.id);
      if (db().settings.auto.welcome) {
        let coupon = null;
        if (db().settings.welcomeCoupon) { coupon = coupons.create({ code: 'WELCOME' + m.id.slice(2, 6).toUpperCase(), kind: 'percent', value: 10, title: 'Welcome: 10% off your next court', days: 30, multi: false, auto: true }, true); wallet.add(m.id, coupon.code); }
        mail.send(m.id, 'welcome', { coupon });
      }
      alerts.push('member', `New member: ${name}`, null);
      return publicMember(m);
    },
    async login(email, password) {
      const m = db().members.find(x => x.email === norm(email));
      if (!m || await hash(password, m.salt) !== m.hash) throw new Error('Email or password is wrong.');
      setSession(m.id); return publicMember(m);
    },
    logout() { setSession(null); },
    me() { const id = sessionId(); return id ? publicMember(db().members.find(m => m.id === id)) : null; },
    async changePassword(id, oldPw, newPw) {
      const m = db().members.find(x => x.id === id);
      if (!m || await hash(oldPw, m.salt) !== m.hash) throw new Error('Current password is wrong.');
      const s = salt(), h = await hash(newPw, s);
      mutate(d => { const x = d.members.find(y => y.id === id); x.salt = s; x.hash = h; }, 'members');
    }
  };

  const members = {
    list(q) {
      const d = db(); q = norm(q);
      return d.members.filter(m => !q || norm(m.name + ' ' + m.email + ' ' + m.phone).includes(q)).map(m => Object.assign(publicMember(m), memberStats(d, m.id)));
    },
    get(id) { const d = db(); const m = d.members.find(x => x.id === id); return m ? Object.assign(publicMember(m), memberStats(d, id)) : null; },
    update(id, patch) {
      const allowed = ['name', 'phone', 'optIn', 'birthday', 'tier', 'academy', 'note'];
      mutate(d => { const m = d.members.find(x => x.id === id); if (m) allowed.forEach(k => { if (k in patch) m[k] = patch[k]; }); }, 'members');
      return members.get(id);
    },
    segment(seg) {
      const n = time.now();
      return members.list().filter(m => {
        if (seg === 'new') return n - m.createdAt < 30 * DAY;
        if (seg === 'regulars') return m.bookings >= 5;
        if (seg === 'inactive') return !m.lastVisit || n - m.lastVisit > 30 * DAY;
        if (seg === 'academy') return !!m.academy;
        return true;
      });
    },
    addPoints(id, dollars, why) {
      let crossed = [];
      mutate(d => {
        const m = d.members.find(x => x.id === id); if (!m) return;
        const before = m.points, add = Math.round(dollars * tierRate(m));
        m.points = before + add;
        m.history = (m.history || []).concat({ at: time.now(), add, why });
        crossed = C.loyalty.rewards.filter(r => before < r.pts && m.points >= r.pts && !(m.rewardsSent || []).includes(r.pts));
        m.rewardsSent = (m.rewardsSent || []).concat(crossed.map(r => r.pts));
      }, 'members');
      if (crossed.length && db().settings.auto.reward) mail.send(id, 'reward', { rewards: crossed, points: members.get(id).points });
      return crossed;
    },
    redeemReward(id, pts) {
      const r = C.loyalty.rewards.find(x => x.pts === pts); if (!r) throw new Error('No such reward');
      mutate(d => { const m = d.members.find(x => x.id === id); if (m.points < pts) throw new Error('Not enough points yet'); m.points -= pts; m.history = (m.history || []).concat({ at: time.now(), add: -pts, why: 'Redeemed: ' + r.name }); m.claims = (m.claims || []).concat({ at: time.now(), pts, name: r.name, code: code().replace('PH-', 'RW-') }); }, 'members');
      return members.get(id);
    }
  };

  /* ---------- bookings, sessions, blocks ---------- */
  function endMs(b) {
    const s = b.session || {};
    const planned = b.dur + (b.extra || 0);
    if (s.startedAt) {
      let paused = s.pausedMs || 0; if (s.pausedAt) paused += time.now() - s.pausedAt;
      return s.startedAt + planned * MIN + paused;
    }
    return b.startMs + planned * MIN;
  }
  function occupies(b) {   // [from, to) a booking holds its court
    if (b.status === 'cancelled' || b.noShow) return null;
    const s = b.session || {};
    if (s.endedAt) return [Math.min(b.startMs, s.startedAt || b.startMs), s.endedAt];
    const from = Math.min(b.startMs, s.startedAt || b.startMs);
    let to = Math.max(b.startMs + (b.dur + (b.extra || 0)) * MIN, endMs(b));
    if (s.startedAt && !s.endedAt) to = Math.max(to, time.now() + MIN);   // a running session holds the court until it is ended
    return [from, to];
  }
  function conflicts(d, br, court, from, to, ignoreId) {
    const out = [];
    d.bookings.forEach(b => { if (b.branch !== br || b.court !== court || b.id === ignoreId) return; const o = occupies(b); if (o && o[0] < to && from < o[1]) out.push({ type: 'booking', b }); });
    d.blocks.forEach(k => { if (k.branch !== br || (k.court !== court && k.court !== 0) || k.id === ignoreId) return; if (k.startMs < to && from < k.startMs + k.dur * MIN) out.push({ type: 'block', k }); });
    return out;
  }
  function courtsOf(br) { const d = db(); return (d.settings.courts[br] || 0); }
  function hoursOf(br) { const d = db(); return d.settings.hours[br] || { open: C.hours.open, close: C.hours.close }; }

  const slots = {
    /* every start time for a branch/date/duration with the courts free for the whole duration */
    available({ branch: br, date, dur = 90, court = null }) {
      const d = db(), h = hoursOf(br), n = courtsOf(br), now = time.now(), out = [];
      for (let m = h.open; m + dur <= h.close; m += C.slotStep) {
        const from = at(date, m), to = from + dur * MIN;
        const free = [];
        for (let c = 1; c <= n; c++) { if (court && c !== court) continue; if (!conflicts(d, br, c, from, to).length) free.push(c); }
        out.push({ min: m, ms: from, free, past: from < now - 5 * MIN, discount: discountShare(date, m, dur) > 0 });
      }
      return out;
    },
    isFree(br, court, startMs, dur, ignoreId) { return !conflicts(db(), br, court, startMs, startMs + dur * MIN, ignoreId).length; },
    conflicts(br, court, startMs, dur, ignoreId) { return conflicts(db(), br, court, startMs, startMs + dur * MIN, ignoreId); },
    /* nearest free starts to a wanted time, across courts (and optionally other days) */
    nearest({ branch: br, date, min, dur = 90, limit = 4 }) {
      const list = slots.available({ branch: br, date, dur }).filter(s => s.free.length && !s.past);
      return list.sort((a, b) => Math.abs(a.min - min) - Math.abs(b.min - min)).slice(0, limit).sort((a, b) => a.min - b.min);
    },
    /* how long a court stays free from a moment */
    freeUntil(br, court, fromMs) {
      const d = db(); let next = Infinity, who = null;
      d.bookings.forEach(b => { if (b.branch !== br || b.court !== court) return; const o = occupies(b); if (o && o[0] >= fromMs && o[0] < next) { next = o[0]; who = b; } });
      d.blocks.forEach(k => { if (k.branch === br && (k.court === court || k.court === 0) && k.startMs >= fromMs && k.startMs < next) { next = k.startMs; who = { block: k }; } });
      return { until: next, who };
    }
  };
  function discountShare(date, start, dur) {   // fraction of the booked minutes inside the weekday-morning window
    const D = C.discount, dow = time.dow(date);
    if (!D.days.includes(dow)) return 0;
    const a = Math.max(start, D.from), b = Math.min(start + dur, D.to);
    return b > a ? (b - a) / dur : 0;
  }

  const prices = {
    get(br) { return db().settings.prices[br]; },
    set(br, patch) { mutate(d => { Object.assign(d.settings.prices[br], patch); }, 'settings'); },
    /* live quote: per court per hour, 30-min steps, weekday-morning discount, coupon, extras */
    quote({ branch: br, startMs, dur, extra = 0, extras = {}, coupon = null, memberId = null }) {
      const p = prices.get(br) || { perHour: C.prices.perHour, extras: [] }, lines = [];
      const w = wall(startMs), mins = dur + extra;
      let court = 0, disc = 0;
      for (let t = 0; t < mins; t += 30) {
        const m = w.min + t, blockMin = Math.min(30, mins - t), cost = p.perHour * blockMin / 60;
        court += cost;
        const dow = time.dow(w.date);
        if (C.discount.days.includes(dow) && m >= C.discount.from && m < C.discount.to) disc += cost * C.discount.pct / 100;
      }
      lines.push({ label: `Court, ${time.dur(mins)} at $${p.perHour}/h`, amount: court });
      if (disc) lines.push({ label: `Weekday morning ${C.discount.pct}% off (Mon–Fri 9–2)`, amount: -disc });
      let sub = court - disc;
      (p.extras || []).forEach(x => { const q = +extras[x.id] || 0; if (q) { lines.push({ label: `${x.name} × ${q}`, amount: x.price * q }); sub += x.price * q; } });
      let couponInfo = null;
      if (coupon) {
        const v = coupons.validate(coupon, memberId);
        if (v.ok) {
          const c = v.coupon; let off = 0;
          if (c.kind === 'percent') off = (court - disc) * c.value / 100;
          if (c.kind === 'fixed') off = Math.min(c.value, sub);
          if (c.kind === 'freehour') off = Math.min(p.perHour, court - disc);
          lines.push({ label: `Coupon ${c.code}`, amount: -off }); sub -= off; couponInfo = c;
        } else couponInfo = { error: v.error };
      }
      const total = Math.max(0, Math.round(sub * 100) / 100);
      return { lines, total, perHour: p.perHour, example: !db().settings.pricesConfirmed, coupon: couponInfo };
    }
  };

  const bookings = {
    /* create: online (member or guest), assistant, admin or walk-in */
    create(o) {
      const br = branch(o.branch); if (!br) throw new Error('Pick a house first.');
      const dur = +o.dur || 90, startMs = o.startMs != null ? o.startMs : at(o.date, o.min);
      const n = courtsOf(o.branch); let court = +o.court || 0;
      const d = db();
      if (!court) { for (let c = 1; c <= n; c++) if (!conflicts(d, o.branch, c, startMs, startMs + dur * MIN).length) { court = c; break; } }
      if (!court || court > n) throw new Error('No court is free for that time. Try another time.');
      const clash = conflicts(d, o.branch, court, startMs, startMs + dur * MIN);
      if (clash.length) throw new Error('Court ' + court + ' was just taken for that time. Pick another slot.');
      if (o.source !== 'walkin' && o.source !== 'admin' && startMs < time.now() - 10 * MIN) throw new Error('That time has passed.');
      const me = o.memberId ? d.members.find(m => m.id === o.memberId) : null;
      let quote = prices.quote({ branch: o.branch, startMs, dur, extras: o.extras || {}, coupon: o.coupon, memberId: o.memberId });
      if (o.coupon && quote.coupon && quote.coupon.error) throw new Error(quote.coupon.error);
      const b = { id: uid('b_'), code: code(), branch: o.branch, court, startMs, dur, extra: 0, players: +o.players || 4,
        names: o.names || [], name: (me && me.name) || o.name || 'Guest', phone: o.phone || (me && me.phone) || '', email: (me && me.email) || o.email || '',
        memberId: o.memberId || null, status: 'reserved', source: o.source || 'online', coupon: o.coupon || null, extras: o.extras || {},
        price: quote.total, pay: o.pay || { status: 'unpaid' }, checkedIn: !!o.checkedIn, noShow: false, session: {}, note: o.note || '', createdAt: time.now() };
      b.by = (o.source === 'walkin' || o.source === 'admin') ? staff.current() : null;
      mutate(x => { x.bookings.push(b); }, 'bookings');
      if (b.by) audit.log('walkin', `Walk-in ${b.code}: ${b.name}, court ${court}, ${time.dur(dur)}`, { bookingId: b.id, branch: b.branch, amount: b.pay.amount || 0 });
      if (o.coupon) coupons.redeem(o.coupon, o.memberId, b.id);
      if (b.memberId && db().settings.auto.confirm && o.source !== 'walkin') mail.send(b.memberId, 'confirm', { booking: b });
      if (b.source !== 'walkin' && b.source !== 'seed') alerts.push('new', `New booking: ${time.rel(wall(startMs).date)} ${time.clockOf(startMs)}, ${br.name} court ${court} (${b.name}, ${b.players} players)`, b.branch, 'new:' + b.id);
      return b;
    },
    get(id) { return db().bookings.find(b => b.id === id || b.code === id) || null; },
    list(f = {}) {
      return db().bookings.filter(b => (!f.branch || f.branch === 'all' || b.branch === f.branch) && (!f.memberId || b.memberId === f.memberId)
        && (!f.date || wall(b.startMs).date === f.date) && (f.cancelled || b.status !== 'cancelled')
        && (!f.q || norm(b.name + ' ' + b.code + ' ' + b.phone + ' ' + b.email).includes(norm(f.q)))).sort((a, b) => a.startMs - b.startMs);
    },
    forMember(id) { const n = time.now(), all = bookings.list({ memberId: id }); return { upcoming: all.filter(b => endMs(b) > n && !(b.session || {}).endedAt), past: all.filter(b => endMs(b) <= n || (b.session || {}).endedAt).reverse() }; },
    cancel(id, by) { let b; mutate(d => { b = d.bookings.find(x => x.id === id); if (b) { b.status = 'cancelled'; b.cancelledBy = by || 'member'; b.cancelledAt = time.now(); } }, 'bookings');
      if (b) { const late = b.startMs - time.now() < DAY; missed.add({ type: late ? 'latecancel' : 'cancel', branch: b.branch, court: b.court, startMs: b.startMs, dur: b.dur, players: b.players, name: b.name, phone: b.phone, est: b.price }); if (by === 'staff') audit.log('cancel', `Cancelled ${b.code} (${b.name})`, { bookingId: b.id, branch: b.branch }); }
      if (b && by !== 'staff') alerts.push('cancel', `Cancelled: ${b.name}, ${branch(b.branch).name} court ${b.court}, ${time.clockOf(b.startMs)}`, b.branch); return b; },
    updateStatus(id, status, extra = {}) {
      const map = { paid: () => bookings.pay(id, extra), checkedin: () => bookings.checkIn(id), noshow: () => bookings.noShow(id), cancel: () => bookings.cancel(id, 'staff') };
      return map[status] ? map[status]() : null;
    },
    patch(id, fn, what) { let b; mutate(d => { b = d.bookings.find(x => x.id === id); if (b) fn(b, d); }, what || 'bookings'); return b; },
    checkIn(id) { return bookings.patch(id, b => { b.checkedIn = true; b.noShow = false; b.checkedInAt = time.now(); }); },
    noShow(id) {
      const b = bookings.patch(id, b => { b.noShow = true; b.checkedIn = false; });
      if (b) { missed.add({ type: 'noshow', branch: b.branch, court: b.court, startMs: b.startMs, dur: b.dur, players: b.players, name: b.name, phone: b.phone, est: b.price }); audit.log('noshow', `No-show ${b.code} (${b.name})`, { bookingId: b.id, branch: b.branch }); }
      if (b && b.memberId) mutate(d => { const m = d.members.find(x => x.id === b.memberId); if (m) m.noShows = (m.noShows || 0) + 1; }, 'members');
      return b;
    },
    pay(id, { method = 'cash', amount = null, note = '' } = {}) {
      let b0 = bookings.get(id); if (!b0) return null;
      const amt = amount != null ? +amount : b0.price;
      const b = bookings.patch(id, b => { b.pay = { status: 'paid', method, amount: amt, at: time.now(), staff: staff.current() }; });
      ledger.add({ bookingId: id, amount: amt, method, kind: 'booking', note, branch: b.branch });
      audit.log('pay', `Paid ${b.code}: $${amt} by ${method}` + (amt < b0.price ? ` (expected $${b0.price}, ${note || 'no reason given'})` : ''), { bookingId: id, branch: b.branch, amount: amt, method, discount: amt < b0.price ? b0.price - amt : 0 });
      if (b.memberId && amt > 0) members.addPoints(b.memberId, amt, 'Paid ' + b.code);
      return b;
    },
    start(id, atMs) { const b = bookings.patch(id, b => { b.checkedIn = true; b.noShow = false; b.session = { startedAt: atMs || time.now(), pausedMs: 0, by: staff.current() }; }, 'session');
      const late = b && b.source !== 'walkin' ? Math.round((b.session.startedAt - b.startMs) / MIN) : 0;
      if (b) audit.log('start', `Timer started for ${b.code}` + (late > 5 ? `, ${late} min after the booked time` : ''), { bookingId: id, branch: b.branch, late: late > 5 ? late : 0 });
      return b; },
    pause(id) { const b = bookings.patch(id, b => { const s = b.session; if (s.startedAt && !s.pausedAt) { s.pausedAt = time.now(); s.log = (s.log || []).concat({ at: time.now(), ev: 'paused by ' + staff.current() }); } }, 'session'); if (b) audit.log('pause', `Paused ${b.code}`, { bookingId: id, branch: b.branch }); return b; },
    resume(id) { return bookings.patch(id, b => { const s = b.session; if (s.pausedAt) { s.pausedMs = (s.pausedMs || 0) + time.now() - s.pausedAt; s.pausedAt = null; s.log = (s.log || []).concat({ at: time.now(), ev: 'resumed' }); } }, 'session'); },
    end(id) { const b = bookings.patch(id, b => { if (b.session.pausedAt) bookings_resumeInline(b); b.session.endedAt = time.now(); b.session.endedBy = staff.current(); if (!b.session.startedAt) b.session.startedAt = b.startMs; }, 'session');
      if (b) {
        const s = b.session, over = Math.round((s.endedAt - s.startedAt - (s.pausedMs || 0)) / MIN - (b.dur + (b.extra || 0)));
        if (over >= 5) missed.add({ type: 'overtime', branch: b.branch, court: b.court, startMs: b.startMs, dur: over, players: b.players, name: b.name, est: prices.get(b.branch).perHour * over / 60, note: over + ' min over, not charged' });
        if (b.pay.status !== 'paid') missed.add({ type: 'unpaid', branch: b.branch, court: b.court, startMs: b.startMs, dur: b.dur, players: b.players, name: b.name, est: b.price });
        audit.log('end', `Ended ${b.code}` + (over >= 5 ? `, ${over} min over` : '') + (b.pay.status !== 'paid' ? ', unpaid' : ''), { bookingId: id, branch: b.branch, over: over >= 5 ? over : 0, unpaid: b.pay.status !== 'paid' });
      }
      if (b && b.pay.status !== 'paid') alerts.push('unpaid', `Unpaid: ${branch(b.branch).name} court ${b.court} session ended (${b.name}), not marked paid`, b.branch, 'unpaid:' + b.id); return b; },
    /* extend only if the court is free after the current end */
    canExtend(id, mins) {
      const b = bookings.get(id); const e = endMs(b);
      const c = conflicts(db(), b.branch, b.court, e, e + mins * MIN, b.id);
      return c.length ? { ok: false, next: c[0] } : { ok: true };
    },
    extend(id, mins, pay) {
      const chk = bookings.canExtend(id, mins); if (!chk.ok) throw new Error(nextLabel(chk.next));
      const b = bookings.patch(id, b => { b.extra = (b.extra || 0) + mins; });
      audit.log('extend', `Added ${mins} min to ${b.code}` + (pay && pay.amount ? `, $${pay.amount} by ${pay.method}` : ''), { bookingId: id, branch: b.branch, amount: pay && pay.amount || 0 });
      if (pay && pay.amount) ledger.add({ bookingId: id, amount: +pay.amount, method: pay.method || 'cash', kind: 'extend', branch: b.branch });
      if (pay && pay.amount && b.memberId) members.addPoints(b.memberId, +pay.amount, 'Extra time ' + b.code);
      return b;
    },
    move(id, court) {
      const b0 = bookings.get(id);
      const from = (b0.session || {}).startedAt && !(b0.session || {}).endedAt ? time.now() : b0.startMs;
      const c = conflicts(db(), b0.branch, court, from, endMs(b0), b0.id);
      if (c.length) throw new Error('Court ' + court + ' is not free. ' + nextLabel(c[0]));
      const from0 = b0.court; const r = bookings.patch(id, b => { b.court = court; }); audit.log('move', `Moved ${b0.code} from court ${from0} to court ${court}`, { bookingId: id, branch: b0.branch }); return r;
    },
    endMs, occupies
  };
  function bookings_resumeInline(b) { const s = b.session; s.pausedMs = (s.pausedMs || 0) + time.now() - s.pausedAt; s.pausedAt = null; }
  function nextLabel(c) {
    if (!c) return '';
    if (c.type === 'block') return `Blocked from ${time.clockOf(c.k.startMs)} (${c.k.reason}).`;
    return `${c.b.name} (${c.b.players} players) has it from ${time.clockOf(c.b.startMs)}.`;
  }

  const blocks = {
    create({ branch: br, court, startMs, dur, reason }) {
      const k = { id: uid('k_'), branch: br, court: +court, startMs, dur: +dur, reason: reason || 'Maintenance', createdAt: time.now() };
      mutate(d => { d.blocks.push(k); }, 'blocks'); audit.log('block', `Blocked ${branch(br).name} ${+court ? 'court ' + court : 'all courts'} ${time.clockOf(startMs)} for ${time.dur(+dur)} (${k.reason})`, { branch: br }); return k;
    },
    list(br, date) { return db().blocks.filter(k => (!br || br === 'all' || k.branch === br) && (!date || wall(k.startMs).date === date)); },
    remove(id) { mutate(d => { d.blocks = d.blocks.filter(k => k.id !== id); }, 'blocks'); }
  };

  /* ---------- coupons + wallets ---------- */
  const coupons = {
    create({ code: c, kind = 'percent', value = 10, title = '', days = 30, expires = null, multi = false, maxUses = 0, auto = false }, quiet) {
      c = String(c || ('PH' + Math.random().toString(36).slice(2, 7))).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const cp = { code: c, kind, value: +value, title: title || (kind === 'percent' ? value + '% off' : kind === 'fixed' ? '$' + value + ' off' : '1 free hour'),
        expires: expires || time.addDays(time.today(), +days || 30), multi: !!multi, maxUses: +maxUses || 0, uses: 0, usedBy: [], createdAt: time.now(), auto };
      mutate(d => { d.coupons = d.coupons.filter(x => x.code !== c); d.coupons.push(cp); }, 'coupons', !quiet);
      return cp;
    },
    list() { return db().coupons.slice().reverse(); },
    get(c) { return db().coupons.find(x => x.code === String(c || '').toUpperCase().trim()); },
    validate(c, memberId) {
      const cp = coupons.get(c);
      if (!cp) return { ok: false, error: 'That code isn’t valid.' };
      if (cp.expires < time.today()) return { ok: false, error: 'That code expired on ' + time.dateLabel(cp.expires) + '.' };
      if (!cp.multi && cp.uses >= 1) return { ok: false, error: 'That code was already used.' };
      if (cp.maxUses && cp.uses >= cp.maxUses) return { ok: false, error: 'That code has been used up.' };
      if (cp.multi && memberId && cp.usedBy.includes(memberId)) return { ok: false, error: 'You already used this code.' };
      return { ok: true, coupon: cp };
    },
    redeem(c, memberId, bookingId) {
      const v = coupons.validate(c, memberId); if (!v.ok) throw new Error(v.error);
      mutate(d => { const cp = d.coupons.find(x => x.code === v.coupon.code); cp.uses++; if (memberId) cp.usedBy.push(memberId);
        if (memberId && d.wallets[memberId]) d.wallets[memberId].forEach(w => { if (w.code === cp.code && !w.usedAt) w.usedAt = time.now(); }); }, 'coupons');
      return v.coupon;
    }
  };
  const wallet = {
    add(memberId, c) { mutate(d => { d.wallets[memberId] = d.wallets[memberId] || []; if (!d.wallets[memberId].some(w => w.code === c)) d.wallets[memberId].push({ code: c, addedAt: time.now(), usedAt: null }); }, 'wallet'); },
    list(memberId) { const d = db(); return (d.wallets[memberId] || []).map(w => Object.assign({}, w, { coupon: d.coupons.find(c => c.code === w.code) })).filter(w => w.coupon).reverse(); },
    usable(memberId) { return wallet.list(memberId).filter(w => !w.usedAt && coupons.validate(w.code, memberId).ok); }
  };

  /* ---------- mail (demo inbox; templates in mail.js are real HTML emails) ---------- */
  const mail = {
    send(memberId, kind, data = {}) {
      const d = db(); const m = d.members.find(x => x.id === memberId); if (!m) return null;
      const r = window.PH_MAIL ? window.PH_MAIL.render(kind, Object.assign({ member: publicMember(m) }, data)) : { subject: kind, html: '<p>' + kind + '</p>' };
      const msg = { id: uid('e_'), to: memberId, email: m.email, kind, subject: r.subject, preview: r.preview || '', html: r.html, at: time.now(), read: false, campaign: data.campaign || null };
      mutate(x => { x.mail.push(msg); }, 'mail', kind !== 'welcome');
      return msg;
    },
    listFor(memberId) { return db().mail.filter(e => e.to === memberId).sort((a, b) => b.at - a.at); },
    all() { return db().mail.slice().sort((a, b) => b.at - a.at); },
    markRead(id) { mutate(d => { const e = d.mail.find(x => x.id === id); if (e) e.read = true; }, 'mail', false); },
    /* staff offer: only opted-in members of the segment get it; the coupon lands in each wallet */
    campaign({ subject, body, segment = 'all', coupon = null, kind = 'offer' }) {
      const list = members.segment(segment).filter(m => m.optIn);
      const id = uid('cmp_');
      list.forEach(m => { if (coupon) wallet.add(m.id, coupon.code); mail.send(m.id, kind, { subject, body, coupon, campaign: id }); });
      mutate(d => { d.campaigns = (d.campaigns || []).concat({ id, subject, segment, coupon: coupon && coupon.code, sent: list.length, at: time.now() }); }, 'mail');
      return { id, sent: list.length, skipped: members.segment(segment).length - list.length };
    },
    campaigns() { return (db().campaigns || []).slice().reverse(); },
    /* automatic emails that depend on the clock: reminder (day before), we miss you (30 days), birthday */
    tick() {
      const d = db(), s = d.settings.auto, n = time.now(), today = time.today(), tomorrow = time.addDays(today, 1);
      const sent = d.autoSent || {}; const mark = [];
      if (s.reminder) d.bookings.forEach(b => { if (b.memberId && b.status !== 'cancelled' && wall(b.startMs).date === tomorrow && !sent['rem:' + b.id]) { mail.send(b.memberId, 'reminder', { booking: b }); mark.push('rem:' + b.id); } });
      d.members.forEach(m => {
        const st = memberStats(d, m.id);
        if (s.missyou && st.lastVisit && n - st.lastVisit > 30 * DAY && !sent['miss:' + m.id + ':' + Math.floor(st.lastVisit / DAY)]) { mail.send(m.id, 'missyou', {}); mark.push('miss:' + m.id + ':' + Math.floor(st.lastVisit / DAY)); }
        if (s.birthday && m.birthday && m.birthday.slice(5) === today.slice(5) && !sent['bday:' + m.id + ':' + today.slice(0, 4)]) {
          const cp = coupons.create({ code: 'BDAY' + m.id.slice(2, 6).toUpperCase() + today.slice(2, 4), kind: 'freehour', title: 'Birthday: 1 free hour', days: 14 }, true);
          wallet.add(m.id, cp.code); mail.send(m.id, 'birthday', { coupon: cp }); mark.push('bday:' + m.id + ':' + today.slice(0, 4));
        }
      });
      if (mark.length) mutate(x => { x.autoSent = Object.assign(x.autoSent || {}, Object.fromEntries(mark.map(k => [k, n]))); }, 'mail', false);
      return mark.length;
    }
  };

  /* ---------- alerts, ledger, leads ---------- */
  const alerts = {
    push(kind, text, br, key) {
      if (key && (db().alertKeys || {})[key]) return null;
      const a = { id: uid('a_'), kind, text, branch: br || null, at: time.now() };
      mutate(d => { d.alerts.push(a); if (d.alerts.length > 200) d.alerts = d.alerts.slice(-200); if (key) d.alertKeys[key] = 1; }, 'alert', false);
      return a;
    },
    list(br) { return db().alerts.filter(a => !br || br === 'all' || !a.branch || a.branch === br).sort((a, b) => b.at - a.at); },
    seen(key) { return !!(db().alertKeys || {})[key]; }
  };
  const ledger = {
    add(e) { mutate(d => { d.ledger.push(Object.assign({ id: uid('l_'), at: time.now(), staff: staff.current() }, e)); }, 'ledger'); },
    list(date, br) { return db().ledger.filter(e => (!date || wall(e.at).date === date) && (!br || br === 'all' || e.branch === br)); }
  };
  const leads = {
    academy(data) { const l = Object.assign({ id: uid('ac_'), type: 'academy', at: time.now() }, data); mutate(d => { d.leads.push(l); if (data.memberId) { const m = d.members.find(x => x.id === data.memberId); if (m) m.academy = true; } }, 'leads'); alerts.push('lead', `Academy interest: ${data.name} (${data.program})`, data.branch || null); return l; },
    tournament(data) { const l = Object.assign({ id: uid('tn_'), type: 'tournament', at: time.now() }, data); mutate(d => { d.signups.push(l); }, 'leads'); alerts.push('lead', `Tournament sign-up: ${data.name} + ${data.partner || 'partner tbc'} (${data.event})`, data.branch || null); return l; },
    list() { const d = db(); return d.leads.concat(d.signups).sort((a, b) => b.at - a.at); }
  };

  /* staff on shift (picked at the /admin PIN screen) and the audit log of who did what */
  const staff = {
    list() { return db().settings.staff || []; },
    current() { try { return sessionStorage.getItem('ph:staffname') || 'Front desk'; } catch (e) { return 'Front desk'; } },
    set(name) { try { sessionStorage.setItem('ph:staffname', name); } catch (e) {} audit.log('shift', name + ' signed in to the front desk', {}); }
  };
  const audit = {
    log(action, text, extra = {}) { const e = Object.assign({ id: uid('au_'), at: time.now(), staff: staff.current(), action, text }, extra); mutate(d => { d.audit = (d.audit || []).concat(e).slice(-800); }, 'audit', false); return e; },
    list() { return (db().audit || []).slice().reverse(); }
  };
  /* lost demand: full slots people asked for, walk-ins turned away, cancellations, no-shows, unpaid, overtime */
  const missed = {
    add(e) { const x = Object.assign({ id: uid('ms_'), at: time.now(), staff: e.type === 'turned' ? staff.current() : null }, e); if (x.est == null && x.branch) x.est = prices.quote({ branch: x.branch, startMs: x.startMs || time.now(), dur: x.dur || 90 }).total; mutate(d => { d.missed = (d.missed || []).concat(x).slice(-1500); }, 'missed', false); return x; },
    list() { return (db().missed || []).slice().reverse(); }
  };
  /* end-of-shift cash close: expected cash from the ledger for this staff member today vs what they counted */
  const shifts = {
    expected(name, date, br) { return ledger.list(date || time.today(), br).filter(e => e.method === 'cash' && e.staff === name).reduce((a, e) => a + e.amount, 0); },
    close({ name, branch: br, counted, note }) {
      const exp = shifts.expected(name, time.today(), br), diff = Math.round((+counted - exp) * 100) / 100;
      const x = { id: uid('sh_'), at: time.now(), staff: name, branch: br || 'all', expected: exp, counted: +counted, diff, note: note || '' };
      mutate(d => { d.shifts = (d.shifts || []).concat(x); }, 'shifts');
      audit.log('close', `Closed the shift: expected $${exp}, counted $${counted}` + (diff ? ` (${diff > 0 ? '+' : ''}${diff})` : ''), { branch: br, diff });
      return x;
    },
    list() { return (db().shifts || []).slice().reverse(); }
  };

  const settings = {
    get() { return db().settings; },
    set(patch) { mutate(d => { Object.keys(patch).forEach(k => { if (typeof patch[k] === 'object' && !Array.isArray(patch[k]) && patch[k]) d.settings[k] = Object.assign(d.settings[k] || {}, patch[k]); else d.settings[k] = patch[k]; }); }, 'settings'); },
    courts: courtsOf, hours: hoursOf
  };

  /* ---------- demo seed: generic first names, all relative to now so the board looks alive ---------- */
  const NAMES = ['Rami', 'Maya', 'Karim', 'Lea', 'Ali', 'Nour', 'Joe', 'Sara', 'Hadi', 'Tala', 'Omar', 'Yara', 'Fadi', 'Jana', 'Marc', 'Rita', 'Ziad', 'Dana', 'Sami', 'Mira'];
  async function seed() {
    const d = blank();
    const now = Date.now(), r5 = Math.floor(now / (5 * MIN)) * 5 * MIN, today = wall(now).date;
    d.clock = { speed: 1, anchorReal: now, anchorDemo: now };
    // demo members (password for all: padel123)
    const people = [
      ['Maya', 'maya@example.com', '70 000 101', true, 170, 'gold', 40], ['Karim', 'karim@example.com', '70 000 102', false, 60, 'gold', 20],
      ['Nour', 'nour@example.com', '70 000 103', true, 320, 'platinum', 9], ['Hadi', 'hadi@example.com', '70 000 104', true, 30, 'gold', 45],
      ['Tala', 'tala@example.com', '70 000 105', true, 90, 'gold', 3], ['Omar', 'omar@example.com', '70 000 106', true, 410, 'vip', 2],
      ['Yara', 'yara@example.com', '70 000 107', true, 15, 'gold', 70], ['Fadi', 'fadi@example.com', '70 000 108', false, 120, 'gold', 12]
    ];
    for (const [name, email, phone, optIn, points, tier, ago] of people) {
      const s = salt();
      d.members.push({ id: 'm_' + name.toLowerCase(), name, email, phone, salt: s, hash: await hash('padel123', s), optIn, tier, points,
        birthday: '', createdAt: now - (ago + 30) * DAY, rewardsSent: C.loyalty.rewards.filter(r => r.pts <= points).map(r => r.pts), academy: name === 'Tala' || name === 'Hadi', seeded: true });
    }
    const add = (o) => { d.bookings.push(Object.assign({ id: uid('b_'), code: code(), extra: 0, players: 4, names: [], phone: '', email: '', memberId: null, status: 'reserved', source: 'seed', coupon: null, extras: {}, price: 0, pay: { status: 'unpaid' }, checkedIn: false, noShow: false, session: {}, note: '', createdAt: now - DAY, seeded: true }, o)); };
    const priceFor = (br, startMs, dur) => { const p = C.prices.perHour; let t = 0; const w = wall(startMs); for (let x = 0; x < dur; x += 30) { const m = w.min + x; let c = p / 2; if (C.discount.days.includes(w.dow) && m >= C.discount.from && m < C.discount.to) c /= 2; t += c; } return t; };
    // live board, right now
    const live = [
      // Zalka: green, amber, no-show, free with a group up next
      { branch: 'zalka', court: 1, startMs: r5 - 35 * MIN, dur: 90, name: 'Rami', players: 4, checkedIn: true, session: { startedAt: r5 - 35 * MIN, pausedMs: 0 }, paid: 'cash', note: 'Regular, prefers court 1' },
      { branch: 'zalka', court: 2, startMs: r5 - 80 * MIN, dur: 90, name: 'Nour', memberId: 'm_nour', players: 4, checkedIn: true, session: { startedAt: now - 82 * MIN, pausedMs: 0 } },
      { branch: 'zalka', court: 3, startMs: r5 - 20 * MIN, dur: 60, name: 'Lea', players: 2, phone: '70 000 201' },
      { branch: 'zalka', court: 4, startMs: r5 + 20 * MIN, dur: 90, name: 'Ali', players: 4, phone: '70 000 202', source: 'online' },
      // Fouad Chehab: time's up with the next group waiting, maintenance block, free
      { branch: 'fouadchehab', court: 1, startMs: r5 - 60 * MIN, dur: 60, name: 'Joe', players: 4, checkedIn: true, session: { startedAt: now - 63 * MIN, pausedMs: 0 }, paid: 'card' },
      { branch: 'fouadchehab', court: 1, startMs: r5 + 0 * MIN, dur: 90, name: 'Ali', players: 4, checkedIn: true, note: 'Arrived, waiting' },
      // Kaslik + Sin el Fil
      { branch: 'kaslik', court: 1, startMs: r5 - 15 * MIN, dur: 90, name: 'Sara', players: 4, checkedIn: true, session: { startedAt: r5 - 15 * MIN, pausedMs: 0 }, paid: 'whish' },
      { branch: 'kaslik', court: 2, startMs: r5 + 75 * MIN, dur: 60, name: 'Marc', players: 2 },
      { branch: 'sinelfil', court: 1, startMs: r5 - 50 * MIN, dur: 120, name: 'Maya', memberId: 'm_maya', players: 4, checkedIn: true, session: { startedAt: r5 - 50 * MIN, pausedMs: 0 } },
      { branch: 'sinelfil', court: 2, startMs: r5 + 25 * MIN, dur: 90, name: 'Ziad', players: 4 },
      { branch: 'zahle', court: 1, startMs: r5 - 25 * MIN, dur: 90, name: 'Dana', players: 4, checkedIn: true, session: { startedAt: r5 - 25 * MIN, pausedMs: 0 }, paid: 'cash' },
      { branch: 'damour', court: 2, startMs: r5 + 10 * MIN, dur: 60, name: 'Sami', players: 2 },
      { branch: 'countrylodge', court: 1, startMs: r5 - 5 * MIN, dur: 90, name: 'Mira', players: 4, checkedIn: true, session: { startedAt: r5 - 5 * MIN, pausedMs: 0 } }
    ];
    live.forEach(o => {
      const price = priceFor(o.branch, o.startMs, o.dur);
      const pay = o.paid ? { status: 'paid', method: o.paid, amount: price, at: now - 30 * MIN } : { status: 'unpaid' };
      const { paid, ...rest } = o; add(Object.assign(rest, { price, pay, source: o.source || 'online' }));
      if (o.paid) d.ledger.push({ id: uid('l_'), at: now - 30 * MIN, bookingId: null, amount: price, method: o.paid, kind: 'booking', branch: o.branch });
    });
    d.blocks.push({ id: uid('k_'), branch: 'fouadchehab', court: 2, startMs: r5 - 30 * MIN, dur: 150, reason: 'Maintenance: glass panel', createdAt: now - 2 * 3600000 });
    // the coming week, so the public grid is realistic: evenings fill up, mornings stay open
    let k = 0;
    for (let day = 0; day < 8; day++) {
      const date = time.addDays(today, day);
      C.branches.forEach(b => {
        for (let c = 1; c <= b.courts; c++) {
          [17 * 60, 18 * 60 + 30, 20 * 60, 21 * 60 + 30, 23 * 60].forEach((m, i) => {
            k++; const keep = ((k * 7 + day * 3 + c) % 5) < (day < 2 ? 3 : 2); if (!keep) return;
            const startMs = at(date, m); if (startMs < now + 30 * MIN) return;
            const dur = i === 4 ? 60 : 90;
            if (d.bookings.some(x => x.branch === b.id && x.court === c && x.startMs < startMs + dur * MIN && startMs < x.startMs + x.dur * MIN)) return;
            add({ branch: b.id, court: c, startMs, dur, name: NAMES[k % NAMES.length], players: k % 3 ? 4 : 2, price: priceFor(b.id, startMs, dur) });
          });
          if ((day + c) % 3 === 0) { const startMs = at(date, 10 * 60); if (startMs > now) add({ branch: b.id, court: c, startMs, dur: 90, name: NAMES[(k + c) % NAMES.length], players: 4, price: priceFor(b.id, startMs, 90) }); }
        }
      });
    }
    // member history: Maya is a regular (her next paid booking unlocks the 200-point reward), Hadi went quiet
    const hist = [['m_maya', 'sinelfil', [3, 6, 10, 13, 17, 24]], ['m_nour', 'zalka', [2, 5, 9, 16, 23, 30, 37]], ['m_hadi', 'kaslik', [41, 48]], ['m_omar', 'fouadchehab', [4, 11, 18, 25, 32]], ['m_karim', 'zalka', [8, 22]], ['m_tala', 'zahle', [5]]];
    hist.forEach(([mid, br, days]) => days.forEach((ago, i) => {
      const startMs = at(time.addDays(today, -ago), (19 + (i % 3)) * 60); const m = d.members.find(x => x.id === mid);
      add({ branch: br, court: 1 + (i % 2), startMs, dur: 90, name: m.name, email: m.email, phone: m.phone, memberId: mid, players: 4, checkedIn: true, price: priceFor(br, startMs, 90),
        pay: { status: 'paid', method: 'cash', amount: priceFor(br, startMs, 90), at: startMs }, session: { startedAt: startMs, endedAt: startMs + 90 * MIN, pausedMs: 0 }, source: 'online' });
    }));
    const mayaNext = at(time.addDays(today, 2), 20 * 60);
    add({ branch: 'sinelfil', court: 2, startMs: mayaNext, dur: 90, name: 'Maya', email: 'maya@example.com', phone: '70 000 101', memberId: 'm_maya', players: 4, price: priceFor('sinelfil', mayaNext, 90), source: 'online' });
    // a running offer so the wallet and inbox aren't empty
    d.coupons.push({ code: 'MORNING10', kind: 'percent', value: 10, title: '10% off on top of the morning deal', expires: time.addDays(today, 20), multi: true, maxUses: 0, uses: 0, usedBy: [], createdAt: now - 3 * DAY });
    d.wallets.m_maya = [{ code: 'MORNING10', addedAt: now - 3 * DAY, usedAt: null }];
    d.seed = { day: today, at: now };
    d.touched = false;
    write(d);
    // a couple of real emails in Maya's inbox, rendered from the same templates
    const welcome = window.PH_MAIL && window.PH_MAIL.render('welcome', { member: publicMember(d.members[0]) });
    const offer = window.PH_MAIL && window.PH_MAIL.render('offer', { member: publicMember(d.members[0]), subject: 'Mornings are half price, and here’s 10% more', body: 'Weekdays 9 AM to 2 PM are already 50% off. Book a morning court this month and use MORNING10 at checkout for another 10% off. See you on court.', coupon: d.coupons[0] });
    if (welcome) mutate(x => { x.mail.push({ id: uid('e_'), to: 'm_maya', email: 'maya@example.com', kind: 'welcome', subject: welcome.subject, preview: welcome.preview, html: welcome.html, at: now - 40 * DAY, read: true }); if (offer) x.mail.push({ id: uid('e_'), to: 'm_maya', email: 'maya@example.com', kind: 'offer', subject: offer.subject, preview: offer.preview, html: offer.html, at: now - 3 * DAY, read: false }); x.touched = false; }, 'seed', false);
    emit('seed');
  }

  const demo = {
    async reset() { try { localStorage.removeItem(SKEY); } catch (e) {} mem = null; try { localStorage.removeItem(KEY); } catch (e) {} await seed(); },
    async ensure() {
      const d = read();
      // reseed when nothing exists, or the board is from another day and nobody has used the demo since
      if (!d || !d.seed || (!d.touched && d.seed.day !== wall(Date.now()).date) || (!d.touched && Date.now() - d.seed.at > 3 * 3600000)) await seed();
    },
    logins: [{ email: 'maya@example.com', password: 'padel123', note: 'regular, 170 points, opted in' }, { email: 'karim@example.com', password: 'padel123', note: 'opted out of offers' }]
  };

  const PH = { config: C, time, auth, members, bookings, slots, blocks, prices, coupons, wallet, mail, alerts, ledger, leads, settings, demo, staff, audit, missed, shifts,
    branch, lineOf, on(fn) { subs.add(fn); return () => subs.delete(fn); }, MIN, DAY, uid, esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) };
  PH.ready = demo.ensure().then(() => { try { mail.tick(); } catch (e) { console.error(e); } return PH; });
  window.PH = PH;
})();
