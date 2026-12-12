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

## Update 12 Dec (user): staff dashboard, no admin login
- **No logins for staff in the demo.** Going to /admin shows a single PIN screen, and the PIN is **0000**. Show it as a hint on the screen ("Demo PIN: 0000"). There are no usernames or emails for staff. Customer accounts on the public site stay as specified above.
- **Research real staff and front-desk dashboards first** and take what works. Look at Playtomic Manager, CourtReserve, MATCHi, ClubSpark, Skedda, the Mindbody front desk, restaurant table and kitchen timers (OpenTable, Toast KDS) and PC-café session timers. List them in the report with what was taken from each.
- **Live court board (the default view): one tile per court, colour-coded by session state.**
  - **Green, playing:** more than 10 minutes left. A countdown ring or bar and the minutes left in large text.
  - **Amber, ending soon:** 10 minutes or less left, with a gentle pulse.
  - **Red, time's up:** past the end time. "TIME'S UP" is written across the top of the tile, with a timer counting up how far over they are (+3 min). It stays red until staff press End or Extend.
  - **Blue, up next:** the next booking starts within 30 minutes and hasn't checked in.
  - **Grey, free:** no booking now. Show when it's free until, and a "+ Walk-in" button.
  - **Purple, blocked:** maintenance or a private event.
  - **Dashed red, no-show:** the start time has passed by more than 15 minutes and nobody has checked in.
  - Each tile shows the name, players, booking code, paid/unpaid status and a note. Actions: Check in, Mark paid (cash/card/Whish), Extend +30 or +60 (only if the next slot is free, otherwise say who's next), End session, No-show, Move court.
  - Give every colour a label and an icon too, not colour alone, and put a legend on the screen.
- **Alerts so staff are told, not left to check:**
  - "Court 2 has 10 minutes left"
  - "Court 1 time's up, next group (Ali, 4 players) is waiting"
  - "New booking: tonight 1:00 AM, Outdoor"
  - "No-show? Court 1, 9:00 booking not checked in"
  - "Unpaid: session ended, not marked paid"
  These go into an alert feed with timestamps, plus a toast. A soft chime plays when sound is turned on. Browser notifications fire if staff allow them. Phones get vibration where it's supported.
- **Other views:**
  - Today timeline per court with a live "now" line.
  - Upcoming list.
  - Bookings search.
  - Members, Offers and Emails (as above).
  - End-of-day summary: hours played, sessions, cash collected by method, unpaid, no-shows.
  - Front-desk tablet mode: big tiles, nothing else.
  - Dark mode for the night shift. It switches automatically at night and has a manual toggle.
- **Must work well on phone, tablet and laptop.**
  - Phone: board tiles stacked, a bottom tab bar, and actions in a bottom sheet.
  - Tablet: a 2-column board that suits a front desk.
  - Laptop: the board, the alerts side panel and the timeline together.
  - Big tap targets.
- **The demo must look alive when opened.** Seed bookings relative to the current time, so the first view shows one court green, one amber or red, something up next and one no-show. Add a "Demo clock" control with real time, 10x and 60x speeds, so a pitch can show green turning amber then red in seconds. Label it as demo only.
- **Precision:** times come from one clock. Countdowns tick every second and use the real end time, so they never drift. Overtime counts up. Extensions and the move tool re-check for conflicts.

## Update 12 Dec (user): walk-in flow with price calculator
In /admin there's a big "+ Walk-in" button: one on the board header and one on every free court tile. It opens a step flow (a bottom sheet on phone, a centred panel on tablet and laptop):
1. **Court.** Preselected if opened from a tile. Shows how long it's free until.
2. **Players.** Add each player's name with "+ Add player" and remove with ×. Allow 1–4 or more (whatever the club allows). Phone number is optional for the first player, so they can be invited to sign up later.
3. **Time.** Pick a base duration (60 / 90 / 120 min, using the club's real options), plus "+ Extra time" in 30-minute steps. It must never run past the next booking: warn, and offer the maximum that fits.
4. **Extras.** Only the club's real ones (racket rental, balls) if they charge for them.
5. **Price.** Calculated live from the club's real price table: per court per hour, per duration and per player where the club charges that way. It applies the time-of-day discount if one exists (Padel House 50% Mon–Fri 9–2), any coupon or member code typed in, and extras. Show a clear breakdown and a big **Total**. Never invent prices. If a club's prices aren't public (PadelJoy), admin has a Prices settings page pre-filled with clearly labelled example numbers the club edits once. The calculator uses those.
6. **Confirm.** Press Confirm, then the screen shows "Total: $X. Collect payment", with the payment method (Cash / Card / Whish) and a checkbox "I received $X". The Book button stays disabled until it's ticked.
7. **Book.** Saves the session (marked paid, method, staff note) and goes straight to that court's live session screen. The timer does NOT start on its own. Show a big **Start timer** button ("Start now") plus "Start at…" for a set time, for example when they're still changing. Once started, the countdown runs and the tile follows the colour rules (green, then amber at 10 min, then red TIME'S UP).
8. **Running session controls.** Add time to a live session ("+30 min" recalculates the extra price, asks to confirm money received, then extends), pause in an emergency (logged), and End.

Online bookings use the same session screen. When they arrive, staff press Check in and then Start timer. Every money action goes into the end-of-day summary by method. Test the whole walk-in loop in Playwright, including extending past the next booking (it must be blocked) and the Book button staying disabled until payment is ticked.

## Update 12 Dec (user): owner dashboard (/owner)
The owner gets a separate dashboard at **/owner** with its own demo PIN, **1234** (shown as a hint). Staff use /admin (0000) and never see the owner's money and insight views. The owner can open the staff board from /owner. Research real owner and analytics dashboards for sports clubs and venues (Playtomic Manager reports, CourtReserve reports, Mindbody business dashboard, Toast and Square owner dashboards) and list what you took. Follow the dataviz skill for every chart.

- **Staff shift sign-in (no login).** At the /admin PIN screen, staff tap their name from a short list (editable in /owner) so every action is logged with who did it and when.
- **Overview:** date range (today, 7 days, 30 days, custom) and a branch filter (Padel House: all or per branch).
  - KPIs: revenue (by method: cash, card, Whish), bookings, court-hours played, occupancy %, average booking value, new members, no-show rate.
  - Each KPI has a change vs the previous period.
  - Revenue per day chart. Occupancy heatmap by weekday × hour (very useful for a 24/7 club).
  - Per-court and per-branch comparison.
- **All bookings:** a full searchable, filterable table (online / walk-in / assistant, status, paid, method, staff, court, branch). Export CSV.
- **Missed bookings (lost demand), tracked automatically:**
  - searches and assistant requests for a slot that was full (date, time, court, party size)
  - walk-ins turned away (staff tap "Turned away" on the board)
  - cancellations and late cancellations
  - no-shows
  - sessions ended unpaid
  - overtime not charged
  - Show the count and an estimated $ lost from the club's prices. Most-wanted full slots are shown as a heatmap.
- **What to improve:** insight cards worked out from the data by clear rules, never invented. Each card shows the evidence and an action button. Examples:
  - "Tue–Thu 2–5 PM averages 18% full → send a 30% off offer to regulars" opens a prefilled offer in Offers.
  - "Fri 8–11 PM is full and 12 requests were turned away this month → consider a peak price or longer hours."
  - "3 numbers caused 7 no-shows → require a deposit or block."
  - "140 overtime minutes weren't charged this week (≈ $93)."
  - "Court 2 is used 22% less than Court 1, check the court or lights."
  - "31 members haven't booked in 30 days → send We miss you."
- **Money and staff accountability:**
  - cash log by staff and shift
  - edits, voids and discounts given (who, why)
  - timers started late or paused
  - sessions ended without payment
  - an end-of-day close per shift with expected vs counted cash (staff type the counted cash; the difference is flagged)
- **Customers:** new vs returning, top customers, members at risk (inactive), loyalty rewards earned and redeemed (cost), Kids Academy and membership sign-ups.
- **Marketing:** offers sent, opens (demo), coupon redemptions, and revenue that came from coupons.
- **Settings (owner only):** prices, opening hours, courts and branches, staff names, loyalty rule, auto-emails on/off, alert thresholds.
- **Reports:** a daily digest email to the owner (preview in the demo inbox: yesterday's revenue, bookings, missed demand, top 3 insights), and a printable weekly report.
- **Demo data:** seed about 90 days of realistic history relative to today so charts and insights look real on first open. It's clearly labelled "Demo data", consistent with the club's real prices and hours (example prices where the club has none), with generic first names only. Reset demo restores it.
- **Responsive:**
  - Phone: KPI cards, swipeable charts, bottom tabs.
  - Tablet: two columns.
  - Laptop: the full grid.
  - Fast, nothing janky.

QA: Playwright through /owner:
- every tab
- filters change the numbers
- an insight's action opens the prefilled offer
- turned-away and full-slot searches show up under Missed bookings
- staff actions appear in the log with the staff name
- the cash-close difference is flagged

Screenshots on phone, tablet and laptop.

## Update 12 Dec (user): one PIN
/owner uses the same demo PIN as /admin: **0000**. Ignore any mention of 1234.
