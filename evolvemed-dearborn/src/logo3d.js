// The Evolve mark in 3D: the exact paths of the page's own logo (#lgParts) extruded with a small bevel.
// Steel ring, red swooshes, white type; studio environment light plus a key light that swells on each heartbeat.
// It draws nothing on its own: the page calls render(t, beat, spin) from its single animation loop,
// so the logo and the EKG share one clock and stop together when the hero is off screen.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const VB = { x: 20, y: 14, w: 484, h: 498 };   // the logo's viewBox
const OVER = 1.3;                               // the canvas is 130% of the logo box, so the turning edges never clip
const FOV = 18;

export function createLogo3D({ canvas, phone = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .85;

  // camera framed so the front face at z = 0 lands exactly where the flat SVG logo sits
  const viewH = VB.h * OVER;
  const dist = (viewH / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const camera = new THREE.PerspectiveCamera(FOV, VB.w / VB.h, 10, dist * 3);
  camera.position.set(0, 0, dist);

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-300, 420, 600); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd6da, .9); rim.position.set(520, -200, -300); scene.add(rim);
  const warm = new THREE.PointLight(0xff3048, 0, 0, 0); warm.position.set(0, 0, 260); scene.add(warm);

  const mats = {
    ring: new THREE.MeshPhysicalMaterial({ color: 0xc4c7cd, metalness: 1, roughness: .26, clearcoat: .6, clearcoatRoughness: .2 }),
    red: new THREE.MeshPhysicalMaterial({ color: 0xcf1f2a, metalness: .35, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }),
    type: new THREE.MeshPhysicalMaterial({ color: 0xf1f1f3, metalness: .15, roughness: .38, clearcoat: .4 })
  };
  const DEPTH = { ring: 22, red: 16, type: 12 };

  // the exact logo geometry, read from the page's own SVG symbol
  const svgNS = 'http://www.w3.org/2000/svg';
  const parts = [...document.querySelectorAll('#lgParts path')];
  const src = `<svg xmlns="${svgNS}">${parts.map(p => `<path id="${p.id}" d="${p.getAttribute('d')}"/>`).join('')}</svg>`;
  const data = new SVGLoader().parse(src);
  const logo = new THREE.Group();
  data.paths.forEach(path => {
    const id = path.userData.node.id;
    const kind = id.startsWith('lg-ring') ? 'ring' : (id.startsWith('lg-red') || id.startsWith('lg-md')) ? 'red' : 'type';
    const depth = DEPTH[kind], bevel = kind === 'ring' ? 2.4 : 1.4;
    SVGLoader.createShapes(path).forEach(shape => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .7, bevelSegments: 3, curveSegments: 24 });
      const m = new THREE.Mesh(geo, mats[kind]);
      m.position.z = -depth - bevel;   // every front face at z = 0
      logo.add(m);
    });
  });
  const pivot = new THREE.Group();
  const flip = new THREE.Group(); flip.scale.y = -1; flip.add(logo);
  logo.position.set(-(VB.x + VB.w / 2), -(VB.y + VB.h / 2), 0);
  pivot.add(flip); scene.add(pivot);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // t: shared clock (s); beat: 0..1 heartbeat from the EKG; spin: 0 (flat, matches the SVG) .. 1 (full motion)
  function render(t, beat = 0, spin = 1) {
    pivot.rotation.y = spin * (.55 * Math.sin(t * .52) + .08 * Math.sin(t * 1.3));
    pivot.rotation.x = spin * .07 * Math.sin(t * .37);
    const s = 1 + beat * .022;
    pivot.scale.set(s, s, s);
    key.intensity = 1.6 + beat * 1.1;
    warm.intensity = beat * 2.2;
    mats.red.emissive.setRGB(.5 * beat, .02 * beat, .04 * beat);
    renderer.render(scene, camera);
  }
  return { render, resize };
}
