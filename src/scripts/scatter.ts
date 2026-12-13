/* Background: the SCATTER poster's letters as 3D type. "laterworks", pulled apart.
   Letters fly in on load ("parts arrive out of order"), then drift. The scene tilts toward the pointer.
   three.js loads after the desktop is up, so the icons never wait for it. */
import fontData from '../data/geist-bold-laterworks.json';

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

if (canvas) (async () => {
  const THREE = await import('three');
  const { Font } = await import('three/examples/jsm/loaders/FontLoader.js');
  const { TextGeometry } = await import('three/examples/jsm/geometries/TextGeometry.js');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

  /* flat, graphic lighting: mostly even light so the letters read as solid colour, one key for form */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3a3a, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-6, 8, 10); scene.add(key);
  const back = new THREE.DirectionalLight(0xffffff, 0.8); back.position.set(6, -4, -8); scene.add(back);

  const font = new Font(fontData as any);
  /* brand colours: paper plastic, with the e in violet */
  const plastic = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0 });
  const mats: Record<number, any> = { 3: plastic(0x5200ff) };
  const base = plastic(0xf8f9fc);
  const tone = () => base.color.set(document.documentElement.dataset.theme === 'light' ? 0x1c1e23 : 0xf8f9fc);
  tone(); new MutationObserver(() => { tone(); if (reduce) renderer.render(scene, camera); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const group = new THREE.Group(); scene.add(group);

  const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  type Part = { m: any; home: { x: number; y: number; z: number; rz: number }; from: { x: number; y: number; z: number; rx: number; ry: number; rz: number }; ph: number; delay: number };
  const parts: Part[] = LETTERS.map(([ch, x, y, em, deg], i) => {
    const size = em / U;
    const geo = new TextGeometry(ch, { font, size, depth: size * 0.22, curveSegments: 10, bevelEnabled: true, bevelThickness: size * 0.025, bevelSize: size * 0.018, bevelSegments: 4 });
    geo.center();
    const m = new THREE.Mesh(geo, mats[i] ?? base); group.add(m);
    const home = { x: (x - CX) / U, y: -(y - CY) / U, z: (rnd(i) - 0.5) * 2.2, rz: -deg * Math.PI / 180 };
    const from = { x: home.x * 2.6 + (rnd(i + 9) - 0.5) * 8, y: home.y * 2.2 + (rnd(i + 19) - 0.5) * 8, z: -40 - rnd(i + 29) * 30, rx: (rnd(i + 39) - 0.5) * 6, ry: (rnd(i + 49) - 0.5) * 6, rz: home.rz + (rnd(i + 59) - 0.5) * 4 };
    return { m, home, from, ph: rnd(i + 69) * Math.PI * 2, delay: rnd(i + 79) * 0.9 };
  });

  const fit = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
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
  const t0 = performance.now();
  const frame = (now: number) => {
    const t = (now - t0) / 1000;
    for (const p of parts) {
      const k = reduce ? 1 : ease((t - 0.2 - p.delay) / 1.6), a = 1 - k, s = p.ph;
      const bob = reduce ? 0 : 1;
      p.m.position.set(
        p.home.x + (p.from.x - p.home.x) * a,
        p.home.y + (p.from.y - p.home.y) * a + Math.sin(t * 0.6 + s) * 0.08 * bob,
        p.home.z + (p.from.z - p.home.z) * a + Math.sin(t * 0.4 + s * 2) * 0.25 * bob);
      p.m.rotation.set(
        p.from.rx * a + Math.sin(t * 0.5 + s) * 0.12 * bob,
        p.from.ry * a + Math.cos(t * 0.45 + s) * 0.16 * bob,
        p.home.rz + (p.from.rz - p.home.rz) * a + Math.sin(t * 0.3 + s) * 0.03 * bob);
    }
    if (!reduce) { const idle = Math.sin(t * 0.2) * 0.08; px += (tx - px) * 0.04; py += (ty - py) * 0.04; group.rotation.y = px * 0.45 + idle; group.rotation.x = py * 0.3; }
    renderer.render(scene, camera);
    if (!reduce || t < 0.1) raf = requestAnimationFrame(frame);
  };
  let raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(frame); });
  if (reduce) addEventListener('resize', () => renderer.render(scene, camera));
})();
