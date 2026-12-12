/* Padel House email templates. Each one is a complete HTML email: table layout, inline styles, 600px, no external CSS,
   so the same output can go through Resend or Postmark later without changes. Fonts fall back to system sans in mail apps.
   render(kind, data) -> { subject, preview, html } */
(function () {
  'use strict';
  const C = window.PH_CONFIG;
  const LIME = '#C9DF48', GREEN = '#2E4C34', INK = '#191D26', SAGE = '#D2DA9F', PAPER = '#F4F5EC';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FONT = "font-family:'Figtree','Sofia Pro',Helvetica,Arial,sans-serif;";
  const URL = C.site;
  const T = () => window.PH && window.PH.time;

  function shell({ preview, title, kicker, body, cta, ctaUrl, footerNote }) {
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAPER};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;">
<tr><td style="background:${INK};padding:22px 28px;" align="left">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="vertical-align:middle;"><img src="${URL}/media/mail-mark.png" width="36" height="36" alt="" style="display:block;border:0;"></td>
    <td style="vertical-align:middle;padding-left:10px;${FONT}font-size:18px;font-weight:600;color:#ffffff;">Padel House</td>
  </tr></table>
</td></tr>
<tr><td style="background:${GREEN};padding:30px 28px 26px;">
  ${kicker ? `<div style="${FONT}font-size:13px;font-weight:700;letter-spacing:.04em;color:${LIME};text-transform:uppercase;padding-bottom:8px;">${esc(kicker)}</div>` : ''}
  <div style="${FONT}font-size:28px;line-height:1.15;font-weight:800;color:#ffffff;">${esc(title)}</div>
</td></tr>
<tr><td style="height:6px;background:${LIME};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:26px 28px 8px;${FONT}font-size:15px;line-height:1.6;color:${INK};">${body}</td></tr>
${cta ? `<tr><td style="padding:10px 28px 28px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${LIME};border-radius:999px;">
<a href="${esc(ctaUrl || URL)}" style="display:inline-block;padding:14px 26px;${FONT}font-size:15px;font-weight:700;color:${INK};text-decoration:none;">${esc(cta)}</a></td></tr></table></td></tr>` : ''}
<tr><td style="background:${PAPER};padding:20px 28px;${FONT}font-size:12px;line-height:1.6;color:#5b6050;">
  ${footerNote ? esc(footerNote) + '<br>' : ''}
  Sin el Fil, Country Lodge &amp; Zalka: 70 208 258 &middot; Kaslik, Fouad Chehab &amp; Klayaat: 70 263 273 &middot; Zahle &amp; Damour: 03 561 037<br>
  <a href="https://instagram.com/padelhouselb" style="color:${GREEN};">@padelhouselb</a> &middot; <a href="${URL}/account/#profile" style="color:${GREEN};">Email preferences</a>
</td></tr>
</table></td></tr></table></body></html>`;
  }
  const p = t => `<p style="margin:0 0 14px;">${t}</p>`;
  const couponBox = c => !c ? '' : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px;border:2px dashed ${GREEN};border-radius:14px;">
<tr><td style="padding:16px 18px;${FONT}"><div style="font-size:13px;color:#5b6050;">${esc(c.title || 'Your code')}</div>
<div style="font-size:26px;font-weight:800;letter-spacing:.06em;color:${GREEN};">${esc(c.code)}</div>
<div style="font-size:12px;color:#5b6050;">It's in your wallet already. Valid until ${esc(T() ? T().dateLabel(c.expires, { year: 'numeric' }) : c.expires)}.</div></td></tr></table>`;
  function bookingCard(b) {
    const t = T(), br = C.branches.find(x => x.id === b.branch) || {}, w = t.wall(b.startMs), line = C.lines[br.line] || {};
    const row = (k, v) => `<tr><td style="padding:6px 0;color:#5b6050;width:120px;">${k}</td><td style="padding:6px 0;font-weight:700;">${v}</td></tr>`;
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 16px;background:${PAPER};border-radius:14px;"><tr><td style="padding:16px 18px;${FONT}font-size:15px;color:${INK};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${row('Code', esc(b.code))}${row('House', 'Padel House ' + esc(br.name))}${row('When', esc(t.dateLabel(w.date, { weekday: 'long', month: 'long', day: 'numeric' })) + ', ' + esc(t.hm(w.min)))}
${row('Court', 'Court ' + b.court + ', ' + esc(t.dur(b.dur)))}${row('Players', b.players)}${row('Payment', 'Pay at the club')}
</table></td></tr></table>
${p(`Need to change it? Call or WhatsApp ${esc(line.show || '')}, or cancel from your account.`)}`;
  }

  const TPL = {
    welcome: d => ({
      subject: 'Welcome to the house, ' + d.member.name,
      preview: 'Your account is ready. Book a court in a few taps and collect points every time you play.',
      title: 'Welcome to the house, ' + d.member.name + '.', kicker: 'Your game, your house',
      body: p('Your Padel House account is ready. Book any of our 8 houses in a few taps, keep all your games in one place and collect points every time you pay at the club.')
        + p('<b>How points work:</b> Gold members get 1 point per $1. At 200 points you get a set of balls, then a Padel House bottle at 300, a free court hour at 350 and a group coaching hour at 400.')
        + (d.coupon ? p('Here’s something for your first game:') + couponBox(d.coupon) : '')
        + p('Weekdays 9 AM to 2 PM are always 50% off.'),
      cta: 'Book a court', ctaUrl: URL + '/#book'
    }),
    confirm: d => ({
      subject: `Booked: ${T().rel(T().wall(d.booking.startMs).date)} at ${T().clockOf(d.booking.startMs)}, ${(C.branches.find(x => x.id === d.booking.branch) || {}).name}`,
      preview: 'Your court is reserved. Pay at the club.', title: 'Your court is reserved.', kicker: 'Booking confirmed',
      body: p('See you on court, ' + esc(d.member.name) + '. Here are the details:') + bookingCard(d.booking), cta: 'Add to calendar or manage', ctaUrl: URL + '/account/'
    }),
    reminder: d => ({
      subject: `Tomorrow at ${T().clockOf(d.booking.startMs)}: your court at Padel House ${(C.branches.find(x => x.id === d.booking.branch) || {}).name}`,
      preview: 'A quick reminder about tomorrow’s game.', title: 'Tomorrow you play.', kicker: 'Reminder',
      body: p('Bring water, bring your partner. Your court is waiting:') + bookingCard(d.booking), cta: 'See my booking', ctaUrl: URL + '/account/'
    }),
    reward: d => ({
      subject: `Reward unlocked: ${d.rewards.map(r => r.name).join(' + ')}`,
      preview: `You hit ${d.points} points.`, title: `You hit ${d.points} points.`, kicker: 'Reward unlocked',
      body: p('Nice one, ' + esc(d.member.name) + '. You unlocked:') + d.rewards.map(r => `<div style="${FONT}font-size:18px;font-weight:800;color:${GREEN};padding:4px 0;">${r.pts} pts &middot; ${esc(r.name)}</div>`).join('')
        + p('<br>Show this email or your account at the desk to claim it.'), cta: 'Open my rewards', ctaUrl: URL + '/account/#rewards'
    }),
    missyou: d => ({
      subject: 'The court misses you, ' + d.member.name, preview: 'It’s been a while. Mornings are half price.', title: 'It’s been a while.', kicker: 'We miss you',
      body: p('Your last game with us was over a month ago. Weekdays 9 AM to 2 PM are 50% off at every house, so it’s a good time to get back on court.'), cta: 'Find a court', ctaUrl: URL + '/#book'
    }),
    birthday: d => ({
      subject: 'Happy birthday, ' + d.member.name + '! One hour on us', preview: 'A free court hour for your birthday.', title: 'Happy birthday, ' + d.member.name + '.', kicker: 'From the house',
      body: p('Celebrate on court. Your birthday hour is in your wallet:') + couponBox(d.coupon), cta: 'Book my birthday game', ctaUrl: URL + '/#book'
    }),
    offer: d => ({
      subject: d.subject || 'News from Padel House', preview: (d.body || '').slice(0, 90), title: d.subject || 'News from Padel House', kicker: d.coupon ? 'Offer' : 'News',
      body: String(d.body || '').split(/\n+/).map(x => p(esc(x))).join('') + couponBox(d.coupon), cta: d.coupon ? 'Use it now' : 'Book a court', ctaUrl: URL + '/#book',
      footerNote: 'You get this because you said yes to offers and news. You can switch it off any time.'
    }),
    announcement: d => TPL.offer(d),
    digest: d => {
      const m = n => '$' + Math.round(n).toLocaleString('en-US'), row = (k, v) => `<tr><td style="padding:7px 0;color:#5b6050;">${k}</td><td style="padding:7px 0;font-weight:800;text-align:right;">${v}</td></tr>`;
      return {
        subject: `Yesterday at Padel House: ${m(d.rev)}, ${d.bookings} bookings`, preview: `${d.hours} court-hours, ${Math.round(d.occ * 100)}% full, ${d.missedN} missed (${m(d.missedEst)})`,
        title: `Yesterday: ${m(d.rev)}`, kicker: 'Owner digest · ' + (T() ? T().dateLabel(d.date) : d.date) + ' · ' + d.branch,
        body: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${FONT}font-size:15px;color:${INK};">${row('Bookings', d.bookings)}${row('Court-hours played', d.hours)}${row('Occupancy', Math.round(d.occ * 100) + '%')}${row('Cash / Card / Whish', m(d.cash) + ' / ' + m(d.card) + ' / ' + m(d.whish))}${row('Missed bookings', d.missedN + ' (≈ ' + m(d.missedEst) + ')')}</table>`
          + `<div style="${FONT}font-size:13px;font-weight:800;color:${GREEN};text-transform:uppercase;letter-spacing:.04em;padding:16px 0 6px;">By branch</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${FONT}font-size:14px;">${d.perBranch.map(b => row(esc(b.name), m(b.rev))).join('')}</table>`
          + `<div style="${FONT}font-size:13px;font-weight:800;color:${GREEN};text-transform:uppercase;letter-spacing:.04em;padding:16px 0 6px;">Top 3 things to look at</div>` + d.insights.map((x, i) => p(`${i + 1}. ${esc(x)}`)).join(''),
        cta: 'Open the owner dashboard', ctaUrl: URL + '/owner/', footerNote: 'Demo data. Sent to the owner only.'
      };
    }
  };

  window.PH_MAIL = {
    kinds: { welcome: 'Welcome', confirm: 'Booking confirmation', reminder: 'Reminder, the day before', reward: 'Reward unlocked', missyou: 'We miss you (30 days)', birthday: 'Birthday offer', offer: 'Offer', announcement: 'Announcement' },
    render(kind, data) { const t = (TPL[kind] || TPL.offer)(data); return { subject: t.subject, preview: t.preview, html: shell(t) }; }
  };
})();
