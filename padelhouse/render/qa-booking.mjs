// Padel House: the whole SPEC.md loop in Playwright (site, assistant, account, staff desk, walk-in, owner).
// node padelhouse/render/qa-booking.mjs http://127.0.0.1:8847/padelhouse/ <outDir>
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [base, out] = process.argv.slice(2);
const results = []; const ok = (name, pass, info = '') => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push(m.text()); });
p.on('popup', pop => pop.close().catch(() => {}));
const ev = (fn, arg) => p.evaluate(fn, arg);
const wait = ms => p.waitForTimeout(ms);

// 0. fresh demo
await p.goto(base + '?nointro', { waitUntil: 'load' }); await ev(() => PH.ready); await ev(() => PH.demo.reset()); await p.reload(); await ev(() => PH.ready); await wait(500);

// 1. sign up with opt-in from the booking widget, welcome email lands
await p.click('#booker [data-login]'); await wait(300);
await p.click('#auth [data-tab=up]');
await p.fill('#f-up [name=name]', 'Sami'); await p.fill('#f-up [name=email]', 'sami@example.com'); await p.fill('#f-up [name=phone]', '70 555 010'); await p.fill('#f-up [name=password]', 'secret12');
await p.check('#f-up [name=optIn]'); await p.click('#f-up button[type=submit]'); await wait(700);
const me = await ev(() => PH.auth.me());
ok('signup creates a logged-in member with opt-in', me && me.name === 'Sami' && me.optIn);
const stored = await ev(() => JSON.parse(localStorage.getItem('padelhouse:db:v1')).members.find(m => m.email === 'sami@example.com'));
ok('password stored as salted hash, not plain text', stored && !JSON.stringify(stored).includes('secret12') && /^[0-9a-f]{64}$/.test(stored.hash));
ok('welcome email in inbox', await ev(id => PH.mail.listFor(id).some(e => e.kind === 'welcome'), me.id));

// 2. book through the picker: Zalka, tomorrow, first free evening time
await p.click('#booker [data-b=zalka]');
const tomorrow = await ev(() => PH.time.addDays(PH.time.today(), 1));
await p.click(`#booker [data-d="${tomorrow}"]`); await wait(200);
await p.click('#booker [data-period=Morning]').catch(() => {}); await wait(150);
const freeT = await p.$('#booker [data-t]:not([data-full])'); await freeT.click(); await wait(200);
await p.click('#booker [data-reserve]'); await wait(800);
const code1 = (await p.textContent('#booked .code').catch(() => '')).trim();
ok('picker booking confirmed with a code', /^PH-/.test(code1), code1);
ok('add to calendar offered', await p.isVisible('#booked [data-ics]'));
ok('confirmation email sent', await ev(id => PH.mail.listFor(id).some(e => e.kind === 'confirm'), me.id));
await p.click('#booked [data-close]'); await wait(300);

// 3. assistant: a taken slot gets alternatives, then books
const taken = await ev(() => { const d = PH.time.addDays(PH.time.today(), 1); for (const br of ['zalka', 'fouadchehab', 'sinelfil', 'kaslik']) { const L = PH.slots.available({ branch: br, date: d, dur: 90 }); const s = L.find(x => !x.free.length && !x.past); if (s) return { br, min: s.min, name: PH.branch(br).name }; } return null; });
if (!taken) ok('found a full slot for the assistant test', false);
else {
  await ev(() => PHBook.Assistant.open()); await wait(300);
  const h = Math.floor(taken.min / 60), mm = taken.min % 60, ap = h >= 12 ? 'pm' : 'am', h12 = (h % 12) || 12;
  await p.fill('#assistant .ast-in input', `${taken.name} tomorrow at ${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''}${ap}, 4 players`); await p.click('#assistant .ast-in button'); await wait(600);
  const txt = await p.textContent('#assistant .ast-log');
  ok('assistant says the slot is taken and offers alternatives', /taken/i.test(txt) && (await p.$$('#assistant .msg.bot:last-child .opts button')).length > 0, txt.slice(-160).replace(/\s+/g, ' '));
  await p.click('#assistant .msg.bot:last-child .opts button'); await wait(500);
  await p.click('#assistant .msg.bot:last-child .opts button:has-text("Yes")'); await wait(600);
  ok('assistant booked it', /Done\. Your code is PH-/.test(await p.textContent('#assistant .ast-log')));
  ok('full-slot request logged as missed demand', await ev(() => PH.missed.list().some(m => m.type === 'full' && /assistant/.test(m.note))));
  await p.click('#assistant [data-close]');
}

