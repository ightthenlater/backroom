/* Background: the SCATTER poster's letters as 3D type, staged like an early-2000s console menu:
   a foggy indigo void, drifting motes of light, glossy chrome letters with a soft bloom, and a
   slightly low-res render. Letters fly in on load ("parts arrive out of order"), then drift.
   three.js loads after the desktop is up, so the icons never wait for it. */
import fontData from '../data/inter-bold-laterworks.json';

const canvas = document.querySelector<HTMLCanvasElement>('#scatter');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Positions from the poster (1500 x 1875 px): centre x, centre y, type size, clockwise turn in degrees */
const LETTERS: [string, number, number, number, number][] = [
  ['l', 283, 345, 410, -12],
  ['a', 683, 270, 330, 8],
  ['t', 1010, 478, 470, 0],
  ['e', 485, 715, 500, 90],
  ['r', 935, 785, 340, -90],
  ['w', 1187, 810, 270, 180],
  ['o', 270, 1050, 340, 0],
  ['r', 680, 1172, 440, 12],
  ['k', 1100, 1220, 400, -8],
  ['s', 570, 1450, 300, 0],
];
const CX = 740, CY = 860, U = 100;           // poster px → world units
const CLUSTER = { w: 14, h: 17 };            // world size of the whole arrangement, with margin
const LOFI = 0.7;                            // render below screen resolution for that soft era look
const MOTES = 520;

