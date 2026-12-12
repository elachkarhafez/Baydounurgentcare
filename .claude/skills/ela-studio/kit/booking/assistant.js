/* kit/booking/assistant.js: the club's booking assistant (demo). Deterministic: a small parser for days, times, numbers and court words, plus
   quick-reply chips. It books through the same PJ store as the picker, so it sees the same bookings and blocks.

   THE SEAM: respond(text, ctx) is the only function the chat UI calls. In the real version, replace its body with a
   fetch to your own server, which calls the Claude API (model claude-haiku-5-5) with the club's facts in the system prompt
   and PJ.why / PJ.nearest / PJ.reserve exposed as tools (server-side, against the real bookings table). Keep the return
   shape { say: [lines], chips: [{ label, say }], booking?, ctx } and the UI needs no change. Never put an API key in the page. */
(function () {
  'use strict';
  var PJ = null, CFG = {};
  var FACTS = {}, DEFAULT_FACTS = {
    hours: 'Ask the club for opening hours.', courts: 'Ask the club about the courts.',
    price: 'Court prices aren\'t listed online. The club confirms the price when you come in, and you pay at the club.',
    kids: 'Ask the club about the kids academy.', coach: 'Ask the club about coaching.', tour: 'Ask the club about tournaments.',
    where: 'Ask the club for directions.', phone: 'Message the club on WhatsApp.',
    cancel: 'Cancel from your account page, or message the club with your booking code.'
  };
  var WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  var MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };

  function fresh() { return { s: {}, await: null, alts: [] }; }
  function clean(t) { return ' ' + String(t || '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim() + ' '; }
  function words2num(t) { return t.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, function (w) { return NUM[w]; }); }

  // ---- parsers: each returns a value and the text with the match removed, so numbers aren't read twice ----
  function take(t, re, fn) { var m = re.exec(t); if (!m) return [null, t]; return [fn(m), t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)]; }

  function parseDuration(t) {
    var r;
    r = take(t, /\b(an? )?hour and a half\b|\b1(\.5|,5) ?(h|hrs?|hours?)\b|\b90 ?(m|mins?|minutes?)?\b(?! ?(am|pm))/, function () { return 90; }); if (r[0]) return r;
    r = take(t, /\b2 ?(h|hrs?|hours?)\b|\b120 ?(m|mins?|minutes?)?\b|\btwo hours\b/, function () { return 120; }); if (r[0]) return r;
    r = take(t, /\b(an?|1|one) ?(h|hr|hour)\b|\b60 ?(m|mins?|minutes?)\b/, function () { return 60; }); if (r[0]) return r;
    r = take(t, /\b(\d{2,3}) ?(m|mins?|minutes?)\b/, function (m) { var v = +m[1]; return v <= 75 ? 60 : v <= 105 ? 90 : 120; }); if (r[0]) return r;
    r = take(t, /\b(\d) ?(h|hrs?|hours?)\b/, function (m) { return +m[1] >= 2 ? 120 : 60; });
    return r;
  }
  function parsePlayers(t) {
    var r;
    r = take(t, /\bdoubles\b/, function () { return 4; }); if (r[0]) return r;
    r = take(t, /\bsingles\b/, function () { return 2; }); if (r[0]) return r;
    r = take(t, /\b(?:for |with )?(\d{1,2}) ?(people|persons|players|ppl|of us|guys|friends|pax)\b/, function (m) { return +m[1]; }); if (r[0]) return r;
    r = take(t, /\bfor (\d)\b(?! ?(am|pm|:|\.|h\b|hours?|mins?))/, function (m) { return +m[1]; });
    return r;
  }
  function parseCourt(t) {
    var hit = null;
    PJ.COURTS.forEach(function (c) { if (hit) return; var words = [c.short, c.name, c.id].map(function (w) { return String(w).toLowerCase(); });
      if (words.some(function (w) { return w.length > 2 && t.indexOf(' ' + w + ' ') >= 0; })) hit = c.id; });
    if (hit) return hit;
    var find = function (kw) { var c = PJ.COURTS.filter(function (x) { return (x.id + ' ' + x.short + ' ' + x.name).toLowerCase().indexOf(kw) >= 0; })[0]; return c ? c.id : null; };
    if (/\b(indoor|inside|indoors|dome|covered|in door)\b/.test(t) && find('indoor')) return find('indoor');
    if (/\b(outdoor|outside|outdoors|open air|turf|out door)\b/.test(t) && find('outdoor')) return find('outdoor');
    var m = /\bcourt (\d)\b/.exec(t); if (m && PJ.COURTS[+m[1] - 1]) return PJ.COURTS[+m[1] - 1].id;
    if (/\b(either|any|whichever|doesn'?t matter|no preference|both|don'?t care|any court)\b/.test(t)) return 'any';
    return null;
  }
  function parseDate(t, today) {
    var m;
    if (/\bday after tomorrow\b/.test(t)) return { date: PJ.addDays(today, 2) };
    if (/\b(tomorrow|tmrw|tmr|tomoro|tomorow)\b/.test(t)) return { date: PJ.addDays(today, 1) };
    if (/\btonight\b/.test(t)) return { date: today, tonight: true };
    if (/\btoday|now|asap\b/.test(t)) return { date: today };
    if ((m = /\b(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(day|nesday|sday|urday|rsday)?\b/.exec(t))) {
      var want = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[1].slice(0, 3)), d = PJ.dow(today), k = (want - d + 7) % 7;
      if (/\bnext\b/.test(t) && k === 0) k = 7;
      return { date: PJ.addDays(today, k) };
    }
    if ((m = /\b(\d{1,2}) ?(st|nd|rd|th)? ?(of )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/.exec(t)) || (m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* ?(\d{1,2})(st|nd|rd|th)?\b/.exec(t))) {
      var day = +(isNaN(+m[1]) ? m[2] : m[1]), mon = MON.indexOf(isNaN(+m[1]) ? m[1] : m[4]);
      return { date: ymd(today, mon, day) };
    }
    if ((m = /\b(\d{1,2})\/(\d{1,2})\b/.exec(t))) return { date: ymd(today, +m[2] - 1, +m[1]) };
    if ((m = /\b(?:the )?(\d{1,2})(st|nd|rd|th)\b/.exec(t))) { var p = today.split('-'); return { date: ymd(today, +p[1] - 1, +m[1], true) }; }
    return null;
  }
  function ymd(today, mon, day, rollMonth) {
    var y = +today.slice(0, 4), d = y + '-' + pad(mon + 1) + '-' + pad(day);
    if (PJ.dayIndex(d) < PJ.dayIndex(today)) d = rollMonth ? (mon === 11 ? (y + 1) + '-01-' + pad(day) : y + '-' + pad(mon + 2) + '-' + pad(day)) : (y + 1) + '-' + pad(mon + 1) + '-' + pad(day);
    return d;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // -> { min, ambiguous } ; ambiguous when there was no am/pm and no part-of-day word
  function parseTime(t) {
    var m;
    if (/\bnoon|midday\b/.test(t)) return { min: 12 * 60 };
    if (/\bmidnight\b/.test(t)) return { min: 0, midnight: true };
    m = /\b(?:at |@ ?|around |by )?(\d{1,2})(?:[:.h](\d{2}))? ?(am|pm|a\.m\.?|p\.m\.?)\b/.exec(t);
    if (m) { var h = +m[1] % 12, mm = +(m[2] || 0); if (/p/.test(m[3])) h += 12; return { min: h * 60 + snap(mm) }; }
    m = /\b(\d{1,2})[:h](\d{2})\b/.exec(t);
    if (m) { var H = +m[1], M = +m[2]; if (H > 12 || H === 0) return { min: (H % 24) * 60 + snap(M) }; return part(t, H, M); }
    m = /\b(?:at|@|around|by|from) ?(\d{1,2})\b(?! ?(people|players|persons|ppl|of us|min|mins|minutes|h\b|hours?))/.exec(t);
    if (m) { var h2 = +m[1]; if (h2 > 23) return null; if (h2 > 12 || h2 === 0) return { min: h2 * 60 }; return part(t, h2, 0); }
    if (/\bmorning\b/.test(t)) return { min: 9 * 60, vague: 'morning' };
    if (/\bafternoon\b/.test(t)) return { min: 15 * 60, vague: 'afternoon' };
    if (/\bevening\b/.test(t)) return { min: 19 * 60, vague: 'evening' };
    return null;
  }
  function snap(m) { return m < 15 ? 0 : m < 45 ? 30 : 60; }
  function part(t, h, mm) {
    var M = snap(mm);
    if (/\bmorning\b/.test(t)) return { min: (h % 12) * 60 + M };
    if (/\b(afternoon|evening)\b/.test(t)) return { min: ((h % 12) + 12) * 60 + M };
    if (/\b(tonight|night)\b/.test(t)) return { min: (h >= 6 && h <= 11 ? h + 12 : h % 12) * 60 + M };
    return { min: (h % 12) * 60 + M, ambiguous: h };
  }
  function parsePhone(t) {
    var m = /(\+?\s?961)?[\s-]?((?:\d[\s-]?){7,8})\b/.exec(t.replace(/[()]/g, ''));
    if (!m) return null; var digits = m[2].replace(/\D/g, '');
    if (digits.length < 7) return null;
    return (m[1] ? '+961 ' : '') + digits.replace(/^(\d{1,2})(\d{3})(\d{3})$/, '$1 $2 $3');
  }
  function parseName(raw, loose) {
    var m = (loose ? /\b(?:my name is|my name's|i am|i'm|im|this is|name is|name:|call me|it's|its)\s+/i : /\b(?:my name is|my name's|name is|name:|call me)\s+/i).exec(raw);
    if (!m) return null; raw = raw.slice(m.index + m[0].length); m = /^([a-zÀ-ɏ؀-ۿ][a-zÀ-ɏ؀-ۿ'-]*(?:\s+[a-zÀ-ɏ؀-ۿ][a-zÀ-ɏ؀-ۿ'-]*)?)/i.exec(raw);
    return m ? tidyName(m[1]) : null;
  }
  function tidyName(s) { return String(s).trim().replace(/\s+/g, ' ').split(' ').slice(0, 3).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ').slice(0, 40); }

  function intent(t) {
    if (/\b(reset|start over|restart|new booking|another booking|book another)\b/.test(t)) return 'reset';
    if (/\b(cancel|reschedule)\b|\b(change|move) my (booking|reservation)\b/.test(t)) return 'cancel';
    if (/\b(price|prices|cost|how much|rate|rates|fee|fees|\$|usd|lbp|pay)\b/.test(t)) return 'price';
    if (/\b(kid|kids|child|children|son|daughter|academy|little smashers|junior)\b/.test(t)) return 'kids';
    if (/\b(coach|coaching|lesson|lessons|train|training|learn|teach|private session)\b/.test(t)) return 'coach';
    if (/\b(tournament|tournaments|event|events|competition|league)\b/.test(t)) return 'tour';
    if (/\b(where|address|location|located|directions|map|how do i get)\b/.test(t)) return 'where';
    if (/\b(phone|number|call|whatsapp|contact)\b/.test(t) && !/\b\d{7,}\b/.test(t)) return 'phone';
    if (/\b(hours|open|close|closing|opening|24\/7|late)\b/.test(t) && !/\b(book|reserve)\b/.test(t)) return 'hours';
    if (/\bhow many courts|which courts|what courts|courts do you\b/.test(t)) return 'courts';
    if (/^\s*(hi|hey|hello|salam|marhaba|bonjour|yo|good (morning|evening|afternoon))\b/.test(t)) return 'hi';
    if (/\b(thanks|thank you|merci|shukran|thx)\b/.test(t)) return 'thanks';
    return null;
  }
  var YES = /^\s*(yes|yep|yeah|yup|sure|ok|okay|confirm|book it|reserve it|do it|go ahead|perfect|great|sounds good|y)\b/;
  var NO = /^\s*(no|nope|nah|change|wait|not quite)\b/;

  // ---- the conversation ----
  function slotLabel(c, date, min) { return PJ.court(c).short + ', ' + PJ.rel(date) + ' ' + PJ.fmtTime(min); }
  function summary(s) {
    return PJ.court(s.court).name + ', ' + PJ.fmtDate(s.date, true) + ' at ' + PJ.fmtTime(s.min) + ' to ' + PJ.fmtTime(s.min + s.dur) +
      ' (' + PJ.dur(s.dur) + '), ' + s.players + ' players, for ' + s.name + ' (' + s.phone + ').';
  }
  function suggestTimes() {
    var out = [], seen = {};
    PJ.COURTS.map(function (c) { return c.id; }).slice(0, 3).forEach(function (c) { PJ.nextFree(c, 90, 2).forEach(function (p) { var k = p.date + p.min; if (!seen[k]) { seen[k] = 1; out.push(p); } }); });
    out.sort(function (a, b) { return PJ.abs(a.date, a.min) - PJ.abs(b.date, b.min); });
        var chips = out.slice(0, 2).map(function (p) { return { label: PJ.rel(p.date) + ' ' + PJ.fmtTime(p.min), say: PJ.rel(p.date).toLowerCase() + ' at ' + PJ.fmtTime(p.min).toLowerCase().replace(' ', '') }; });
    [['Tomorrow 8:00 PM', 'tomorrow at 8pm'], ['Tomorrow 1:00 AM', 'tomorrow at 1am']].forEach(function (c) { if (!chips.some(function (x) { return x.label === c[0]; })) chips.push({ label: c[0], say: c[1] }); });
    return chips.slice(0, 4);
  }

  function step(ctx, out) {
    var s = ctx.s;
    if (!s.date || s.min == null) {
      ctx.await = 'when';
      out.say.push(s.date ? 'What time on ' + PJ.fmtDate(s.date, true) + '? We\'re open all 24 hours.' : 'Sure. What day and time? We\'re open 24/7.');
      out.chips = suggestTimes(); return out;
    }
    if (s.ambiguous != null) {
      ctx.await = 'ampm'; var h = s.ambiguous;
      out.say.push(h + ' in the morning or ' + h + ' at night?');
      out.chips = [{ label: PJ.fmtTime((h % 12) * 60 + (s.min % 60)), say: h + (s.min % 60 ? ':30' : '') + 'am' }, { label: PJ.fmtTime((h % 12 + 12) * 60 + (s.min % 60)), say: h + (s.min % 60 ? ':30' : '') + 'pm' }];
      return out;
    }
    if (!s.court) { ctx.await = 'court'; out.say.push(PJ.COURTS.length === 2 && /indoor|outdoor/i.test(PJ.COURTS.map(function (c) { return c.short; }).join(' ')) ? PJ.COURTS.map(function (c) { return c.short; }).join(' or ') + '?' : 'Which court?'); out.chips = PJ.COURTS.map(function (c) { return { label: c.short, say: c.short.toLowerCase() }; }).concat([{ label: 'Any', say: 'either' }]); return out; }
    if (!s.dur) { ctx.await = 'dur'; out.say.push('How long do you want the court?'); out.chips = [{ label: '60 min', say: '60 min' }, { label: '90 min', say: '90 min' }, { label: '2 hours', say: '2 hours' }]; return out; }
    if (!s.players) { ctx.await = 'players'; out.say.push('2 or 4 players?'); out.chips = [{ label: '2 players', say: '2 players' }, { label: '4 players', say: '4 players' }]; return out; }
    // availability
    if (!s.checked) {
      var w, pick = s.court;
      if (s.court === 'any') { pick = (PJ.COURTS.filter(function (c) { return PJ.free(c.id, s.date, s.min, s.dur); })[0] || {}).id || null; w = pick ? null : PJ.why(PJ.COURTS[0].id, s.date, s.min, s.dur); }
      else w = PJ.why(s.court, s.date, s.min, s.dur);
      if (w === 'closed') { s.min = null; ctx.await = 'when'; out.say.push('The club is closed then (' + PJ.hoursText() + '). Pick another time?'); out.chips = suggestTimes(); return out; }
      if (w === 'past') { s.min = null; ctx.await = 'when'; out.say.push('That time has already passed here in Beirut. When else works?'); out.chips = suggestTimes(); return out; }
      if (w === 'far') { s.date = null; ctx.await = 'when'; out.say.push('Bookings open ' + (PJ.HORIZON || 7) + ' days ahead. Which day?'); out.chips = suggestTimes(); return out; }
      if (w) {
        try { PJ.missed && PJ.missed.log({ kind: 'assistant', court: s.court === 'any' ? null : s.court, date: s.date, min: s.min, dur: s.dur, players: s.players, source: 'assistant' }); } catch (e) { }
        var alts = PJ.nearest(s.court === 'any' ? 'any' : s.court, s.date, s.min, s.dur, 3);
        ctx.alts = alts; ctx.await = 'alt';
        out.say.push((s.court === 'any' ? (PJ.COURTS.length === 2 ? 'Both courts are' : 'Every court is') : 'The ' + PJ.court(s.court).short.toLowerCase() + ' court is') + ' ' + (w === 'blocked' ? 'blocked by the club' : 'taken') + ' ' + PJ.rel(s.date).toLowerCase() + ' at ' + PJ.fmtTime(s.min) + '.' +
          (alts.length ? ' Closest free ' + (alts.length > 1 ? 'slots' : 'slot') + ' for ' + PJ.dur(s.dur) + ':' : ' Nothing close is free. Try another day?'));
        out.chips = alts.map(function (a, i) { return { label: slotLabel(a.court, a.date, a.min), say: 'option ' + (i + 1) }; });
        out.chips.push({ label: 'Another time', say: 'another time' });
        return out;
      }
      s.court = pick; s.checked = true;
      out.say.push('Good news: the ' + PJ.court(s.court).short.toLowerCase() + ' court is free ' + PJ.rel(s.date).toLowerCase() + ', ' + PJ.fmtTime(s.min) + ' to ' + PJ.fmtTime(s.min + s.dur) + '.');
    }
    var me = PJ.auth && PJ.auth.me();
    if (me && !s.name) { s.name = me.name; s.phone = s.phone || me.phone; s.memberId = me.id; out.say.push('I\'ll put it under your account, ' + me.name.split(' ')[0] + '.'); }
    if (me && s.wantCoupon && !s.coupon) { var w = PJ.coupons.wallet(me.id).filter(function (c) { return !c.usedAt && !c.expired; })[0]; if (w) { s.coupon = w.code; out.say.push('Using your coupon ' + w.code + ' (' + w.label + ').'); } else out.say.push('You don\'t have an unused coupon right now.'); s.wantCoupon = false; }
    if (!s.name) { ctx.await = 'name'; out.say.push('What name should I put it under?'); return out; }
    if (!s.phone) { ctx.await = 'phone'; out.say.push('And a phone number for the club, ' + s.name.split(' ')[0] + '?'); return out; }
    ctx.await = 'confirm';
    out.say.push('Here it is: ' + summary(s) + (s.coupon ? ' Coupon ' + s.coupon + ' comes off when you pay.' : '') + ' Reserved slots are held 15 minutes past start, and you pay at the club. Reserve it?');
    out.chips = [{ label: 'Reserve it', say: 'yes' }, { label: 'Change something', say: 'change' }];
    return out;
  }

  function absorb(ctx, raw) {
    var s = ctx.s, n = PJ.now(), t = words2num(clean(raw)), r, got = false, before = { date: s.date, min: s.min, court: s.court, dur: s.dur };
    r = parseDuration(t); if (r[0]) { s.dur = r[0]; t = r[1]; got = true; }
    r = parsePlayers(t); if (r[0]) { s.players = r[0]; t = r[1]; got = true; }
    var c = parseCourt(t); if (c) { s.court = c; got = true; }
    var d = parseDate(t, n.date); if (d) { s.date = d.date; s.tonight = !!d.tonight; got = true; }
    var tm = parseTime(t);
    if (tm) {
      s.min = tm.min; s.ambiguous = tm.ambiguous != null ? tm.ambiguous : null; got = true;
      if (!s.date) s.date = n.date;
      // "tonight at 1" or "1am tonight" means after midnight
      if (s.tonight && s.min < 6 * 60 && s.date === n.date) s.date = PJ.addDays(n.date, 1);
      // a bare time that has already passed today means the next one
      if (!d && s.ambiguous == null && PJ.abs(s.date, s.min) < n.abs) s.date = PJ.addDays(n.date, 1);
      // "midnight" today means the start of tomorrow
      if (tm.midnight && (!d || s.tonight || s.date === n.date)) s.date = PJ.addDays(d && !s.tonight ? s.date : n.date, 1);
    }
    var cm = /\b(?:coupon|code|promo)\s+([A-Z0-9][A-Z0-9-]{3,15})\b/i.exec(raw);
    if (cm && /\d|-/.test(cm[1])) { s.coupon = cm[1].toUpperCase(); got = true; }
    else if (/\b(use|apply|with) my (coupon|reward|code)\b/.test(t)) { s.wantCoupon = true; got = true; }
    var ph = parsePhone(raw.replace(/\b[A-Z]+-[A-Z0-9]+\b/gi, '')); if (ph && (ctx.await === 'phone' || /\b(phone|number|mobile|cell)\b/.test(t) || ph.replace(/\D/g, '').length >= 8)) { s.phone = ph; got = true; }
    var nm = parseName(raw, ctx.await === 'name'); if (nm) { s.name = nm; got = true; }
    if (['date', 'min', 'court', 'dur'].some(function (k) { return before[k] !== s[k]; })) s.checked = false;
    return got;
  }

  function respond(text, ctx) {
    ctx = ctx || fresh();
    var out = { say: [], chips: [], ctx: ctx }, raw = String(text || '').slice(0, 300), t = clean(raw), s = ctx.s;
    var it = intent(t);
    if (it === 'reset') { ctx = out.ctx = fresh(); out.say.push('Fresh start. When do you want to play?'); out.chips = suggestTimes(); ctx.await = 'when'; return out; }

    // answers to a direct question first
    if (ctx.await === 'confirm') {
      if (YES.test(t)) {
        var res = PJ.reserve({ court: s.court, date: s.date, min: s.min, dur: s.dur, players: s.players, name: s.name, phone: s.phone, via: 'assistant', memberId: s.memberId || null, coupon: s.coupon || null });
        if (res.booking) {
          out.booking = res.booking; ctx.done = res.booking.code; ctx.s = {}; ctx.await = null;
          out.say.push('Done. Your code is ' + res.booking.code + '. Reserved, pay at the club. Want to add it to your calendar?');
          out.chips = [{ label: 'Book another', say: 'new booking' }, { label: 'Where are you?', say: 'where are you' }];
          return out;
        }
        if (res.coupon) s.coupon = null;
        s.checked = false; out.say.push(res.error); return step(ctx, out);
      }
      if (NO.test(t)) { ctx.await = 'change'; out.say.push('What should I change?'); out.chips = [{ label: 'Time', say: 'change time' }, { label: 'Court', say: 'change court' }, { label: 'Length', say: 'change length' }, { label: 'Players', say: 'change players' }]; return out; }
    }
    if (ctx.await === 'change') {
      if (/time|day|date|when/.test(t)) { s.min = null; s.checked = false; return step(ctx, out); }
      if (/court|indoor|outdoor/.test(t) && !parseCourt(t)) { s.court = null; s.checked = false; return step(ctx, out); }
      if (/length|long|duration/.test(t)) { s.dur = null; s.checked = false; return step(ctx, out); }
      if (/player/.test(t) && !/\d/.test(t)) { s.players = null; return step(ctx, out); }
    }
    if (ctx.await === 'alt') {
      var m = /option (\d)/.exec(t) || (YES.test(t) ? [0, 1] : null);
      if (m && ctx.alts[+m[1] - 1]) { var a = ctx.alts[+m[1] - 1]; s.court = a.court; s.date = a.date; s.min = a.min; s.checked = false; ctx.alts = []; return step(ctx, out); }
      if (/another time|other time|different|change|^\s*time\s*$/.test(t)) { s.min = null; s.checked = false; ctx.await = 'when'; return step(ctx, out); }
    }
    if (ctx.await === 'ampm') {
      var am = /\bam|a\.m|morning\b/.test(t), pm = /\bpm|p\.m|night|evening|afternoon\b/.test(t);
      if (am || pm) {
        var h = s.ambiguous, mm = s.min % 60; s.min = ((h % 12) + (pm ? 12 : 0)) * 60 + mm; s.ambiguous = null;
        var n0 = PJ.now(); if (PJ.abs(s.date, s.min) < n0.abs && s.date === n0.date) s.date = PJ.addDays(n0.date, 1);
        s.checked = false; return step(ctx, out);
      }
    }
    if (ctx.await === 'players') { var p = /\b([1-9])\b/.exec(words2num(t)); if (p && !/\b(am|pm)\b/.test(t)) { s.players = +p[1]; } }
    if (ctx.await === 'dur') { var dm = /\b(60|90|120|1|2)\b/.exec(t); if (dm && !/am|pm/.test(t)) s.dur = { 60: 60, 90: 90, 120: 120, 1: 60, 2: 120 }[dm[1]]; }

    var before = JSON.stringify(s), got = absorb(ctx, raw);
    if (ctx.await === 'name' && !s.name && !it) {
      var nameish = raw.replace(/[^A-Za-zÀ-ɏ؀-ۿ' -]/g, '').trim();
      if (nameish && nameish.split(/\s+/).length <= 3 && nameish.length >= 2) { s.name = tidyName(nameish); got = true; }
    }
    if (ctx.await === 'phone' && !s.phone) {
      var dg = raw.replace(/\D/g, ''); if (dg.length >= 7 && dg.length <= 12) { s.phone = (dg.indexOf('961') === 0 ? '+961 ' + dg.slice(3) : dg); got = true; }
      else { out.say.push('That doesn\'t look like a phone number. Something like 81 506 056 works.'); return out; }
    }
    // players sanity: padel is 2 or 4
    if (s.players && s.players !== 2 && s.players !== 4) {
      var was = s.players; s.players = null; ctx.await = 'players';
      out.say.push('Padel is played 2 or 4 a side' + (was === 3 ? ', so 3 is one short of doubles' : '') + '. Book for 2 or 4?');
      out.chips = [{ label: '2 players', say: '2 players' }, { label: '4 players', say: '4 players' }]; return out;
    }
    if (s.dur && [60, 90, 120].indexOf(s.dur) < 0) s.dur = null;

    var booking = s.date || s.min != null || s.court || s.dur || s.players;
    if (it && !got) {
      var map = { price: 'price', kids: 'kids', coach: 'coach', tour: 'tour', where: 'where', phone: 'phone', hours: 'hours', courts: 'courts', cancel: 'cancel' };
      if (map[it]) {
        out.say.push(FACTS[map[it]]);
        if (booking && ctx.await) { out.say.push('Back to your booking:'); return step(ctx, out); }
        out.chips = [{ label: 'Book a court', say: 'book a court' }, { label: 'Opening hours', say: 'when are you open' }];
        if (it === 'kids' || it === 'coach' || it === 'tour') out.chips.unshift({ label: 'Open the form', say: '__form:' + it });
        return out;
      }
      if (it === 'hi') { out.say.push('Hi! I can book you a court in plain words, like "outdoor tomorrow at 9pm for 4". When do you want to play?'); out.chips = suggestTimes(); ctx.await = 'when'; return out; }
      if (it === 'thanks') { out.say.push(ctx.done ? 'See you on court!' : 'Anytime. Want to book a court?'); out.chips = ctx.done ? [] : [{ label: 'Book a court', say: 'book a court' }]; return out; }
    }
    if (got || booking || /\b(book|reserve|court|play|game|slot|match)\b/.test(t)) return step(ctx, out);
    if (JSON.stringify(s) === before) {
      out.say.push('I didn\'t catch that. I can book a court ("indoor Friday 8pm, 90 min, 4 players") or answer questions about hours, courts, coaching, kids and tournaments.');
      out.chips = [{ label: 'Book a court', say: 'book a court' }, { label: 'Opening hours', say: 'when are you open' }, { label: 'Kids academy', say: 'kids academy' }];
    }
    return out;
  }

  function create(store, cfg) {
    PJ = store; CFG = cfg || {}; FACTS = Object.assign({}, DEFAULT_FACTS, CFG.facts || {});
    return { respond: respond, fresh: fresh };
  }
  window.ClubAssistant = { create: create, respond: respond, fresh: fresh, _parse: { date: parseDate, time: parseTime, dur: parseDuration, players: parsePlayers, court: parseCourt, phone: parsePhone } };
})();
