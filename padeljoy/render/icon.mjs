// renders media/logo.svg to media/icon.png (512 px, navy behind) in Chromium. Run after the logo changes; build.py keeps it.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url); let pw; for (const t of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { pw = require(t); break; } catch {} }
const site = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const svg = fs.readFileSync(site + '/media/logo.svg', 'utf8').replace('<svg ', '<svg width="488" height="488" ');
const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 512, height: 512 } });
await p.setContent(`<body style="margin:0;background:#02174E;display:grid;place-items:center;height:512px">${svg}</body>`);
await p.waitForTimeout(200); await p.screenshot({ path: site + '/media/icon.png' }); await b.close(); console.log('icon.png');
