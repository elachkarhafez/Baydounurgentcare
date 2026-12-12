/* kit/booking/emails.js: the club's emails as real HTML (table layout, inline styles, 600px, no external CSS),
   ready to send through Resend or Postmark later without changes. ClubMail.render(kind, brand, data) -> { subject, html }.
   brand: { name, logoUrl (absolute PNG), primary, deep, accent, onAccent, paper, ink, font, siteUrl, contact: { phoneLabel, whatsapp, ig }, address, hours }
   kinds: welcome, confirmation, reminder, reward, missyou, birthday, offer, cancelled */
(function () {
  'use strict';
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shell(B, pre, inner) {
    var P = B.primary || '#0058E6', D = B.deep || '#02174E', A = B.accent || '#A2FE05', paper = B.paper || '#EEF3FF', F = B.font || 'Arial, Helvetica, sans-serif';
    var c = B.contact || {}, site = B.siteUrl || '#';
    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>' + e(B.name) + '</title></head>' +
      '<body style="margin:0;padding:0;background:' + paper + ';">' +
      '<div style="display:none;max-height:0;overflow:hidden;opacity:0">' + e(pre) + '</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + paper + ';"><tr><td align="center" style="padding:24px 12px;">' +
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:' + F + ';">' +
      '<tr><td style="background:' + P + ';background-image:linear-gradient(160deg,' + P + ',' + D + ');padding:26px 28px;" align="left">' +
      (B.logoUrl ? '<img src="' + e(B.logoUrl) + '" width="180" alt="' + e(B.name) + '" style="display:block;width:180px;max-width:60%;height:auto;border:0;">' : '<span style="font:800 24px ' + F + ';color:#fff;">' + e(B.name) + '</span>') +
      '</td></tr>' + inner +
      '<tr><td style="padding:22px 28px 26px;background:' + D + ';color:#c9d4f2;font:400 13px/1.6 ' + F + ';">' +
      '<strong style="color:#fff;">' + e(B.name) + '</strong>' + (B.address ? ' &middot; ' + e(B.address) : '') + (B.hours ? '<br>' + e(B.hours) : '') +
      (c.phoneLabel ? '<br>Call or WhatsApp ' + e(c.phoneLabel) : '') +
      '<br><a href="' + e(site) + '" style="color:' + A + ';text-decoration:underline;">' + e(site.replace(/^https?:\/\//, '')) + '</a>' +
      '<br><span style="font-size:11px;color:#8e9bc4;">You get this because you have an account with ' + e(B.name) + '. Offers only go to members who said yes to them; change that any time in your account.</span>' +
      '</td></tr></table></td></tr></table></body></html>';
  }
  function h1(B, t) { return '<h1 style="margin:0 0 10px;font:800 italic 26px/1.15 ' + (B.font || 'Arial,sans-serif') + ';color:' + (B.deep || '#02174E') + ';">' + t + '</h1>'; }
  function p(B, t) { return '<p style="margin:0 0 14px;font:400 15px/1.6 ' + (B.font || 'Arial,sans-serif') + ';color:#33405f;">' + t + '</p>'; }
  function btn(B, label, href) { return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 6px;"><tr><td style="border-radius:99px;background:' + (B.accent || '#A2FE05') + ';"><a href="' + e(href) + '" style="display:inline-block;padding:13px 26px;font:700 15px ' + (B.font || 'Arial,sans-serif') + ';color:' + (B.onAccent || '#02174E') + ';text-decoration:none;border-radius:99px;">' + e(label) + '</a></td></tr></table>'; }
  function body(B, html) { return '<tr><td style="padding:28px 28px 10px;">' + html + '</td></tr>'; }
  function card(B, rows) {
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px;background:#F3F6FF;border-radius:14px;border:1px solid #dfe6fb;"><tr><td style="padding:16px 18px;">' +
      rows.map(function (r) { return '<p style="margin:0 0 6px;font:400 14px/1.5 ' + (B.font || 'Arial,sans-serif') + ';color:#33405f;"><span style="display:inline-block;min-width:92px;color:#6b7799;font-size:12px;text-transform:uppercase;letter-spacing:.08em;">' + e(r[0]) + '</span> <strong style="color:' + (B.deep || '#02174E') + ';">' + e(r[1]) + '</strong></p>'; }).join('') + '</td></tr></table>';
  }
  function coupon(B, c, F) {
    if (!c) return '';
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px;"><tr><td align="center" style="padding:18px;border:2px dashed ' + (B.primary || '#0058E6') + ';border-radius:14px;background:#F7FAFF;">' +
      '<p style="margin:0;font:600 12px ' + F + ';letter-spacing:.16em;text-transform:uppercase;color:#6b7799;">Your code</p>' +
      '<p style="margin:6px 0 2px;font:800 28px ' + F + ';letter-spacing:.06em;color:' + (B.deep || '#02174E') + ';">' + e(c.code) + '</p>' +
      '<p style="margin:0;font:400 14px ' + F + ';color:#33405f;">' + e(c.label || '') + (c.expires ? ' &middot; until ' + e(c.expires) : '') + '. It\'s in your account wallet.</p></td></tr></table>';
  }
  function bookingRows(d, b) {
    return [['Code', b.code], ['Court', d.court(b.court).name], ['When', d.fmtDate(b.date, true) + ', ' + d.fmtTime(b.min) + ' to ' + d.fmtTime(b.min + b.dur + (b.extra || 0))], ['Length', d.dur(b.dur)], ['Players', b.players], ['Status', d.status.reserved]].concat(d.price ? [['Price', d.price + (d.included && d.included.length ? ', including ' + d.included.join(', ').toLowerCase() : '')]] : []);
  }
  var T = {
    welcome: function (B, d) {
      var m = d.member || {}, L = d.loyalty;
      return { subject: 'Welcome to ' + B.name + ', ' + m.name, pre: 'Your account is ready. Book any hour, see your bookings and collect rewards.',
        html: h1(B, 'Welcome, ' + e(m.name) + '!') + p(B, 'Your ' + e(B.name) + ' account is ready. Book a court in a minute, see all your bookings in one place, and get offers and tournament news' + (m.optIn ? '' : ' if you turn them on') + '.') +
          (L && L.every ? p(B, 'Every game you play adds a point. ' + e(L.every) + ' points = ' + e(L.reward) + (L.example ? ' <em>(example rule for this demo: the club sets the real one)</em>' : '') + '.') : '') +
          coupon(B, d.coupon, B.font) + btn(B, 'Book a court', (B.siteUrl || '') + '/#book') };
    },
    confirmation: function (B, d) {
      var b = d.booking;
      return { subject: 'Booked: ' + d.court(b.court).short + ', ' + d.fmtDate(b.date) + ' at ' + d.fmtTime(b.min), pre: 'Your court is reserved. Pay at the club.',
        html: h1(B, 'You\'re booked in') + p(B, 'See you on court, ' + e(b.name) + '. Your slot is held for 15 minutes past the start time, and you pay at the club.') + card(B, bookingRows(d, b)) +
          (b.coupon ? p(B, 'Coupon <strong>' + e(b.coupon) + '</strong> is on this booking and comes off when you pay.') : '') + btn(B, 'See my bookings', (B.siteUrl || '') + '/account/') };
    },
    reminder: function (B, d) {
      var b = d.booking;
      return { subject: 'Reminder: ' + d.court(b.court).short + ' at ' + d.fmtTime(b.min), pre: 'A reminder about your court.',
        html: h1(B, 'See you soon') + p(B, 'Quick reminder about your game. Can\'t make it? Cancel from your account so someone else can play.') + card(B, bookingRows(d, b)) + btn(B, 'Manage booking', (B.siteUrl || '') + '/account/') };
    },
    reward: function (B, d) {
      var L = d.loyalty || {}; if (d.tier) L = Object.assign({}, L, { reward: d.tier.label });
      return { subject: 'Reward unlocked: ' + (L.reward || 'a free game'), pre: 'You hit ' + d.points + ' games. Here\'s your reward.',
        html: h1(B, 'Reward unlocked') + p(B, 'That\'s ' + e(d.points) + ' games at ' + e(B.name) + '. Here\'s ' + e(L.reward || 'your reward') + ', on us.' + (L.example ? ' <em>(Example reward for this demo.)</em>' : '')) + coupon(B, d.coupon, B.font) + btn(B, 'Use it on my next booking', (B.siteUrl || '') + '/#book') };
    },
    missyou: function (B, d) {
      return { subject: 'The court misses you', pre: 'It\'s been a while. Your next game is a minute away.',
        html: h1(B, 'It\'s been a while') + p(B, 'Your last game here was on ' + e(d.lastVisit ? d.fmtDate(d.lastVisit, true) : 'a while ago') + '. We\'re open ' + e(B.hours || '') + ', so there\'s always a slot that fits.') + btn(B, 'Find a slot', (B.siteUrl || '') + '/#book') };
    },
    birthday: function (B, d) {
      return { subject: 'Happy birthday from ' + B.name, pre: 'Have a great one.', html: h1(B, 'Happy birthday, ' + e((d.member || {}).name) + '!') + p(B, 'From all of us at ' + e(B.name) + '. Come celebrate with a game.') + btn(B, 'Book a court', (B.siteUrl || '') + '/#book') };
    },
    offer: function (B, d) {
      return { subject: d.headline || 'News from ' + B.name, pre: String(d.body || '').slice(0, 90),
        html: h1(B, e(d.headline || '')) + String(d.body || '').split(/\n{2,}/).map(function (para) { return p(B, e(para).replace(/\n/g, '<br>')); }).join('') + coupon(B, d.coupon, B.font) + btn(B, d.cta || 'Book a court', (B.siteUrl || '') + '/#book') };
    },
    digest: function (B, d) {
      var a = d.a, m = d.m, M = d.money || function (v) { return '$' + Math.round(v); };
      var lost = m.full.lost + m.assistant.lost + m.turnedaway.lost + m.noshows.lost + m.unpaid.lost + m.overtime.lost;
      var rows = [['Revenue', M(a.revenue)], ['Bookings', a.bookings], ['Court-hours', Math.round(a.hours * 10) / 10], ['Occupancy', Math.round(a.occupancy * 100) + '%'], ['No-shows', a.noShows], ['Missed demand', (m.full.count + m.assistant.count + m.turnedaway.count) + ' requests, about ' + M(lost) + ' lost']];
      return { subject: B.name + ' yesterday: ' + M(a.revenue) + ', ' + a.bookings + ' bookings', pre: 'Your daily digest.',
        html: h1(B, 'Yesterday at ' + e(B.name)) + p(B, e(d.fmtDate(d.date, true)) + '. Demo data.') + card(B, rows) +
          (d.insights && d.insights.length ? '<h2 style="margin:6px 0 8px;font:800 18px ' + (B.font || 'Arial,sans-serif') + ';color:' + (B.deep || '#02174E') + ';">What to improve</h2>' + d.insights.map(function (i) { return p(B, '<strong>' + e(i.title) + '.</strong> ' + e(i.suggestion)); }).join('') : '') +
          btn(B, 'Open the owner dashboard', (B.siteUrl || '') + '/owner/') };
    },
    cancelled: function (B, d) { var b = d.booking; return { subject: 'Cancelled: ' + b.code, pre: 'Your booking was cancelled.', html: h1(B, 'Booking cancelled') + card(B, bookingRows(d, b).slice(0, 3)) + btn(B, 'Book another time', (B.siteUrl || '') + '/#book') }; }
  };
  function render(kind, B, d) {
    var t = (T[kind] || T.offer)(B, d || {});
    return { subject: t.subject, html: shell(B, t.pre || '', body(B, t.html)) };
  }
  window.ClubMail = { render: render, kinds: Object.keys(T) };
})();
