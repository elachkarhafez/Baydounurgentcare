// Evolve's wall sign, rebuilt as dimensional letters and lit by the clinic's real hours.
// Renders on demand: pointer moves, state changes, scroll progress and resizes request frames.
// Phones run a slow idle sweep only while the sign is on screen.
import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEPTH = .06, STANDOFF = .024, RULE_Y = -.28, RULE_H = .055;
const RED = '#c41e2a';

export async function createSign({ canvas, open, phone, reduced, onFirstFrame, card = false }) {
  // card: the sign as a calm product shot inside a framed card (no window light, no dust, centred framing)
  const [stencilJSON, sansJSON] = await Promise.all([
    fetch('fonts/allerta.json').then(r => r.json()),
    fetch('fonts/montserrat800.json').then(r => r.json())
  ]);
  const stencil = new Font(stencilJSON), sans = new Font(sansJSON);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;   // shadows re-render only when a light actually moves
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, .05, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;

  // wall: their greige drywall with a faint plaster tooth
  const bump = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 56; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 8); return t;
  })();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xa69f94, roughness: .97, bumpMap: bump, bumpScale: .003 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), wallMat);
  wall.receiveShadow = true; scene.add(wall);

  const mats = {
    charcoal: new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: .55, metalness: .05 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 }),
    red: new THREE.MeshStandardMaterial({ color: 0x7a0a12, roughness: .36, emissive: 0xff1e10, emissiveIntensity: 0 }),
    // the rule reads as one flat red, the same red as the page (so the hand-off to the Today band has no colour jump)
    rule: new THREE.MeshBasicMaterial({ color: RED, toneMapped: false })
  };

  // one merged mesh per word (one draw call instead of one per letter); yields to the main thread between words
  const yieldFrame = () => new Promise(r => setTimeout(r, 0));
  async function word(font, text, size, tracking, mat) {
    const g = new THREE.Group(), parts = []; let x = 0; const scale = size / font.data.resolution;
    for (const ch of text) {
      if (ch === ' ') { x += (font.data.glyphs[' ']?.ha || 300) * scale + tracking * size; continue; }
      const geo = new THREE.ExtrudeGeometry(font.generateShapes(ch, size), { depth: DEPTH, curveSegments: phone ? 4 : 7, bevelEnabled: true, bevelThickness: .006, bevelSize: .004, bevelSegments: phone ? 1 : 2 });
      geo.translate(x, 0, 0); parts.push(geo);
      x += font.data.glyphs[ch].ha * scale + tracking * size;
    }
    const m = new THREE.Mesh(mergeGeometries(parts), mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
    parts.forEach(p => p.dispose());
    g.userData.width = x - tracking * size;
    await yieldFrame();
    return g;
  }

  // the layout of the real sign: left aligned, stencil line on top, red rule under URGENT CARE, tracked DEARBORN
  const sign = new THREE.Group(); scene.add(sign);
  const l1 = await word(stencil, 'EVOLVE MEDICAL', .62, .07, mats.charcoal);
  const l2a = await word(sans, 'URGENT', 1, 0, mats.white);
  const l2b = await word(sans, 'CARE', 1, 0, mats.red);
  const GAP = .32;
  l2b.position.x = l2a.userData.width + GAP;
  const W = l2a.userData.width + GAP + l2b.userData.width;
  const l3 = await word(stencil, 'DEARBORN', .4, .95, mats.charcoal);
  l1.position.y = 1.25; l3.position.y = -.92;
  l1.scale.x = W / l1.userData.width; l3.scale.x = W / l3.userData.width;
  const rule = new THREE.Mesh(new THREE.BoxGeometry(W, RULE_H, .03), mats.rule);
  rule.position.set(W / 2, RULE_Y, .015); rule.castShadow = true;
  sign.add(l1, l2a, l2b, l3, rule);
  const TOP = 1.25 + .62 * .72, BOTTOM = -.92, CY = (TOP + BOTTOM) / 2;
  sign.position.set(-W / 2, -CY, STANDOFF);
  const ruleWorldY = RULE_Y - CY;

  // ---- light. Key: a grazing directional light that swings with the pointer, so the shadows change sides.
  const hemi = new THREE.HemisphereLight(0xfffaf2, 0x6f675d, .9); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff3e4, 2.6);
  key.castShadow = true; key.shadow.mapSize.set(phone ? 1536 : 2048, phone ? 1536 : 2048);
  key.shadow.bias = -.0004; key.shadow.normalBias = .003;
  Object.assign(key.shadow.camera, { left: -W * .75, right: W * .75, top: 2.4, bottom: -2.4, near: .1, far: 30 });
  scene.add(key, key.target);
  // wash: a soft pool that follows the pointer across the wall (a narrow, grazing cone, not a blown-out disc)
  const wash = new THREE.SpotLight(0xfff0dc, 60, 30, .3, 1, 1.2); scene.add(wash, wash.target);
  // after hours: a cold spill from the street and a thin rim on the letter edges
  const night = new THREE.SpotLight(0x8ea6ff, 0, 30, .75, 1, 1.4); night.position.set(5.5, -1.6, 5); night.target.position.set(0, .2, 0); scene.add(night, night.target);
  const rim = new THREE.DirectionalLight(0xc9d4ff, 0); rim.position.set(-5, 3, 1.2); scene.add(rim);
  // window blinds: the storefront on Dix throws slatted light across the wall
  // (warm sun while the clinic is open, a cold streetlight through the same blinds after hours)
  const blindsTex = (() => {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
    x.filter = 'blur(2.5px)'; x.fillStyle = '#fff';
    const panes = [[40, 236], [276, 472]];                      // two panes split by a mullion
    for (const [a, b] of panes) for (let y = 30; y < N - 30; y += 26) x.fillRect(a, y, b - a, 15);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const SUN = new THREE.Color(0xffd9a8), STREET = new THREE.Color(0x9db4ff);
  const blinds = new THREE.SpotLight(0xffd9a8, 0, 40, .62, .45, 1.1);
  blinds.map = blindsTex; blinds.castShadow = !card;
  blinds.shadow.mapSize.set(phone ? 512 : 1024, phone ? 512 : 1024); blinds.shadow.bias = -.0004;
  blinds.position.set(9, 6.5, 7.5); blinds.target.position.set(-1.2, -.6, 0);
  if (!card) scene.add(blinds, blinds.target);

  // dust: motes drifting in the window light (warm and bright by day, faint and cold at night)
  const DUST = card ? 0 : phone ? 160 : 420;
  const dustGeo = new THREE.BufferGeometry(), dp = new Float32Array(DUST * 3), dv = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dp[i * 3] = (Math.random() - .5) * W * 1.9; dp[i * 3 + 1] = -2.2 + Math.random() * 4.8; dp[i * 3 + 2] = .15 + Math.random() * 2.2;
    dv[i * 3] = (Math.random() - .3) * .0009; dv[i * 3 + 1] = (Math.random() - .55) * .0006; dv[i * 3 + 2] = (Math.random() - .5) * .0004;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const mote = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const dustMat = new THREE.PointsMaterial({ size: phone ? .028 : .022, map: mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe0b0, opacity: .5, toneMapped: false });
  const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);
  const DUST_SUN = new THREE.Color(0xffe0b0), DUST_NIGHT = new THREE.Color(0x9fb6ff);
  function driftDust() {
    for (let i = 0; i < DUST; i++) {
      const k = i * 3;
      dp[k] += dv[k]; dp[k + 1] += dv[k + 1] + Math.sin((performance.now() * .0003) + i) * .00015; dp[k + 2] += dv[k + 2];
      if (dp[k] > W * .95) dp[k] = -W * .95; if (dp[k] < -W * .95) dp[k] = W * .95;
      if (dp[k + 1] > 2.6) dp[k + 1] = -2.2; if (dp[k + 1] < -2.2) dp[k + 1] = 2.6;
      if (dp[k + 2] < .15 || dp[k + 2] > 2.4) dv[k + 2] *= -1;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }

  // halo: CARE's own shape, blurred, glowing on the wall behind the letters (halo-lit channel letters)
  await document.fonts.load('800 40px Montserrat');
  const halo = (() => {
    const CW = 700, CH = 320, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
    x.font = '800 125px Montserrat, Arial Black, sans-serif'; x.fillStyle = '#ff2e1e';
    const ox = 110, base = 222;
    x.filter = 'blur(30px)'; x.fillText('CARE', ox, base); x.fillText('CARE', ox, base);
    x.filter = 'blur(11px)'; x.fillText('CARE', ox, base);
    x.filter = 'blur(3px)'; x.globalAlpha = .85; x.fillText('CARE', ox, base);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const k = l2b.userData.width / x.measureText('CARE').width;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(CW * k, CH * k), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false }));
    m.position.set(sign.position.x + l2b.position.x - ox * k + CW * k / 2, sign.position.y + (base - CH / 2) * k, .004);
    scene.add(m); return m;
  })();

  // ---- state: lit (open) vs after hours, blended so a toggle is a lighting change, not a cut
  const LIT = card
    ? { wall: new THREE.Color(0xa8a196), hemi: .7, key: 3.1, wash: 0, night: 0, rim: 0, halo: 0, emis: 0, env: .05, exp: 1.0, blinds: 0 }
    : { wall: new THREE.Color(0xa69f94), hemi: .62, key: 2.2, wash: 40, night: 0, rim: 0, halo: 0, emis: 0, env: .05, exp: 1.0, blinds: 190 };
  const DARK = { wall: new THREE.Color(0x15171c), hemi: .07, key: 0, wash: 0, night: 26, rim: 1.4, halo: 1, emis: .9, env: .02, exp: 1.0, blinds: card ? 0 : 70 };
  let lit = open ? 1 : 0, litTarget = lit, glow = 1;   // glow: multiplier on the CARE neon (used by ignite)
  function applyState() {
    const a = DARK, b = LIT, t = lit, mix = (u, v) => u + (v - u) * t;
    wallMat.color.copy(a.wall).lerp(b.wall, t);
    hemi.intensity = mix(a.hemi, b.hemi); key.intensity = mix(a.key, b.key); wash.intensity = mix(a.wash, b.wash);
    night.intensity = mix(a.night, b.night); rim.intensity = mix(a.rim, b.rim);
    blinds.intensity = mix(a.blinds, b.blinds); blinds.color.copy(STREET).lerp(SUN, t);
    dustMat.color.copy(DUST_NIGHT).lerp(DUST_SUN, t);
    halo.material.opacity = mix(a.halo, b.halo) * glow; mats.red.emissiveIntensity = mix(a.emis, b.emis) * glow;
    scene.environmentIntensity = mix(a.env, b.env); renderer.toneMappingExposure = mix(a.exp, b.exp);
  }

  // ---- camera: the framed sign (progress 0) gliding down onto the red rule (progress 1)
  let aspect = 1, view = { frac: .56, centerY: .40 }, progress = 0;
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  function framed() {
    const dist = W / (view.frac * 2 * tanH * aspect);
    const visH = 2 * dist * tanH, off = visH * (.5 - view.centerY);
    return { x: card ? .8 : aspect < 1.3 ? .4 : 1.7, y: -off - .3, z: dist, tx: 0, ty: -off };
  }
  function onRule() {
    const visH = RULE_H / .25, dist = (visH / 2) / tanH;   // the rule fills a quarter of the frame, edge to edge
    const off = visH * .04;                                 // ...and sits at 46% from the top, not dead centre
    return { x: 0, y: ruleWorldY - off, z: dist + .05, tx: 0, ty: ruleWorldY - off };
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  // ---- pointer / idle light
  let px = .15, py = .3, tx = .15, ty = .3, idle = false, idleT0 = 0, sweeping = false;
  function placeLight() {
    // swing the key from far left to far right of the sign: shadows fall right, then left
    const sx = (px - .5) * 2;                              // -1 .. 1
    key.position.set(sx * 7, 2.6 - (py - .5) * 3, 3.2);
    key.target.position.set(0, 0, 0);
    // the wash travels across the sign with the pointer
    const wx = sx * W * .55, wy = .5 - (py - .5) * 1.6;
    wash.position.set(wx - 2.2 * Math.sign(sx || 1), wy + 3.2, 3.4);
    wash.target.position.set(wx, wy - .4, 0);
  }

  let raf = 0, visible = true, first = true, lastIdle = 0, shadowDirty = true;
  function frame(now) {
    raf = 0;
    if (idle && now - lastIdle < 32 && !first) { request(); return; }
    lastIdle = now;
    let busy = false, lightDirty = first;
    if (idle) { const t = ((now - idleT0) / 12000) % 1; tx = .5 - Math.cos(t * Math.PI * 2) * .42; ty = .32 + Math.sin(t * Math.PI * 2) * .08; busy = true; }
    px += (tx - px) * .07; py += (ty - py) * .07;
    if (Math.abs(tx - px) + Math.abs(ty - py) > .0008) { busy = true; lightDirty = true; }
    if (Math.abs(litTarget - lit) > .002) { lit += (litTarget - lit) * .085; busy = true; lightDirty = true; } else lit = litTarget;
    if (idle) lightDirty = true;
    applyState(); placeLight();
    const a = framed(), b = onRule(), e = ease(progress), ex = ease(Math.min(1, progress / .6));
    const parX = (px - .5) * (1 - e) * .5, parY = (py - .5) * (1 - e) * .3;
    const z = a.z * Math.pow(b.z / a.z, e);                 // dolly in log space so the zoom feels even
    camera.position.set(a.x + (b.x - a.x) * ex + parX, a.y + (b.y - a.y) * e - parY, z);
    camera.lookAt(a.tx + (b.tx - a.tx) * ex, a.ty + (b.ty - a.ty) * e, 0);
    // the dust fades as the camera glides in to the rule, and stays still under reduced motion
    dustMat.opacity = (.12 + .38 * lit) * (1 - e);
    if (DUST && !reduced && dustMat.opacity > .01) { driftDust(); busy = true; }
    if (lightDirty || shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera);
    if (first) { first = false; onFirstFrame && onFirstFrame(); }
    if (busy && visible && !document.hidden) request();
  }
  function request() { if (!raf) raf = requestAnimationFrame(frame); }

  function resize() {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    aspect = r.width / r.height; camera.aspect = aspect;
    view = card ? { frac: aspect < 1 ? .86 : .78, centerY: .5 } : aspect < 1.3 ? { frac: .9, centerY: .5 } : { frac: Math.min(.56, .78 / aspect + .1), centerY: .38 };
    camera.updateProjectionMatrix(); shadowDirty = true; request();
  }
  applyState(); placeLight();
  // pre-compile shaders, but never let it hold the first frame hostage (it polls on animation frames)
  if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera).catch(() => {}), new Promise(r => setTimeout(r, 1200))]);
  new ResizeObserver(resize).observe(canvas);
  resize();

  // the pointer owns the light as soon as it moves (it also cancels the load-time sweep)
  if (!reduced && !phone) addEventListener('pointermove', e => { sweeping = false; const r = canvas.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; request(); }, { passive: true });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) request(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) request(); });

  return {
    setOpen(v, instant) { litTarget = v ? 1 : 0; if (instant || reduced) lit = litTarget; request(); },
    setProgress(p) { progress = Math.max(0, Math.min(1, p)); request(); },
    // phones: a slow sweep across the sign while it is on screen
    startIdle() { if (reduced) return; idle = true; idleT0 = performance.now(); request(); },
    // desktop: one pass on load so the light is noticed, then the pointer owns it
    sweep() {
      if (reduced) return;
      const t0 = performance.now(); sweeping = true;
      const step = now => { if (!sweeping) return; const t = Math.min(1, (now - t0) / 2600); tx = .1 + .8 * ease(t); request(); if (t < 1) requestAnimationFrame(step); else sweeping = false; };
      requestAnimationFrame(step);
    },
    // arrival: open -> the ceiling lights flicker on like the clinic's fluorescent panels;
    // after hours -> the red CARE letters strike like a neon tube. Starts dark, ends in the true state.
    ignite() {
      if (reduced) return;
      const day = litTarget === 1;
      const seq = [[0, 0], [260, .55], [330, .04], [470, .8], [520, .15], [640, .95], [700, .5], [860, 1]];
      const set = v => { if (day) { lit = litTarget = v; glow = v >= 1 ? 1 : 0; } else glow = v; shadowDirty = true; request(); };
      set(0);
      seq.forEach(([t, v]) => setTimeout(() => set(v), 220 + t));
    },
    render: request
  };
}
