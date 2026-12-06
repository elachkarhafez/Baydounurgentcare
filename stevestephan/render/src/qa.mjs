// QA for stevestephan: intro frames (phone + desktop), full page, friend sheet, inquiry flow, frame timing.
// node stevestephan/render/src/qa.mjs <url | site folder> <outDir>   (a folder is served on a private local port)
import { createRequire } from 'module';
import fs from 'fs';
import http from 'http';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
let [url, out] = process.argv.slice(2);
let server = null;
if (!/^https?:/.test(url)) {
  const root = path.resolve(url), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', json: 'application/json' };
  server = http.createServer((req, res) => {
    let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch {}
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404); return res.end(); }
      const size = buf.length, type = MIME[path.extname(f).slice(1)] || 'application/octet-stream', r = req.headers.range && req.headers.range.match(/bytes=(\d*)-(\d*)/);
      if (r) { const a = +r[1] || 0, z = r[2] ? +r[2] : size - 1; res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${z}/${size}`, 'accept-ranges': 'bytes', 'content-length': z - a + 1 }); return res.end(buf.subarray(a, z + 1)); }
      res.writeHead(200, { 'content-type': type, 'content-length': size, 'accept-ranges': 'bytes' }); res.end(buf);
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/`;
}
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const errs = [];
const page = async (vp, o = {}) => {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.touch, reducedMotion: o.rm ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(vp.width + ' ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(vp.width + ' console ' + m.text()); });
  return p;
};
// intro frames, paused and seeked
for (const [name, vp] of [['phone', { width: 390, height: 844 }], ['desk', { width: 1366, height: 768 }]]) {
  const p = await page(vp);
  await p.addInitScript(() => { window.__qaPause = true; });
  await p.goto(url); await p.waitForFunction(() => window.__intro, null, { timeout: 8000 });
  const T = await p.evaluate(() => window.__intro.duration);
  for (const t of [.25, .6, .95, 1.35, 1.75, 2.2]) {
    await p.evaluate(s => window.__intro.seek(s), t); await p.waitForTimeout(120);
    await p.screenshot({ path: `${out}/intro-${name}-${t}.png` });
  }
  console.log(name, 'intro duration', T.toFixed(2));
  await p.close();
}
// full page phone, no intro
{
  const p = await page({ width: 390, height: 844 }, { touch: true });
  await p.goto(url + '?nointro'); await p.waitForTimeout(1200);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0, k = 0; y < h; y += 760, k++) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/phone-${String(k).padStart(2, '0')}.png` }); }
  // sizes
  const m = await p.evaluate(() => ({
    h1: getComputedStyle(document.querySelector('h1')).fontSize,
    h2: [...document.querySelectorAll('h2')].map(e => getComputedStyle(e).fontSize).join(' '),
    tallest: Math.max(...[...document.querySelectorAll('img,video,.slide,.card-m,.brand-clip,.ph img')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().height)),
    overflow: document.documentElement.scrollWidth > innerWidth
  }));
  console.log('phone', JSON.stringify(m), 'height', h);
  // the friend sheet: open the plane card, type a name
  await p.evaluate(() => document.querySelector('#cast').scrollIntoView());
  await p.waitForTimeout(800);
  await p.click('.card[data-id=dog]');
  await p.waitForTimeout(250); await p.screenshot({ path: `${out}/sheet-fly.png` });
  await p.waitForTimeout(700);
  await p.fill('#tagName', 'Karim');
  await p.waitForTimeout(500); await p.screenshot({ path: `${out}/sheet-name.png` });
  console.log('wa', await p.getAttribute('#waBtn', 'href'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.click('.card[data-id=loto]'); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/sheet-grid.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // inquiry flow
  await p.evaluate(() => document.querySelector('#work').scrollIntoView()); await p.waitForTimeout(700);
  await p.click('#flowNext'); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/flow-err.png` });
  await p.fill('input[name=brand]', 'Test Shop'); await p.click('#flowNext'); await p.waitForTimeout(400);
  await p.click('[data-v="A skit with our product"]'); await p.click('#flowNext'); await p.waitForTimeout(400);
  await p.click('[data-v="Next month"]'); await p.click('#flowNext'); await p.waitForTimeout(400);
  await p.click('[data-v="We have a set budget"]'); await p.waitForTimeout(300); await p.fill('input[name=amount]', '$800'); await p.screenshot({ path: `${out}/flow-budget.png` }); await p.click('#flowNext'); await p.waitForTimeout(400);
  await p.fill('input[name=name]', 'Sam'); await p.fill('input[name=contact]', 'sam@example.com'); await p.click('#flowNext'); await p.waitForTimeout(600);
  await p.screenshot({ path: `${out}/flow-review.png` });
  await p.evaluate(() => { window.__opened = []; Prime.Order.open = (u, t) => window.__opened.push(u); });
  await p.click('#sendDm'); await p.waitForTimeout(300);
  console.log('dm opened', await p.evaluate(() => window.__opened), 'msg', JSON.stringify(await p.textContent('.msg')));
  // bar hidden at closer
  await p.evaluate(() => document.querySelector('#closer').scrollIntoView()); await p.waitForTimeout(700);
  console.log('bar hidden at closer', await p.evaluate(() => document.querySelector('.bar').classList.contains('pr-hide')));
  await p.close();
}
// desktop full + frame timing on hero
{
  const p = await page({ width: 1366, height: 768 });
  await p.goto(url + '?nointro'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/desk-full.png`, fullPage: true });
  await p.click('.card[data-id=plane]'); await p.waitForTimeout(1000); await p.screenshot({ path: `${out}/desk-sheet.png` });
  await p.close();
}
{
  const p = await page({ width: 390, height: 844 }, { touch: true, dpr: 2 });
  await p.goto(url + '?nointro'); await p.waitForTimeout(800);
  const ft = await p.evaluate(() => new Promise(res => { const t = []; let l = performance.now(); let n = 0; const f = now => { t.push(now - l); l = now; if (++n < 240) requestAnimationFrame(f); else res(t); }; requestAnimationFrame(f); scrollTo({ top: 0 }); setTimeout(() => { document.querySelectorAll('.ticks button')[1].click(); }, 500); }));
  ft.sort((a, b) => a - b);
  console.log('frames median', ft[ft.length >> 1].toFixed(1), 'p95', ft[Math.floor(ft.length * .95)].toFixed(1));
  await p.close();
}
// reduced motion
{
  const p = await page({ width: 390, height: 844 }, { rm: true });
  await p.goto(url); await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/rm.png` });
  console.log('rm lock', await p.evaluate(() => document.documentElement.className));
  await p.close();
}
console.log('errors', errs.length ? errs : 'none');
await b.close();
if (server) server.close();
