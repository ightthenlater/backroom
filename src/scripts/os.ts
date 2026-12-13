/* Window manager. Same behaviour on every screen size; on small screens windows fill the screen. */

export const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll(s)] as T[];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const small = matchMedia('(max-width:760px)');
export const glyphs = '▮▯░▒▓#%&$@/\\<>*+=';

/* theme: light 7am–5pm Modesto time, dark otherwise. `light` / `dark` in the terminal pin it; `auto` hands it back to the clock. */
const dayTheme = () => { const h = +new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', hour12: false }) % 24; return h >= 7 && h < 17 ? 'light' : 'dark'; };
const pinned = () => { try { const t = localStorage.getItem('lw-theme'); return t === 'light' || t === 'dark' ? t : null; } catch { return null; } };
const applyTheme = () => { const t = pinned() || dayTheme(); if (document.documentElement.dataset.theme !== t) document.documentElement.dataset.theme = t; };
export const setTheme = (t: 'light' | 'dark' | 'auto') => {
  try { t === 'auto' ? localStorage.removeItem('lw-theme') : localStorage.setItem('lw-theme', t); } catch {}
  applyTheme();
};
applyTheme(); setInterval(applyTheme, 60000);

export const burst = () => { document.body.classList.add('burst'); setTimeout(() => document.body.classList.remove('burst'), 200); };

export const wins: Record<string, HTMLElement> = {};
$$('.win').forEach(w => wins[w.id.slice(2)] = w);

let z = 20, cascade = 0;
const focus = (w: HTMLElement) => { $$('.win.focus').forEach(x => x.classList.remove('focus')); w.classList.add('focus'); w.style.zIndex = String(++z); };
const place = (w: HTMLElement) => {
  if (w.dataset.placed) return; w.dataset.placed = '1';
  const W = innerWidth, H = innerHeight, ww = w.offsetWidth, wh = w.offsetHeight;
  const big = w.classList.contains('frame');
  const x = Math.round((W - ww) / 2) + (big ? 0 : (cascade - 1) * 28);
  const y = big ? 24 : Math.round((H - wh) / 2.4) + (cascade - 1) * 28;
  if (!big) cascade = (cascade + 1) % 4;
  w.style.left = Math.max(12, Math.min(x, W - ww - 12)) + 'px';
  w.style.top = Math.max(12, Math.min(y, H - wh - 12)) + 'px';
};
/* game windows load their iframe the first time they open */
const mount = (w: HTMLElement) => {
  const src = w.dataset.src; if (!src || w.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = src; f.title = w.querySelector('h2')?.textContent || 'game';
  f.setAttribute('allow', 'fullscreen; autoplay; gamepad');
  f.addEventListener('load', () => w.classList.add('ready'));
  w.querySelector('.body')!.appendChild(f);
};

const hooks: ((id: string) => void)[] = [];
export const onOpen = (fn: (id: string) => void) => hooks.push(fn);

export function open(id: string) {
  const w = wins[id]; if (!w) return;
  const was = w.classList.contains('open');
  mount(w);
  w.classList.add('open');
  if (!small.matches) place(w);
  focus(w);
  if (!was && !reduce) { w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); }
  document.body.classList.toggle('app-open', small.matches);
  hooks.forEach(h => h(id));
}
export function close(w: HTMLElement) {
  w.classList.remove('open', 'focus');
  if (!$$('.win.open').length) document.body.classList.remove('app-open');
}

document.addEventListener('click', e => {
  const t = e.target as HTMLElement;
  const o = t.closest<HTMLElement>('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open!); return; }
  const c = t.closest('[data-close]'); if (c) close(c.closest('.win') as HTMLElement);
});
$$('.win').forEach(w => w.addEventListener('pointerdown', () => focus(w)));
addEventListener('keydown', e => { if (e.key === 'Escape') { const f = $('.win.focus.open') || $$('.win.open').pop(); if (f) close(f); } });

/* drag by the title bar, double-click it to maximize (large screens) */
$$('.win .bar').forEach(bar => {
  const w = bar.closest('.win') as HTMLElement; let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
  bar.addEventListener('pointerdown', e => { if (small.matches || (e.target as HTMLElement).closest('button,a')) return; on = true; bar.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop; w.classList.add('drag'); });
  bar.addEventListener('pointermove', e => { if (!on) return; w.style.left = Math.max(-w.offsetWidth + 120, Math.min(innerWidth - 120, ox + e.clientX - sx)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 40, oy + e.clientY - sy)) + 'px'; });
  const end = () => { on = false; w.classList.remove('drag'); }; bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  bar.addEventListener('dblclick', e => {
    if (small.matches || (e.target as HTMLElement).closest('button,a')) return;
    if (w.dataset.max) { w.style.cssText = w.dataset.max; delete w.dataset.max; }
    else { w.dataset.max = w.style.cssText; Object.assign(w.style, { left: '12px', top: '12px', width: 'calc(100vw - 24px)', maxHeight: 'calc(100vh - 24px)' }); }
  });
});

/* desktop clock (Doto readout, Modesto time) */
const tick = () => { const t = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour12: false, hour: '2-digit', minute: '2-digit' }); $$('[data-clock]').forEach(c => c.textContent = t); };
tick(); setInterval(tick, 10000);

export function start() {
  small.addEventListener('change', () => $$('.win').forEach(w => { delete w.dataset.placed; w.style.left = w.style.top = ''; if (w.classList.contains('open') && !small.matches) place(w); }));
}
