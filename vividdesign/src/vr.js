// Vivid walkthrough viewer: equirectangular 360 rooms, damped look, drag / pinch / wheel / keys / phone motion,
// hotspots that step you into the next room, a live floor plan, and a split-screen viewer mode.
// Bundled with kit/build3d/build.sh into ../assets/vr.js.
import {
  WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, MeshBasicMaterial, Mesh, TextureLoader,
  SRGBColorSpace, LinearFilter, Quaternion, Euler, Vector3, MathUtils
} from 'three';

const D2R = Math.PI / 180;
const clamp = MathUtils.clamp;
const zee = new Vector3(0, 0, 1);
const q1 = new Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)); // - PI/2 around the x-axis
const eul = new Euler();
const qTmp = new Quaternion();

// yaw right-positive, pitch up-positive, both from the image centre (which faces -Z here)
export function dirFrom(yaw, pitch, out = new Vector3()) {
  const y = yaw * D2R, p = pitch * D2R;
  return out.set(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
}

export function createViewer(host, opts) {
  const { rooms, start, onRoom, onFrame, reduced = false } = opts;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  const canvas = renderer.domElement; canvas.className = 'vr-canvas';
  host.prepend(canvas);
  renderer.setClearColor(0x0b0b0b, 1);
  const scene = new Scene();
  const cam = new PerspectiveCamera(72, 1, 0.1, 200);
  cam.rotation.order = 'YXZ';
  const camL = cam.clone(), camR = cam.clone();

  const geo = new SphereGeometry(60, 96, 48); geo.scale(-1, 1, 1);
  const mk = () => { const m = new Mesh(geo, new MeshBasicMaterial({ transparent: true, opacity: 1, depthWrite: false })); m.rotation.y = -Math.PI / 2; scene.add(m); return m; };
  const front = mk(), back = mk(); back.visible = false; back.renderOrder = 1;
  const loader = new TextureLoader();
  const tex = {};
  const maxTex = renderer.capabilities.maxTextureSize;
  function load(id, hi) {
    const r = rooms[id], key = id + (hi ? ':hi' : ':lo');
    if (tex[key]) return tex[key];
    const url = hi && maxTex >= 4096 ? r.hi : r.lo;
    tex[key] = new Promise((res, rej) => loader.load(url, t => {
      t.colorSpace = SRGBColorSpace; t.generateMipmaps = false; t.minFilter = LinearFilter; t.magFilter = LinearFilter;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); res(t);
    }, undefined, rej));
    return tex[key];
  }

  // ---- look state
  const st = {
    lon: rooms[start].yaw0 || 0, lat: 0, fov: 72, fovT: 72,
    gyro: false, gyroOK: false, yawOff: 0, auto: false, split: false,
    room: start, busy: false, interactive: false, visible: true, running: true, last: 0, w: 1, h: 1
  };
  const target = new Quaternion(), cur = new Quaternion();
  let ori = null, screenAngle = 0;

  function lookQuat(out) {
    if (st.gyro && ori) {
      const a = (ori.alpha || 0) * D2R, b = (ori.beta || 0) * D2R, g = (ori.gamma || 0) * D2R, o = screenAngle * D2R;
      eul.set(b, a, -g, 'YXZ'); out.setFromEuler(eul); out.multiply(q1); out.multiply(qTmp.setFromAxisAngle(zee, -o));
      out.premultiply(qTmp.setFromAxisAngle(new Vector3(0, 1, 0), -st.yawOff * D2R));
      return out;
    }
    eul.set(st.lat * D2R, -st.lon * D2R, 0, 'YXZ'); return out.setFromEuler(eul);
  }
  // heading of the camera, right-positive degrees from the image centre (= the world's +Y in the model)
  const fwd = new Vector3();
  function heading() { fwd.set(0, 0, -1).applyQuaternion(cam.quaternion); return Math.atan2(fwd.x, -fwd.z) / D2R; }
  function pitchNow() { fwd.set(0, 0, -1).applyQuaternion(cam.quaternion); return Math.asin(clamp(fwd.y, -1, 1)) / D2R; }

  // ---- input
  let drag = null; const pts = new Map(); let pinch0 = 0, fov0 = 72;
  canvas.addEventListener('pointerdown', e => {
    if (!st.interactive) return;
    pts.set(e.pointerId, e); canvas.setPointerCapture(e.pointerId);
    if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, lon: st.lon, lat: st.lat, off: st.yawOff, moved: 0 };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); fov0 = st.fovT; drag = null; }
    st.auto = false; host.classList.add('is-touched');
  });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      st.fovT = clamp(fov0 * pinch0 / Math.max(d, 1), 38, 95); return;
    }
    if (!drag) return;
    const k = st.fov / st.h;              // degrees per pixel at the current zoom
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
    if (st.gyro) st.yawOff = drag.off - dx * k;
    else { st.lon = drag.lon - dx * k; st.lat = clamp(drag.lat + dy * k, -85, 85); }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; if (!pts.size) drag = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!st.interactive) return; e.preventDefault(); st.fovT = clamp(st.fovT + e.deltaY * 0.04, 38, 95); }, { passive: false });
  host.addEventListener('keydown', e => {
    if (!st.interactive) return;
    const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
    if (k) { e.preventDefault(); st.auto = false; if (st.gyro) st.yawOff += k[0]; else { st.lon += k[0]; st.lat = clamp(st.lat + k[1], -85, 85); } }
    if (e.key === '+' || e.key === '=') st.fovT = clamp(st.fovT - 6, 38, 95);
    if (e.key === '-') st.fovT = clamp(st.fovT + 6, 38, 95);
  });

  const onOri = e => { if (e.alpha == null && e.beta == null) return; ori = e; st.gyroOK = true; };
  const onScreen = () => { screenAngle = (screen.orientation && screen.orientation.angle) || window.orientation || 0; };
  onScreen(); addEventListener('orientationchange', onScreen); screen.orientation && screen.orientation.addEventListener('change', onScreen);

  async function enableGyro() {
    if (!('DeviceOrientationEvent' in window)) return false;
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return false;
      }
    } catch (e) { return false; }
    addEventListener('deviceorientation', onOri);
    // wait briefly for a real reading: desktops expose the API but never fire it
    const ok = await new Promise(res => { let n = 0; const t = setInterval(() => { if (st.gyroOK) { clearInterval(t); res(true); } else if (++n > 12) { clearInterval(t); res(false); } }, 60); });
    if (!ok) { removeEventListener('deviceorientation', onOri); return false; }
    st.gyro = true; recenter(); return true;
  }
  function disableGyro() {
    if (st.gyro) { const h = heading(), p = pitchNow(); st.lon = h; st.lat = clamp(p, -85, 85); }
    st.gyro = false; removeEventListener('deviceorientation', onOri);
  }
  // keep what you are looking at right now, but let the phone drive from here
  function recenter(toYaw) {
    if (st.gyro && ori) {
      const want = toYaw == null ? heading() : toYaw;
      st.yawOff = 0; const raw = heading_of(lookQuat(new Quaternion()));
      st.yawOff = want - raw;          // heading = raw + yawOff
    } else { st.lon = toYaw == null ? (rooms[st.room].yaw0 || 0) : toYaw; st.lat = 0; }
    st.fovT = 72;
  }
  function heading_of(q) { const v = new Vector3(0, 0, -1).applyQuaternion(q); return Math.atan2(v.x, -v.z) / D2R; }

  // ---- hotspots as DOM buttons pinned to directions
  const layer = host.querySelector('[data-vr-hotspots]');
  let hsEls = [];
  function buildHotspots() {
    layer.innerHTML = '';
    hsEls = (rooms[st.room].hotspots || []).map(h => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vr-hs';
      b.innerHTML = `<span class="vr-hs-ring" aria-hidden="true"></span><span class="vr-hs-label">${h.label}</span>`;
      b.setAttribute('aria-label', 'Walk to the ' + rooms[h.to].name.toLowerCase());
      b.addEventListener('click', () => go(h.to, h));
      layer.appendChild(b); return { h, b, dir: dirFrom(h.yaw, h.pitch) };
    });
  }
  const v3 = new Vector3();
  function placeHotspots() {
    for (const s of hsEls) {
      v3.copy(s.dir).multiplyScalar(10).project(cam);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.15 && Math.abs(v3.y) < 1.15 && !st.busy && !st.split;
      s.b.style.transform = `translate3d(${(v3.x * .5 + .5) * st.w}px, ${(-v3.y * .5 + .5) * st.h}px, 0)`;
      s.b.classList.toggle('is-off', !vis);
    }
  }

  // ---- step into another room: turn toward the door, push the lens in, cross-fade, settle
  async function go(id, via) {
    if (st.busy || id === st.room) return; st.busy = true; host.classList.add('is-moving');
    const lo = load(id, false), hi = load(id, true);
    const dur = reduced ? 350 : 1100;
    const from = { lon: st.lon, lat: st.lat, off: st.yawOff, fov: st.fovT };
    const toYaw = via ? via.yaw : heading();
    let tLo; try { tLo = await lo; } catch (e) { st.busy = false; host.classList.remove('is-moving'); return; }
    back.material.map = tLo; back.material.opacity = 0; back.material.needsUpdate = true; back.visible = true;
    back.scale.setScalar(1.25);
    const t0 = performance.now();
    await new Promise(res => {
      const step = () => {
        const k = clamp((performance.now() - t0) / dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        if (!st.gyro) { st.lon = from.lon + angDiff(from.lon, toYaw) * Math.min(1, e * 1.6); st.lat = from.lat * (1 - e); }
        st.fovT = st.fov = from.fov - (reduced ? 0 : 26) * Math.sin(Math.PI * k);
        front.scale.setScalar(1 - (reduced ? 0 : .22) * e);
        back.scale.setScalar(1.25 - .25 * e);
        back.material.opacity = clamp((k - .35) / .45, 0, 1);
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    // swap
    front.material.map = back.material.map; front.material.needsUpdate = true; front.scale.setScalar(1); front.material.opacity = 1;
    back.visible = false; back.material.opacity = 0;
    st.room = id; st.fovT = from.fov; buildHotspots(); onRoom && onRoom(id);
    st.busy = false; host.classList.remove('is-moving');
    hi.then(t => { if (st.room === id && !st.busy) { front.material.map = t; front.material.needsUpdate = true; } }).catch(() => {});
    // warm the neighbours
    for (const h of rooms[id].hotspots || []) load(h.to, false);
  }
  const angDiff = (a, b) => ((b - a + 540) % 360) - 180;

  // ---- frame loop, only while visible
  function resize() {
    st.w = Math.max(1, host.clientWidth); st.h = Math.max(1, host.clientHeight);   // layout size: ignores the step-in transform
    const dpr = Math.min(devicePixelRatio || 1, st.w < 700 ? 2 : 1.5);
    renderer.setPixelRatio(dpr); renderer.setSize(st.w, st.h, false);
  }
  new ResizeObserver(resize).observe(host); resize();
  const io = new IntersectionObserver(es => { st.visible = es[0].isIntersecting; if (st.visible) kick(); }, { threshold: 0.01 });
  io.observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  let raf = 0;
  function kick() { if (!raf) { st.last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(t) {
    raf = 0; if (!st.visible || document.hidden || !st.running) return;
    const dt = Math.min(0.05, (t - st.last) / 1000); st.last = t;
    if (st.auto && !reduced) st.lon += dt * 5;
    lookQuat(target);
    const a = 1 - Math.exp(-dt * (st.gyro ? 14 : 9));
    cur.slerp(target, a); cam.quaternion.copy(cur);
    st.fov += (st.fovT - st.fov) * (1 - Math.exp(-dt * 10));
    if (st.split) {
      const hw = st.w / 2;
      for (const [c, x] of [[camL, 0], [camR, hw]]) {
        c.fov = st.fov; c.aspect = hw / st.h; c.quaternion.copy(cur); c.updateProjectionMatrix();
        renderer.setViewport(x, 0, hw, st.h); renderer.setScissor(x, 0, hw, st.h); renderer.setScissorTest(true); renderer.render(scene, c);
      }
      renderer.setScissorTest(false);
    } else {
      cam.fov = st.fov; cam.aspect = st.w / st.h; cam.updateProjectionMatrix();
      renderer.setViewport(0, 0, st.w, st.h); renderer.render(scene, cam);
    }
    placeHotspots();
    onFrame && onFrame({ heading: heading(), pitch: pitchNow(), room: st.room, fov: st.fov });
    raf = requestAnimationFrame(frame);
  }

  // ---- first room
  const ready = load(start, false).then(t => {
    front.material.map = t; front.material.needsUpdate = true; buildHotspots(); kick(); onRoom && onRoom(start);
    for (const h of rooms[start].hotspots || []) load(h.to, false);
    return t;
  });
  cur.copy(lookQuat(target));

  return {
    ready, go, recenter, enableGyro, disableGyro,
    hi() { load(st.room, true).then(t => { front.material.map = t; front.material.needsUpdate = true; }).catch(() => {}); },
    get state() { return st; },
    setAuto(v) { st.auto = v; kick(); },
    setInteractive(v) { st.interactive = v; },
    setSplit(v) { st.split = v; host.classList.toggle('is-split', v); resize(); },
    resize, kick,
    look(yaw, pitch) { st.lon = yaw; st.lat = pitch; }
  };
}
