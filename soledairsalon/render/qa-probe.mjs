// probe the sign during the intro: node qa-probe.mjs <site folder> <t>
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { serve } from './serve.mjs';
const [dir, t] = process.argv.slice(2);
const { url, server } = await serve(dir);
const browser = await chromium.launch({ args: ['--no-proxy-server'] });
const c = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage();
await c.addInitScript(() => { window.__qaPause = true; });
await p.goto(url, { waitUntil: 'load' });
await p.waitForFunction(() => window.__intro);
await p.evaluate(s => window.__intro.seek(s), +t);
const info = await p.evaluate(() => {
  const host = document.querySelector('#sign'), svg = host.querySelector('svg'), r = svg && svg.getBoundingClientRect();
  const g = host.querySelector('.pr-part'), core = g && g.querySelector('.pr-core'), cs = core && getComputedStyle(core);
  const anc = []; let n = host; while (n && n !== document.body) { const s = getComputedStyle(n); anc.push(n.tagName + '.' + n.className + ' z=' + s.zIndex + ' pos=' + s.position + ' op=' + s.opacity + ' vis=' + s.visibility + ' tr=' + s.transform); n = n.parentElement; }
  const ov = document.querySelector('.pr-ov'), os = ov && getComputedStyle(ov);
  return { html: document.documentElement.className, rect: r && [r.x, r.y, r.width, r.height], hostStyle: host.getAttribute('style'), coreFill: core && core.getAttribute('fill'), coreOp: cs && cs.opacity, gOp: g && getComputedStyle(g).opacity, anc, ov: ov && [os.zIndex, os.position, os.background] };
});
console.log(JSON.stringify(info, null, 1));
await browser.close(); server.close();
