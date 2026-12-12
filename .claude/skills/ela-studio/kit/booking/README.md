# kit/booking: court booking, member accounts and the staff front desk

A brand-agnostic booking system for padel and sports clubs, first built for PadelJoy and meant to drop into Padel House,
Padel Town and the next ones. It is a working **one-browser demo** (no backend): everything really works inside one
browser and is shaped so that swapping localStorage for Supabase touches only `store.js`. Read `SPEC.md` for the why.

```
store.js      ClubKit.create(CLUB): the data layer and its small API (auth, bookings, slots, blocks, coupons, mail, members,
              loyalty, live sessions, prices, walk-ins, stats, one clock with demo speed)
emails.js     ClubMail.render(kind, brand, data): real HTML emails (tables + inline styles), welcome / confirmation / reminder /
              reward / missyou / birthday / offer / cancelled
assistant.js  ClubAssistant.create(S, CLUB): the plain-language booking chat. respond(text, ctx) is THE seam for a real model
admin.html    the staff front desk at /admin: PIN 0000, then staff tap their name (every action is logged under it), live
              colour-coded court board, alerts, walk-ins with a price calculator, session timers, Turned away, timeline, upcoming,
              search, members, offers and emails, end of day, prices
owner.html    the owner dashboard at /owner (PIN 0000 in the demo, cfg.owner.pin): KPIs with change vs the previous period,
              revenue per day, weekday x hour occupancy heatmap, courts compared, all bookings + CSV, missed demand with $ lost,
              rule-based "What to improve" cards with evidence and an action, money and staff accountability (cash log, staff
              log, shift cash close expected vs counted), customers, marketing, settings (prices, hours, courts, staff, loyalty,
              auto-emails, alert thresholds), daily digest email and a printable weekly report
account.html  the member area at /account: sign up / sign in, upcoming + past (Book again), rewards card, coupon wallet, inbox,
              profile and email preferences
build.py      build_pages(site, CLUB, brand_css, logo, favicon) writes <site>/admin/, <site>/owner/ and <site>/account/;
              scripts() returns the JS to inline into the public page
```

## Drop it into a site (about 15 minutes)

1. **Write `render/club.json`** (real facts only; anything assumed is flagged `example: true`):
   ```json
   { "key": "padelhouse", "name": "Padel House", "tz": "Asia/Beirut", "codePrefix": "PH", "siteUrl": "https://padelhouse.vercel.app",
     "hours": { "mon": ["08:00", "01:00"], "...": "..." },      // or "24/7"; a close after midnight is fine
     "durations": [60, 90, 120], "step": 30, "horizonDays": 7, "holdMinutes": 15, "maxPlayers": 4,
     "paymentMethods": ["Cash", "Card", "Whish"],
     "branches": [{ "id": "main", "name": "Jnah", "address": "...", "courts": [{ "id": "c1", "name": "Court 1", "short": "Court 1", "note": "Indoor" }] }],
     "prices": { "currency": "$", "mode": "court", "perHour": { "c1": 40 }, "discounts": [{ "days": [1,2,3,4,5], "from": "09:00", "to": "14:00", "pct": 50, "label": "50% off Mon–Fri 9–2" }], "extras": [{ "id": "racket", "name": "Racket rental", "price": 5 }] },
     "examplePrices": null,                                     // when prices aren't public: { "example": true, ... } and prices: null
     "loyalty": { "every": 10, "reward": "1 free court hour", "example": true },   // their real card if they have one (example: false)
     "contact": { "phone": "+961...", "phoneLabel": "...", "whatsapp": "961...", "ig": "..." },
     "staff": { "pin": "0000", "names": ["Nadine", "Karim", "Joe"] },    // generic names until the club sends theirs
     "owner": { "pin": "0000" },
     // demo.historyDays (default 90): seeded history relative to today, so /owner has charts and insights on first open
     "demo": { "member": { "email": "lea@club.demo", "password": "demo1234" }, "members": [ ...generic first names, visits, lastAgo, optIn... ] },
     "brand": { "primary": "#...", "deep": "#...", "accent": "#...", "onAccent": "#...", "paper": "#...", "font": "Their Font, Arial, sans-serif", "logoPath": "media/email-logo.png" },
     "facts": { "hours": "...", "courts": "...", "price": "...", "kids": "...", "coach": "...", "tour": "...", "where": "...", "phone": "...", "cancel": "..." } }
   ```
