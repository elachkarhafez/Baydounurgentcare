#!/usr/bin/env node
// Scaffold a new prime site.
//   node .claude/skills/ela-studio/kit/prime/new-site.mjs <folder> --name "Biz Name" --project <vercel-name>
// Creates <folder>/ (relative to where you run it) with the bot-blocking files, media/, and render/ holding
// tpl.html, site.css, site.js, build.py and og.html. Never overwrites: an existing non-empty folder is refused.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const KIT = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(KIT, '../../../../..');
const args = process.argv.slice(2);
const flag = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const folder = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const name = flag('name'), project = flag('project') || (folder && path.basename(folder));
if (!folder || !name) {
  console.error('usage: node new-site.mjs <folder> --name "Biz Name" --project <vercel-name>');
  process.exit(1);
}
const site = path.resolve(folder), key = path.basename(site);
if (fs.existsSync(site) && fs.readdirSync(site).length) { console.error(`refusing: ${site} exists and is not empty`); process.exit(1); }

const fill = s => s.replaceAll('__NAME__', name.replace(/[<>&"]/g, '')).replaceAll('__KEY__', key).replaceAll('__PROJECT__', project).replaceAll('__KIT__', path.relative(ROOT, site).startsWith('..') ? KIT : ''); // absolute kit path only for sites outside the repo
fs.mkdirSync(path.join(site, 'media'), { recursive: true });
fs.mkdirSync(path.join(site, 'render/srcimg'), { recursive: true });

// bot blocking: the same files every live site ships (bazzivtg is the reference copy)
const noai = fs.existsSync(path.join(ROOT, 'bazzivtg/vercel.json')) ? path.join(ROOT, 'bazzivtg') : path.join(KIT, '../../assets/noai');
for (const f of ['vercel.json', 'robots.txt']) fs.copyFileSync(path.join(noai, f), path.join(site, f));
const vi = path.join(ROOT, 'bazzivtg/.vercelignore');
fs.writeFileSync(path.join(site, '.vercelignore'), fs.existsSync(vi) ? fs.readFileSync(vi, 'utf8') : 'render/\n');

for (const f of ['tpl.html', 'site.css', 'site.js', 'build.py', 'og.html'])
  fs.writeFileSync(path.join(site, 'render', f), fill(fs.readFileSync(path.join(KIT, 'starter', f), 'utf8')));

const rel = p => path.relative(process.cwd(), p) || '.';
const R = rel(path.join(site, 'render')), K = rel(KIT);
console.log(`created ${rel(site)}/ for ${name}  (vercel project: ${project})

next:
 1. logo     save their real logo (largest clean copy: website PNG/SVG, Square/Toast assets, IG avatar) to ${R}/srcimg/
             /usr/bin/python3 -I ${K}/trace.py ${R}/srcimg/<logo> ${R}
             look at ${R}/preview.png, then write ${R}/trace-spec.json (merge/split/rename/groups/fills) and run again with --spec
 2. facts    fill window.CONFIG at the top of ${R}/tpl.html (real facts only)
 3. concept  replace the REPLACE sections in tpl.html + site.css with this business's own concept, fonts and colours
 4. opening  write the beats in ${R}/site.js (trace, ignite, stutter, rise, fill, pop, sweep, particles, custom)
 5. build    /usr/bin/python3 -I ${R}/build.py
 6. look     python3 -m http.server 8765 (repo root), then phone 390x844 + 360x740 first, desktop after; fresh visit, second visit, reduced motion
 7. preview  design ${R}/og.html, then: node ${rel(path.join(KIT, '../og/card.mjs'))} ${rel(site)} https://${project}.vercel.app
 8. ship     commit, push, deploy with rootDirectory "${key}", curl the og:image for a 200, GPTBot gets 403`);
