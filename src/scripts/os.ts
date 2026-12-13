/* LW.OS shell: boot, display, clocks, window manager, phone taskbar, toasts. */
import { apps } from '../data/apps';

export const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll(s)] as T[];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mobile = matchMedia('(max-width:760px)');
export const glyphs = '▮▯░▒▓#%&$@/\\<>*+=';
const d = document.documentElement;
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

/* ---- boot ---- */
{
  const boot = $('#boot');
  let seen = false; try { seen = sessionStorage.getItem('lw-b2-boot') === '1'; } catch {}
  const kill = () => { boot?.classList.add('off'); setTimeout(() => boot?.remove(), 450); try { sessionStorage.setItem('lw-b2-boot', '1'); } catch {} };
  if (!boot) {} else if (reduce || seen) boot.remove(); else { boot.addEventListener('click', kill); setTimeout(kill, 2100); }
}

/* ---- display ---- */
const paint = () => {
  const dark = d.dataset.theme !== 'light';
  $$('.ctl .md').forEach(b => { b.textContent = dark ? 'LIGHT' : 'DARK'; b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); });
  const m = $<HTMLMetaElement>('meta[name=theme-color]'); if (m) m.content = dark ? '#000000' : '#ffffff';
};
export const setTheme = (t: 'light' | 'dark') => { d.dataset.theme = t; save('lw-theme', t); paint(); };
$$('.ctl .md').forEach(b => b.addEventListener('click', () => setTheme(d.dataset.theme === 'light' ? 'dark' : 'light')));
paint();

/* ---- clocks ---- */
{
  const mclock = $('#mclock'), mdate = $('#mdate'), tz = { timeZone: 'America/Los_Angeles' } as const;
  const tick = () => {
    const n = new Date();
    const t = n.toLocaleTimeString('en-US', { ...tz, hour12: false });
    $$('[data-clock]').forEach(c => c.textContent = 'MODESTO ' + t);
    if (mclock && mdate) {
      const hm = n.toLocaleTimeString('en-US', { ...tz, hour12: false, hour: '2-digit', minute: '2-digit' }).split(':');
      mclock.innerHTML = hm[0] + '<i>:</i>' + hm[1];
      mdate.textContent = n.toLocaleDateString('en-US', { ...tz, weekday: 'short', month: '2-digit', day: '2-digit' }).replace(',', ' ·').toUpperCase() + ' · Modesto';
    }
  };
  tick(); setInterval(tick, 1000);
}

/* ---- toasts (phone) ---- */
let toastT = 0;
export const toast = (t: string, m: string) => {
  const el = $('#toast'); if (!el || !mobile.matches) return;
  $('#toastT')!.textContent = t; $('#toastM')!.innerHTML = m;
  el.classList.add('on'); clearTimeout(toastT); toastT = window.setTimeout(() => el.classList.remove('on'), 3400);
};

export const burst = () => { document.body.classList.add('burst'); setTimeout(() => document.body.classList.remove('burst'), 200); };
if (!reduce) { const b = () => { burst(); setTimeout(b, 11000 + Math.random() * 11000); }; setTimeout(b, 8000); }

