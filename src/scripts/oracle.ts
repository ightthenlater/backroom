/* ORACLE.SYS: the 8-ball. Shake it, ask it, or feed it a code. */
import { $, $$, reduce, mobile, glyphs, toast, open } from './os';

export const answers: string[][] = [
  ['SIGNS', 'POINT TO', 'YES'], ['OUTLOOK', 'GOOD'], ['WITHOUT A', 'DOUBT'], ['IT IS', 'CERTAIN'],
  ['YOU MAY', 'RELY ON', 'IT'], ['AS I', 'SEE IT,', 'YES'], ['MOST', 'LIKELY'], ['ASK AGAIN', 'LATER'],
  ['CONCENTRATE', 'AND ASK', 'AGAIN'], ['REPLY', 'HAZY'], ['BETTER', 'NOT TELL', 'YOU NOW'],
  ['DON\'T', 'COUNT ON', 'IT'], ['MY SOURCES', 'SAY', 'NO'], ['VERY', 'DOUBTFUL'],
  ['GET IT', 'DONE NOW'], ['NOT LATER.', 'NOW'], ['SHIP', 'IT'], ['IT\'S A', 'VIBE'],
  ['YOU', 'FOUND', 'ME'], ['NOBODY', 'SENT', 'YOU'], ['GO', 'DEEPER'], ['THE PIT', 'IS', 'WAITING'],
  ['DEAL', 'ANOTHER'], ['HOUSE', 'ALWAYS', 'WINS'], ['ROLL', 'AGAIN'], ['THE DECK', 'KNOWS'],
  ['STAY A', 'WHILE'], ['DOOR\'S', 'LOCKED', 'BEHIND YOU'], ['TRY A', 'CODE'], ['IT SEES', 'YOU'],
  ['DOWN', 'HERE,', 'YES'], ['NOT', 'UPSTAIRS'],
];

/* codes the oracle (and the terminal) answer to */
export type Secret = { keys: string[]; say: string; go: () => void };
export const secrets: Secret[] = [
  { keys: ['CVHC', 'PITBOSS', 'PIT', 'PITBEEF'], say: 'get in the pit.', go: () => open('pitboss') },
  { keys: ['NECRO', 'COMMANDER', 'EDH'], say: 'shuffle up.', go: () => open('necro') },
  { keys: ['LOOT', 'DOWNLOADS', 'DOWNLOAD'], say: 'take something home.', go: () => open('downloads') },
  { keys: ['UPSTAIRS', 'LATERWORKS', 'EXIT'], say: 'back up the stairs.', go: () => { location.href = 'https://laterworks.net'; } },
];
export const secretFor = (t: string) => {
  const k = t.replace(/[^a-z0-9]/gi, '').toUpperCase();
  return secrets.find(s => s.keys.includes(k));
};

const ball = $('#ball'), ans = $('#ans'), box = $('#box');
let cur = 7, busy = false, flipped = false, flipT = 0;
const say = (txt: string) => $$('[data-say]').forEach(s => s.textContent = txt);
const ocount = $('#ocount'); if (ocount) ocount.textContent = answers.length + ' outcomes';

export const unflip = () => { flipped = false; clearTimeout(flipT); $$('.orb').forEach(o => o.classList.remove('flip')); };
export const flip = (ms = 5200) => {
  if (busy) return; flipped = true;
  if (Math.random() < .5) toast('Oracle.sys', 'it sees you.');
  $$('.orb').forEach(o => o.classList.add('flip'));
  clearTimeout(flipT); flipT = window.setTimeout(unflip, ms);
};
export const isFlipped = () => flipped;

export function roll(cb?: (fin: string[]) => void) {
  if (busy || !ans || !box) return;
  if (flipped) { unflip(); setTimeout(() => roll(cb), reduce ? 0 : 700); return; }
  busy = true; let n; do { n = Math.floor(Math.random() * answers.length); } while (n === cur); cur = n; const fin = answers[n];
  const done = () => {
    ans.innerHTML = fin.join('<br>'); say(fin.join(' ')); busy = false; cb?.(fin);
    if (mobile.matches && !$('#w-oracle')?.classList.contains('open')) toast('Oracle.sys', '<em>' + fin.join(' ') + '</em>');
  };
  if (reduce) { done(); return; }
  box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake', 'ask'); setTimeout(() => box.classList.remove('ask'), 520);
  let f = 0;
  const iv = setInterval(() => {
    f++;
    const g = fin.map(l => [...l].map((c, i) => c === ' ' || i < (f - 4) * 2 ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join(''));
    ans.innerHTML = g.join('<br>'); say(g.join(' '));
    if (f > 12) { clearInterval(iv); done(); }
  }, 45);
}

if (ball && box) {
  ball.addEventListener('click', () => roll());
  $('#turn')?.addEventListener('click', () => flipped ? unflip() : flip());
  /* every so often it turns around and looks at you */
  if (!reduce) setTimeout(function peek() { if (!busy && !document.hidden && !flipped && box.offsetParent) flip(); setTimeout(peek, 15000 + Math.random() * 8000); }, 7000);

  /* 3D tilt: follow the pointer, drift when idle */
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

  /* ask form: questions get an answer, codes open doors */
  const q = $<HTMLInputElement>('#q')!, hint = $('#hint')!;
  const ph = ['am i allowed down here?', 'is the pit rigged?', 'should i play one more?', 'what\'s behind the door?', 'do you know a code?', 'will i win this hand?'];
  let pi = 0; setInterval(() => { if (document.activeElement !== q && !q.value) { pi = (pi + 1) % ph.length; q.placeholder = ph[pi]; } }, 3200);
  $('#askf')!.addEventListener('submit', e => {
    e.preventDefault(); const t = q.value.trim() || q.placeholder, s = secretFor(t); q.value = '';
    if (s) { hint.textContent = 'code accepted. ' + s.say; roll(); setTimeout(s.go, 1400); return; }
    hint.textContent = '> ' + t; roll();
  });

  /* shake your phone */
  let last = 0;
  const onMotion = (e: DeviceMotionEvent) => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return; const m = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0), now = Date.now(); if (m > 34 && now - last > 1800) { last = now; roll(); } };
  const DME = (window as any).DeviceMotionEvent;
  if (DME) {
    if (typeof DME.requestPermission === 'function') { const once = () => { DME.requestPermission().then((s: string) => { if (s === 'granted') addEventListener('devicemotion', onMotion); }).catch(() => {}); document.removeEventListener('click', once, true); }; document.addEventListener('click', once, true); }
    else addEventListener('devicemotion', onMotion);
  }
}
