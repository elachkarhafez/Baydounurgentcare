# Club booking + member accounts system (padel / sports clubs)

The user asked for this on 12 Dec 2026, for PadelJoy first and then Padel House and Padel Town. It is a pitch demo with no backend. Every part must work for real inside one browser and must be easy to move onto a real backend later.

Reference: study Padel Lab's (@padellab.lb, Dekwaneh) own website and its booking flow (their IG has a "Playtomic" highlight, so look at their Playtomic club page too), and Playtomic itself. Learn the flow. Don't copy their layout or assets.

## Customer side (public site)
1. **Book a court.** Pick the branch (if the club has several), the court (indoor/outdoor), the date strip, a time grid over the club's real opening hours, the duration and the players. Show the price only if it's public. Optionally apply a coupon. Press Reserve. This creates the booking with status "Reserved, pay at the club", gives a booking code, shows the confirmation animation and offers "Add to calendar" (.ics).
2. **Create an account / log in.** Name, email, phone and password, plus a marketing opt-in checkbox ("Send me offers, rewards and tournament news"). The site remembers the logged-in member (session). Offer "Continue as guest" too, but nudge people to sign up ("Save your bookings, get rewards").
3. **Member area (/account).**
   - Upcoming bookings, with cancel and add-to-calendar.
   - Past bookings, with "Book again" (same court, duration and players; next available same time).
   - Rewards: a points or stamp card, for example "every 10 bookings = 1 free hour". If the club has a real loyalty card (Padel Town does), use their real rule.
   - Coupons wallet, with apply at checkout.
   - Inbox: the emails this member received.
   - Profile and email preferences (opt out).
4. **Booking assistant (chat).** It books in plain language for logged-in members or guests, finds the nearest free slot, uses the member's saved name and phone, and can apply the member's coupon. Keep a clean `respond()` seam for a real model later (Claude, claude-haiku-5-5, called server-side).

## Club side (/admin, demo login shown on the login screen)
- A timeline per court (and per branch). New bookings appear live. Each booking can be set to Paid at club, Checked in, No-show or Cancel. There is a block-slot tool.
- Members list with search, number of bookings, last visit, points, opt-in status and no-show count.
- **Offers and emails.** Create a coupon (percent or fixed amount, or a free hour; expiry date; one-time or multi-use), or compose an offer or announcement. Send it to all opted-in members or to a segment: new members, regulars (5 or more bookings), inactive for 30 days, or academy parents. You see a live email preview before sending. Sending drops the email into each recipient's Inbox, and the coupon into their wallet.
- **Automatic emails**, each a designed HTML email in the club's brand. Each can be switched on or off in admin.
  - Welcome email on signup, with a welcome coupon if the club wants one.
  - Booking confirmation.
  - Reminder the day before.
  - "Reward unlocked" when the points threshold is hit.
  - "We miss you" after 30 days without a visit.
  - Birthday offer, if a birthday was given.
- Stats: bookings today and this week, court-hour occupancy, new members, offer redemptions.

## Data and honesty
- Use one storage module (localStorage under one key, wrapped in try/catch with an in-memory fallback) and storage events, so /admin and the site update live across tabs.
- Passwords in the demo are hashed with SubtleCrypto (SHA-256 + salt) and never stored as plain text. Label the demo clearly.
- Seed only obviously demo data (generic first names). Admin has a Reset demo button. /admin and /account carry robots noindex.
- Emails are not really sent in the demo. They land in the member Inbox view, labelled "Demo inbox: in the live version this goes to your email". Build every email as a real HTML template (table layout, inline styles) so it can be sent through Resend or Postmark later without changes.
- Never invent prices, hours, coaches or rewards. Use the club's real ones, and flag anything assumed.
- Write the data layer as one module with a small API: `auth.signup/login/logout/me`, `bookings.create/list/cancel/updateStatus`, `slots.available`, `coupons.create/redeem`, `mail.send/listFor`, `members.list`. Swapping localStorage for Supabase later should then touch only that file.

## Real version (for the pitch, not built in the demo)
- Supabase (database, auth, row-level security) for bookings and members.
- Resend for email, with the club's domain verified.
- Serverless functions for the AI assistant and scheduled emails (reminders, we-miss-you).
- Optional WhatsApp or SMS reminders.
- Running cost is roughly $30–60 a month.

## QA
In Playwright, run the whole loop:
1. Sign up with opt-in and check the welcome email is in the inbox.
2. Book through the picker, then book through the assistant (including a taken slot, so it offers alternatives).
3. Check upcoming and past bookings, and Book again.
4. Admin logs in, sees the bookings, marks one paid and one no-show, blocks a slot (check the public grid updates), creates a coupon and sends an offer to opted-in members.
5. Check the member sees the offer in the inbox and the coupon in the wallet, then applies it at checkout.
6. Points increase and the reward-unlocked email arrives.
7. An opted-out member receives no offer.

Take phone and desktop screenshots of /account and /admin.
