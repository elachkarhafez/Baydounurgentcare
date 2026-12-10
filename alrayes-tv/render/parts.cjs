// node render/parts.cjs -> media/parts.js : the potrace traces of their logo (render/src/*-trace.svg) as path data.
// The traces came from their printed menu (alrayes/render/src/user): gold mask, 4x upscale, potrace -s.
const fs = require('fs'), path = require('path'), d = path.join(__dirname, 'src');
const read = f => { const s = fs.readFileSync(path.join(d, f), 'utf8');
  const [, w, h] = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  return { w: +w, h: +h, paths: [...s.matchAll(/<path d="([^"]+)"/g)].map(m => m[1].replace(/\s+/g, ' ')) }; };
fs.writeFileSync(path.join(__dirname, '..', 'media', 'parts.js'), 'window.PARTS=' + JSON.stringify({ logo: read('logo-trace.svg'), palace: read('palace-trace.svg') }) + ';\n');
