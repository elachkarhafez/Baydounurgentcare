// Builds index.html from render/index.src.html, putting the AJ monogram (Marcellus glyph outlines, from glyphs.mjs) in place.
// No AJ logo exists anywhere public, so the mark is their name set in the display face, as real vector paths.
import fs from 'fs'; import path from 'path';
const dir = path.dirname(new URL(import.meta.url).pathname), site = path.join(dir, '..');
const g = JSON.parse(fs.readFileSync(path.join(dir, 'glyphs.json'), 'utf8'));
const ds = g.aj.parts.map(p => p.d);
const fill = ds.map(d => `<path d="${d}"/>`).join('');
const clip = ds.map(d => `<path d="${d}"/>`).join('');
const intro = ds.map(d => `<path class="f" d="${d}"/>`).join('') + ds.map(d => `<path class="o" pathLength="1" d="${d}"/>`).join('');
let h = fs.readFileSync(path.join(dir, 'index.src.html'), 'utf8').replace('__MARK_FILL__', fill).replace('__MARK_CLIP__', clip).replace('__MARK_INTRO__', intro);
fs.writeFileSync(path.join(site, 'index.html'), h);
fs.writeFileSync(path.join(site, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -8 256 256"><rect x="-30" y="-8" width="256" height="256" rx="56" fill="#f8f1ec"/><g fill="#a3123a">${fill}</g></svg>`);
fs.writeFileSync(path.join(dir, 'mark.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 22 200 198"><g fill="#a3123a">${fill}</g></svg>`);
console.log('built', h.length);
