// Full booking-system loop from kit/booking/SPEC.md, in Playwright. Clock pinned with ?now= so the run is repeatable.
// node padeljoy/render/qa-booking.mjs <baseUrl e.g. http://127.0.0.1:8765/padeljoy/> <outDir> [width height]
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url); let pw; for (const t of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { pw = require(t); break; } catch {} }
const [BASE, OUT, W = 390, H = 844] = process.argv.slice(2); const NOW = '2026-12-12T21:10', Q = '?nointro&now=' + NOW;
fs.mkdirSync(OUT, { recursive: true });
const b = await pw.chromium.launch();
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: +W < 800, hasTouch: +W < 900, acceptDownloads: true });
const errs = [], ok = [], bad = []; const tag = +W < 800 ? 'phone' : 'desk';
const check = (cond, msg) => { (cond ? ok : bad).push(msg); console.log((cond ? 'PASS ' : 'FAIL ') + msg); };
const shot = (p, n) => p.screenshot({ path: `${OUT}/${tag}-${n}.png` });
const page = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(p.url().replace(/\?.*/, '') + ' ' + e.message + ' @ ' + String(e.stack).split('\n').slice(1, 3).join(' '))); p.on('dialog', d => d.accept()); await p.addInitScript(() => { window.open = u => { window.__opened = u; return {}; }; }); return p; };

// 1. sign up with opt-in on /account, welcome email lands
const A = await page();
await A.goto(BASE + 'account/' + Q); await A.waitForTimeout(500);
await A.fill('#upForm [name=name]', 'Rana'); await A.fill('#upForm [name=phone]', '71 234 567'); await A.fill('#upForm [name=email]', 'rana@test.demo'); await A.fill('#upForm [name=password]', 'padel123');
await A.click('#upForm button[type=submit]'); await A.waitForTimeout(800);
check(await A.isVisible('#meView'), 'signup shows the member area');
check((await A.textContent('#mails')).includes('Welcome'), 'welcome email in the inbox');
await shot(A, '01-account-new');

// 2. book through the picker as the member
const P = await page();
await P.goto(BASE + Q); await P.waitForTimeout(700);
await P.locator('#book').scrollIntoViewIfNeeded();
await P.click('input[name=court][value=outdoor] + .cp-in'); await P.waitForTimeout(900);
await P.click('.slot[data-m="1410"]'); await P.click('#next'); await P.waitForTimeout(600);
check((await P.inputValue('#fName')) === 'Rana', 'signed-in member name is filled in');
await P.click('#next'); await P.waitForTimeout(600); await P.click('#next'); await P.waitForTimeout(1200);
const code1 = (await P.textContent('#doneCode')).trim(); check(/^PJ-/.test(code1), 'picker booking made ' + code1);
check(await P.isVisible('#doneMail'), 'confirmation points to the inbox');
await shot(P, '02-picker-done');

// 3. assistant, with a taken slot and alternatives
await P.click('#again'); await P.evaluate(() => __pj.openChat()); await P.waitForTimeout(500);
const say = async t => { await P.fill('#chatText', t); await P.press('#chatText', 'Enter'); await P.waitForTimeout(1300); };
await say('indoor tomorrow at 1am for 4 people'); await say('90 min');
const alts = await P.$$eval('#chatChips button', x => x.map(y => y.textContent));
check(alts.length >= 2 && /taken/.test((await P.$$eval('.msg.bot', m => m.map(x => x.textContent))).slice(-1)[0]), 'assistant says taken and offers ' + alts.slice(0, 3).join(' / '));
await shot(P, '03-chat-alternatives');
await P.click('#chatChips button >> nth=0'); await P.waitForTimeout(1500);
const lastBot = (await P.$$eval('.msg.bot', m => m.map(x => x.textContent))).slice(-2).join(' ');
check(/your account/.test(lastBot), 'assistant uses the member account');
await say('yes'); await P.waitForTimeout(2600);
const code2 = (await P.textContent('#doneCode')).trim(); check(code2 !== code1 && /^PJ-/.test(code2), 'assistant booking made ' + code2);

// 4. upcoming/past + Book again (demo member Lea, who has history)
await A.reload(); await A.waitForTimeout(600);
const upTxt = await A.textContent('#upcoming'); check(upTxt.includes(code1) && upTxt.includes(code2), 'both bookings in Upcoming');
await A.click('#out'); await A.click('[data-tab=in]'); await A.click('#inForm button[type=submit]'); await A.waitForTimeout(900);
check((await A.textContent('#hi')).includes('Lea'), 'demo member signs in');
check((await A.$$('#past .bk')).length > 0, 'past games listed');
await shot(A, '04-account-lea');
await Promise.all([A.waitForNavigation(), A.click('#past [data-again] >> nth=0')]); await A.waitForTimeout(600);
await A.evaluate(() => window.__intro && !window.__intro.done && window.__intro.finish()); await A.waitForTimeout(600);
const pre = await A.evaluate(() => ({ step: __pj.B.step, court: __pj.B.court, min: __pj.B.min }));
check(pre.step === 1 && pre.min != null, 'Book again opens the picker on the same court and time (' + pre.court + ' ' + pre.min + ')');
await A.click('#next'); await A.waitForTimeout(500); await A.click('#next'); await A.waitForTimeout(500); await A.click('#next'); await A.waitForTimeout(1200);
const code3 = (await A.textContent('#doneCode')).trim(); check(/^PJ-/.test(code3), 'Lea rebooked ' + code3);

