#!/usr/bin/env node
// quick.mjs: the light QA default. One command, one image, about 15-30 s.
//
//   node .claude/skills/ela-studio/kit/qa/quick.mjs <url | site folder | index.html> --out <dir> [--live]
//
// Phone 390x844 (fresh context: no sessionStorage, no QA hooks): shots at 1 s, 2.5 s, 5 s, then mid-page.
// Phone again, tapping at 1 s to test the intro skip: shot at 1.6 s.
// Desktop 1366x768 (fresh): shot at 5 s.
// Measures console/page errors, horizontal overflow at both widths, scroll unlocked after the intro,
// phone H1/H2 sizes, tallest image as % of the phone viewport, hero CTA above the fold at 1366.
// Writes <out>/quick.png (everything in one grid) + quick.json, prints PASS/FAIL, exits 1 on FAIL.
// FAIL = page or console errors, horizontal overflow, or scroll still locked after the intro.
// --live adds the verify-live.sh curl checks: page 200, og:image absolute + 200, GPTBot 403, /render/ 404.
import { createRequire } from 'module';
import { execFile, execFileSync } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
function loadPlaywright() {
  const tries = ['playwright'];
  try { tries.push(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')); } catch {}
  tries.push('/opt/node22/lib/node_modules/playwright');
  for (const t of tries) { try { return require(t); } catch {} }
  throw new Error('playwright not found');
}
const { chromium } = loadPlaywright();

const argv = process.argv.slice(2);
const oi = argv.indexOf('--out');
const OUT = oi >= 0 ? argv[oi + 1] : null;
const LIVE = argv.includes('--live');
const target = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out');
if (!target || !OUT) { console.error('usage: node quick.mjs <url | site folder | index.html> --out <dir> [--live]'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const T0 = Date.now();
const run = (cmd, args, timeout = 30000) => new Promise(res => execFile(cmd, args, { maxBuffer: 1 << 26, timeout }, (e, so) => res(e ? null : so.toString())));

// ---------- static server for local folders ----------
let server = null, url = target;
if (!/^https?:\/\//.test(target)) {
  const abs = path.resolve(target);
  const st = fs.statSync(abs);
  const root = st.isDirectory() ? abs : path.dirname(abs);
  const entry = st.isDirectory() ? '' : path.basename(abs);
  const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', glb: 'model/gltf-binary', hdr: 'application/octet-stream', txt: 'text/plain', xml: 'application/xml', webmanifest: 'application/manifest+json' };
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    let f = path.join(root, p);
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch {}
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      const size = buf.length, range = req.headers.range && req.headers.range.match(/bytes=(\d*)-(\d*)/);
      const type = MIME[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream';
      if (range) { const a = +range[1] || 0, b = range[2] ? +range[2] : size - 1; res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${b}/${size}`, 'accept-ranges': 'bytes', 'content-length': b - a + 1 }); return res.end(buf.subarray(a, b + 1)); }
      res.writeHead(200, { 'content-type': type, 'content-length': size, 'accept-ranges': 'bytes' }); res.end(buf);
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/${entry}`;
}

// ---------- browser ----------
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const DESK = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 };
const errors = [];
function watch(page, tag) {
  page.on('pageerror', e => errors.push(`[${tag}] pageerror: ${String(e.message).split('\n')[0].slice(0, 220)}`));
  page.on('console', m => { if (m.type() !== 'error') return; const t = m.text(); if (/favicon\.ico|Failed to load resource/.test(t)) return; /* HTTP failures are logged from the response */ errors.push(`[${tag}] console: ${t.slice(0, 220)}`); });
  page.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url())) errors.push(`[${tag}] HTTP ${r.status()} ${r.url().slice(0, 160)}`); });
}
async function at(t0, ms) { const d = t0 + ms - Date.now(); if (d > 0) await new Promise(r => setTimeout(r, d)); }
const shot = async (page, name) => { const f = path.join(OUT, name + '.png'); await page.screenshot({ path: f }).catch(() => {}); return f; };

// in-page measurements
function measure([vw, vh]) {
  // vw/vh are the CONFIGURED viewport: with isMobile a too-wide element widens the layout viewport, so innerWidth lies
  const de = document.documentElement;
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  // overflow: page scroll width + the widest offenders
  const sw = Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0, innerWidth);
  const clipped = el => { for (let e = el.parentElement; e && e !== document.body && e !== de; e = e.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
  const off = [];
  for (const el of [...document.body.querySelectorAll('*')].slice(0, 5000)) { const r = el.getBoundingClientRect(); if (r.right > vw + 1 && r.width > 0 && vis(el)) { const s = getComputedStyle(el); if (s.position === 'fixed' || clipped(el)) continue; off.push({ el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''), right: Math.round(r.right) }); if (off.length > 40) break; } }
  off.sort((a, b) => b.right - a.right);
  const fs = el => el ? parseFloat(getComputedStyle(el).fontSize) : null;
  const h1 = [...document.querySelectorAll('h1')].find(vis) || document.querySelector('h1');
  const h2s = [...document.querySelectorAll('h2')].filter(vis).map(fs).map(v => Math.round(v * 10) / 10);
  // images (img, picture, video, canvas, svg >= 120px) as % of the viewport height
  let tall = { pct: 0 };
  for (const el of document.querySelectorAll('img, video, canvas, picture, svg')) {
    if (!vis(el)) continue; const r = el.getBoundingClientRect(); if (r.width < 120) continue;
    if (el.closest('[class*=intro i], [id*=intro i], [class*=loader i], [id*=loader i], [class*=splash i]') && getComputedStyle(el.closest('[class*=intro i], [id*=intro i], [class*=loader i], [id*=loader i], [class*=splash i]')).position === 'fixed') continue;
    const pct = Math.round(r.height / vh * 100);
    if (pct > tall.pct) tall = { pct, h: Math.round(r.height), el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''), src: (el.currentSrc || el.src || '').split('/').pop().slice(0, 60) };
  }
  // hero CTA: first visible button-like link that is not part of a fixed nav / bottom bar
  const ctaSel = 'a.btn, button.btn, .btn, .cta, [class*=cta], a[class*=button], a[class*=btn], button[class*=btn], a[href^="tel:"], a[href^="sms:"], a[href*="wa.me"], a[href*="ig.me"], main a[role=button]';
  const fixedAncestor = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  let ctas = [...document.querySelectorAll(ctaSel)].filter(el => vis(el) && !el.closest('nav, footer') && !fixedAncestor(el));
  ctas = ctas.filter(el => !ctas.some(o => o !== el && el.contains(o))); // the button itself, not a wrapper holding two
  ctas.sort((a, b) => (a.getBoundingClientRect().top + scrollY) - (b.getBoundingClientRect().top + scrollY));
  const c = ctas[0]; const cr = c && c.getBoundingClientRect();
  const lockCss = ['overflow', 'overflowY'].map(k => getComputedStyle(de)[k] + '/' + getComputedStyle(document.body)[k]).join(' ');
  return { vw, vh, innerWidth, scrollWidth: sw, overflow: sw > vw + 1 || off.length > 0, offenders: off.slice(0, 5), pageHeight: de.scrollHeight, screens: +(de.scrollHeight / vh).toFixed(1), h1: fs(h1), h1Text: h1 ? h1.innerText.trim().slice(0, 60) : null, h2: h2s.length ? [Math.min(...h2s), Math.max(...h2s)] : null, tallest: tall, cta: c ? { text: (c.innerText || c.getAttribute('aria-label') || '').trim().slice(0, 40), top: Math.round(cr.top + scrollY), bottom: Math.round(cr.bottom + scrollY), aboveFold: cr.bottom + scrollY <= vh } : null, lockCss };
}
async function scrollUnlocked(page) {
  // try to scroll 300 px; a locked page (overflow hidden, fixed body, wheel/touch blocked) stays put
  const r = await page.evaluate(async () => {
    const y0 = scrollY; const de = document.documentElement;
    if (de.scrollHeight <= innerHeight + 10) return { ok: true, note: 'page is one screen' };
    scrollTo(0, y0 + 300); await new Promise(r => setTimeout(r, 120));
    const moved = Math.abs(scrollY - y0) > 50;
    const s = getComputedStyle(de), b = getComputedStyle(document.body);
    const hidden = /hidden|clip/.test(s.overflowY) || /hidden|clip/.test(b.overflowY) || b.position === 'fixed';
    scrollTo(0, y0); await new Promise(r => setTimeout(r, 60));
    return { ok: moved && !hidden, moved, cssLocked: hidden, note: `html ${s.overflowY}, body ${b.overflowY}${b.position === 'fixed' ? ', body fixed' : ''}` };
  });
  // and a real gesture (wheel) so a JS lock (preventDefault on wheel/touch, Lenis stopped) shows up too
  const y0 = await page.evaluate(() => scrollY);
  await page.mouse.move(195, 400).catch(() => {});
  await page.mouse.wheel(0, 400).catch(() => {});
  await page.waitForTimeout(450);
  const y1 = await page.evaluate(() => scrollY);
  r.wheel = Math.round(y1 - y0); if (Math.abs(r.wheel) < 40 && r.note !== 'page is one screen') { r.ok = false; r.note += ', wheel did not move the page'; }
  await page.evaluate(y => scrollTo(0, y), y0); await page.waitForTimeout(150);
  return r;
}

