// Renders one Zo's TV board to a seamless 30 s 1080p MP4 loop.
// Serve the site folder on :8765 first (python3 -m http.server 8765 --directory zosgoodburger), then:
// node zosgoodburger/render/tv-render.cjs <n> <out.mp4>   (needs Playwright + ffmpeg)
const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async () => {
  const n = process.argv[2], out = process.argv[3], LOOP = 30, FPS = 30, N = LOOP * FPS;
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(`http://127.0.0.1:8765/tv/?tv=${n}&cap=1`);
  await p.waitForFunction(() => window.__ready);
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',
    '-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-profile:v','high','-level','4.1','-g',String(FPS*2),'-movflags','+faststart', out]);
  ff.stderr.on('data', d => process.stderr.write(d));
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => window.renderAt(t), f / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`tv${n} ${f}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log(`tv${n} done`);
})();
