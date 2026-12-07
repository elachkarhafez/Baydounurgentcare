// Records one Furon Bayroot TV screen to a seamless 60 s MP4 loop (1080x1920 portrait, plays from a USB stick).
// node furonbayroot-tv/render.js <tv 1|2|3> <out.mp4>   [FPS=30] [QUALITY=max for lossless PNG frames, one encode]
// Opens index.html straight from disk, steps window.renderAt(t) frame by frame and pipes the frames to ffmpeg.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const tv = process.argv[2], out = process.argv[3], LOOP = 60, FPS = +(process.env.FPS || 30), N = LOOP * FPS, MAX = process.env.QUALITY === 'max';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'index.html') + `?tv=${tv}&cap=1&still=1`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 180000 });
  const level = FPS > 30 ? '4.2' : '4.1';
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', MAX ? 'png' : 'mjpeg', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', MAX ? 'veryslow' : 'slow', '-tune', 'animation', '-crf', MAX ? '12' : '16', '-maxrate', '24M', '-bufsize', '48M',
    '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
    '-profile:v', 'high', '-level', level, '-r', String(FPS), '-g', String(FPS), '-keyint_min', String(FPS), '-sc_threshold', '0',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-t', String(LOOP), '-movflags', '+faststart', out];
  const ff = spawn('ffmpeg', args); ff.stderr.on('data', d => process.stderr.write(d));
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => window.renderAt(t), f / FPS);
    const buf = await p.screenshot(MAX ? { type: 'png' } : { type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`tv${tv} ${f}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log(`tv${tv} done`);
})();
