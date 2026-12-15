// Living background, after the Baydoun hero: a slow flowing field with a glow that follows the pointer and a
// heartbeat. 'fog' (the hero) is the first version's charcoal and red; 'light' is the quiet greige flow for open areas.
// One small WebGL canvas per section, drawn only while that section is on screen.
// During the logo intro the hero field takes its cues from the intro (window 'introfx' events): the glow sits behind
// the mark and the beats are the intro's, then on 'introexit' it drifts back and finds its own pulse.
// Reduced motion: one still frame.
// Shader note: no pow() on values that can go negative and no reversed smoothstep edges; both are undefined in GLSL
// and on some GPUs they turn the whole field into a flat colour.
const PALETTES = {
  // fog: the hero, exactly the first version's charcoal-and-red flow (owner: "how it was at the start"), red a touch brighter
  fog:   { base: [.047, .05, .058], mid: [.15, .155, .17], hot: [.97, .15, .2], warm: [1, .58, .52], kHot: .85, kWarm: .42, kGlow: .55, kVig: 1, beat: 1 },
  light: { base: [.965, .96, .948], mid: [.9, .887, .862], hot: [.86, .5, .5], warm: [0, 0, 0], kHot: .32, kWarm: 0, kGlow: .22, kVig: 0, beat: 0 }
};
const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FS = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float beat;
uniform vec3 cBase, cMid, cHot, cWarm; uniform float kHot, kWarm, kGlow, kVig, seed;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n(p); p = p*2.03 + 7.1; a *= .5; } return v; }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*r) / r.y + seed;
  float tt = t * .06;
  vec2 q = vec2(fbm(p*1.6 + tt), fbm(p*1.6 - tt + 3.1));
  float f = fbm(p*1.3 + q*1.8 + vec2(tt*1.6, -tt));
  vec3 c = mix(cBase, cMid, smoothstep(.15, .7, f));
  c = mix(c, cHot, smoothstep(.45, .85, f) * kHot);
  float hi = smoothstep(.6, .95, f);
  c += cWarm * hi * hi * kWarm;
  vec2 mm = (m - .5*r) / r.y + seed;
  float g = exp(-5. * length(p - mm));
  c = mix(c, cHot, clamp(g * kGlow * (1. + beat * .9), 0., 1.));
  c *= mix(1., .55 + .55 * (1. - smoothstep(.1, 1.5, length(p - seed - vec2(.3, .1)))), kVig);
  c *= 1. + beat * .06 * kVig;
  gl_FragColor = vec4(c, 1.);
}`;

export function mountField(host, { palette = 'fog', reduced = false, phone = false, seed = 0, intro = false } = {}) {
  const P = PALETTES[palette];
  const canvas = document.createElement('canvas');
  canvas.className = 'field'; canvas.setAttribute('aria-hidden', 'true');
  host.classList.add('field-' + palette);
  host.prepend(canvas);
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) { canvas.remove(); return null; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Field shader:', gl.getProgramInfoLog(prog)); canvas.remove(); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(prog, k);
  gl.uniform3fv(U('cBase'), P.base); gl.uniform3fv(U('cMid'), P.mid); gl.uniform3fv(U('cHot'), P.hot); gl.uniform3fv(U('cWarm'), P.warm);
  for (const k of ['kHot', 'kWarm', 'kGlow', 'kVig']) gl.uniform1f(U(k), P[k]);
  gl.uniform1f(U('seed'), seed);
  const ur = U('r'), ut = U('t'), um = U('m'), ub = U('beat');

  // soft fog: a fraction of the CSS resolution is plenty
  const scale = Math.min(devicePixelRatio || 1, 1.5) * (phone ? .45 : .6);
  let mx = 0, my = 0, tx = 0, ty = 0, pointer = false, visible = false, raf = 0, lastT = 20;
  // intro hand-off: where the glow should sit (client px) and whether the heartbeat is ours yet
  let aim = null, auto = true, kicks = [];
  const toCanvas = ([x, y]) => { const r = canvas.getBoundingClientRect(); return [(x - r.left) * scale, (r.bottom - y) * scale]; };
  if (intro && document.documentElement.classList.contains('intro-hold')) {
    auto = false;
    const take = d => {
      if (!d) return;
      if ('aim' in d) aim = d.aim;
      if (d.kick) { const n = performance.now(); kicks.push([n, d.kick], [n + 190, d.kick * .6]); wake(); }
    };
    take(window.__introAim && { aim: window.__introAim });
    addEventListener('introfx', e => take(e.detail));
    addEventListener('introexit', () => { aim = null; auto = true; }, { once: true });
  }
  const size = () => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (aim) [mx, my] = [tx, ty] = toCanvas(aim);
    else if (!pointer) { mx = tx = canvas.width * .72; my = ty = canvas.height * .55; }
    draw(lastT, 0);
  };
  function draw(t, beat) {
    gl.uniform2f(ur, canvas.width, canvas.height); gl.uniform1f(ut, t);
    gl.uniform2f(um, mx, my); gl.uniform1f(ub, beat);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // the glow follows the pointer over this section; with no pointer (touch) it drifts slowly on its own
  if (!reduced) host.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || aim) return;
    pointer = true; const r = canvas.getBoundingClientRect();
    tx = (e.clientX - r.left) * scale; ty = (r.bottom - e.clientY) * scale;
  }, { passive: true });
  const t0 = performance.now();
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    if (aim) [tx, ty] = toCanvas(aim);
    else if (!pointer) { tx = canvas.width * (.62 + .22 * Math.sin(t * .23)); ty = canvas.height * (.52 + .2 * Math.cos(t * .19)); }
    const ease = aim ? .12 : .05;
    mx += (tx - mx) * ease; my += (ty - my) * ease;
    // heartbeat: two quick thumps a beat (the hero's own clock), or the intro's beats while it plays
    const ph = (t * .8) % 1;
    let beat = auto ? P.beat * (Math.exp(-60 * (ph - .05) ** 2) + .6 * Math.exp(-60 * (ph - .2) ** 2)) : 0;
    kicks = kicks.filter(([k0]) => now - k0 < 1500);
    for (const [k0, s] of kicks) { const dt = (now - k0) / 1000; if (dt > 0) beat += s * Math.exp(-dt * 7) * (1 - Math.exp(-dt * 70)) * 1.6; }
    lastT = 20 + t; draw(lastT, beat);
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (reduced) { draw(lastT, 0); return; } if (!raf && visible) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); }, { rootMargin: '80px' }).observe(host);
  new ResizeObserver(size).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) wake(); });
  size();
  requestAnimationFrame(() => host.classList.add('field-on'));
  return { canvas };
}