// 5. staff: PIN, board, paid / no-show, block, walk-in, extension blocked
const S = await page();
await S.goto(BASE + 'admin/' + Q.replace('nointro&', '')); await S.waitForTimeout(500);
check(await S.isVisible('text=Demo PIN: 0000'), 'PIN hint shown');
for (const k of '0000') await S.click(`[data-k="${k}"]`); await S.waitForTimeout(1500);
check(await S.isVisible('#staffView'), 'staff pick their name after the PIN');
await S.click('[data-staff="Nadine"]'); await S.waitForTimeout(800);
check(await S.isVisible('.tile[data-court=indoor]'), 'board visible once Nadine is on shift');
const states = await S.$$eval('.tile', t => t.map(x => x.dataset.s)); check(states.includes('over') && states.includes('playing'), 'board alive: ' + states.join(','));
check((await S.$$('.alert')).length >= 2, 'alerts feed has items');
await shot(S, '05-board');
const st = await S.evaluate(([c1, c2]) => { const X = __staff.S; return [X.find(c1).id, X.find(c2).id]; }, [code1, code2]);
await S.evaluate(id => __staff.session(id), st[0]); await S.waitForTimeout(500); await shot(S, '06-session');
await S.click('#sessBody [data-act=pay]'); await S.waitForTimeout(500);
check(await S.isDisabled('#payOk'), 'Mark paid stays disabled until money is ticked');
await S.check('#received'); await S.click('#payOk'); await S.waitForTimeout(500);
check(await S.evaluate(c => !!__staff.S.find(c).paid, code1), code1 + ' marked paid');
await S.evaluate(id => __staff.S.sessions.noShow(id), st[1]); check(await S.evaluate(c => __staff.S.find(c).status === 'no-show', code2), code2 + ' marked no-show');
// reward: Lea's rebooking paid -> 10th point -> reward email
await S.evaluate(c => __staff.S.sessions.markPaid(__staff.S.find(c).id, 'Cash'), code3); await S.waitForTimeout(300);
const lea = await S.evaluate(() => { const X = __staff.S, m = X.state().members.find(x => x.name === 'Lea'); return { pts: X.loyalty.points(m.id), mails: X.mail.listFor(m.id).map(e => e.kind) }; });
check(lea.pts >= 10 && lea.mails.includes('reward'), 'Lea hits ' + lea.pts + ' points and gets the reward email');
// block a slot, public grid updates live
await S.evaluate(() => __staff.go('board'));
await S.evaluate(() => { const X = __staff.S; X.blocks.create({ court: 'outdoor', date: X.addDays(X.now().date, 1), min: 1020, dur: 60, reason: 'Private event' }); });
await P.evaluate(() => __pj.preset({ court: 'outdoor', date: PJ.addDays(PJ.now().date, 1), min: 960, dur: 60 })); await P.waitForTimeout(500);
check((await P.getAttribute('.slot[data-m="1020"]', 'data-s')) === 'blocked', 'blocked slot shows on the public grid');
// walk-in: end Sami's outdoor session first so the court is free until Nour at 10:30 PM
await S.evaluate(() => { const X = __staff.S, b = X.state().bookings.find(x => x.name === 'Sami' && x.session && !x.session.endedMs); X.sessions.markPaid(b.id, 'Card'); X.sessions.end(b.id); });
await S.waitForTimeout(1200);
console.log('  tiles now', await S.$$eval('.tile', t => t.map(x => x.dataset.court + ':' + x.dataset.s).join(' ')), await S.evaluate(() => document.getElementById('sheet').className));
await S.evaluate(() => { const x = document.querySelector('#sheet [data-x]'); x && x.click(); }); await S.waitForTimeout(400);
await S.click('.tile[data-court=outdoor] [data-act=walkin]'); await S.waitForTimeout(500);
await S.fill('[data-pn="0"]', 'Walk-in Joe'); await S.click('#wAdd'); await S.fill('[data-pn="1"]', 'Rami'); await S.click('#wNext'); await S.waitForTimeout(300);
await S.click('[data-dur="60"]'); await S.waitForTimeout(200);
check(await S.isDisabled('#wMore'), 'extra time blocked: it would run into the next booking');
await shot(S, '07-walkin-time');
await S.click('#wNext'); await S.waitForTimeout(300); await shot(S, '08-walkin-price');
const total = await S.textContent('[data-total]'); check(/\$\d/.test(total), 'price total ' + total);
await S.click('#wNext'); await S.waitForTimeout(300);
check(await S.isDisabled('#wBook'), 'Book disabled until payment is ticked');
await S.click('[data-method=Card]'); await S.check('#received'); check(!(await S.isDisabled('#wBook')), 'Book enabled after ticking');
await shot(S, '09-walkin-collect');
await S.click('#wBook'); await S.waitForTimeout(900);
check(await S.isVisible('#sStart'), 'session screen waits for Start timer');
await S.click('#sStart'); await S.waitForTimeout(600); await shot(S, '10-session-running');
await S.click('#sessBody [data-act=ext30]'); await S.waitForTimeout(500);
check((await S.textContent('#sheet')).includes('Nour'), 'extension past the next booking is refused (names Nour)');
await shot(S, '11-extend-blocked');
await S.click('#sheet [data-x]'); await S.waitForTimeout(400);
// coupon + offer to opted-in members
await S.evaluate(() => __staff.go('offers')); await S.waitForTimeout(400);
await S.fill('#cpCode', 'LATE20'); await S.selectOption('#cpMulti', '0'); await S.click('#cpForm button[type=submit]'); await S.waitForTimeout(400);
await S.selectOption('#ofCp', { label: 'LATE20 (20% off)' }); await S.waitForTimeout(300);
await shot(S, '12-offer-preview');
await S.click('#ofSend'); await S.waitForTimeout(600);
const sent = await S.evaluate(() => { const X = __staff.S, m = n => X.state().members.find(x => x.name === n); return { rana: X.mail.listFor(m('Rana').id).some(e => e.kind === 'offer'), omar: X.mail.listFor(m('Omar').id).some(e => e.kind === 'offer') }; });
check(sent.rana, 'opted-in member got the offer'); check(!sent.omar, 'opted-out member got no offer');
await S.evaluate(() => __staff.go('summary')); await S.waitForTimeout(400); await shot(S, '13-summary');
await S.evaluate(() => __staff.go('members')); await S.waitForTimeout(400); await shot(S, '14-members');

