// Padel Town /owner QA (kit/booking owner.html with Padel Town's real prices).
//   node padeltown/render/qa-owner.mjs <base url> <outDir>
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const BASE = process.argv[2] || 'http://127.0.0.1:8811/', OUT = process.argv[3] || '/tmp/qa-owner';
fs.mkdirSync(OUT, { recursive: true });
const res = []; let failed = 0; const ok = (n, c, i = '') => { res.push((c ? 'PASS ' : 'FAIL ') + n + (i ? '  (' + i + ')' : '')); if (!c) failed++; };
const b = await chromium.launch(), errs = [];
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const open = async (path) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(path + ' ' + e.message)); p.on('dialog', d => d.accept()); await p.goto(BASE + path, { waitUntil: 'load' }); await p.waitForTimeout(700); return p; };
const pin = async (p) => { for (const k of '0000') await p.click(`#keys [data-k="${k}"]`); await p.waitForTimeout(600); };
try {
  // fresh demo
  let p = await open('?nointro'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.close();

  // staff: PIN 0000, pick a name, do things that must show in the owner's staff log; turn a walk-in away
  const adm = await open('admin/'); await pin(adm);
  ok('admin asks staff to pick their name', await adm.locator('[data-staff]').count() > 0);
  await adm.click('[data-staff="Joe"]'); await adm.waitForTimeout(500);
  const pay = adm.locator('#board [data-act=pay]').first();
  if (await pay.count()) { await pay.click(); await adm.waitForTimeout(300); await adm.check('#received'); await adm.click('#payOk'); await adm.waitForTimeout(400); }
  const away = adm.locator('[data-away]').first(); await away.click(); await adm.waitForTimeout(300); await adm.click('#taOk'); await adm.waitForTimeout(300);
  // a full-slot search on the public picker
  p = await open('?nointro');
  const full = p.locator('#times .t[data-full]').first(); let fullLogged = false;
  if (await full.count()) { await full.dispatchEvent('click'); fullLogged = true; await p.waitForTimeout(300); }
  await p.close();

  // owner
  const o = await open('owner/'); await pin(o);
  ok('owner PIN 0000 opens the dashboard', await o.evaluate(() => !!window.__owner));
  // revenue uses the real prices: every seeded payment is one of their table prices (or table + extra half hours)
  const prices = await o.evaluate(() => { const st = window.__owner.S.state(); return [...new Set((st.payments || []).map(x => x.amount))].sort((a, b) => a - b); });
  ok('payments use Padel Town prices ($28 / $40 / $50)', prices.length && prices.every(v => [28, 40, 50].includes(v)), prices.slice(0, 8).join(','));
  await o.screenshot({ path: `${OUT}/o1-overview-laptop.png`, fullPage: true });
  // filters change the numbers
  const kpi = () => o.$$eval('.kpi b', bs => bs.map(x => x.textContent).join('|'));
  const k30 = await kpi(); await o.selectOption('#range', '7'); await o.waitForTimeout(400); const k7 = await kpi();
  ok('date filter changes the KPIs', k30 !== k7, k7.slice(0, 80));
  await o.selectOption('#range', '30'); await o.waitForTimeout(300);
  // every tab renders
  const tabs = await o.$$eval('#tabs [data-go]', bs => bs.map(x => x.dataset.go));
  for (const t of tabs) { await o.evaluate(t => window.__owner.go(t), t); await o.waitForTimeout(350); const txt = await o.textContent('main').catch(() => ''); ok('tab ' + t + ' renders', txt && txt.length > 80); await o.screenshot({ path: `${OUT}/o-tab-${t}.png`, fullPage: true }); }
  // missed demand shows the turned-away walk-in and the full-slot search
  await o.evaluate(() => window.__owner.go('missed')); await o.waitForTimeout(300);
  const mis = await o.evaluate(() => { const S = window.__owner.S, n = S.now(); const m = (S.state().missed || []).filter(x => x.at > Date.now() - 36e5 * 6 || S.dateOfMs(x.at) === n.date); return { away: m.some(x => x.kind === 'turnedaway' && x.source === 'desk'), full: m.some(x => x.kind === 'full' && x.source === 'picker') }; });
  ok('turned-away walk-in shows under Missed', mis.away);
  ok('full-slot search shows under Missed', !fullLogged || mis.full, fullLogged ? '' : 'no full slot visible today');
  ok('Missed shows an estimated $ lost', /\$\d/.test(await o.textContent('main')));
  // an insight's action opens the prefilled offer
  await o.evaluate(() => window.__owner.go('improve')); await o.waitForTimeout(400);
  const ins = o.locator('[data-ins]'); const nIns = await ins.count(); ok('What to improve has insight cards', nIns > 0, nIns + ' cards');
  let opened = false;
  for (let i = 0; i < nIns && !opened; i++) { await o.evaluate(() => window.__owner.go('improve')); await o.waitForTimeout(250); const btn = o.locator('[data-ins]').nth(i); await btn.click(); await o.waitForTimeout(400); opened = await o.evaluate(() => /marketing/.test(document.querySelector('#tabs [aria-selected=true]').dataset.go)); }
  ok('an insight action opens a prefilled offer in Marketing', opened);
  await o.screenshot({ path: `${OUT}/o2-insight-offer.png`, fullPage: true });
  // staff log shows the staff name
  await o.evaluate(() => window.__owner.go('money')); await o.waitForTimeout(400);
  const log = await o.textContent('#logT');
  ok('staff actions appear in the log with the staff name', /Joe/.test(log), log.slice(0, 120));
  // cash close: a short count is flagged
  await o.selectOption('#cStaff', 'Joe'); const exp = await o.textContent('#cExp'); const expN = +exp.replace(/[^\d.]/g, '');
  await o.fill('#cCount', String(Math.max(0, expN - 10))); await o.click('#cClose'); await o.waitForTimeout(400);
  ok('cash-close difference is flagged', await o.locator('#cResult .flag.bad, .flag.bad').count() > 0, 'expected ' + exp);
  // customers: website sign-ups (membership + Kids Academy) are counted
  p = await open('?nointro'); await p.evaluate(() => { window.__pt.S.requests.create('academy', { parent: 'Test Parent', phone: '70 111 222', child: 'Sami', age: '10', plan: '1x per week, $60 / month', day: 'Monday' }); window.__pt.S.requests.create('membership', { name: 'Test Member', phone: '70 111 333', start: 'This month' }); }); await p.close();
  await o.evaluate(() => window.__owner.go('customers')); await o.waitForTimeout(400);
  const cust = await o.textContent('main');
  ok('Customers shows membership and Kids Academy sign-ups', /Kids Academy sign-ups/.test(cust) && /Sami/.test(cust));
  await o.screenshot({ path: `${OUT}/o3-customers.png`, fullPage: true });
  // phone + tablet
  for (const [w, h, n] of [[390, 844, 'phone'], [768, 1024, 'tablet']]) {
    const c2 = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, deviceScaleFactor: 1 }); const q = await c2.newPage(); await q.goto(BASE + 'owner/'); await q.waitForTimeout(500); await pin(q);
    const sw = await q.evaluate(() => document.documentElement.scrollWidth); ok('owner ' + n + ' has no sideways scroll', sw <= w, sw + 'px');
    await q.screenshot({ path: `${OUT}/o-${n}.png` }); await q.evaluate(() => window.__owner.go('improve')); await q.waitForTimeout(300); await q.screenshot({ path: `${OUT}/o-${n}-improve.png` }); await c2.close();
  }
} catch (e) { ok('script ran to the end', false, e.message.split('\n')[0]); }
ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' / '));
console.log(res.join('\n')); console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
await b.close(); process.exit(failed ? 1 : 0);
