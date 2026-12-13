/* COMPLIANCE: an 8 x 7 grid of oracles, all turned the same way, and one orange oracle facing you.
   The grid turns its eyes together: toward the pointer while you move it, otherwise through a slow
   routine (right, left, up, at you, and now and then all at the orange one). The orange one never moves. */
import type { Stage, Poster } from '../backdrop';

const COLS = 8, ROWS = 7;
const PITCH_X = 1.667, PITCH_Y = 1.805, R = 0.64;    // from the poster: 167 / 181 / 64 px, /100
const ODD = { c: 5, r: 4 };                          // the orange one (column 6, row 5)
const PORT = 0.6;                                    // port size, radians from its centre (~34°)
const REST = 70 * Math.PI / 180;                     // the poster pose: turned right

type Look = { kind: 'dir'; yaw: number; pitch: number } | { kind: 'at'; x: number; y: number; z: number };

export async function build({ THREE, root, reduce, light, pointer, camera }: Stage): Promise<Poster> {
  /* soft, even light so the balls read like the print, with just enough shading to be round */
  root.add(new THREE.HemisphereLight(0xffffff, 0x6a6a72, 2.4));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-5, 6, 10); root.add(key);

  /* paint each ball's surface: base colour, speckle, white port, violet triangle.
     Shapes are drawn in the ball's own tangent plane and mapped onto the sphere so they sit true. */
  const W = 2048, H = 1024;
  const toUV = (x: number, y: number) => {               // tangent-plane point (front = 0,0) → texture px
    const n = Math.hypot(x, y, 1), dx = x / n, dy = y / n, dz = 1 / n;
    const lat = Math.asin(dy), lon = Math.atan2(dx, dz);
    return [(0.25 + lon / (2 * Math.PI)) * W, (0.5 - lat / Math.PI) * H];
  };
  const paint = (ball: string, speck: string, port: string) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = ball; g.fillRect(0, 0, W, H);
    g.fillStyle = speck;
    for (let i = 0; i < 26000; i++) g.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6);
    const poly = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => { const [u, v] = toUV(x, y); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); g.fill(); };
    const pr = Math.tan(PORT);
    g.fillStyle = port; poly(Array.from({ length: 96 }, (_, i) => [Math.cos(i / 96 * Math.PI * 2) * pr, Math.sin(i / 96 * Math.PI * 2) * pr] as [number, number]));
    // violet triangle pointing down, edges sampled so they stay straight on the curve
    const s = pr * 0.62, tri: [number, number][] = [[-s, s * 0.45], [s, s * 0.45], [0, -s * 0.75]];
    const edge: [number, number][] = [];
    for (let k = 0; k < 3; k++) { const [a, b] = [tri[k], tri[(k + 1) % 3]]; for (let j = 0; j < 12; j++) edge.push([a[0] + (b[0] - a[0]) * j / 12, a[1] + (b[1] - a[1]) * j / 12]); }
    g.fillStyle = '#5200FF'; poly(edge);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  };
  // day: ink balls, white ports (the print). night: the brand's dark version, paper balls with ink ports.
  const tex = {
    day: paint('#1C1E23', 'rgba(248,249,252,.10)', '#FFFFFF'),
    night: paint('#F8F9FC', 'rgba(28,30,35,.10)', '#1C1E23'),
    odd: paint('#EB5929', 'rgba(28,30,35,.10)', '#FFFFFF'),
  };
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
  const oddMat = new THREE.MeshStandardMaterial({ map: tex.odd, roughness: 0.85, metalness: 0 });
  const theme = () => { mat.map = light() ? tex.day : tex.night; mat.needsUpdate = true; };
  theme();

  const geo = new THREE.SphereGeometry(R, 64, 40);
  type Ball = { m: import('three').Mesh; c: number; r: number; yaw: number; pitch: number; lag: number; odd: boolean };
  const balls: Ball[] = [];
  const grid = new THREE.Group(); root.add(grid);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const odd = c === ODD.c && r === ODD.r;
    const m = new THREE.Mesh(geo, odd ? oddMat : mat);
    m.rotation.order = 'YXZ';
    m.position.set((c - (COLS - 1) / 2) * PITCH_X, -(r - (ROWS - 1) / 2) * PITCH_Y, 0);
    grid.add(m);
    balls.push({ m, c, r, yaw: odd ? 0 : (reduce ? REST : REST + Math.PI), pitch: 0, lag: 4 + ((c * 7 + r * 3) % 5) * 0.5, odd });
  }
  const oddBall = balls.find(b => b.odd)!;

  /* the routine the grid follows when nobody is moving the pointer */
  const ROUTINE: Look[] = [
    { kind: 'dir', yaw: REST, pitch: 0 },
    { kind: 'dir', yaw: -REST, pitch: 0 },
    { kind: 'dir', yaw: REST, pitch: 0 },
    { kind: 'dir', yaw: 0.35, pitch: -0.9 },
    { kind: 'at', x: 0, y: 0, z: 30 },                       // at you
    { kind: 'dir', yaw: REST, pitch: 0 },
    { kind: 'at', x: oddBall.m.position.x, y: oddBall.m.position.y, z: 0.4 },   // all eyes on the orange one
    { kind: 'dir', yaw: -0.6, pitch: 0.7 },
  ];
  let step = 0, stepAt = 1.6, prev: Look = ROUTINE[0], cur: Look = ROUTINE[0];
  const HOLD = 3.6, WAVE = 0.07;                        // seconds per look; delay per column for the wave

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -7), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const aim = (b: Ball, look: Look) => {
    if (look.kind === 'dir') return [look.yaw, look.pitch];
    const p = b.m.position, dx = look.x - p.x, dy = look.y - p.y, dz = look.z - p.z;
    if (Math.hypot(dx, dy) < 0.01 && Math.abs(dz) < 1) return [REST, 0];
    return [Math.atan2(dx, dz), -Math.atan2(dy, Math.hypot(dx, dz))];
  };
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

  const update = (t: number, dt: number) => {
    if (reduce) { for (const b of balls) { b.m.rotation.y = b.odd ? 0 : REST; b.m.rotation.x = 0; } return; }
    let pt: Look | null = null;
    if (pointer.active) {
      ndc.set(pointer.ndcX, pointer.ndcY); ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) { grid.worldToLocal(hit); pt = { kind: 'at', x: hit.x, y: hit.y, z: hit.z }; }
    }
    if (!pt && t > stepAt + HOLD) { step = (step + 1) % ROUTINE.length; prev = cur; cur = ROUTINE[step]; stepAt = t; }
    if (pt) { prev = cur = pt; stepAt = t - HOLD + 1.2; }   // after the pointer stops, the routine picks up again
    for (const b of balls) {
      if (b.odd) { b.m.rotation.y = 0; b.m.rotation.x = 0; b.m.scale.setScalar(1 + Math.sin(t * 1.6) * 0.012); continue; }
      const intro = t < 1.6;
      const look = intro ? ROUTINE[0] : (t - stepAt > (b.c + b.r * 0.4) * WAVE ? cur : prev);
      const [ty, tp] = aim(b, look);
      const k = 1 - Math.exp(-(intro ? 3 + (COLS - b.c) * 0.25 : b.lag) * dt * (pt ? 1.6 : 1));
      b.yaw += wrap(ty - b.yaw) * (intro && t < (b.c + b.r) * 0.06 ? 0 : k);
      b.pitch += (tp - b.pitch) * k;
      b.m.rotation.y = b.yaw; b.m.rotation.x = b.pitch;
    }
    grid.rotation.y = Math.sin(t * 0.15) * 0.04; grid.rotation.x = Math.sin(t * 0.11) * 0.03;
  };
  return { size: { w: 14.6, h: 16.5 }, shift: 2.9, update, theme };
}
