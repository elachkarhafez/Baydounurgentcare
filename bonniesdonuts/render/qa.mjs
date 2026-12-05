// Bonnie's QA: intro frames, page shots, the letter builder and the date rules.
//   node render/qa.mjs <url> <outDir>
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [, , URL, OUT] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const errs = [];
const page = async (vp, opts = {}) => {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: opts.rm ? 'reduce' : 'no-preference', hasTouch: !!opts.touch, isMobile: !!opts.touch });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(vp.width + ' ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(vp.width + ' console ' + m.text()); });
  if (opts.pause) await p.addInitScript(() => { window.__qaPause = true; });
  return p;
};
// 1. intro frames, phone + desktop
for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  const p = await page(vp, { pause: true, touch: vp.width < 500 });
  await p.goto(URL); await p.waitForFunction(() => window.__intro, null, { timeout: 8000 });
  const T = await p.evaluate(() => window.__intro.duration);
  for (const t of [.3, .7, 1.1, 1.5, 1.95, 2.35, T]) {
    await p.evaluate(s => window.__intro.seek(s), t); await p.waitForTimeout(80);
    await p.screenshot({ path: `${OUT}/intro-${vp.width}-${t.toFixed(2)}.png` });
  }
  console.log('intro', vp.width, 'duration', T.toFixed(2));
  await p.context().close();
}
// 2. page, phone: hero, studio after demo typing, close box, roll, case, visit
const p = await page({ width: 390, height: 844 }, { touch: true });
await p.goto(URL + '?nointro'); await p.waitForTimeout(700);
await p.screenshot({ path: `${OUT}/p390-hero.png` });
const m = await p.evaluate(() => {
  const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.height), Math.round(b.width)]; };
  return { h1: getComputedStyle(document.querySelector('h1')).fontSize, h2: getComputedStyle(document.querySelector('h2')).fontSize, body: getComputedStyle(document.body).fontSize,
    sign: r('#sign'), h1r: r('h1'), cta: r('.hero .acts'), overflow: document.documentElement.scrollWidth - innerWidth, pageH: document.documentElement.scrollHeight, nav: r('.nav'), brand: r('.brand-word svg') };
});
console.log('390 metrics', JSON.stringify(m));
await p.locator('#letters').scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector('#box').scrollIntoView({ block: 'center', behavior: 'instant' }));
await p.waitForTimeout(2600);
await p.screenshot({ path: `${OUT}/p390-studio.png` }); await p.locator('#box').screenshot({ path: `${OUT}/box-demo.png` });
console.log('demo typed:', await p.inputValue('#msg'), 'count', await p.textContent('#count'));
await p.fill('#msg', 'MARRY ME 7'); await p.dispatchEvent('#msg', 'input'); await p.waitForTimeout(1200);
await p.click('.chip[data-k=choc]'); await p.click('.chip[data-k=rings]'); await p.waitForTimeout(500);
await p.evaluate(() => document.querySelector('#box').scrollIntoView({ block: 'center', behavior: 'instant' }));
await p.screenshot({ path: `${OUT}/p390-studio2.png` });
await p.click('#close'); await p.waitForTimeout(1800);
await p.evaluate(() => document.querySelector('#box').scrollIntoView({ block: 'center', behavior: 'instant' }));
await p.screenshot({ path: `${OUT}/p390-boxed.png` }); await p.locator('#box').screenshot({ path: `${OUT}/box-closed.png` });
// date rules
const rules = await p.evaluate(() => {
  const d = document.querySelector('#day'), out = { min: d.min, value: d.value };
  const set = v => { d.value = v; d.dispatchEvent(new Event('change')); return [d.value, document.querySelector('#day-err').textContent]; };
  out.tooSoon = set(new Date().toISOString().slice(0, 10));
  // next Monday at least 10 days out
  const t = new Date(); t.setUTCDate(t.getUTCDate() + 10); while (t.getUTCDay() !== 1) t.setUTCDate(t.getUTCDate() + 1);
  out.monday = set(t.toISOString().slice(0, 10));
  return out;
});
console.log('date rules', JSON.stringify(rules));
await p.fill('#who', 'Sam'); await p.dispatchEvent('#who', 'input');
const href = await p.getAttribute('#sms', 'href');
console.log('sms href', decodeURIComponent(href).slice(0, 400));
await p.evaluate(() => document.querySelector('#req').scrollIntoView({ behavior: 'instant' }));
await p.screenshot({ path: `${OUT}/p390-req.png` });
for (const s of ['#roll', '#case', '#visit', '#closer']) {
  await p.evaluate(q => document.querySelector(q).scrollIntoView({ behavior: 'instant' }), s); await p.waitForTimeout(2200);
  await p.screenshot({ path: `${OUT}/p390-${s.slice(1)}.png` });
}
console.log('bar hidden at closer:', await p.evaluate(() => document.querySelector('.bar').classList.contains('pr-hide')));
// 3. 360x740 and desktop full pages
for (const vp of [{ width: 360, height: 740 }, { width: 1366, height: 768 }]) {
  const q = await page(vp, { touch: vp.width < 500 });
  await q.goto(URL + '?nointro'); await q.waitForTimeout(800);
  await q.screenshot({ path: `${OUT}/first-${vp.width}.png` });
  console.log(vp.width, 'overflow', await q.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'ctaBottom', await q.evaluate(() => Math.round(document.querySelector('.hero .acts').getBoundingClientRect().bottom)));
  await q.context().close();
}
// 4. reduced motion: no intro, final states
const r = await page({ width: 390, height: 844 }, { rm: true });
await r.goto(URL); await r.waitForTimeout(500);
console.log('reduced motion: intro class', await r.evaluate(() => document.documentElement.className));
await r.screenshot({ path: `${OUT}/rm-hero.png` });
console.log('errors', JSON.stringify(errs));
await b.close();
