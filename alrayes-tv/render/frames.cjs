// node frames.cjs <index.html> <outdir> <tv>  -> <outdir>/00000.jpg .. (60 s at FPS, default 60)
// SCALE=2 renders 2160x3840 (same 1080x1920 layout, twice the pixels); Q sets JPEG quality (default 93).
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
(async () => {
  const [file, out, tv] = process.argv.slice(2), FPS = +(process.env.FPS || 60), N = 60 * FPS, SCALE = +(process.env.SCALE || 1), Q = +(process.env.Q || 93);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SCALE });
  await p.goto('file://' + file + `?tv=${tv}&cap=1&still=1`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => window.renderAt(t), f / FPS);
    await p.screenshot({ path: `${out}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: Q });
    if (f % 300 === 0) console.log(`tv${tv} ${f}/${N}`);
  }
  await b.close(); console.log(`tv${tv} done`);
})();
