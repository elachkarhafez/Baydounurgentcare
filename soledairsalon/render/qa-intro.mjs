// Intro QA: real-time frames + seeked frames on phone and desktop.  usage: node qa-intro.mjs <site folder> <outDir>
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
import { serve } from './serve.mjs';
const [dir, out] = process.argv.slice(2);
const { url, server } = await serve(dir);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--no-proxy-server'] });
const errs = [];
for (const [tag, vp] of [['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['desk', { viewport: { width: 1366, height: 768 } }]]) {
  const c = await browser.newContext(vp), p = await c.newPage();
  p.on('pageerror', e => errs.push(tag + ' ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' ' + m.text().slice(0, 160)); });
  await c.addInitScript(() => { window.__qaPause = true; });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__intro && window.__intro.duration > 0, null, { timeout: 8000 }).catch(() => errs.push(tag + ' no __intro'));
  const dur = await p.evaluate(() => window.__intro ? window.__intro.duration : 0);
  for (const t of [0.35, 0.8, 1.15, 1.45, 1.75, 2.1, 2.35]) {
    await p.evaluate(s => window.__intro.seek(s), t);
    await p.waitForTimeout(120);
    await p.screenshot({ path: `${out}/${tag}-${t.toFixed(2)}.png` });
  }
  await p.evaluate(() => { window.__intro.seek(window.__intro.duration); window.__intro.play(); });
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/${tag}-end.png` });
  console.log(tag, 'duration', dur);
  await c.close();
}
// real time, fresh
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage();
  const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit' });
  for (const t of [0.6, 1.2, 1.8, 3.2]) { const w = t0 + t * 1000 - Date.now(); if (w > 0) await p.waitForTimeout(w); await p.screenshot({ path: `${out}/rt-${t}.png` }); }
  const lock = await p.evaluate(() => document.documentElement.className);
  console.log('after rt class:', lock);
  await c.close();
}
console.log('errors', errs);
await browser.close();
server.close();