// 6. member sees offer + coupon, applies it at checkout
await A.goto(BASE + 'account/' + Q); await A.waitForTimeout(400);
await A.click('#out'); await A.click('[data-tab=in]'); await A.fill('#inForm [name=email]', 'rana@test.demo'); await A.fill('#inForm [name=password]', 'padel123'); await A.click('#inForm button[type=submit]'); await A.waitForTimeout(800);
check((await A.textContent('#mails')).includes('Late-night courts are wide open'), 'offer in Rana\'s inbox'); check((await A.textContent('#wallet')).includes('LATE20'), 'LATE20 in Rana\'s wallet');
await A.click('#mails .mail >> nth=0'); await A.waitForTimeout(500); await shot(A, '15-inbox-offer');
await Promise.all([A.waitForNavigation(), A.click('#wallet a.btn')]); await A.waitForTimeout(600);
await A.evaluate(() => window.__intro && !window.__intro.done && window.__intro.finish()); await A.waitForTimeout(600);
await A.click('input[name=court][value=indoor] + .cp-in'); await A.waitForTimeout(900);
await A.evaluate(() => { __pj.B.date = PJ.addDays(PJ.now().date, 2); }); await A.click('#dates label >> nth=2'); await A.waitForTimeout(400);
await A.click('[data-band=evening]'); await A.waitForTimeout(300); await A.click('.slot[data-s=free] >> nth=0'); await A.click('#next'); await A.waitForTimeout(500); await A.click('#next'); await A.waitForTimeout(500);
check((await A.textContent('#review')).includes('LATE20'), 'coupon carried to checkout');
await shot(A, '16-checkout-coupon');
await A.click('#next'); await A.waitForTimeout(1200);
const code4 = (await A.textContent('#doneCode')).trim();
check(await A.evaluate(c => PJ.find(c).coupon === 'LATE20' && PJ.coupons.wallet(PJ.auth.me().id).find(x => x.code === 'LATE20').usedAt, code4), 'booking ' + code4 + ' carries LATE20 and the coupon is used');
check(await S.evaluate(() => __staff.S.stats().redemptions >= 1), 'admin counts the redemption');

// 7. live: the staff board saw the new bookings
check((await S.evaluate(() => __staff.feed().filter(a => a.kind === 'new').length)) >= 1, 'new-booking alerts reached the front desk');
await S.evaluate(() => __staff.go('board')); await S.waitForTimeout(500); await shot(S, '17-board-after');
console.log('\n' + ok.length + ' passed, ' + bad.length + ' failed, page errors: ' + errs.length + (errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''));
await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