/* ---- window manager ---- */
export const wins: Record<string, HTMLElement> = {};
$$('.win').forEach(w => wins[w.id.slice(2)] = w);
const NAMES: Record<string, string> = Object.fromEntries(apps.map(a => [a.id, a.name]));
let z = 20, cascade = 0;
const dockBtn = (id: string) => $$(`#dock [data-open="${id}"]`);
const focus = (w: HTMLElement) => { $$('.win.focus').forEach(x => x.classList.remove('focus')); w.classList.add('focus'); w.style.zIndex = String(++z); };
const place = (w: HTMLElement) => {
  if (w.dataset.placed) return; w.dataset.placed = '1';
  const W = innerWidth, H = innerHeight, ww = Math.min(w.offsetWidth, W - 24), wh = Math.min(w.offsetHeight, H - 120);
  const big = w.classList.contains('frame');
  let x = w.dataset.x != null ? +w.dataset.x : big ? Math.round((W - ww) / 2) + 40 : Math.round((W - ww) / 2) - 120 + cascade * 34;
  let y = w.dataset.y != null ? +w.dataset.y : big ? 10 : 70 + cascade * 30;
  if (w.dataset.x == null && !big) cascade = (cascade + 1) % 6;
  if (x < 0) x = W - ww + x - 20;
  w.style.left = Math.max(110, Math.min(x, W - ww - 12)) + 'px';
  w.style.top = Math.max(44, Math.min(y + 34, H - wh - 90)) + 'px';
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

let recent: string[] = [];
const runs = $('#runs');
const renderTasks = (cur?: string) => {
  if (!runs) return; runs.innerHTML = '';
  recent.forEach(id => { const b = document.createElement('button'); b.type = 'button'; b.textContent = NAMES[id] || id; if (id === cur) b.className = 'cur'; b.addEventListener('click', () => open(id)); runs.appendChild(b); });
};

type OpenHook = (id: string) => void;
const hooks: OpenHook[] = [];
export const onOpen = (fn: OpenHook) => hooks.push(fn);

export function open(id: string, opts: { fromHash?: boolean } = {}) {
  const w = wins[id]; if (!w) return;
  if (mobile.matches) { recent = [id, ...recent.filter(x => x !== id)].slice(0, 4); renderTasks(id); }
  const was = w.classList.contains('open');
  mount(w);
  w.classList.add('open');
  if (!mobile.matches) place(w);
  focus(w);
  if (!was && !reduce) { w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); }
  dockBtn(id).forEach(b => b.classList.add('on'));
  if (mobile.matches) {
    document.body.classList.add('app-open');
    const body = w.querySelector<HTMLElement>('.body'); if (body) body.scrollTop = 0;
    if (!opts.fromHash && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  }
  hooks.forEach(h => h(id));
}
export function close(w: HTMLElement, min = false) {
  w.classList.remove('open', 'focus');
  if (!min) dockBtn(w.id.slice(2)).forEach(b => b.classList.remove('on'));
  if (mobile.matches) {
    setTimeout(() => renderTasks(($$('.win.open')[0]?.id || 'w-').slice(2)), 0);
    if (!$$('.win.open').length) document.body.classList.remove('app-open');
    if (location.hash === '#' + w.id.slice(2)) history.replaceState(null, '', location.pathname + location.search);
  }
}

document.addEventListener('click', e => {
  const t = e.target as HTMLElement;
  const o = t.closest<HTMLElement>('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open!); return; }
  const c = t.closest('[data-close]'); if (c) { close(c.closest('.win') as HTMLElement); return; }
  const m = t.closest('[data-min]'); if (m) { close(m.closest('.win') as HTMLElement, true); return; }
});
$$('.win').forEach(w => w.addEventListener('pointerdown', () => { if (!mobile.matches) focus(w); }));
addEventListener('keydown', e => { if (e.key === 'Escape') { const f = $('.win.focus.open') || $$('.win.open').pop(); if (f) close(f); } });
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (wins[id]) open(id, { fromHash: true }); else if (mobile.matches) $$('.win.open').forEach(w => close(w)); });

/* dragging + double-click to maximize (desktop) */
$$('.win .bar').forEach(bar => {
  const w = bar.closest('.win') as HTMLElement; let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
  bar.addEventListener('pointerdown', e => { if (mobile.matches || (e.target as HTMLElement).closest('button,a')) return; on = true; bar.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop; w.classList.add('drag'); });
  bar.addEventListener('pointermove', e => { if (!on) return; const x = Math.max(-w.offsetWidth + 120, Math.min(innerWidth - 120, ox + e.clientX - sx)), y = Math.max(34, Math.min(innerHeight - 60, oy + e.clientY - sy)); w.style.left = x + 'px'; w.style.top = y + 'px'; });
  const end = () => { on = false; w.classList.remove('drag'); }; bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  bar.addEventListener('dblclick', e => {
    if (mobile.matches || (e.target as HTMLElement).closest('button,a')) return;
    if (w.dataset.max) { w.style.cssText = w.dataset.max; delete w.dataset.max; }
    else { w.dataset.max = w.style.cssText; Object.assign(w.style, { left: '12px', top: '46px', width: 'calc(100vw - 24px)', maxHeight: 'calc(100vh - 136px)' }); }
  });
});

/* phone home button */
$('#homebtn')?.addEventListener('click', () => { $$('.win.open').forEach(w => close(w)); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

/* ---- start state ---- */
export function start() {
  const id = location.hash.slice(1);
  if (!mobile.matches) { open('readme'); open('oracle'); }
  if (wins[id]) open(id, { fromHash: true });
  else if (mobile.matches) setTimeout(() => toast('LW.OS · b2', 'door open. <em>the oracle</em> is awake.'), 2400);
  mobile.addEventListener('change', () => {
    $$('.win').forEach(w => { w.classList.remove('open', 'focus'); delete w.dataset.placed; w.style.left = w.style.top = ''; });
    document.body.classList.remove('app-open');
    if (!mobile.matches) { open('readme'); open('oracle'); }
  });
}
