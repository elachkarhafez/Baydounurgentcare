// tiny static server for local QA (range requests for video), same as kit/qa/quick.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', txt: 'text/plain' };
export async function serve(dir) {
  const root = path.resolve(dir);
  const server = http.createServer((req, res) => {
    let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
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
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}
