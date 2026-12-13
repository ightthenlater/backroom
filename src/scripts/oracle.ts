/* The oracle: an 8-ball. Ask it a question, or give it a code. */
import { $, $$, reduce, glyphs, open } from './os';

export const answers: string[][] = [
  ['IT IS', 'CERTAIN'], ['IT IS', 'DECIDEDLY', 'SO'], ['WITHOUT A', 'DOUBT'], ['YES', 'DEFINITELY'],
  ['YOU MAY', 'RELY ON', 'IT'], ['AS I', 'SEE IT,', 'YES'], ['MOST', 'LIKELY'], ['OUTLOOK', 'GOOD'],
  ['YES'], ['SIGNS', 'POINT TO', 'YES'], ['REPLY HAZY,', 'TRY', 'AGAIN'], ['ASK AGAIN', 'LATER'],
  ['BETTER', 'NOT TELL', 'YOU NOW'], ['CANNOT', 'PREDICT', 'NOW'], ['CONCENTRATE', 'AND ASK', 'AGAIN'],
  ['DON\'T', 'COUNT ON', 'IT'], ['MY REPLY', 'IS NO'], ['MY SOURCES', 'SAY NO'], ['OUTLOOK', 'NOT SO', 'GOOD'],
  ['VERY', 'DOUBTFUL'], ['GET IT', 'DONE NOW'], ['NOT LATER.', 'NOW'],
];

/* Secret codes. The oracle and the terminal both accept them.
   keys are matched with spaces and punctuation stripped, uppercase. */
export type Secret = { keys: string[]; go: () => void };
export const secrets: Secret[] = [
  { keys: ['CVHC', 'PITBOSS'], go: () => open('pitboss') },
  { keys: ['NECRO'], go: () => open('necro') },
];
export const secretFor = (t: string) => {
  const k = t.replace(/[^a-z0-9]/gi, '').toUpperCase();
  return secrets.find(s => s.keys.includes(k));
};

const ball = $('#ball'), ans = $('#ans'), box = $('#box');
let cur = 11, busy = false, flipped = false, flipT = 0;

export const unflip = () => { flipped = false; clearTimeout(flipT); $$('.orb').forEach(o => o.classList.remove('flip')); };
export const flip = (ms = 5200) => {
  if (busy) return; flipped = true;
  $$('.orb').forEach(o => o.classList.add('flip'));
  clearTimeout(flipT); flipT = window.setTimeout(unflip, ms);
};

export function roll(cb?: (fin: string[]) => void) {
  if (busy || !ans || !box) return;
  if (flipped) { unflip(); setTimeout(() => roll(cb), reduce ? 0 : 700); return; }
  busy = true; let n; do { n = Math.floor(Math.random() * answers.length); } while (n === cur); cur = n; const fin = answers[n];
  const done = () => { ans.innerHTML = fin.join('<br>'); busy = false; cb?.(fin); };
  if (reduce) { done(); return; }
  box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake', 'ask'); setTimeout(() => box.classList.remove('ask'), 520);
  let f = 0;
  const iv = setInterval(() => {
    f++;
    ans.innerHTML = fin.map(l => [...l].map((c, i) => c === ' ' || i < (f - 4) * 2 ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join('')).join('<br>');
    if (f > 12) { clearInterval(iv); done(); }
  }, 45);
}

if (ball && box) {
  ball.addEventListener('click', () => roll());
  /* now and then it turns around */
  if (!reduce) setTimeout(function peek() { if (!busy && !document.hidden && !flipped && box.offsetParent) flip(); setTimeout(peek, 15000 + Math.random() * 8000); }, 7000);

  /* tilt toward the pointer, drift when idle */
  let over = false; const t0 = performance.now();
  const setT = (nx: number, ny: number) => {
    const s = box.style;
    s.setProperty('--rx', (-ny * 22).toFixed(2) + 'deg'); s.setProperty('--ry', (nx * 22).toFixed(2) + 'deg');
    s.setProperty('--hx', (34 - nx * 26).toFixed(1) + '%'); s.setProperty('--hy', (27 - ny * 26).toFixed(1) + '%');
    s.setProperty('--px', (nx * 9).toFixed(1) + 'px'); s.setProperty('--py', (ny * 9).toFixed(1) + 'px');
  };
  const cl = (v: number) => Math.max(-.6, Math.min(.6, v));
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); over = true; setT(cl((e.clientX - r.left) / r.width - .5), cl((e.clientY - r.top) / r.height - .5)); });
  box.addEventListener('pointerleave', () => { over = false; });
  if (!reduce) { const idle = (t: number) => { if (!over && !document.hidden && box.offsetParent) { const k = (t - t0) / 1000; setT(Math.sin(k * .5) * .22, Math.cos(k * .37) * .16); } requestAnimationFrame(idle); }; requestAnimationFrame(idle); }

  const q = $<HTMLInputElement>('#q')!, hint = $('#hint')!;
  $('#askf')!.addEventListener('submit', e => {
    e.preventDefault(); const t = q.value.trim(); q.value = '';
    const s = t && secretFor(t);
    if (s) { hint.textContent = ''; roll(); setTimeout(s.go, 1200); return; }
    hint.textContent = t; roll();
  });

  /* shake the phone to ask */
  let last = 0;
  const onMotion = (e: DeviceMotionEvent) => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return; const m = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0), now = Date.now(); if (m > 34 && now - last > 1800) { last = now; roll(); } };
  const DME = (window as any).DeviceMotionEvent;
  if (DME) {
    if (typeof DME.requestPermission === 'function') { const once = () => { DME.requestPermission().then((s: string) => { if (s === 'granted') addEventListener('devicemotion', onMotion); }).catch(() => {}); document.removeEventListener('click', once, true); }; document.addEventListener('click', once, true); }
    else addEventListener('devicemotion', onMotion);
  }
}
