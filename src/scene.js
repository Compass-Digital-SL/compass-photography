// HALFSTOP studio scene. Bundled with three.js into assets/js/studio.js (see README, "Rebuild the 3D bundle").
// One seamless paper sweep, a stool waiting for the sitter, four lights on stands and a camera on a tripod.
// Nothing animates by itself: the page sets a state object from scroll and calls render().
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, CylinderGeometry, CircleGeometry, BoxGeometry,
  TorusGeometry, SphereGeometry, PlaneGeometry, LatheGeometry, Vector2, HemisphereLight, PointLight, SpotLight,
  RectAreaLight, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PCFSoftShadowMap, DoubleSide, BackSide,
  CanvasTexture, RepeatWrapping, MathUtils
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

const GEL = new Color('#c8008f');
const PAPER = new Color('#cfd1ce');
const WARM = new Color('#ffcf9a');
const DAY = new Color('#fff6ec');
const COOL = new Color('#e6f0ff');

// Camera stops, one per chapter: hero, seat, key, fill, rim, backdrop, shutter.
const STOPS = [
  { p: [3.4, 1.75, 5.4], t: [-0.55, 1.05, 0] },
  { p: [1.25, 1.15, 2.45], t: [0, 0.78, 0] },
  { p: [2.5, 1.65, 3.1], t: [-0.55, 1.05, 0.1] },
  { p: [-2.4, 1.45, 2.9], t: [0.35, 0.95, 0] },
  { p: [-1.7, 1.15, 1.95], t: [0.55, 1.15, -1.0] },
  { p: [0.15, 1.35, 3.9], t: [0, 1.25, -2.2] },
  { p: [0, 1.19, 2.86], t: [0, 0.98, 0] }
];

const ease = (x) => x * x * (3 - 2 * x);

function sweepGeometry() {
  // Paper profile along its length: floor (z 4.5 to -2), cove (radius 1.2), wall up to 5 m.
  const r = 1.2, floor = 6.5, arc = (Math.PI / 2) * r, wall = 3.8;
  const total = floor + arc + wall;
  const at = (s) => {
    if (s <= floor) return [0, 4.5 - s];
    if (s <= floor + arc) { const a = (s - floor) / r; return [r - r * Math.cos(a), -2 - r * Math.sin(a)]; }
    return [r + (s - floor - arc), -2 - r];
  };
  const segs = 90, cols = 2, width = 9;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const s = (i / segs) * total; const [y, z] = at(s);
    for (let j = 0; j <= cols; j++) { pos.push(-width / 2 + (j / cols) * width, y, z); uv.push(j / cols, s / total); }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < cols; j++) {
    const a = i * (cols + 1) + j, b = a + cols + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function woodTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#9a6f48'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    x.strokeStyle = `rgba(${60 + Math.random() * 40},${36 + Math.random() * 20},20,${0.15 + Math.random() * 0.25})`;
    x.lineWidth = 0.6 + Math.random() * 2;
    x.beginPath(); const r = 8 + i * 2 + Math.random() * 3;
    x.arc(128 + Math.random() * 6, 128 + Math.random() * 6, r, 0, Math.PI * 2); x.stroke();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; return t;
}

function stand(height, metal) {
  const g = new Group();
  const pole = new Mesh(new CylinderGeometry(0.016, 0.02, height, 10), metal);
  pole.position.y = height / 2; pole.castShadow = true; g.add(pole);
  for (let i = 0; i < 3; i++) {
    const leg = new Mesh(new CylinderGeometry(0.011, 0.011, 0.62, 8), metal);
    const a = (i / 3) * Math.PI * 2;
    leg.position.set(Math.cos(a) * 0.2, 0.24, Math.sin(a) * 0.2);
    leg.rotation.z = Math.cos(a) * 0.75; leg.rotation.x = -Math.sin(a) * 0.75;
    leg.castShadow = true; g.add(leg);
  }
  return g;
}