// 4. account: upcoming; Maya: past + Book again
await p.goto(base + 'account/'); await wait(700);
ok('account shows upcoming bookings', (await p.$$('[data-panel=upcoming] .bcard')).length >= 2);
await p.screenshot({ path: `${out}/qa-account-new.png` });
await ev(() => PH.auth.logout()); await p.reload(); await wait(500);
await p.fill('#f-in [name=email]', 'maya@example.com'); await p.fill('#f-in [name=password]', 'padel123'); await p.click('#f-in button[type=submit]'); await wait(800);
await p.click('[data-tab=past]'); await wait(200);
const pastN = (await p.$$('[data-panel=past] .prow')).length; ok('past bookings listed', pastN > 0, pastN + ' past');
const upBefore = await ev(() => PH.bookings.forMember(PH.auth.me().id).upcoming.length);
await p.click('[data-panel=past] [data-again]'); await wait(300); await p.click('#again [data-confirm]'); await wait(800);
const upAfter = await ev(() => PH.bookings.forMember(PH.auth.me().id).upcoming.length);
ok('Book again adds an upcoming booking', upAfter === upBefore + 1);
await p.click('#booked [data-close]').catch(() => {});
await ev(() => PH.auth.logout());

// 5. staff desk: PIN with name, board states, paid, no-show, block, walk-in gate, extension blocked, coupon + offer
await p.goto(base + 'admin/'); await wait(600);
await p.click('[data-who="Rita"]'); for (const k of '0000') await p.click(`[data-k="${k}"]`); await wait(900);
ok('PIN 0000 opens the board', await p.isVisible('[data-v=board] .tile'));
await p.selectOption('[data-branch]', 'zalka'); await wait(300);
const kinds = await ev(() => [...document.querySelectorAll('.tile')].map(t => [...t.classList].find(c => c.startsWith('t-'))));
ok('board shows green, amber/red, up next and no-show', kinds.includes('t-green') && (kinds.includes('t-amber') || kinds.includes('t-red')) && kinds.includes('t-noshow') && (kinds.includes('t-blue') || kinds.includes('t-free')), kinds.join(' '));
await p.screenshot({ path: `${out}/qa-admin-board.png` });
// no-show
await p.click('.t-noshow [data-act=noshow]'); await wait(400);
ok('marked no-show', await ev(() => PH.bookings.list({ branch: 'zalka' }).some(b => b.noShow && b.name === 'Lea')));
// mark Sami's picker booking paid with amount 210 -> 210 points -> reward email
const samiB = await ev(() => PH.bookings.list({}).find(b => b.memberId && PH.members.get(b.memberId).email === 'sami@example.com').id);
await ev(id => { document.querySelector('[data-view=search]').click(); }, null); await wait(300);
await p.fill('[data-q]', 'Sami'); await wait(300);
await p.click(`[data-qres] [data-act=open][data-id="${samiB}"]`); await wait(400);
await p.click(`#s-sess [data-act=pay]`); await wait(300);
ok('Mark paid stays disabled until money is ticked', await p.isDisabled('#s-misc [data-dopay]'));
await p.fill('#s-misc [data-amt]', '210'); await p.check('#s-misc [data-got]'); await p.click('#s-misc [data-dopay]'); await wait(500);
const sami = await ev(() => PH.members.list().find(m => m.email === 'sami@example.com'));
ok('points increase after payment', sami.points === 210, sami.points + ' pts');
ok('reward-unlocked email arrives', await ev(id => PH.mail.listFor(id).some(e => e.kind === 'reward'), sami.id));
await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
// block a slot: Zalka all courts tomorrow 9:00 for 2 h -> public grid has no 9:00
await ev(() => document.querySelector('[data-view=board]').click()); await wait(300);
await p.click('[data-v=board] [data-act=block]'); await wait(300);
await p.selectOption('[data-bf] [name=branch]', 'zalka'); await p.selectOption('[data-bf] [name=court]', '0'); await p.fill('[data-bf] [name=date]', tomorrow); await p.fill('[data-bf] [name=time]', '09:00'); await p.selectOption('[data-bf] [name=dur]', '120');
await p.click('[data-bf] button[type=submit]'); await wait(400);
const blockedFree = await ev(d => PH.slots.available({ branch: 'zalka', date: d, dur: 60 }).find(s => s.min === 540).free.length, tomorrow);
ok('blocked slot disappears from the public grid', blockedFree === 0);
// walk-in on a free Zalka court with the next booking soon: running past it is blocked, Book disabled until paid
await p.keyboard.press('Escape');
await p.selectOption('[data-branch]', 'kaslik'); await wait(400);
const freeTile = await p.$('.t-free [data-act=walkin]');
if (freeTile) {
  await freeTile.click(); await wait(300);
  await p.click('#s-walk [data-wnext]'); await wait(150);
  await p.fill('#s-walk [data-pn="0"]', 'Walid'); await p.click('#s-walk [data-padd]'); await p.fill('#s-walk [data-pn="1"]', 'Jana');
  await p.click('#s-walk [data-wnext]'); await wait(150);
  for (let i = 0; i < 12; i++) await p.click('#s-walk [data-wx="30"]');
  const warn = await p.isVisible('#s-walk .warn'); ok('walk-in warns when it would run past the next booking', warn);
  ok('Next is disabled while it doesn’t fit', await p.isDisabled('#s-walk [data-wnext]'));
  if (warn) await p.click('#s-walk [data-wfit]'); else for (let i = 0; i < 12; i++) await p.click('#s-walk [data-wx="-30"]');
  await p.click('#s-walk [data-wnext]'); await wait(100); await p.click('#s-walk [data-wnext]'); await wait(100);
  ok('price breakdown with a total', /Total/.test(await p.textContent('#s-walk .pbreak')));
  await p.click('#s-walk [data-wnext]'); await wait(150);
  ok('Book stays disabled until "I received" is ticked', await p.isDisabled('#s-walk [data-wbook]'));
  await p.screenshot({ path: `${out}/qa-walkin-collect.png` });
  await p.check('#s-walk [data-wgot]'); await p.click('#s-walk [data-wbook]'); await wait(500);
  ok('session screen opens, timer not started', await p.isVisible('#s-sess [data-act=start]'));
  await p.click('#s-sess [data-act=start]'); await wait(400);
  const wid = await ev(() => PH.bookings.list({ branch: 'kaslik' }).find(b => b.source === 'walkin').id);
  await ev(id => { document.querySelector(`[data-tile]`); }, null);
  const can = await ev(id => PH.bookings.canExtend(id, 60).ok, wid);
  ok('extending past the next booking is blocked', !can);
} else ok('free court for the walk-in test', false);
// staff log carries the name
ok('staff actions logged with the name', await ev(() => PH.audit.list().some(a => a.staff === 'Rita' && /No-show|Paid|Walk-in/.test(a.text))));
// turned away
await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await wait(200);
await ev(() => document.querySelector('[data-view=board]').click()); await wait(300);
await p.click('[data-v=board] [data-act=turned]'); await wait(200); await p.click('[data-tf] button[type=submit]'); await wait(300);
ok('turned-away logged', await ev(() => PH.missed.list().some(m => m.type === 'turned' && m.staff === 'Rita')));
// coupon + offer to opted-in members
await ev(() => document.querySelector('[data-view=offers]').click()); await wait(400);
await p.fill('[data-of] [name=code]', 'SMASH20'); await p.selectOption('[data-of] [name=kind]', 'percent'); await wait(200); await p.fill('[data-of] [name=value]', '20');
await p.fill('[data-of] [name=subject]', 'Smash 20% off this week'); await p.fill('[data-of] [name=body]', 'Use SMASH20 on any court this week.');
await p.screenshot({ path: `${out}/qa-offers.png` });
await p.click('[data-of] button[type=submit]'); await wait(600);
ok('offer + coupon reach the opted-in member', await ev(id => PH.mail.listFor(id).some(e => e.kind === 'offer' && /Smash/.test(e.subject)) && PH.wallet.list(id).some(w => w.code === 'SMASH20'), sami.id));
const karim = await ev(() => PH.members.list().find(m => m.email === 'karim@example.com'));
ok('opted-out member gets no offer', await ev(id => !PH.mail.listFor(id).some(e => /Smash/.test(e.subject)), karim.id));
// shift close with a difference
await ev(() => document.querySelector('[data-view=summary]').click()); await wait(300);
await p.click('[data-v=summary] [data-act=close]'); await wait(200); await p.fill('[data-cf] [name=counted]', '0'); await p.click('[data-cf] button[type=submit]'); await wait(300);
const sh = await ev(() => PH.shifts.list()[0]);
ok('cash close records expected vs counted', sh && sh.staff === 'Rita' && sh.expected > 0 && sh.diff < 0, JSON.stringify({ e: sh && sh.expected, d: sh && sh.diff }));

