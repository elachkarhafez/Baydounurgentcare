// /owner checks from kit/booking/SPEC.md: every tab, filters move the numbers, an insight prefills an offer, turned-away and
// full-slot searches land in Missed, staff actions are logged under the staff name, the cash-close difference is flagged.
// node padeljoy/render/qa-owner.mjs <baseUrl> <outDir>
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url); let pw; for (const t of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { pw = require(t); break; } catch {} }
const [BASE, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const NOW = '?now=2026-12-12T21:10';
const b = await pw.chromium.launch(); const ok = [], bad = [], errs = [];
const check = (c, m) => { (c ? ok : bad).push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(p.url().replace(/\?.*/, '') + ' ' + e.message)); p.on('dialog', d => d.accept()); return p; };
// staff signs in as Karim, checks someone in, logs a turned-away group
const A = await page(); await A.goto(BASE + 'admin/' + NOW); await A.waitForTimeout(400);
for (const k of '0000') await A.click(`[data-k="${k}"]`); await A.waitForTimeout(500);
check(await A.isVisible('#staffView'), 'staff pick their name after the PIN');
await A.click('[data-staff="Karim"]'); await A.waitForTimeout(800);
check((await A.textContent('#shiftName')) === 'Karim', 'header shows who is on shift');
await A.click('[data-away]'); await A.waitForTimeout(300); await A.click('#taOk'); await A.waitForTimeout(300);
const ali = await A.evaluate(() => { const X = __staff.S, b = X.state().bookings.find(x => x.name === 'Ali' && x.status === 'reserved'); X.sessions.checkIn(b.id); return b.code; });
// a visitor taps a full slot on the public grid
const P = await page(); await P.goto(BASE + '?nointro&now=2026-12-12T21:10'); await P.waitForTimeout(600);
await P.evaluate(() => __pj.preset({ court: 'indoor', date: PJ.now().date, min: 1290, dur: 90 })); await P.waitForTimeout(400);
await P.evaluate(() => { const s = document.querySelector('.slot[aria-disabled="true"]'); s && s.click(); }); await P.waitForTimeout(300);
// owner
const O = await page(); await O.goto(BASE + 'owner/' + NOW); await O.waitForTimeout(400);
check(await O.isVisible('text=Demo PIN:'), 'owner PIN hint shown');
for (const k of '0000') await O.click(`[data-k="${k}"]`); await O.waitForTimeout(900);
const rev30 = await O.textContent('.kpi b'); await O.screenshot({ path: OUT + '/owner-desk-overview.png', fullPage: true });
await O.selectOption('#range', '7'); await O.waitForTimeout(500); const rev7 = await O.textContent('.kpi b');
check(rev30 !== rev7, `range filter changes revenue (${rev30} for 30 days, ${rev7} for 7 days)`);
await O.selectOption('#range', '30'); await O.waitForTimeout(400);
for (const v of ['bookings', 'missed', 'improve', 'money', 'customers', 'marketing', 'settings', 'reports']) {
  await O.evaluate(v => __owner.go(v), v); await O.waitForTimeout(500); await O.screenshot({ path: `${OUT}/owner-desk-${v}.png`, fullPage: true });
  check((await O.textContent('main')).length > 200, 'tab renders: ' + v);
}
await O.evaluate(() => __owner.go('bookings')); await O.waitForTimeout(300);
const all = await O.textContent('#bCount'); await O.selectOption('[data-bf="via"]', 'walk-in'); await O.waitForTimeout(300); const walk = await O.textContent('#bCount');
check(all !== walk, `bookings filter works (${all} → ${walk} walk-ins)`);
const dl = O.waitForEvent('download'); await O.click('#csv'); const d = await dl; const csvPath = OUT + '/bookings.csv'; await d.saveAs(csvPath);
check(fs.readFileSync(csvPath, 'utf8').split('\n').length > 10, 'CSV export has rows');
await O.evaluate(() => __owner.go('missed')); await O.waitForTimeout(400);
const missedTxt = await O.textContent('main');
check(missedTxt.includes('Turned away at the desk') && missedTxt.includes('Karim'), 'turned-away group shows under Missed, logged by Karim');
check(missedTxt.includes('Searched a full slot'), 'full-slot search shows under Missed');
await O.evaluate(() => __owner.go('improve')); await O.waitForTimeout(400);
const cards = await O.$$eval('.icard h3', h => h.map(x => x.textContent)); console.log('  insights:', cards.join(' | '));
const offerBtn = await O.$('.icard button:has-text("Prefill the offer")');
check(!!offerBtn, 'an insight offers a prefilled offer');
if (offerBtn) { await offerBtn.click(); await O.waitForTimeout(600); check((await O.inputValue('#oSub')).length > 3 && (await O.inputValue('#oPct')) !== '', 'insight action opens Marketing with the offer filled in (' + await O.inputValue('#oSub') + ')'); await O.screenshot({ path: OUT + '/owner-desk-prefilled-offer.png' }); }
await O.evaluate(() => __owner.go('money')); await O.waitForTimeout(400);
await O.selectOption('#logStaff', 'Karim'); await O.waitForTimeout(300);
const log = await O.textContent('#logT'); check(log.includes('Checked in') && log.includes(ali) && log.includes('Turned away'), 'staff log shows Karim\'s check-in of ' + ali + ' and the turned-away group');
await O.selectOption('#cStaff', 'Karim'); const exp = await O.textContent('#cExp');
await A.evaluate(() => { const X = __staff.S, b = X.state().bookings.find(x => x.name === 'Rana' && x.session && !x.session.endedMs); X.sessions.markPaid(b.id, 'Cash', 45); });
await O.waitForTimeout(600); await O.evaluate(() => __owner.go('money')); await O.waitForTimeout(300); await O.selectOption('#cStaff', 'Karim');
const exp2 = await O.textContent('#cExp'); check(exp2 !== exp, `expected cash follows Karim's payments (${exp} → ${exp2})`);
await O.fill('#cCount', '40'); await O.click('#cClose'); await O.waitForTimeout(300);
check((await O.textContent('#cResult')).includes('short'), 'cash close flags the difference: ' + (await O.textContent('#cResult')).trim());
await O.screenshot({ path: OUT + '/owner-desk-cashclose.png' });
// responsive shots
for (const [w, h, tag] of [[390, 844, 'phone'], [820, 1180, 'tablet']]) {
  const c2 = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: true }); const p = await c2.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await p.goto(BASE + 'owner/' + NOW); await p.waitForTimeout(300); for (const k of '0000') await p.click(`[data-k="${k}"]`); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/owner-${tag}-overview.png` });
  for (const v of ['missed', 'improve', 'money']) { await p.evaluate(v => __owner.go(v), v); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/owner-${tag}-${v}.png` }); }
  check(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), tag + ' has no sideways scroll');
  await c2.close();
}
console.log('\n' + ok.length + ' passed, ' + bad.length + ' failed, page errors: ' + errs.length + (errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''));
await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
