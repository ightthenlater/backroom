/* The 3D background. Each visit shows the other poster: SCATTER, then COMPLIANCE, then SCATTER...
   `bg` in the terminal swaps it on the spot. three.js loads after the desktop is up,
   so the icons never wait for it. */

export type Stage = {
  THREE: typeof import('three');
  renderer: import('three').WebGLRenderer;
  camera: import('three').PerspectiveCamera;
  root: import('three').Group;          // everything a poster adds goes in here
  reduce: boolean;
  light: () => boolean;                 // is the light (day) theme on
  pointer: { x: number; y: number; ndcX: number; ndcY: number; active: boolean; at: number };
};
export type Poster = {
  size: { w: number; h: number };       // world size of the arrangement, with margin
  shift?: number;                       // nudge right on wide screens (clear of the icons)
  update: (t: number, dt: number) => void;
  theme?: () => void;                   // called when day/night flips
};

const NAMES = ['scatter', 'compliance'] as const;
type Name = typeof NAMES[number];
const canvas = document.querySelector<HTMLCanvasElement>('#backdrop');

const pick = (): Name => {
  let last: string | null = null; try { last = localStorage.getItem('lw-bg'); } catch {}
  const next = last === 'scatter' ? 'compliance' : 'scatter';
  try { localStorage.setItem('lw-bg', next); } catch {}
  return next;
};

let swapTo: ((n?: Name) => void) | null = null;
export const swapBackdrop = () => swapTo?.();

if (canvas) (async () => {
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const root = new THREE.Group(); scene.add(root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0, y: 0, ndcX: 0, ndcY: 0, active: false, at: 0 };
  addEventListener('pointermove', e => {
    pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5;
    pointer.ndcX = pointer.x * 2; pointer.ndcY = -pointer.y * 2;
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') { pointer.active = true; pointer.at = performance.now(); }
  });
  const stage: Stage = { THREE, renderer, camera, root, reduce, light: () => document.documentElement.dataset.theme === 'light', pointer };

  let poster: Poster | null = null, name: Name = pick();
  const fit = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (poster) {
      const t = Math.tan((camera.fov * Math.PI / 180) / 2);
      camera.position.set(0, 0, Math.max(poster.size.h / 2 / t, poster.size.w / 2 / (t * camera.aspect)) + 2);
      root.position.x = camera.aspect > 1.3 ? (poster.shift ?? 0) : 0;
    }
    camera.updateProjectionMatrix();
  };
  const load = async (n: Name) => {
    root.clear(); root.rotation.set(0, 0, 0);
    const mod = n === 'scatter' ? await import('./posters/scatter') : await import('./posters/compliance');
    poster = await mod.build(stage); name = n; t0 = performance.now(); fit();
    if (reduce) render();
  };
  swapTo = n => { const next = n ?? (name === 'scatter' ? 'compliance' : 'scatter'); try { localStorage.setItem('lw-bg', next); } catch {} load(next); };

  new MutationObserver(() => { poster?.theme?.(); if (reduce) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', () => { fit(); if (reduce) render(); });

  let t0 = performance.now(), last = t0, raf = 0;
  const render = () => { poster?.update(reduce ? 99 : (performance.now() - t0) / 1000, 0); renderer.render(scene, camera); };
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (pointer.active && now - pointer.at > 3000) pointer.active = false;
    poster?.update((now - t0) / 1000, dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  await load(name);
  if (!reduce) raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } });
})();
