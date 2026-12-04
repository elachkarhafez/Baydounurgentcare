// QA for the prime demo (and a pattern for any prime site's intro + order flow).
// usage: node qa.mjs <url> <outDir>    e.g. node qa.mjs http://127.0.0.1:8796/ $S/qa
// Checks: fresh real-time visit (frames at 1, 2.5, 4, 7 s, settled state), seeked beat frames, tap skip, key skip,
// second visit, reduced motion, the Cinco check (every sign part inside its host after the intro), the order flow and
// every hand-off url (wa/sms bodies decoded), Esc + focus trap, open-now for fixed dates, console errors, overflow.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';

const [url, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--no-proxy-server'] });
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const errors = [], results = [];
const ok = (name, pass, info = '') => { results.push({ name, pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
async function ctx(opts = {}) {
  const c = await browser.newContext({ ...PHONE, ...opts });
  await c.route(u => !/^https?:\/\/(127\.0\.0\.1|localhost)/.test(u.href), r => r.abort());
  return c;
}
function watch(p, tag) {
  p.on('pageerror', e => errors.push(`[${tag}] ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') errors.push(`[${tag}] ${m.text().slice(0, 200)}`); });
}
const settled = p => p.evaluate(() => {
  const H = document.documentElement, host = document.querySelector('#sign'), hr = host.getBoundingClientRect();
  const parts = [...host.querySelectorAll('.pr-part')].map(g => { const r = g.getBoundingClientRect(), cs = getComputedStyle(g); return { id: g.dataset.id, op: cs.opacity, tr: cs.translate, sc: cs.scale, r: [r.left, r.top, r.right, r.bottom] }; });
  const outside = parts.filter(x => x.r[0] < hr.left - 3 || x.r[2] > hr.right + 3 || x.r[1] < hr.top - 3 || x.r[3] > hr.bottom + 3).map(x => x.id);
  return {
    cls: H.className, overlay: !!document.querySelector('.pr-ov'), skip: !!document.querySelector('.pr-skip'),
    hostStyle: host.getAttribute('style'), hostTr: getComputedStyle(host).translate + ' / ' + getComputedStyle(host).scale,
    partsHidden: parts.filter(x => x.op !== '1' || (x.tr !== 'none' && x.tr !== '0px') || (x.sc !== 'none' && x.sc !== '1')).map(x => x.id), outside, n: parts.length,
    fx: host.querySelectorAll('.pr-fx > *').length, overflowX: document.documentElement.scrollWidth > innerWidth,
    scrollable: getComputedStyle(document.body).overflow !== 'hidden' && getComputedStyle(H).overflow !== 'hidden',
    stored: Object.keys(sessionStorage).filter(k => k.startsWith('pr:')),
    hostRect: [Math.round(hr.left), Math.round(hr.top), Math.round(hr.width), Math.round(hr.height)],
    afterHidden: [...document.querySelectorAll('[data-intro-after]')].filter(n => getComputedStyle(n).opacity !== '1').length
  };
});

// 1. fresh visit in real time
{
  const c = await ctx(), p = await c.newPage(); watch(p, 'fresh');
  const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit' });
  const shots = [];
  for (const t of [1, 2.5, 4, 7]) {
    const wait = t0 + t * 1000 - Date.now(); if (wait > 0) await p.waitForTimeout(wait);
    const at = ((Date.now() - t0) / 1000).toFixed(2), f = `${out}/fresh-${t}s.png`;
    await p.screenshot({ path: f }); shots.push(`${f} (taken at ${at}s)`);
  }
  const s = await settled(p);
  console.log('frames:\n  ' + shots.join('\n  '));
  ok('fresh: intro finished and released', !/pr-(intro|lock|run)/.test(s.cls) && !s.overlay && !s.skip && s.scrollable, JSON.stringify({ cls: s.cls, overlay: s.overlay }));
  ok('fresh: every part visible, untransformed', s.n > 0 && !s.partsHidden.length, `parts ${s.n}, off: ${s.partsHidden}`);
  ok('fresh: every part inside the sign host (Cinco check)', !s.outside.length, `host ${s.hostRect} outside: ${s.outside}`);
  ok('fresh: host has no leftover inline style or transform', !s.hostStyle && /none|0px/.test(s.hostTr), `style=${s.hostStyle} ${s.hostTr}`);
  ok('fresh: particles cleaned up, page content shown', s.fx === 0 && s.afterHidden === 0, `fx ${s.fx} hidden-after ${s.afterHidden}`);
  ok('fresh: once-per-visit key stored', s.stored.length === 1, s.stored.join());
  ok('fresh: no horizontal overflow at 390', !s.overflowX);
  // 2. second visit, same tab session
  await p.reload({ waitUntil: 'commit' });
  const early = await p.evaluate(() => new Promise(r => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => r(document.documentElement.className)) : r(document.documentElement.className)));
  await p.waitForTimeout(400);
  const s2 = await settled(p); await p.screenshot({ path: `${out}/second-visit.png` });
  ok('second visit: no intro', !/pr-intro/.test(early) && !s2.overlay && !s2.partsHidden.length, `class at DOMContentLoaded: "${early}"`);
  await c.close();
}

// 3. seeked frames of the beats (QA hook: window.__qaPause, then __intro.seek)
{
  const c = await ctx(), p = await c.newPage(); watch(p, 'seek');
  await p.addInitScript(() => { window.__qaPause = true; });
  await p.goto(url); await p.waitForFunction(() => window.__intro);
  const T = await p.evaluate(() => window.__intro.duration);
  for (const t of [.2, .5, .8, 1.1, 1.4, 1.7, 2.0, 2.3]) {
    await p.evaluate(t => { window.__intro.seek(t); }, t); await p.waitForTimeout(80);
    await p.screenshot({ path: `${out}/beat-${t.toFixed(1)}.png`, clip: { x: 0, y: 200, width: 390, height: 440 } });
  }
  ok('intro length about 2 to 2.5 s (+ page fade)', T >= 2 && T <= 3.2, `duration ${T.toFixed(2)}s`);
  await c.close();
}

// 4. tap to skip (and the tap must not press what is under it), key to skip
for (const how of ['tap', 'key']) {
  const c = await ctx(), p = await c.newPage(); watch(p, 'skip-' + how);
  await p.goto(url, { waitUntil: 'commit' }); await p.waitForTimeout(700);
  const mid = await p.evaluate(() => !!document.querySelector('.pr-ov'));
  if (how === 'tap') await p.touchscreen.tap(195, 700); else await p.keyboard.press('x');
  await p.waitForTimeout(150);
  const s = await settled(p), sheet = await p.evaluate(() => !!document.querySelector('.pr-sheet.open'));
  await p.screenshot({ path: `${out}/skip-${how}.png` });
  ok(`${how} skips the intro`, mid && !s.overlay && !/pr-(intro|lock)/.test(s.cls) && !s.partsHidden.length && !s.outside.length && !sheet, `overlay mid-intro ${mid}, sheet opened by the tap: ${sheet}`);
  await c.close();
}

// 5. reduced motion: no intro at all
{
  const c = await ctx({ reducedMotion: 'reduce' }), p = await c.newPage(); watch(p, 'reduced');
  await p.goto(url); await p.waitForTimeout(300);
  const s = await settled(p); await p.screenshot({ path: `${out}/reduced-motion.png` });
  ok('reduced motion: no intro, sign shown', !/pr-intro/.test(s.cls) && !s.overlay && !s.partsHidden.length && s.stored.length === 1, s.cls);
  await c.close();
}

// 6. menu, bag, checkout, every hand-off
{
  const c = await ctx({ permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); watch(p, 'order');
  await p.goto(url + '?nointro'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__opened = []; window.Prime.Order.open = (u, tab) => window.__opened.push(u); });
  // live sign: tap off, Enter on again
  await p.click('#sign'); await p.waitForTimeout(500);
  const off = await p.evaluate(() => { const s = document.querySelector('#sign'); return [s.classList.contains('pr-off'), s.getAttribute('aria-pressed'), getComputedStyle(s.querySelector('.pr-lit')).opacity, document.querySelector('.hint').textContent]; });
  await p.screenshot({ path: `${out}/sign-off.png`, clip: { x: 0, y: 90, width: 390, height: 160 } });
  await p.focus('#sign'); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  const on = await p.evaluate(() => { const s = document.querySelector('#sign'); return [s.classList.contains('pr-off'), s.getAttribute('aria-pressed'), getComputedStyle(s.querySelector('.pr-lit')).opacity]; });
  ok('live sign: tap turns it off, Enter turns it back on', off[0] && off[1] === 'false' && off[2] === '0' && !on[0] && on[1] === 'true' && on[2] === '1', JSON.stringify({ off, on }));
  await p.click('#menu [data-id="stack"]'); await p.waitForSelector('.pr-item-sheet.open');
  await p.click('.pr-item-sheet .pr-choice:has-text("Five")'); await p.click('.pr-item-sheet .pr-choice:has-text("Bacon")');
  await p.click('.pr-item-sheet [data-d="1"]');
  const addTxt = await p.textContent('.pr-item-sheet .pr-add');
  await p.screenshot({ path: `${out}/item-sheet.png` });
  await p.click('.pr-item-sheet .pr-add'); await p.waitForTimeout(400);
  ok('item sheet: options + qty price the add button', /\$29\.00/.test(addTxt), addTxt);
  await p.click('#menu [data-cat="drinks"]'); await p.click('#menu [data-id="shake"]'); await p.waitForSelector('.pr-item-sheet.open');
  await p.keyboard.press('Escape'); await p.waitForTimeout(350);
  const focusBack = await p.evaluate(() => document.activeElement && document.activeElement.dataset.id);
  ok('Esc closes the sheet and focus returns to the row', focusBack === 'shake' && !(await p.$('.pr-item-sheet.open')), 'focus on ' + focusBack);
  await p.click('#menu [data-id="shake"]'); await p.click('.pr-item-sheet .pr-choice:has-text("Strawberry")'); await p.click('.pr-item-sheet .pr-add'); await p.waitForTimeout(700);
  const count = await p.textContent('.nav [data-bag-count]');
  ok('bag count after adds', count === '3', count);
  await p.click('.nav [data-bag]'); await p.waitForSelector('.pr-bag.open'); await p.screenshot({ path: `${out}/bag.png` });
  // focus trap
  for (let i = 0; i < 12; i++) await p.keyboard.press('Tab');
  ok('focus stays inside the open sheet', await p.evaluate(() => document.querySelector('.pr-bag').contains(document.activeElement)));
  await p.click('.pr-bag [data-nav="1"]');
  await p.click('.pr-bag [data-nav="1"]'); // details empty -> error
  const err = await p.textContent('.pr-bag .pr-err').catch(() => '');
  ok('validation blocks an empty name', /name/i.test(err), err);
  await p.fill('.pr-bag [data-f="name"] input', 'Sam'); await p.fill('.pr-bag [data-f="phone"] input', '555 555 0199');
  await p.click('.pr-bag [data-nav="1"]');
  await p.click('.pr-bag .pr-choice:has-text("Delivery")');
  const addr = await p.$('.pr-bag [data-f="address"]');
  ok('choosing Delivery shows the address field', !!addr);
  await p.fill('.pr-bag [data-f="address"] input', '1 Test St');
  await p.click('.pr-bag .pr-choice:has-text("Later today")'); await p.fill('.pr-bag [data-f="later"] input', '8 pm');
  await p.click('.pr-bag [data-nav="1"]'); await p.waitForSelector('.pr-bag .pr-msg');
  await p.screenshot({ path: `${out}/review.png`, fullPage: false });
  const links = await p.$$eval('.pr-bag [data-ch]', as => Object.fromEntries(as.map(a => [a.dataset.ch, a.getAttribute('href')])));
  const msg = await p.textContent('.pr-bag .pr-msg');
  console.log('message:\n' + msg.split('\n').map(l => '  | ' + l).join('\n'));
  const wa = new URL(links.wa), smsBody = decodeURIComponent(links.sms.split('?&body=')[1] || ''), mail = new URL(links.email);
  ok('wa.me link: number + decoded text = the message', wa.host === 'wa.me' && wa.pathname === '/15555550123' && wa.searchParams.get('text') === msg, links.wa.slice(0, 60) + '...');
  ok('sms link: sms:<n>?&body= with the message', links.sms.startsWith('sms:+15555550123?&body=') && smsBody === msg);
  ok('tel link', links.tel === 'tel:+15555550123', links.tel);
  ok('mailto: subject + CRLF body', mail.protocol === 'mailto:' && mail.pathname === 'orders@example.com' && /Order for Demo Diner from Sam/.test(decodeURIComponent(links.email)) && decodeURIComponent(links.email.split('&body=')[1]) === msg.replace(/\n/g, '\r\n'));
  ok('ig link: ig.me/m/<handle>', links.ig === 'https://ig.me/m/demodiner.example', links.ig);
  ok('order page link', links.url === 'https://example.com/demo-diner/order', links.url);
  ok('message has lines, options, subtotal and fields', /2x Night-shift pancakes \(Five, Bacon\): \$29\.00/.test(msg) && /1x Malt shake \(Strawberry\): \$6\.50/.test(msg) && /Subtotal: \$35\.50/.test(msg) && /Delivery address: 1 Test St/.test(msg) && /What time: 8 pm/.test(msg));
  // IG: copy then open (the anchor opens it; the popup is caught and closed)
  const asked = []; c.on('request', r => asked.push(r.url()));  // external hosts are aborted, so read what the popup asked for
  const pop = p.waitForEvent('popup').catch(() => null);
  await p.click('.pr-bag [data-ch="ig"]'); const pg = await pop; await p.waitForTimeout(300); if (pg) await pg.close();
  const popUrl = asked.find(u => /ig\.me/.test(u));
  const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(e => 'ERR ' + e.message);
  const toast = await p.textContent('.pr-toast');
  ok('IG: message copied, DM opened, toast shown', clip === msg && /ig\.me\/m\/demodiner\.example/.test(popUrl || '') && /copied/i.test(toast), `popup ${popUrl} toast "${toast}"`);
  // send() for sites that use their own buttons
  await p.evaluate(() => window.__demo.order.send('wa'));
  const opened = await p.evaluate(() => window.__opened);
  ok('order.send(wa) opens wa.me with the message', opened.length === 1 && opened[0] === links.wa);
  // the bag survives a reload (localStorage)
  await p.reload(); await p.waitForTimeout(300);
  ok('bag persists across reloads', (await p.textContent('.nav [data-bag-count]')) === '3');
  await c.close();
}

// 7. open-now for fixed instants (America/Detroit): closed Mondays, Fri/Sat past midnight, Christmas closed
{
  const c = await ctx(), p = await c.newPage(); watch(p, 'hours');
  await p.goto(url + '?nointro');
  const cases = [
    ['2026-12-05T06:00:00Z', 'Open now until 2 AM'],                      // Sat 1:00 AM: Friday's late hours
    ['2026-12-07T17:00:00Z', 'Closed today, opens tomorrow at 7 AM'],     // Mon noon
    ['2026-12-08T11:00:00Z', 'Closed now, opens at 7 AM'],                // Tue 6:00 AM
    ['2026-12-08T20:00:00Z', 'Open now until 10 PM'],                     // Tue 3 PM
    ['2026-12-06T21:30:00Z', 'Closed now, opens Tuesday at 7 AM'],        // Sun 4:30 PM, Monday closed
    ['2026-12-25T17:00:00Z', 'Closed today, opens tomorrow at 8 AM'],     // Christmas (holiday override)
    ['2026-12-26T06:00:00Z', 'Closed now, opens at 8 AM']                 // Sat 1 AM after a closed Friday: no overnight
  ];
  const got = await p.evaluate(cs => cs.map(([iso]) => window.Prime.Hours.openNow(CONFIG.hours, CONFIG.tz, CONFIG.holidays, new Date(iso)).text), cases);
  cases.forEach(([iso, want], i) => ok(`open-now ${iso}`, got[i] === want, got[i]));
  await c.close();
}

// 8. overflow + layout at the other sizes
for (const [w, h, mob] of [[360, 740, true], [768, 1024, true], [1366, 768, false]]) {
  const c = await ctx({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: 1 }), p = await c.newPage(); watch(p, `${w}`);
  await p.goto(url + '?nointro'); await p.waitForTimeout(400);
  const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.screenshot({ path: `${out}/settled-${w}x${h}.png` });
  ok(`no horizontal overflow at ${w}x${h}`, o <= 0, `${o}px`);
  await c.close();
}
await browser.close();
ok('no console errors', !errors.length, errors.join(' | '));
const fails = results.filter(r => !r.pass).length;
console.log(`\n${results.length - fails}/${results.length} passed`);
process.exit(fails ? 1 : 0);
