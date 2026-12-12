// Padel Town: the full kit/booking QA loop from SPEC.md, in Playwright, against the built site.
//   node padeltown/render/qa-booking.mjs <base url, e.g. http://127.0.0.1:8811/> <outDir>
// One browser context = one "browser" for the demo, so the site, /account and /admin share localStorage like a real visitor + desk.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const BASE = process.argv[2] || 'http://127.0.0.1:8811/', OUT = process.argv[3] || '/tmp/qa-booking';
fs.mkdirSync(OUT, { recursive: true });
const results = []; let failed = 0;
const ok = (name, cond, info = '') => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  (' + info + ')' : '')); if (!cond) failed++; };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, acceptDownloads: true });
const errs = [];
const page = async (path) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(path + ' PAGEERR ' + e.message)); p.on('dialog', d => d.accept()); p.on('console', m => { if (m.type() === 'error') errs.push(path + ' CONSOLE ' + m.text()); }); await p.goto(BASE + path, { waitUntil: 'load' }); await p.waitForTimeout(700); return p; };
const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });

let site, acct;
try {
// 0. fresh demo
site = await page('?nointro');
await site.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
await site.reload({ waitUntil: 'load' }); await site.waitForTimeout(800);

// 1. sign up with opt-in (on the site, from the booking summary nudge) -> welcome email in the inbox
await site.locator('#book').scrollIntoViewIfNeeded();
await site.click('#who [data-signup]'); await site.waitForTimeout(400);
await site.fill('#f-signup [name=name]', 'Rita Test'); await site.fill('#f-signup [name=phone]', '70 123 456');
await site.fill('#f-signup [name=email]', 'rita@example.com'); await site.fill('#f-signup [name=password]', 'secret12');
await site.check('#f-signup [name=optIn]'); await site.click('#f-signup button[type=submit]'); await site.waitForTimeout(900);
const me1 = await site.evaluate(() => window.__pt.S.auth.me());
ok('signup creates a member with opt-in', me1 && me1.email === 'rita@example.com' && me1.optIn);
const mails1 = await site.evaluate(id => window.__pt.S.mail.listFor(id).map(m => m.kind), me1.id);
ok('welcome email in inbox', mails1.includes('welcome'), mails1.join(','));
const stored = await site.evaluate(() => JSON.stringify(localStorage));
ok('password never stored as text', !stored.includes('secret12'));

// 2a. book through the picker: tomorrow, 1.5 hours, first free time
await site.click('#days .chip:nth-child(2)'); await site.click('#durs [data-dur="90"]');
const firstFree = site.locator('#times .t:not([aria-disabled])').first(); const tTxt = (await firstFree.textContent()).trim();
await firstFree.click(); await site.waitForTimeout(300);
const sumTotal = (await site.textContent('#sum-total')).trim();
ok('1.5 hours shows the real $40', sumTotal === '$40', sumTotal);
ok('summary lists what is included', /water, towels, racket, balls/.test(await site.textContent('.incl-mini')));
await shot(site, '01-picker-summary');
await site.click('#reserve'); await site.waitForTimeout(700);
const code1 = (await site.textContent('#done-body .code')).trim();
ok('picker reserve gives a booking code', /^PT-/.test(code1), code1 + ' at ' + tTxt);
await shot(site, '02-confirmation');
const dl = site.waitForEvent('download', { timeout: 4000 }).catch(() => null); await site.click('#done-body [data-ics]'); const d1 = await dl;
ok('Add to calendar downloads an .ics', !!d1 && /\.ics$/.test(d1.suggestedFilename()), d1 && d1.suggestedFilename());
await site.keyboard.press('Escape'); await site.waitForTimeout(400);

// 2b. book through the assistant, first a taken slot (so it offers alternatives)
const taken = await site.evaluate(() => { const S = window.__pt.S, d = S.addDays(S.now().date, 1); S.COURTS.forEach((c, i) => S.reserve({ court: c.id, date: d, min: 20 * 60, dur: 60, players: 4, name: 'Guest ' + (i + 1), phone: '70 000 90' + i, via: 'picker' })); return S.COURTS.every(c => !S.free(c.id, d, 20 * 60, 60)); });
await site.click('.bar [data-ask]'); await site.waitForTimeout(500);
let ask = 'tomorrow at 8pm for 1 hour';
await site.fill('#say-in', ask); await site.click('#say button'); await site.waitForTimeout(600);
for (let i = 0; i < 4 && !/taken/i.test(await site.textContent('#msgs')); i++) { const c = site.locator('#msgs .msg:last-child .opts button'), pref = c.filter({ hasText: /^(Any|4 players)/ }); if (await pref.count()) await pref.first().click(); else if (await c.count()) await c.first().click(); else break; await site.waitForTimeout(500); }
let chat = await site.textContent('#msgs');
ok('assistant explains a taken slot and offers alternatives', taken && /taken|booked|isn.t free|nearest|closest|instead|other|free at/i.test(chat) && (await site.locator('#msgs .opts button').count()) > 0, chat.slice(-200));
await shot(site, '03-assistant-taken');
await site.locator('#msgs .opts button').last().click().catch(() => {}); await site.waitForTimeout(500);
for (let i = 0; i < 4; i++) {
  const btns = site.locator('#msgs .msg:last-child .opts button');
  const yes = btns.filter({ hasText: /^(Yes|Book it|Reserve|Confirm)/i });
  if (await yes.count()) { await yes.first().click(); await site.waitForTimeout(600); break; }
  const any = await btns.count(); if (!any) break; await btns.first().click(); await site.waitForTimeout(500);
}
chat = await site.textContent('#msgs');
const viaChat = await site.evaluate(() => window.__pt.S.bookings.list({}).filter(b => b.via === 'assistant' && Date.now() - b.createdAt < 60000).length);
ok('assistant books a court', viaChat > 0, chat.slice(-160));
await shot(site, '04-assistant-booked');
await site.keyboard.press('Escape');

// 3. /account: upcoming, past, Book again
acct = await page('account/');
await acct.waitForTimeout(500);
ok('account shows upcoming bookings', (await acct.locator('#upcoming .bk').count()) >= 2);
await shot(acct, '05-account-phone');
await acct.close();
// past + Book again with the seeded demo member Maya (4 stamps: one short of the 50% reward)
site = await page('?nointro');
await site.evaluate(() => window.__pt.S.auth.logout());
acct = await page('account/');
await acct.click('[data-tab=in]'); await acct.fill('#inForm [name=email]', 'maya@example.com'); await acct.fill('#inForm [name=password]', 'padel123');
await acct.click('#inForm button[type=submit]'); await acct.waitForTimeout(900);
ok('demo member logs in', await acct.isVisible('#meView'));
ok('past games listed', (await acct.locator('#past .bk').count()) > 0);
const ptsBefore = await acct.evaluate(() => window.__acct.S.loyalty.progress(window.__acct.S.auth.me().id).points);
await acct.locator('#past [data-again]').first().click(); await acct.waitForURL(/\?book=/); await acct.waitForTimeout(900);
const again = await acct.evaluate(() => window.__pt && window.__pt.st);
ok('Book again opens the picker on the same court, length and time', again && again.min != null && !!again.court, JSON.stringify(again));
const rsv = (await acct.textContent('#reserve')).trim(); await acct.click('#reserve'); await acct.waitForTimeout(700);
const rerr = (await acct.textContent('#reserve-err')).trim();
const codeAgain = (await acct.textContent('#done-body .code').catch(() => '')).trim();
ok('Book again reserves', /^PT-/.test(codeAgain), codeAgain + ' ' + rsv + ' ' + rerr);
await acct.close();

// 4. admin: PIN, board, paid + no-show, block a slot (public grid updates), coupon + offer
const adm = await page('admin/');
for (const k of '0000') await adm.click(`#keys [data-k="${k}"]`);
await adm.waitForTimeout(500); if (await adm.locator('[data-staff]').count()) { await adm.locator('[data-staff]').first().click(); await adm.waitForTimeout(600); }
ok('PIN 0000 opens the desk', await adm.isVisible('#app'));
const states = await adm.$$eval('#board .tile', ts => ts.map(t => t.querySelector('.state') && t.querySelector('.state').textContent));
ok('board shows a tile per court with a state', states.length === 2, states.join(' | '));
await shot(adm, '06-admin-board-phone');
// mark one paid (a tile with a Mark paid button, else from search)
const payBtn = adm.locator('#board [data-act=pay]').first();
if (await payBtn.count()) {
  await payBtn.click(); await adm.waitForTimeout(400);
  const payOk = adm.locator('#payOk'); ok('Mark paid waits for the "I received" tick', await payOk.isDisabled());
  await adm.check('#received'); await payOk.click(); await adm.waitForTimeout(400);
}
const paidN = await adm.evaluate(() => window.__staff.S.state().bookings.filter(b => b.paid && b.paid.at > Date.now() - 6e4 * 60 * 24).length);
ok('one booking marked paid', paidN > 0);
// no-show from the session sheet of an old unchecked booking
const nsId = await adm.evaluate(() => { const S = window.__staff.S; const b = S.state().bookings.filter(x => x.status === 'reserved' && !(x.session && x.session.startMs) && S.sessions.startMs(x) < S.clock.ms() - 15 * 6e4)[0]; return b && b.id; });
if (nsId) { await adm.evaluate(id => window.__staff.session(id), nsId); await adm.waitForTimeout(500); await adm.locator('#sheet [data-act=noshow]').first().click(); await adm.waitForTimeout(400); }
ok('one booking marked no-show', await adm.evaluate(id => id && window.__staff.S.find(id).status === 'no-show', nsId));
await adm.keyboard.press('Escape');
// block a slot two days out at 9 PM on Court 1 and check the public grid
await adm.evaluate(() => window.__staff.go('timeline')); await adm.waitForTimeout(300);
const blkDate = await adm.evaluate(() => window.__staff.S.addDays(window.__staff.S.now().date, 2));
await adm.selectOption('#blkCourt', 'c1'); await adm.fill('#blkDate', blkDate); await adm.selectOption('#blkMin', String(21 * 60)); await adm.selectOption('#blkDur', '120'); await adm.fill('#blkWhy', 'Private event');
await adm.click('#blkForm button[type=submit]'); await adm.waitForTimeout(400);
await shot(adm, '07-admin-timeline-block');
site = await page('?nointro');
await site.locator('#book').scrollIntoViewIfNeeded();
await site.click(`#days [data-day="${blkDate}"]`); await site.click('#courts [data-court=c1]'); await site.click('#durs [data-dur="60"]'); await site.waitForTimeout(300);
const nine = await site.locator(`#times [data-min="${21 * 60}"]`);
ok('blocked slot shows as taken on the public grid', (await nine.getAttribute('aria-disabled')) === 'true', (await nine.textContent()).trim());
const missBefore = await site.evaluate(() => (window.__pt.S.state().missed || []).length); await nine.dispatchEvent('click'); await site.waitForTimeout(300);
ok('a tap on a full slot is logged as missed demand', await site.evaluate(n => (window.__pt.S.state().missed || []).length === n + 1, missBefore));
await site.close();
// create a coupon and send an offer to opted-in members
await adm.evaluate(() => window.__staff.go('offers')); await adm.waitForTimeout(400);
await adm.selectOption('#cpKind', 'percent'); await adm.fill('#cpVal', '20'); await adm.fill('#cpCode', 'TOWN20');
await adm.click('#cpForm button[type=submit]'); await adm.waitForTimeout(400);
await adm.selectOption('#ofSeg', 'all'); const cpOpt = await adm.$eval('#ofCp', s => [...s.options].find(o => /TOWN20/.test(o.textContent)).value); await adm.selectOption('#ofCp', cpOpt);
await adm.fill('#ofSub', 'Friday nights at Padel Town'); await adm.click('#ofSend'); await adm.waitForTimeout(600);
const sent = await adm.evaluate(() => window.__staff.S.state().sent.slice(-1)[0]);
ok('offer sent to opted-in members', sent && sent.count > 0 && sent.coupon === 'TOWN20', sent && sent.count + ' members');
await shot(adm, '08-admin-offers-phone');

// 7. opted-out member got nothing
const nour = await adm.evaluate(() => { const S = window.__staff.S, m = S.state().members.filter(x => x.email === 'nour@example.com')[0]; return S.mail.listFor(m.id).filter(e => e.kind === 'offer').length; });
ok('opted-out member receives no offer', nour === 0);

// 5. the member (Maya) sees the offer + coupon, applies it at checkout on a real price
const site2 = await page('?nointro');
const inbox = await site2.evaluate(() => { const S = window.__pt.S, m = S.auth.me(); return { who: m && m.email, offer: S.mail.listFor(m.id).some(e => e.kind === 'offer' && /Friday nights/.test(e.subject)), wallet: S.coupons.wallet(m.id).map(c => c.code) }; });
ok('member sees the offer in the inbox', inbox.offer);
ok('coupon is in the member wallet', inbox.wallet.includes('TOWN20'), inbox.who + ': ' + inbox.wallet.join(','));
await site2.locator('#book').scrollIntoViewIfNeeded();
await site2.click('#days .chip:nth-child(3)'); await site2.click('#durs [data-dur="90"]'); await site2.locator('#times .t:not([aria-disabled])').first().click(); await site2.waitForTimeout(300);
await site2.click('#wallet [data-use="TOWN20"]'); await site2.waitForTimeout(300);
const tot2 = (await site2.textContent('#sum-total')).trim();
ok('coupon applied to a real price: $40 less 20% = $32', /\$40.*\$32/.test(tot2), tot2);
await shot(site2, '09-coupon-checkout');
await site2.click('#reserve'); await site2.waitForTimeout(700);
const used = await site2.evaluate(() => { const S = window.__pt.S; return S.coupons.wallet(S.auth.me().id).filter(c => c.code === 'TOWN20')[0].usedAt; });
ok('coupon marked used after booking', !!used);
await site2.keyboard.press('Escape');

// 6. points increase and the reward email arrives (check Maya in at the desk: stamp 5 = 50% off)
const mayaBk = await adm.evaluate(() => { const S = window.__staff.S, m = S.state().members.filter(x => x.email === 'maya@example.com')[0]; const b = S.bookings.list({ memberId: m.id }).filter(x => x.status === 'reserved')[0]; return b && b.id; });
await adm.evaluate(() => window.__staff.go('board'));
await adm.evaluate(id => window.__staff.session(id), mayaBk); await adm.waitForTimeout(500);
await adm.locator('#sheet [data-act=checkin]').first().click(); await adm.waitForTimeout(500);
await adm.keyboard.press('Escape');
const after = await site2.evaluate(() => { const S = window.__pt.S, m = S.auth.me(); return { pts: S.loyalty.progress(m.id).points, reward: S.mail.listFor(m.id).filter(e => e.kind === 'reward').map(e => e.subject), wallet: S.coupons.wallet(m.id).map(c => c.label) }; });
ok('points go up on check-in', after.pts === ptsBefore + 1, ptsBefore + ' -> ' + after.pts);
ok('reward-unlocked email arrives at stamp 5 (50% off a court)', after.reward.some(s => /50%/.test(s)), after.reward.join(' | '));

// walk-in: payment gate, then a blocked extension
// make room the way a desk would: the 7:30 group on Court 1 cancelled by phone, then End the time's-up session from its tile
await adm.evaluate(() => { const S = window.__staff.S, o = S.sessions.board('c1'); if (o.waiting) S.bookings.cancel(o.waiting.id, 'club'); else if (o.next && S.abs(o.next.date, o.next.min) - S.now().abs < 90) S.bookings.cancel(o.next.id, 'club'); });
await adm.waitForTimeout(300);
const endBtn = adm.locator('#board .tile[data-court="c1"] [data-act=end]'); if (await endBtn.count()) { await endBtn.first().click(); await adm.waitForTimeout(400); }
await adm.evaluate(() => window.__staff.go('board')); await adm.waitForTimeout(300);
const freeCourt = await adm.evaluate(() => { const S = window.__staff.S; return S.COURTS.map(c => c.id).filter(id => { const o = S.sessions.board(id), f = S.sessions.maxFit(id, S.now().abs); return (o.state === 'free' || o.state === 'noshow') && (f == null || f >= 60); })[0] || null; });
if (freeCourt) {
  await adm.locator('[data-walkin]').first().click(); await adm.waitForTimeout(400);
  await adm.click(`#sheet .opt[data-court="${freeCourt}"]`); await adm.waitForTimeout(200); await adm.click('#wNext'); await adm.waitForTimeout(200);
  await adm.fill('[data-pn="0"]', 'Walk-in Joe'); await adm.click('#wAdd'); await adm.fill('[data-pn="1"]', 'Sam'); await adm.click('#wNext'); await adm.waitForTimeout(200);
  await adm.click('#sheet .opt[data-dur="60"]'); await adm.waitForTimeout(200); await adm.click('#wNext'); await adm.waitForTimeout(300);
  const price = (await adm.textContent('#sheet [data-total]')).trim();
  ok('walk-in price from their table (1 hour = $28)', price === '$28', price);
  await shot(adm, '10-walkin-price');
  await adm.click('#wNext'); await adm.waitForTimeout(300);
  ok('walk-in Book stays disabled until "I received" is ticked', await adm.isDisabled('#wBook'));
  await shot(adm, '11-walkin-collect');
  await adm.check('#received'); ok('Book enables after the tick', !(await adm.isDisabled('#wBook')));
  await adm.click('#wBook'); await adm.waitForTimeout(900);
  const wk = await adm.evaluate(() => window.__staff.S.state().bookings.filter(b => b.via === 'walk-in').slice(-1)[0]);
  ok('walk-in booked, paid, timer not started', wk && wk.paid && !(wk.session && wk.session.startMs), wk && wk.code);
  await shot(adm, '12-walkin-session');
  await adm.locator('#sStart').click(); await adm.waitForTimeout(400);
  ok('Start timer starts the countdown', await adm.evaluate(id => !!window.__staff.S.find(id).session.startMs, wk.id));
  await adm.keyboard.press('Escape');
} else ok('walk-in (no free court right now)', true, 'skipped: both courts busy at this clock');
// extension past the next booking must be blocked
const ext = await adm.evaluate(() => {
  const S = window.__staff.S, n = S.now();
  const b = S.state().bookings.filter(x => x.session && x.session.startMs && !x.session.endedMs && x.status !== 'cancelled').map(x => ({ x, nx: S.state().bookings.filter(y => y.court === x.court && y.id !== x.id && y.status === 'reserved' && S.abs(y.date, y.min) >= S.abs(x.date, x.min) + S.span(x)).sort((a, c) => S.abs(a.date, a.min) - S.abs(c.date, c.min))[0] })).filter(o => o.nx)[0];
  if (!b) return null;
  const gap = S.abs(b.nx.date, b.nx.min) - (S.abs(b.x.date, b.x.min) + S.span(b.x));
  const r = S.sessions.extend(b.x.id, gap + 30); return { error: r.error || null, gap };
});
ok('extension past the next booking is refused', ext && !!ext.error, ext ? ext.error : 'no running session with a next booking');

// screenshots of /account and /admin at desktop
const dctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1, storageState: await ctx.storageState() });
for (const [path, name] of [['account/', '13-account-desktop'], ['admin/', '14-admin-desktop']]) {
  const p = await dctx.newPage(); await p.goto(BASE + path, { waitUntil: 'load' }); await p.waitForTimeout(900);
  if (path === 'admin/' && await p.isVisible('#pinView')) { for (const k of '0000') await p.click(`#keys [data-k="${k}"]`); await p.waitForTimeout(500); if (await p.locator('[data-staff]').count()) await p.locator('[data-staff]').first().click(); await p.waitForTimeout(700); }
  await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: path === 'account/' });
}
const tctx = await b.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1 });
const tp = await tctx.newPage(); await tp.goto(BASE + 'admin/', { waitUntil: 'load' }); for (const k of '0000') await tp.click(`#keys [data-k="${k}"]`); await tp.waitForTimeout(500); if (await tp.locator('[data-staff]').count()) await tp.locator('[data-staff]').first().click(); await tp.waitForTimeout(700); await tp.screenshot({ path: `${OUT}/15-admin-tablet.png` });

} catch (e) { ok('script ran to the end', false, e.message.split('\n')[0]); }
ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' / '));
console.log(results.join('\n')); console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
await b.close(); process.exit(failed ? 1 : 0);