export function createStudio(canvas, { mobile = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  RectAreaLightUniformsLib.init();

  const scene = new Scene();
  scene.background = new Color('#141516');
  const pmrem = new PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.06;

  const camera = new PerspectiveCamera(mobile ? 50 : 38, 1, 0.05, 60);

  // Room: dark studio walls and ceiling around the paper.
  const room = new Mesh(new BoxGeometry(16, 7, 16), new MeshStandardMaterial({ color: '#2b2c2e', roughness: 1, side: BackSide }));
  room.position.set(0, 3.5, 0); scene.add(room);

  const paperMat = new MeshStandardMaterial({ color: PAPER.clone(), roughness: 0.96 });
  const sweep = new Mesh(sweepGeometry(), paperMat);
  sweep.position.y = 0.004; sweep.receiveShadow = true; scene.add(sweep);

  const metal = new MeshStandardMaterial({ color: '#2a2b2d', metalness: 0.7, roughness: 0.35 });
  const fabric = new MeshStandardMaterial({ color: '#111213', roughness: 0.9, side: DoubleSide });
  const chrome = new MeshStandardMaterial({ color: '#b9bcbf', metalness: 1, roughness: 0.22 });

  // Stool: wooden seat, four splayed legs, a foot ring.
  const stool = new Group();
  const wood = new MeshStandardMaterial({ map: woodTexture(), roughness: 0.48 });
  const seat = new Mesh(new CylinderGeometry(0.2, 0.19, 0.045, 48), wood);
  seat.position.y = 0.75; seat.castShadow = true; seat.receiveShadow = true; stool.add(seat);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new Mesh(new CylinderGeometry(0.014, 0.017, 0.76, 10), metal);
    leg.position.set(Math.cos(a) * 0.15, 0.37, Math.sin(a) * 0.15);
    leg.rotation.z = Math.cos(a) * 0.12; leg.rotation.x = -Math.sin(a) * 0.12;
    leg.castShadow = true; stool.add(leg);
  }
  const ring = new Mesh(new TorusGeometry(0.17, 0.008, 8, 48), metal);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.28; ring.castShadow = true; stool.add(ring);
  scene.add(stool);

  const target = new Vector3(0, 1.0, 0);
  const diffuser = (w) => new MeshStandardMaterial({ color: '#f3f3f1', emissive: new Color(w), emissiveIntensity: 0, roughness: 0.8 });

  // Key: octagonal softbox, camera left.
  const keyRig = new Group();
  const keyHead = new Group();
  const box = new Mesh(new CylinderGeometry(0.62, 0.13, 0.55, 8, 1, true), fabric);
  box.rotation.x = Math.PI / 2; keyHead.add(box);
  const keyFront = new Mesh(new CircleGeometry(0.62, 8), diffuser(DAY));
  keyFront.position.z = 0.275; keyHead.add(keyFront);
  const strobe = new Mesh(new CylinderGeometry(0.08, 0.08, 0.22, 20), metal);
  strobe.rotation.x = Math.PI / 2; strobe.position.z = -0.38; keyHead.add(strobe);
  keyHead.position.set(-1.65, 1.95, 1.25); keyHead.lookAt(target); keyRig.add(keyHead);
  const keyStand = stand(1.9, metal); keyStand.position.set(-1.65, 0, 1.0); keyRig.add(keyStand);
  scene.add(keyRig);

  const keyArea = new RectAreaLight(DAY, 0, 1.0, 1.0);
  keyArea.position.copy(keyHead.position); keyArea.lookAt(target); scene.add(keyArea);
  const keySpot = new SpotLight(DAY, 0, 0, 0.62, 0.95, 2);
  keySpot.position.copy(keyHead.position); keySpot.target.position.copy(target);
  keySpot.castShadow = true; keySpot.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  keySpot.shadow.radius = 6; keySpot.shadow.bias = -0.0004;
  scene.add(keySpot, keySpot.target);

  // Fill: round white reflector, camera right.
  const fillRig = new Group();
  const reflector = new Mesh(new CircleGeometry(0.55, 40), new MeshStandardMaterial({ color: '#e9eaea', emissive: COOL.clone(), emissiveIntensity: 0, roughness: 0.6, side: DoubleSide }));
  const rim = new Mesh(new TorusGeometry(0.55, 0.012, 8, 60), chrome);
  const reflHead = new Group(); reflHead.add(reflector, rim);
  reflHead.position.set(1.45, 1.2, 1.2); reflHead.lookAt(target); fillRig.add(reflHead);
  const fillStand = stand(0.9, metal); fillStand.position.set(1.55, 0, 1.3); fillRig.add(fillStand);
  scene.add(fillRig);
  const fillArea = new RectAreaLight(COOL, 0, 1.0, 1.0);
  fillArea.position.copy(reflHead.position); fillArea.lookAt(target); scene.add(fillArea);

  // Rim: tall strip box behind the stool, camera right.
  const rimRig = new Group();
  const stripHead = new Group();
  const strip = new Mesh(new BoxGeometry(0.32, 1.35, 0.28), fabric); stripHead.add(strip);
  const stripFront = new Mesh(new PlaneGeometry(0.3, 1.32), diffuser(DAY));
  stripFront.position.z = 0.142; stripHead.add(stripFront);
  stripHead.position.set(1.1, 1.45, -1.3); stripHead.lookAt(new Vector3(0, 1.2, 0.2)); rimRig.add(stripHead);
  const rimStand = stand(1.3, metal); rimStand.position.set(1.1, 0, -1.3); rimRig.add(rimStand);
  scene.add(rimRig);
  const rimArea = new RectAreaLight(DAY, 0, 0.3, 1.3);
  rimArea.position.copy(stripHead.position); rimArea.lookAt(new Vector3(0, 1.2, 0.2)); scene.add(rimArea);

  // Background light: small reflector head on the floor behind the stool, aimed at the paper.
  const bgHead = new Group();
  const bowl = new Mesh(new LatheGeometry([new Vector2(0.03, 0), new Vector2(0.1, 0.05), new Vector2(0.13, 0.14)], 24), chrome);
  bowl.rotation.x = Math.PI / 2; bgHead.add(bowl);
  const bgLens = new Mesh(new CircleGeometry(0.12, 24), new MeshBasicMaterial({ color: '#ffffff' }));
  bgLens.position.z = 0.13; bgHead.add(bgLens);
  bgHead.position.set(0, 0.22, -1.25); bgHead.lookAt(new Vector3(0, 1.4, -3.2)); scene.add(bgHead);
  const bgSpot = new SpotLight('#ffffff', 0, 0, 0.95, 1, 2);
  bgSpot.position.set(0, 0.25, -1.3); bgSpot.target.position.set(0, 1.5, -3.2);
  scene.add(bgSpot, bgSpot.target);

  // Modelling lamp: a bare warm bulb on a short stand beside the stool.
  const lampGroup = new Group();
  const bulbMat = new MeshStandardMaterial({ color: '#fff3df', emissive: WARM.clone(), emissiveIntensity: 0 });
  const bulb = new Mesh(new SphereGeometry(0.05, 20, 14), bulbMat); bulb.position.y = 1.55; lampGroup.add(bulb);
  lampGroup.add(stand(1.5, metal));
  lampGroup.position.set(0.95, 0, 0.75); scene.add(lampGroup);
  const lamp = new PointLight(WARM, 0, 0, 2); lamp.position.set(0.95, 1.55, 0.75); scene.add(lamp);

  const hemi = new HemisphereLight('#ffffff', '#3a3b3d', 0); scene.add(hemi);

  // Camera on a tripod, facing the stool: the viewer ends up behind it.
  const rig = new Group();
  const black = new MeshPhysicalMaterial({ color: '#17181a', roughness: 0.55, clearcoat: 0.3 });
  const bodyM = new Mesh(new BoxGeometry(0.15, 0.1, 0.075), black); bodyM.position.y = 1.09; rig.add(bodyM);
  const grip = new Mesh(new BoxGeometry(0.035, 0.1, 0.09), black); grip.position.set(-0.07, 1.09, -0.005); rig.add(grip);
  const prism = new Mesh(new CylinderGeometry(0.025, 0.05, 0.045, 4), black); prism.rotation.y = Math.PI / 4; prism.position.set(0, 1.16, 0); rig.add(prism);
  const lens = new Mesh(new CylinderGeometry(0.038, 0.04, 0.12, 32), black); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.09, -0.095); rig.add(lens);
  const lensRing = new Mesh(new TorusGeometry(0.039, 0.004, 6, 32), chrome); lensRing.position.set(0, 1.09, -0.155); rig.add(lensRing);
  const glass = new Mesh(new CircleGeometry(0.032, 32), new MeshPhysicalMaterial({ color: '#0a1418', roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
  glass.position.set(0, 1.09, -0.156); glass.rotation.y = Math.PI; rig.add(glass);
  const tripod = stand(1.04, metal); rig.add(tripod);
  rig.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  rig.position.set(0, 0, 2.55); scene.add(rig);

  // State the page drives from scroll. All values 0..1 except cam (0..6) and yaw/pitch (pointer).
  const state = { cam: 0, lamp: 0.25, key: 0, fill: 0, rim: 0, bg: 0, gel: 0, flash: 0, yaw: 0, pitch: 0 };
  const p = new Vector3(), t = new Vector3(), a = new Vector3(), b = new Vector3();

  function placeCamera() {
    const i = Math.min(Math.floor(state.cam), STOPS.length - 2);
    const f = ease(MathUtils.clamp(state.cam - i, 0, 1));
    p.fromArray(STOPS[i].p).lerp(a.fromArray(STOPS[i + 1].p), f);
    t.fromArray(STOPS[i].t).lerp(b.fromArray(STOPS[i + 1].t), f);
    // Pointer: small orbit around the target.
    const off = p.clone().sub(t);
    off.applyAxisAngle(new Vector3(0, 1, 0), state.yaw * 0.12);
    p.copy(t).add(off); p.y += state.pitch * 0.12;
    camera.position.copy(p); camera.lookAt(t);
  }

  function applyLights() {
    const boost = 1 + state.flash * 2.2;
    const lit = Math.max(state.key, state.fill * 0.6, state.rim * 0.4);
    lamp.intensity = state.lamp * 4.5 * (1 - state.key * 0.6);
    bulbMat.emissiveIntensity = state.lamp * 3;
    keyArea.intensity = state.key * 5 * boost;
    keySpot.intensity = state.key * 26 * boost;
    keyFront.material.emissiveIntensity = state.key * 1.6 * boost;
    fillArea.intensity = state.fill * 2.2 * boost;
    reflector.material.emissiveIntensity = state.fill * 0.25;
    rimArea.intensity = state.rim * 14 * boost;
    stripFront.material.emissiveIntensity = state.rim * 1.8 * boost;
    const bgColor = new Color('#ffffff').lerp(GEL, state.gel);
    bgSpot.color.copy(bgColor);
    bgSpot.intensity = state.bg * 32 * boost;
    bgLens.material.color.copy(bgColor).multiplyScalar(0.25 + state.bg);
    paperMat.color.copy(PAPER).lerp(new Color('#d9c6d2'), state.gel * 0.35);
    hemi.intensity = 0.05 + lit * 0.45 + state.flash * 0.6;
    scene.environmentIntensity = 0.05 + lit * 0.35;
    scene.background.set('#141516').lerp(new Color('#3b3d40'), lit * 0.6);
    room.material.color.set('#2b2c2e').lerp(new Color('#4a4c4f'), lit * 0.5);
  }

  function render() { placeCamera(); applyLights(); renderer.render(scene, camera); }

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 52 : 38;
    camera.updateProjectionMatrix();
  }

  function dispose() {
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    envTex.dispose(); pmrem.dispose(); renderer.dispose();
  }

  resize();
  return { state, render, resize, dispose, stops: STOPS.length };
}
