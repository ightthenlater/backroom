/* SCATTER: "laterworks" pulled apart, as 3D type. Letters fly in out of order, then drift,
   and the whole arrangement tilts toward the pointer. */
import fontData from '../../data/geist-bold-laterworks.json';
import type { Stage, Poster } from '../backdrop';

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

export async function build({ THREE, root, reduce, light, pointer }: Stage): Promise<Poster> {
  const { Font } = await import('three/examples/jsm/loaders/FontLoader.js');
  const { TextGeometry } = await import('three/examples/jsm/geometries/TextGeometry.js');

  /* flat, graphic lighting: mostly even light so the letters read as solid colour, one key for form */
  root.add(new THREE.HemisphereLight(0xffffff, 0x3a3a3a, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-6, 8, 10); root.add(key);
  const back = new THREE.DirectionalLight(0xffffff, 0.8); back.position.set(6, -4, -8); root.add(back);

  const font = new Font(fontData as any);
  /* brand colours: paper letters at night, ink by day, the e in violet */
  const plastic = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0 });
  const mats: Record<number, any> = { 3: plastic(0x5200ff) };
  const base = plastic(0xf8f9fc);
  const theme = () => { base.color.set(light() ? 0x1c1e23 : 0xf8f9fc); };
  theme();
  const group = new THREE.Group(); root.add(group);

  const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const parts = LETTERS.map(([ch, x, y, em, deg], i) => {
    const size = em / U;
    const geo = new TextGeometry(ch, { font, size, depth: size * 0.22, curveSegments: 10, bevelEnabled: true, bevelThickness: size * 0.025, bevelSize: size * 0.018, bevelSegments: 4 });
    geo.center();
    const m = new THREE.Mesh(geo, mats[i] ?? base); group.add(m);
    const home = { x: (x - CX) / U, y: -(y - CY) / U, z: (rnd(i) - 0.5) * 2.2, rz: -deg * Math.PI / 180 };
    const from = { x: home.x * 2.6 + (rnd(i + 9) - 0.5) * 8, y: home.y * 2.2 + (rnd(i + 19) - 0.5) * 8, z: -40 - rnd(i + 29) * 30, rx: (rnd(i + 39) - 0.5) * 6, ry: (rnd(i + 49) - 0.5) * 6, rz: home.rz + (rnd(i + 59) - 0.5) * 4 };
    return { m, home, from, ph: rnd(i + 69) * Math.PI * 2, delay: rnd(i + 79) * 0.9 };
  });

  const ease = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 4);
  let px = 0, py = 0;
  const update = (t: number) => {
    const bob = reduce ? 0 : 1;
    for (const p of parts) {
      const k = reduce ? 1 : ease((t - 0.2 - p.delay) / 1.6), a = 1 - k, s = p.ph;
      p.m.position.set(
        p.home.x + (p.from.x - p.home.x) * a,
        p.home.y + (p.from.y - p.home.y) * a + Math.sin(t * 0.6 + s) * 0.08 * bob,
        p.home.z + (p.from.z - p.home.z) * a + Math.sin(t * 0.4 + s * 2) * 0.25 * bob);
      p.m.rotation.set(
        p.from.rx * a + Math.sin(t * 0.5 + s) * 0.12 * bob,
        p.from.ry * a + Math.cos(t * 0.45 + s) * 0.16 * bob,
        p.home.rz + (p.from.rz - p.home.rz) * a + Math.sin(t * 0.3 + s) * 0.03 * bob);
    }
    if (!reduce) { const idle = Math.sin(t * 0.2) * 0.08; px += (pointer.x - px) * 0.04; py += (pointer.y - py) * 0.04; group.rotation.y = px * 0.45 + idle; group.rotation.x = py * 0.3; }
  };
  return { size: { w: 14, h: 17 }, shift: 1.6, update, theme };
}