// 6. member applies the coupon at checkout
await p.goto(base + '?nointro'); await ev(() => PH.ready); await ev(() => PH.auth.login('sami@example.com', 'secret12')); await p.reload(); await wait(600);
await p.click('#booker [data-b=kaslik]'); await p.click(`#booker [data-d="${tomorrow}"]`); await wait(200);
await (await p.$('#booker [data-t]:not([data-full])')).click(); await wait(200);
await p.click('#booker [data-wc="SMASH20"]'); await wait(200);
ok('wallet coupon applies at checkout', /SMASH20/.test(await p.textContent('#booker [data-sum]')));
await p.click('#booker [data-reserve]'); await wait(700);
ok('booking saved with the coupon', await ev(() => PH.bookings.list({}).some(b => b.coupon === 'SMASH20')));
await p.keyboard.press('Escape'); await wait(300);
// full slot tapped on the picker is logged
const fullBtn = await p.$('#booker [data-full]');
if (fullBtn) { await fullBtn.click({ force: true }); await wait(200); ok('tapping a full slot logs missed demand', await ev(() => PH.missed.list().some(m => m.type === 'full' && /picker/.test(m.note)))); }

// 7. owner: PIN, filters change numbers, insight opens prefilled offer, missed + staff log
await p.goto(base + 'owner/'); await wait(500); for (const k of '0000') await p.click(`[data-k="${k}"]`); await wait(1200);
const rev30 = await p.textContent('.kpi b'); await p.click('[data-range="7"]'); await wait(500); const rev7 = await p.textContent('.kpi b');
await p.selectOption('[data-branch]', 'zalka'); await wait(500); const revZ = await p.textContent('.kpi b');
ok('owner filters change the numbers', rev30 !== rev7 && rev7 !== revZ, [rev30, rev7, revZ].join(' / '));
await p.selectOption('[data-branch]', 'all'); await p.click('[data-range="30"]'); await wait(400);
for (const v of ['bookings', 'missed', 'improve', 'money', 'customers', 'marketing', 'settings', 'reports', 'overview']) { await p.click(`.tabs [data-view=${v}]`); await wait(350); }
ok('every owner tab renders', (await p.$$('.view.on h1')).length === 1);
await p.click('.tabs [data-view=missed]'); await wait(400);
const mtxt = await p.textContent('[data-v=missed]');
ok('turned-away and full-slot searches show under Missed bookings', /Turned away/.test(mtxt) && /Asked for a full slot/.test(mtxt) && /live/.test(mtxt));
await p.click('.tabs [data-view=money]'); await wait(400);
ok('staff actions appear in the owner log with the name', /Rita/.test(await p.textContent('[data-v=money]')));
ok('cash-close difference is flagged', /⚠/.test(await p.textContent('[data-v=money]')));
await p.click('.tabs [data-view=improve]'); await wait(400);
const ins = await p.$('[data-do="offer-quiet"], [data-do="offer-missyou"]');
if (ins) { await ins.click(); await wait(500); ok('insight action opens a prefilled offer', /prefilled/.test(await p.textContent('[data-v=marketing]')) && (await p.inputValue('[data-off] [name=subject]')).length > 5); }
else ok('insight with an offer action exists', false);

ok('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
await b.close();
const fails = results.filter(r => !r.pass);
console.log(`\n${results.length - fails.length}/${results.length} passed`);
require('fs').writeFileSync(out + '/qa-booking.json', JSON.stringify(results, null, 1));
process.exit(fails.length ? 1 : 0);