async function phoneRun() {
  const ctx = await browser.newContext(PHONE); const page = await ctx.newPage(); watch(page, 'phone');
  await page.goto(url, { waitUntil: 'commit', timeout: 30000 }); const t0 = Date.now();
  const shots = {};
  await at(t0, 1000); shots.p1 = await shot(page, 'phone-1.0s');
  await at(t0, 2500); shots.p2 = await shot(page, 'phone-2.5s');
  await at(t0, 5000); shots.p3 = await shot(page, 'phone-5.0s');
  const m = await page.evaluate(measure, [page.viewportSize().width, page.viewportSize().height]);
  m.scroll = await scrollUnlocked(page);
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await page.waitForTimeout(900); shots.mid = await shot(page, 'phone-mid');
  await ctx.close(); return { m, shots };
}
async function skipRun() {
  const ctx = await browser.newContext(PHONE); const page = await ctx.newPage(); watch(page, 'skip');
  await page.goto(url, { waitUntil: 'commit', timeout: 30000 }); const t0 = Date.now();
  await at(t0, 1000); await page.touchscreen.tap(195, 600).catch(() => {});
  await at(t0, 1600); const f = await shot(page, 'phone-skip-1.6s');
  await page.waitForTimeout(300);
  const scroll = await scrollUnlocked(page);
  await ctx.close(); return { shot: f, scroll };
}
async function deskRun() {
  const ctx = await browser.newContext(DESK); const page = await ctx.newPage(); watch(page, 'desktop');
  await page.goto(url, { waitUntil: 'commit', timeout: 30000 }); const t0 = Date.now();
  await at(t0, 5000); const f = await shot(page, 'desktop-5.0s');
  const m = await page.evaluate(measure, [page.viewportSize().width, page.viewportSize().height]);
  m.scroll = await scrollUnlocked(page);
  await ctx.close(); return { m, shot: f };
}

