// renders media/wordmark.svg to media/email-logo.png (transparent, 2x) for the HTML emails (email clients don't show SVG)
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url); let pw; for (const t of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { pw = require(t); break; } catch {} }
const site = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const svg = fs.readFileSync(site + '/media/wordmark.svg', 'utf8').replace('<svg ', '<svg width="360" style="display:block" ');
const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 360, height: 200 }, deviceScaleFactor: 1 });
await p.setContent(`<body style="margin:0;background:transparent">${svg}</body>`); const el = await p.$('svg');
await el.screenshot({ path: site + '/media/email-logo.png', omitBackground: true }); await b.close(); console.log('email-logo.png');