2. **Public page:** put `<script>/*CLUB*/</script><script>/*KIT*/</script>` before the site's own script, and in the site build replace
   `/*CLUB*/` with `window.CLUB = <club.json>; window.CLUB_ROOT = new URL("./", location.href).href;` and `/*KIT*/` with `scripts()`.
   Then `const S = ClubKit.create(CLUB), A = ClubAssistant.create(S, CLUB);` and build the club's own picker on `S.slots`, `S.reserve`,
   `S.auth`, `S.coupons` (see `padeljoy/render/site.js`: the look is per club, the engine is shared).
3. **Admin and account pages:** in the site's `render/build.py` load this `build.py` (by file path) and call
   `build_pages(SITE, CLUB, BRAND_CSS)`. `BRAND_CSS` = the club's `@font-face` rules (paths `../media/fonts/...`) and
   `:root{--brand;--deep;--accent;--on-accent;--paper;--font-display;--font-body}`. Logo: `../media/wordmark.svg`.
4. **Email logo:** a PNG of the wordmark at `media/email-logo.png` (email clients don't show SVG).
5. **noindex:** both pages carry robots noindex; also add `Disallow: /admin/` and `/account/` to robots.txt and an `X-Robots-Tag`
   route for them in vercel.json.

## API (store.js)
`S.auth.signup/login/logout/me/update` · `S.bookings.create/list/cancel/updateStatus/find/again` · `S.slots.available/why/free/nearest/nextFree`
· `S.blocks.create/remove/list` · `S.coupons.create/list/wallet/check/redeem/give` · `S.mail.send/listFor/markRead/offer/segment/setAuto/preview`
· `S.members.list/get/stats` · `S.loyalty.progress/points` · `S.sessions.board/checkIn/start/pause/resume/end/extend/move/markPaid/noShow/walkin/quote/summary/maxFit`
· `S.prices.get/set/quote/money` · `S.clock.ms/setSpeed/real` · `S.stats()` · `S.tick()` (scheduled emails) · `S.on(fn)` · `S.reset()`
· `S.staff.list/current/set/clear` · `S.audit(action, detail)` · `S.missed.log/summary`
· `S.owner.analytics/insights/customers/marketing/cashExpected/cashClose/setSetting/digest/sendDigest/priceOf`.

Missed demand is logged automatically: a tap on a full slot in the public picker (`missed.log({ kind: 'full' })`), an assistant
request for a full slot (`kind: 'assistant'`) and the desk's Turned away button (`kind: 'turnedaway'`). Cancellations, no-shows,
unpaid sessions and uncharged overtime come from the bookings. Insights are fixed rules over those numbers (see `insights()`):
quiet weekday afternoons, a full window that turns people away, repeat no-show numbers, uncharged overtime, a court used much
less than the others, members inactive 30+ days, sessions ended unpaid. Each card carries its evidence and an action.

Rules it enforces: no double booking (bookings + blocks + extensions), opening hours, the horizon, coupons (expiry, one-time vs
multi-use, belongs to a member), marketing only to opted-in members, extensions and moves re-checked against the next booking,
walk-ins never run into the next booking, one clock for every countdown (no drift), passwords as salted SHA-256 (SubtleCrypto,
JS fallback), never plain text.

## Honesty
Never invent prices, hours, coaches or rewards. Unknown prices go in `examplePrices` with `example: true`: admin shows a
dashed "Example prices" banner and the summary says the amounts use example prices. An assumed loyalty rule shows as
"Set by the club. Example used in this demo: ..." in admin and as an example on the member card and in emails.
Seeded people are generic first names, marked Demo.

## Going real (for the pitch)
Supabase (Postgres + auth + row-level security) replaces `read()/write()` and `auth.*`; Resend sends `ClubMail` output
unchanged from the club's verified domain; a scheduled function runs `tick()` (reminders, we-miss-you, birthdays);
the assistant's `respond()` becomes a call to the club's server, which calls the Claude API (claude-haiku-5-5) with the facts
and `slots.why / slots.nearest / bookings.create` as tools. Roughly $30–60 a month to run.

## QA
`padeljoy/render/qa-booking.mjs` runs the full loop from SPEC.md (signup + welcome email, picker, assistant with a taken slot,
Book again, PIN, board states, walk-in with payment gate and blocked extension, paid / no-show, block a slot, coupon + offer,
wallet + checkout, reward email, opted-out member) and `padeljoy/render/qa-owner.mjs` covers /owner (every tab, filters,
insight action, missed demand, staff log, cash close, phone and tablet). Copy both and point them at the new site.