const [ph, sk, dk] = await Promise.all([phoneRun(), skipRun(), deskRun()]);
await browser.close();
if (server) server.close();

// ---------- live checks ----------
const live = [];
if (LIVE && /^https?:/.test(target)) {
  const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const code = async (u, ua = UA) => ((await run('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '20', '-A', ua, u])) || '000').trim();
  const origin = new URL(target).origin;
  const html = (await run('curl', ['-sL', '--max-time', '20', '-A', UA, target])) || '';
  const pg = await code(target);
  live.push({ check: 'page 200', ok: pg === '200', got: pg });
  const og = (html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i) || [])[1] || '';
  const ogAbs = /^https:\/\//.test(og);
  live.push({ check: 'og:image absolute', ok: ogAbs, got: og || '(none)' });
  if (og) { const oc = await code(ogAbs ? og.replace(/&amp;/g, '&') : new URL(og, target).href); live.push({ check: 'og:image 200', ok: oc === '200', got: oc }); }
  const bot = await code(target, 'GPTBot/1.2');
  live.push({ check: 'GPTBot 403', ok: bot === '403', got: bot });
  const rd = await code(origin + '/render/');
  live.push({ check: '/render/ 404', ok: rd === '404', got: rd });
}

// ---------- verdict ----------
const uniqErr = [...new Set(errors.map(e => e.replace(/^\[\w+\] /, '')))].map(e => { const tags = [...new Set(errors.filter(x => x.endsWith(e)).map(x => x.match(/^\[(\w+)\]/)[1]))]; return `[${tags.join(',')}] ${e}`; });
const fails = [], warns = [];
if (uniqErr.length) fails.push(`${uniqErr.length} error(s)`);
if (ph.m.overflow) fails.push(`phone overflow: content reaches ${Math.max(ph.m.scrollWidth, ...ph.m.offenders.map(o => o.right))}px > 390`);
if (dk.m.overflow) fails.push(`desktop overflow: content reaches ${Math.max(dk.m.scrollWidth, ...dk.m.offenders.map(o => o.right))}px > 1366`);
if (!ph.m.scroll.ok) fails.push(`phone scroll locked at 5 s (${ph.m.scroll.note})`);
if (!dk.m.scroll.ok) fails.push(`desktop scroll locked at 5 s (${dk.m.scroll.note})`);
for (const l of live) if (!l.ok) fails.push(`live: ${l.check} (got ${l.got})`);
if (!sk.scroll.ok) warns.push(`after a tap at 1 s the phone page was still locked at ~2 s (${sk.scroll.note}): skip may not work`);
if (ph.m.h1 != null && (ph.m.h1 < 26 || ph.m.h1 > 38)) warns.push(`phone H1 ${ph.m.h1}px (house range 26-30, formatting max 38)`);
if (ph.m.h1 == null) warns.push('no H1');
if (ph.m.h2 && (ph.m.h2[0] < 18 || ph.m.h2[1] > 30)) warns.push(`phone H2 ${ph.m.h2.join('-')}px (want 20-24, max 30)`);
if (ph.m.tallest.pct > 55) warns.push(`tallest phone image ${ph.m.tallest.pct}% of the viewport (${ph.m.tallest.el} ${ph.m.tallest.src}; want <= 55%)`);
if (!dk.m.cta) warns.push('no hero CTA found at 1366');
else if (!dk.m.cta.aboveFold) warns.push(`hero CTA "${dk.m.cta.text}" bottom at ${dk.m.cta.bottom}px, below the 768 fold`);
const pass = !fails.length;
const secs = ((Date.now() - T0) / 1000).toFixed(1);
const h2txt = ph.m.h2 ? (ph.m.h2[0] === ph.m.h2[1] ? `${ph.m.h2[0]}` : ph.m.h2.join('-')) : '-';
const line = `${pass ? 'PASS' : 'FAIL'} ${target} · ${secs}s · errors ${uniqErr.length} · overflow phone ${ph.m.overflow ? 'YES' : 'no'} / desktop ${dk.m.overflow ? 'YES' : 'no'} · scroll ${ph.m.scroll.ok ? 'free' : 'LOCKED'} · H1 ${ph.m.h1 ?? '-'}px · H2 ${h2txt}px · tallest img ${ph.m.tallest.pct}% · CTA ${dk.m.cta ? (dk.m.cta.aboveFold ? 'above' : 'BELOW') + ' fold' : 'none'}${LIVE ? ` · live ${live.filter(l => l.ok).length}/${live.length}` : ''}${warns.length ? ` · ${warns.length} warning(s)` : ''}`;

// ---------- stitch quick.png ----------
const lab = (f, l) => ['-label', l, f];
const phones = path.join(OUT, '_phones.png'), desk = path.join(OUT, '_desk.png'), head = path.join(OUT, '_head.png');
await run('montage', ['-background', '#1d1d1f', '-fill', '#f5f5f7', '-pointsize', '22', ...lab(ph.shots.p1, 'phone 1.0 s'), ...lab(ph.shots.p2, 'phone 2.5 s'), ...lab(ph.shots.p3, 'phone 5.0 s'), ...lab(ph.shots.mid, 'phone mid-page'), ...lab(sk.shot, 'tap at 1 s -> 1.6 s'), '-geometry', '390x844+10+10', '-tile', '5x1', phones]);
const W = parseInt((await run('identify', ['-format', '%w', phones])) || '2050');
await run('montage', ['-background', '#1d1d1f', '-fill', '#f5f5f7', '-pointsize', '22', ...lab(dk.shot, 'desktop 1366 x 768 at 5 s'), '-geometry', `${Math.min(W - 20, 1366)}x+10+10`, '-tile', '1x1', desk]);
const detail = [line, ...fails.map(f => 'FAIL: ' + f), ...warns.map(w => 'warn: ' + w), ...uniqErr.slice(0, 4).map(e => 'error: ' + e)].join('\n');
await run('convert', ['-background', pass ? '#0f5132' : '#842029', '-fill', 'white', '-size', `${W}x`, '-pointsize', '24', `caption:${detail}`, '-bordercolor', pass ? '#0f5132' : '#842029', '-border', '14', head]);
await run('convert', [head, phones, desk, '-background', '#1d1d1f', '-gravity', 'center', '-append', path.join(OUT, 'quick.png')]);
for (const f of [phones, desk, head]) { try { fs.unlinkSync(f); } catch {} }

const report = { target, url, pass, seconds: +secs, fails, warns, errors: uniqErr, phone: ph.m, desktop: dk.m, skip: sk.scroll, live, image: path.join(OUT, 'quick.png') };
fs.writeFileSync(path.join(OUT, 'quick.json'), JSON.stringify(report, null, 1));
console.log(line);
for (const f of fails) console.log('  FAIL ' + f);
for (const w of warns) console.log('  warn ' + w);
for (const e of uniqErr.slice(0, 12)) console.log('  ' + e);
if (ph.m.overflow) console.log('  phone overflow from: ' + ph.m.offenders.map(o => `${o.el} (right ${o.right})`).join(', '));
if (dk.m.overflow) console.log('  desktop overflow from: ' + dk.m.offenders.map(o => `${o.el} (right ${o.right})`).join(', '));
console.log(`  phone page ${ph.m.pageHeight}px (${ph.m.screens} screens) · H1 "${ph.m.h1Text || ''}" · tallest ${ph.m.tallest.el || '-'} ${ph.m.tallest.h || ''}px · desktop CTA ${dk.m.cta ? `"${dk.m.cta.text}" ${dk.m.cta.top}-${dk.m.cta.bottom}px` : '-'}`);
for (const l of live) console.log(`  live ${l.ok ? 'ok  ' : 'FAIL'} ${l.check}: ${l.got}`);
console.log(`  image: ${path.join(OUT, 'quick.png')}`);
process.exit(pass ? 0 : 1);
