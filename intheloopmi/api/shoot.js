// Shoot requests from the Sareini Photography side, emailed to Cat through Resend.
// Env (Vercel project settings): RESEND_API_KEY (secret), NOTIFY_EMAIL (where requests go),
// EMAIL_FROM (optional; e.g. "Sareini Photography <requests@sareiniphotography.com>" once the domain is verified in Resend).
const env = k => (process.env[k] || '').trim();
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => String(s ?? '').trim().slice(0, n);
const NEEDS = ['Food photos', 'Product photos', 'Social media promotion', 'Consulting'];
const ORIGINS = /^https:\/\/((www\.)?sareiniphotography\.com|intheloopmi(-[a-z0-9-]+)?\.vercel\.app)$|^http:\/\/localhost(:\d+)?$/;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i;

export async function POST(req) {
  const origin = req.headers.get('origin') || '';
  if (origin && !ORIGINS.test(origin)) return json({ error: 'blocked' }, 403);
  let b; try { b = await req.json(); } catch { return json({ error: 'bad request' }, 400); }
  if (b.website) return json({ ok: true });                                   // honeypot: pretend it worked
  if (!(Number(b.elapsed) >= 2500)) return json({ error: 'too fast' }, 400);  // filled in under 2.5 s
  const r = {
    name: clip(b.name, 80), biz: clip(b.biz, 120), contact: clip(b.contact, 120), when: clip(b.when, 120),
    about: clip(b.about, 2000), need: [].concat(b.need || []).filter(n => NEEDS.includes(n)), loop: !!b.loop
  };
  if (!r.name || !r.contact) return json({ error: 'Add your name and a phone or email.' }, 400);
  const key = env('RESEND_API_KEY'), to = env('NOTIFY_EMAIL');
  if (!key || !to) return json({ error: 'not configured', fallback: true }, 503);
  const from = env('EMAIL_FROM') || 'Sareini Photography Website <onboarding@resend.dev>';
  const replyTo = EMAIL.test(r.contact) ? r.contact : undefined;
  const row = (k, v) => v ? `<tr><td style="padding:8px 14px 8px 0;color:#7B736F;font:600 13px Arial;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0;font:15px Arial;color:#111">${v}</td></tr>` : '';
  const contactHtml = replyTo ? `<a href="mailto:${esc(replyTo)}" style="color:#111">${esc(r.contact)}</a>`
    : /\d{7,}/.test(r.contact.replace(/\D/g, '')) ? `<a href="tel:${esc(r.contact.replace(/[^\d+]/g, ''))}" style="color:#111">${esc(r.contact)}</a>` : esc(r.contact);
  const html = `<div style="background:#f4efec;padding:24px 12px"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;padding:26px 24px;border:1px solid #e8ddd6">
    <p style="margin:0;font:italic 22px Georgia,serif;color:#7B736F">Motor City Media</p>
    <h1 style="margin:6px 0 14px;font:400 22px Georgia,serif;color:#111">New shoot request from ${esc(r.name)}</h1>
    <table style="border-collapse:collapse;width:100%">
      ${row('Looking for', esc(r.need.join(', ') || 'Not sure yet'))}
      ${row('Name', esc(r.name))}${row('Business', esc(r.biz))}${row('Contact', contactHtml)}${row('When', esc(r.when))}
      ${row('About it', esc(r.about).replace(/\n/g, '<br>'))}
      ${row('In The Loop', r.loop ? 'Also wants it featured on In The Loop' : '')}
    </table>
    <p style="margin:18px 0 0;font:14px Arial;color:#444">${replyTo ? `Hit reply to answer ${esc(r.name.split(' ')[0])} directly.` : `They left a phone number, so reach them there.`}</p>
    <p style="margin:14px 0 0;font:12px Arial;color:#999">Sent from the Request a shoot form on sareiniphotography.com</p>
  </div></div>`;
  const text = [`New shoot request from ${r.name}`, `Looking for: ${r.need.join(', ') || 'Not sure yet'}`, `Name: ${r.name}`, r.biz && `Business: ${r.biz}`,
    `Contact: ${r.contact}`, r.when && `When: ${r.when}`, r.about && `About it: ${r.about}`, r.loop && 'Also wants it featured on In The Loop'].filter(Boolean).join('\n');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: to.split(',').map(s => s.trim()).filter(Boolean), ...(replyTo && { reply_to: replyTo }),
      subject: `Shoot request: ${r.name}${r.biz ? ' (' + r.biz + ')' : ''}`, html, text })
  });
  if (!res.ok) { const e = await res.json().catch(() => ({})); console.error('resend', res.status, e.message || e.name); return json({ error: 'send failed', fallback: true }, 502); }
  return json({ ok: true });
}
