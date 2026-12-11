// Page QA: jump-scroll shots (every 760px) at 390x844 and 360x740 with ?nointro, desktop/tablet sizes, zoom check,
// booking flow + hand-off links, frame timing while scrolling.  usage: node qa-page.mjs <site folder|url> <outDir>
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
import { serve } from './serve.mjs';
const [dir, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
let url = dir, server = null;
if (!/^https?:/.test(dir)) ({ url, server } = await serve(dir));
const browser = await chromium.launch({ args: ['--no-proxy-server'] });
const errs = [], report = {};
const watch = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' ' + m.text().slice(0, 160)); }); };
const metrics = p => p.evaluate(() => {
  const H = document.documentElement, vh = innerHeight;
  const imgs = [...document.querySelectorAll('main img')].filter(i => i.offsetParent).map(i => Math.round(i.getBoundingClientRect().height));
  const fs = s => [...document.querySelectorAll(s)].filter(n => n.offsetParent).map(n => parseFloat(getComputedStyle(n).fontSize));
  return { w: innerWidth, h: H.scrollHeight, screens: +(H.scrollHeight / vh).toFixed(1), overflow: H.scrollWidth > innerWidth, tallestImgPct: Math.round(Math.max(0, ...imgs) / vh * 100), h1: fs('h1'), h2: [...new Set(fs('h2'))], body: [...new Set(fs('main p'))].slice(0, 6) };
});

// phones: jump scroll
for (const [tag, w, h] of [['p390', 390, 844], ['p360', 360, 740]]) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage(); watch(p, tag);
  await p.goto(url + '?nointro', { waitUntil: 'load' });
  await p.waitForTimeout(600);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y < H; y += 760) {
    await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await p.waitForTimeout(450);
    await p.screenshot({ path: `${out}/${tag}-${String(i++).padStart(2, '0')}.png` });
  }
  report[tag] = await metrics(p);
  // frame timing while scrolling smoothly
  if (tag === 'p390') {
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    report.frames = await p.evaluate(async () => {
      const ts = []; let run = true;
      const loop = t => { ts.push(t); if (run) requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      const end = document.documentElement.scrollHeight - innerHeight;
      for (let y = 0; y < end; y += 40) { window.scrollTo(0, y); await new Promise(r => requestAnimationFrame(r)); }
      run = false;
      const d = ts.slice(1).map((t, i) => t - ts[i]).sort((a, b) => a - b);
      return { n: d.length, median: +d[d.length >> 1].toFixed(1), p95: +d[Math.floor(d.length * .95)].toFixed(1), max: +d[d.length - 1].toFixed(1) };
    });
  }
  await c.close();
}

// booking flow + hand-offs on phone
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage(); watch(p, 'book');
  await p.goto(url + '?nointro', { waitUntil: 'load' });
  await p.locator('#book').scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/book-0.png` });
  await p.click('#svc [data-j="0"]'); await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/book-1.png` });
  await p.click('#days [data-d="2"]'); await p.waitForTimeout(700);
  await p.click('#tod [data-t="2"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/book-2.png` });
  await p.click('#slots [data-s="18:30"]'); await p.waitForTimeout(700);
  await p.click('#chair [data-c="0"]');
  await p.fill('#f-name', 'Test Visitor'); await p.fill('#f-phone', '+961 70 000 000');
  await p.screenshot({ path: `${out}/book-3.png` });
  await p.click('#next'); await p.waitForTimeout(500);
  await p.setInputFiles('#f-photos', ['media/p/work-cut.webp', 'media/p/work-white.webp'].map(f => (server ? dir + '/' : '') + f).filter(f => fs.existsSync(f)));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/book-4.png` });
  await p.click('#next'); await p.waitForTimeout(500);
  await p.locator('#summary').scrollIntoViewIfNeeded();
  await p.screenshot({ path: `${out}/book-5.png` });
  report.handoff = await p.evaluate(() => ({ wa: document.querySelector('#send-wa').href, call: document.querySelector('#send-call').href, waText: decodeURIComponent((document.querySelector('#send-wa').href.split('text=')[1] || '')), thumbs: document.querySelectorAll('#thumbs img').length, navWa: document.querySelector('.bar [data-wa]').href, tel: document.querySelector('[data-tel]').href, maps: document.querySelector('[data-maps]').href }));
  // price row "Book" jumps into the flow
  await p.goto(url + '?nointro', { waitUntil: 'load' });
  await p.click('.prices[data-group="vip"] .add >> nth=2'); await p.waitForTimeout(900);
  report.priceJump = await p.evaluate(() => ({ stub: document.querySelector('#stub [data-k="svc"] b').textContent, stepShown: [...document.querySelectorAll('.step')].findIndex(f => !f.hidden) }));
  // lift panel button
  await p.goto(url + '?nointro', { waitUntil: 'load' });
  await p.click('#buttons a[data-go="vip"]'); await p.waitForTimeout(1500);
  report.dial = await p.evaluate(() => ({ dial: document.querySelector('.dial-txt').textContent, liftOn: document.querySelector('.lift').classList.contains('on'), y: scrollY }));
  await p.screenshot({ path: `${out}/lift-vip.png` });
  await c.close();
}

// other sizes: scroll through to trigger reveals, then full-page
for (const [tag, w, h] of [['t768', 768, 1024], ['d1366', 1366, 768], ['d1440', 1440, 900], ['d1920', 1920, 1080], ['zoom200', 683, 384]]) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'zoom200' ? 2 : 1 }), p = await c.newPage(); watch(p, tag);
  await p.goto(url + '?nointro', { waitUntil: 'load' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/${tag}-fold.png` });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h * .6) { await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(1200);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await p.screenshot({ path: `${out}/${tag}-full.png`, fullPage: true });
  report[tag] = await metrics(p);
  report[tag].ctaAbove = await p.evaluate(() => { const b = document.querySelector('.hero .btn'); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight; });
  await c.close();
}
// large text: double the root font size at 390
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage();
  await p.goto(url + '?nointro', { waitUntil: 'load' });
  await p.addStyleTag({ content: 'body{zoom:1.5}' });
  await p.waitForTimeout(300);
  report.largeText = await p.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth + 1 }));
  await p.screenshot({ path: `${out}/large-text.png` });
  await c.close();
}
fs.writeFileSync(out + '/report.json', JSON.stringify(report, null, 1)); console.log(JSON.stringify({ p390: report.p390, p360: report.p360, frames: report.frames, handoff: report.handoff, priceJump: report.priceJump, dial: report.dial, largeText: report.largeText }, null, 1));
console.log('errors', errs);
await browser.close(); if (server) server.close();