if (canvas) (async () => {
  const THREE = await import('three');
  const { Font } = await import('three/examples/jsm/loaders/FontLoader.js');
  const { TextGeometry } = await import('three/examples/jsm/geometries/TextGeometry.js');
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
  const { EffectComposer } = await import('three/examples/jsm/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('three/examples/jsm/postprocessing/RenderPass.js');
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
  const { OutputPass } = await import('three/examples/jsm/postprocessing/OutputPass.js');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1) * LOFI);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);

  /* the void: a soft indigo glow fading to black, with fog swallowing anything far back */
  const bg = document.createElement('canvas'); bg.width = bg.height = 512;
  const g = bg.getContext('2d')!, grad = g.createRadialGradient(300, 230, 10, 256, 256, 420);
  grad.addColorStop(0, '#1f1a5c'); grad.addColorStop(0.35, '#0d0b2e'); grad.addColorStop(1, '#020208');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  const bgTex = new THREE.CanvasTexture(bg); bgTex.colorSpace = THREE.SRGBColorSpace; scene.background = bgTex;
  scene.fog = new THREE.Fog(0x07061a, 30, 95);

  /* glossy letters: a studio reflection plus a cold key light and a violet rim */
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0x9fb2ff, 0x10062e, 0.6));
  const key = new THREE.DirectionalLight(0xdfe6ff, 1.5); key.position.set(-6, 8, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7a3cff, 6); rim.position.set(7, -2, -6); scene.add(rim);
  const under = new THREE.PointLight(0x3a5cff, 40, 30); under.position.set(0, -9, 6); scene.add(under);

  const font = new Font(fontData as any);
  const mat = new THREE.MeshStandardMaterial({ color: 0x343848, roughness: 0.32, metalness: 0.8, envMapIntensity: 0.55 });
  const group = new THREE.Group(); scene.add(group);

  const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  type Part = { m: any; home: { x: number; y: number; z: number; rz: number }; from: { x: number; y: number; z: number; rx: number; ry: number; rz: number }; ph: number; delay: number };
  const parts: Part[] = LETTERS.map(([ch, x, y, em, deg], i) => {
    const size = em / U;
    const geo = new TextGeometry(ch, { font, size, depth: size * 0.22, curveSegments: 8, bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.02, bevelSegments: 3 });
    geo.center();
    const m = new THREE.Mesh(geo, mat); group.add(m);
    const home = { x: (x - CX) / U, y: -(y - CY) / U, z: (rnd(i) - 0.5) * 2.2, rz: -deg * Math.PI / 180 };
    const from = { x: home.x * 2.6 + (rnd(i + 9) - 0.5) * 8, y: home.y * 2.2 + (rnd(i + 19) - 0.5) * 8, z: -60 - rnd(i + 29) * 30, rx: (rnd(i + 39) - 0.5) * 6, ry: (rnd(i + 49) - 0.5) * 6, rz: home.rz + (rnd(i + 59) - 0.5) * 4 };
    return { m, home, from, ph: rnd(i + 69) * Math.PI * 2, delay: rnd(i + 79) * 0.9 };
  });

  /* motes: soft points of light drifting up through the fog */
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const d = dot.getContext('2d')!, dg = d.createRadialGradient(16, 16, 0, 16, 16, 16);
  dg.addColorStop(0, 'rgba(255,255,255,1)'); dg.addColorStop(0.3, 'rgba(190,200,255,.6)'); dg.addColorStop(1, 'rgba(120,110,255,0)');
  d.fillStyle = dg; d.fillRect(0, 0, 32, 32);
  const pos = new Float32Array(MOTES * 3), speed = new Float32Array(MOTES);
  for (let i = 0; i < MOTES; i++) { pos[i * 3] = (Math.random() - 0.5) * 70; pos[i * 3 + 1] = (Math.random() - 0.5) * 50; pos[i * 3 + 2] = -70 + Math.random() * 85; speed[i] = 0.2 + Math.random() * 0.6; }
  const motesGeo = new THREE.BufferGeometry(); motesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(motesGeo, new THREE.PointsMaterial({ size: 0.35, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xc8ceff, fog: true }));
  scene.add(motes);

  /* bloom gives the letters' highlights and the motes that soft console glow */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.7, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const fit = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
    camera.aspect = w / h;
    const t = Math.tan((camera.fov * Math.PI / 180) / 2);
    camera.position.set(0, 0, Math.max(CLUSTER.h / 2 / t, CLUSTER.w / 2 / (t * camera.aspect)) + 2);
    group.position.x = camera.aspect > 1.3 ? 1.6 : 0;
    camera.updateProjectionMatrix();
  };
  fit(); addEventListener('resize', fit);

  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });

  const ease = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 4);
  const t0 = performance.now(); let last = t0;
  const frame = (now: number) => {
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const p of parts) {
      const k = reduce ? 1 : ease((t - 0.2 - p.delay) / 1.8), a = 1 - k, s = p.ph, bob = reduce ? 0 : 1;
      p.m.position.set(
        p.home.x + (p.from.x - p.home.x) * a,
        p.home.y + (p.from.y - p.home.y) * a + Math.sin(t * 0.6 + s) * 0.08 * bob,
        p.home.z + (p.from.z - p.home.z) * a + Math.sin(t * 0.4 + s * 2) * 0.25 * bob);
      p.m.rotation.set(
        p.from.rx * a + Math.sin(t * 0.5 + s) * 0.12 * bob,
        p.from.ry * a + Math.cos(t * 0.45 + s) * 0.16 * bob,
        p.home.rz + (p.from.rz - p.home.rz) * a + Math.sin(t * 0.3 + s) * 0.03 * bob);
    }
    if (!reduce) {
      for (let i = 0; i < MOTES; i++) { const y = i * 3 + 1; pos[y] += speed[i] * dt; pos[y - 1] += Math.sin(t * 0.3 + i) * 0.004; if (pos[y] > 25) pos[y] = -25; }
      motesGeo.attributes.position.needsUpdate = true;
      const idle = Math.sin(t * 0.2) * 0.08; px += (tx - px) * 0.04; py += (ty - py) * 0.04;
      group.rotation.y = px * 0.45 + idle; group.rotation.x = py * 0.3;
      camera.position.x = px * 1.5; camera.position.y = -py * 1; camera.lookAt(0, 0, 0);
    }
    composer.render();
    if (!reduce || t < 0.1) raf = requestAnimationFrame(frame);
  };
  let raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  if (reduce) addEventListener('resize', () => composer.render());
})();
