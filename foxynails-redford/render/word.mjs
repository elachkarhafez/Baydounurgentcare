/* Foxy Nails has no logo anywhere we could find (unclaimed Google listing, no site, no socials).
   So the wordmark is their name set in Shrikhand (OFL), rendered here one letter at a time
   into masks that trace.py turns into potrace paths for the opening and the nav.
   Usage: node word.mjs <outDir>   (needs the shim at /opt/chr/launch.mjs) */
import {launch} from '/opt/chr/launch.mjs';
import fs from 'fs';
import path from 'path';
const out = path.resolve(process.argv[2] || 'masks');
fs.mkdirSync(out, {recursive: true});
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../fonts/shrikhand-400.woff2')).toString('base64');
const word = 'Foxy Nails';
const html = `<!doctype html><style>@font-face{font-family:S;src:url(${font})}
html,body{margin:0;background:#fff}#w{font:400 240px/1 S;position:absolute;left:40px;top:40px;white-space:pre;color:#000;font-kerning:normal}
#w span{color:#000}#w.solo span{color:transparent}#w.solo span.on{color:#000}</style>
<div id=w>${[...word].map(c => `<span>${c === ' ' ? ' ' : c}</span>`).join('')}</div>`;
const b = await launch();
const p = await b.newPage({viewport: {width: 1800, height: 420}, deviceScaleFactor: 1});
await p.setContent(html);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
const box = await p.evaluate(() => {const r = document.getElementById('w').getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height};});
const clip = {x: 0, y: 0, width: Math.ceil(box.x + box.w + 60), height: 400};
await p.screenshot({path: path.join(out, 'all.png'), clip});
await p.evaluate(() => document.getElementById('w').classList.add('solo'));
const n = word.length;
for (let i = 0; i < n; i++) {
  if (word[i] === ' ') continue;
  await p.evaluate(i => {document.querySelectorAll('#w span').forEach((s, j) => s.classList.toggle('on', j === i));}, i);
  await p.screenshot({path: path.join(out, `l${String(i).padStart(2, '0')}.png`), clip});
}
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({word, clip}));
await b.close();
console.log('masks ->', out, clip);
