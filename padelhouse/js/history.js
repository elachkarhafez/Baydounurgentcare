/* 90 days of DEMO history for the owner dashboard, generated deterministically from the seed day (nothing stored).
   Patterns follow how a padel club fills: evenings and weekends busy, Friday/Saturday nights full, weekday afternoons
   quiet, mornings helped by the real 50% Mon-Fri 9-2 discount. Prices are the club's price table (examples until the
   club sets them). Generic first names only. Clearly labelled "Demo data" wherever it is shown. */
(function () {
  'use strict';
  const NAMES = ['Rami', 'Maya', 'Karim', 'Lea', 'Ali', 'Nour', 'Joe', 'Sara', 'Hadi', 'Tala', 'Omar', 'Yara', 'Fadi', 'Jana', 'Marc', 'Rita', 'Ziad', 'Dana', 'Sami', 'Mira', 'Elie', 'Lynn', 'Tarek', 'Rana', 'Chris', 'Nadine', 'Walid', 'Maria', 'Georges', 'Layal', 'Hassan', 'Joanna', 'Bilal', 'Christy', 'Rabih', 'Petra'];
  const LETTERS = 'ABCDEFGHJKLMNRSTZ';
  const BW = { zalka: 1, fouadchehab: .95, sinelfil: .9, kaslik: .85, countrylodge: .72, klayaat: .6, zahle: .55, damour: .5 };
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hashStr(x) { let h = 2166136261; for (const ch of x) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function base(dow, h) {
    const wk = dow >= 1 && dow <= 5, fs = dow === 5 || dow === 6;
    if (h < 9) return .04;
    if (h < 14) return wk ? .17 : .3;
    if (h < 17) return wk ? (dow >= 2 && dow <= 4 ? .05 : .1) : .34;
    if (h < 20) return wk ? .42 : .5;
    if (h < 23) return fs ? .9 : .6;
    return .22;
  }
  let memo = null;
  function generate(PH) {
    const T = PH.time, C = PH.config, today = T.today(), key = today + JSON.stringify(PH.settings.get().courts) + JSON.stringify(PH.settings.get().prices);
    if (memo && memo.key === key) return memo;
    const r = rng(hashStr('padelhouse:' + (PH.config.name) + ':' + today));
    const pick = a => a[Math.floor(r() * a.length)];
    const pool = Array.from({ length: 2600 }, (_, i) => ({ id: 'c' + i, name: NAMES[i % NAMES.length] + ' ' + LETTERS[(i * 7) % LETTERS.length] + '.', phone: '70 ' + String(100 + (i * 37) % 900) + ' ' + String(100 + (i * 53) % 900) }));
    const flaky = [pool[11], pool[57], pool[203]];           // three numbers that keep not showing up
    const zipf = () => pool[Math.min(pool.length - 1, Math.floor(Math.pow(r(), 1.7) * pool.length))];
    const bookings = [], missed = [], audit = [], closes = [];
    let n = 0, flakyN = 0;
    for (let d = -90; d <= -1; d++) {
      const date = T.addDays(today, d), dow = T.dow(date);
      C.branches.forEach((b, bi) => {
        const courts = PH.settings.courts(b.id), h = PH.settings.hours(b.id), price = PH.prices.get(b.id).perHour;
        const am = ['Rita', 'Tony'][bi % 2], pm = ['Nadia', 'Elie'][bi % 2];
        const cash = { [am]: 0, [pm]: 0 };
        for (let c = 1; c <= courts; c++) {
          const cf = (b.id === 'zalka' && c === 4) ? .55 : 1 - .05 * (c - 1);
          let t = h.open;
          while (t < h.close - 30) {
            const p = base(dow, Math.floor(t / 60)) * BW[b.id] * cf;
            if (r() < p) {
              const rr = r(), dur = rr < .6 ? 90 : rr < .85 ? 60 : 120;
              if (t + dur > h.close) { t += 30; continue; }
              const startMs = T.at(date, t);
              let cust = zipf(); const st0 = r();
              let status = st0 < .018 ? 'noshow' : st0 < .068 ? 'cancelled' : 'played';
              if (status === 'noshow' && flaky.some(f => f.id === cust.id)) status = 'played';
              if (status === 'played' && flakyN < 7 && r() < .0012) { cust = flaky[flakyN % 3]; status = 'noshow'; flakyN++; }
              const late = status === 'cancelled' && r() < .4;
              let amount = 0; for (let x = 0; x < dur; x += 30) { let c2 = price / 2; const m = t + x; if (C.discount.days.includes(dow) && m >= C.discount.from && m < C.discount.to) c2 /= 2; amount += c2; }
              const coupon = status === 'played' && r() < .07 ? 'MORNING10' : null; if (coupon) amount *= .9;
              const src = r(), source = src < .55 ? 'online' : src < .85 ? 'walkin' : 'assistant';
              const mr = r(), method = mr < .55 ? 'cash' : mr < .8 ? 'card' : 'whish';
              const staff = t < 15 * 60 ? am : pm;
              const disc = status === 'played' && r() < (staff === 'Tony' ? .05 : .012) ? 5 : 0;
              const unpaid = status === 'played' && r() < .015;
              const over = status === 'played' && r() < .06 ? 5 + Math.floor(r() * 12) : 0, overCharged = over && r() < .3;
              const lateStart = status === 'played' && source !== 'walkin' && r() < .07 ? 6 + Math.floor(r() * 10) : 0;
              const paid = status === 'played' && !unpaid ? Math.round((amount - disc + (overCharged ? price / 2 : 0)) * 100) / 100 : 0;
              const bk = { id: 'h' + (n++), branch: b.id, court: c, startMs, date, min: t, dow, dur, players: r() < .8 ? 4 : 2, cust: cust.id, name: cust.name, phone: cust.phone, source, status, late, amount: paid, list: amount, method: paid ? method : null, staff, coupon, disc, over: over && !overCharged ? over : 0, lateStart };
              bookings.push(bk);
              if (paid && method === 'cash') cash[staff] += paid;
              if (status === 'noshow') missed.push({ type: 'noshow', branch: b.id, court: c, startMs, dur, players: bk.players, name: cust.name, phone: cust.phone, est: amount, at: startMs });
              if (status === 'cancelled') missed.push({ type: late ? 'latecancel' : 'cancel', branch: b.id, court: c, startMs, dur, players: bk.players, name: cust.name, est: amount, at: startMs - (late ? 3 : 30) * 3600000 });
              if (unpaid) missed.push({ type: 'unpaid', branch: b.id, court: c, startMs, dur, players: bk.players, name: cust.name, est: amount, at: startMs + dur * 60000, staff });
              if (bk.over) missed.push({ type: 'overtime', branch: b.id, court: c, startMs, dur: bk.over, players: bk.players, name: cust.name, est: price * bk.over / 60, at: startMs + dur * 60000, staff });
              if (disc) audit.push({ at: startMs + dur * 60000, staff, action: 'pay', text: `Paid ${cust.name}: $${paid} by ${method} ($${disc} off, "regular")`, branch: b.id, discount: disc });
              if (lateStart) audit.push({ at: startMs + lateStart * 60000, staff, action: 'start', text: `Timer started ${lateStart} min after the booked time (${cust.name})`, branch: b.id, late: lateStart });
              if (status === 'cancelled' && r() < .3) audit.push({ at: startMs - 2 * 3600000, staff, action: 'cancel', text: `Cancelled ${cust.name}'s booking at their request`, branch: b.id });
              t += dur;
            } else {
              // full nights: people still ask for them
              const hr = Math.floor(t / 60);
              t += 30;
              continue;
            }
          }
        }
        // asked for a full slot / turned away: weekend nights and weekday evenings at the busy houses
        const peak = (dow === 5 || dow === 6) ? 3 : dow >= 1 && dow <= 4 ? 1 : 1;
        for (let k = 0; k < peak; k++) if (r() < .55 * BW[b.id]) {
          const m = (20 + Math.floor(r() * 3)) * 60 + (r() < .5 ? 30 : 0), type = r() < .6 ? 'full' : 'turned';
          missed.push({ type, branch: b.id, startMs: T.at(date, m), dur: 90, players: 4, est: price * 1.5, at: T.at(date, m) - 3 * 3600000, staff: type === 'turned' ? pm : null, note: type === 'full' ? (r() < .7 ? 'Asked on the website picker' : 'Asked the booking assistant') : pick(['Walked in', 'Phone call', 'WhatsApp']) });
        }
        // end-of-shift cash closes (Elie comes up short twice)
        [am, pm].forEach(s => { let diff = 0; if (s === 'Elie' && bi === 1 && (d === -9 || d === -23)) diff = -20; if (s === 'Tony' && bi === 3 && d === -41) diff = -10; closes.push({ at: T.at(date, s === am ? 15 * 60 : 24 * 60 - 5), staff: s, branch: b.id, expected: Math.round(cash[s]), counted: Math.round(cash[s]) + diff, diff }); });
      });
    }
    const campaigns = [
      { at: T.at(T.addDays(today, -62), 11 * 60), subject: 'Mornings are half price, and here’s 10% more', segment: 'all', coupon: 'MORNING10', sent: 412, opens: 0.46 },
      { at: T.at(T.addDays(today, -34), 12 * 60), subject: 'Two tournaments this month', segment: 'regulars', coupon: null, sent: 188, opens: 0.58 },
      { at: T.at(T.addDays(today, -12), 10 * 60), subject: 'We miss you on court', segment: 'inactive', coupon: 'BACK15', sent: 131, opens: 0.39 }
    ];
    const leads = [];
    for (let d = -90; d <= -1; d += 3 + Math.floor(r() * 4)) { const p0 = pick(NAMES); leads.push({ type: r() < .7 ? 'academy' : 'tournament', at: T.at(T.addDays(today, d), 17 * 60), name: p0, branch: pick(C.branches).id, program: r() < .65 ? 'Kids Academy' : 'Premium Competitive Academy' }); }
    memo = { key, bookings, missed, audit, closes, campaigns, leads, flaky: flaky.map(f => f.phone), pool };
    return memo;
  }
  window.PH_HIST = { generate };
})();
