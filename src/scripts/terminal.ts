/* Terminal. Plain commands, plus the secret codes. */
import { $, reduce, small, wins, open, close, onOpen, setTheme, burst } from './os';
import { answers, roll, flip, secretFor, secrets } from './oracle';
import { groups } from '../data/downloads';
import { swapBackdrop } from './backdrop';

const tout = $('#tout'), tin = $<HTMLInputElement>('#tin'), ps1 = $('#ps1');
if (tout && tin && ps1) {
  const hist: string[] = []; let hi = 0, cwd: string[] = [], hacking = false, won = false;
  let ctx: { pw: string; pool: string[]; tries: number } = { pw: '', pool: [], tries: 0 };
  const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  const print = (html: string, cls?: string) => { const p = document.createElement('div'); if (cls) p.className = cls; p.innerHTML = html; tout.appendChild(p); tout.scrollTop = tout.scrollHeight; return p; };

  /* files */
  type Node = string | null | { [k: string]: Node };
  const FS: { [k: string]: Node } = {
    downloads: Object.fromEntries(groups.flatMap(g => g.items).map(i => [i.file, `${i.name} · ${i.kind}${i.size ? ' · ' + i.size : ''} · ${i.status === 'ready' ? 'ready' : 'soon'}`])),
    '.secrets': null,
  };
  const pathStr = () => '~' + (cwd.length ? '/' + cwd.join('/') : '');
  const setPS = () => { ps1.textContent = hacking ? '>' : pathStr() + '$'; };
  const resolve = (arg: string) => { const p = arg.startsWith('~') ? [] : [...cwd]; arg.replace(/^~\/?/, '').split('/').filter(Boolean).forEach(s => { if (s === '..') p.pop(); else if (s !== '.') p.push(s); }); return p; };
  const nodeAt = (p: string[]): Node | undefined => { let n: Node = FS; for (const k of p) { if (n && typeof n === 'object' && k in n) n = n[k]; else return undefined; } return n; };
  const secretsText = () => secrets.map(s => s.keys[0].toLowerCase()).join('\n');

  /* matrix rain */
  const matrix = () => {
    if (reduce) return;
    const body = $('#w-terminal .body')!, cv = document.createElement('canvas'); cv.id = 'rain'; cv.setAttribute('aria-hidden', 'true'); body.appendChild(cv);
    const c2 = cv.getContext('2d')!, dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.width = body.clientWidth * dpr, H = cv.height = body.clientHeight * dpr, fs = 14 * dpr, cols = Math.ceil(W / fs), y = Array(cols).fill(0).map(() => Math.random() * -40);
    const ch = '0123456789ABCDEF$#%&アカサタナハマヤラワ'.split(''); let raf = 0; const t0 = performance.now();
    const step = (t: number) => {
      c2.fillStyle = 'rgba(0,0,0,.12)'; c2.fillRect(0, 0, W, H); c2.font = fs + 'px JetBrains Mono, monospace';
      for (let i = 0; i < cols; i++) { c2.fillStyle = Math.random() < .04 ? '#c2fe0c' : (Math.random() < .5 ? '#5200ff' : '#9a6bff'); c2.fillText(ch[Math.floor(Math.random() * ch.length)], i * fs, y[i] * fs); if (y[i] * fs > H && Math.random() > .975) y[i] = 0; y[i]++; }
      if (t - t0 < 7000) raf = requestAnimationFrame(step); else stop();
    };
    const stop = () => { cancelAnimationFrame(raf); cv.remove(); removeEventListener('keydown', stop); tin.focus({ preventScroll: true }); };
    cv.addEventListener('click', stop); setTimeout(() => addEventListener('keydown', stop, { once: true }), 100); raf = requestAnimationFrame(step);
  };

  /* hack: guess the password from a memory dump. winning opens .secrets */
  const WORDS = ['SIGNAL', 'ORACLE', 'GLITCH', 'CASINO', 'DEALER', 'TOKENS', 'ARCADE', 'CIPHER', 'VAULTS', 'PLAYER', 'TABLES', 'RIGGED', 'BYPASS', 'SECRET', 'STEREO', 'MEMORY'];
  const hack = () => {
    const pool = [...WORDS].sort(() => Math.random() - .5).slice(0, 10);
    ctx = { pool, pw: pool[Math.floor(Math.random() * pool.length)], tries: 4 }; hacking = true; setPS();
    const junk = '!@#$%^&*()_+-=[]{};:<>?/\\|.,~', rnd = (n: number) => Array.from({ length: n }, () => junk[Math.floor(Math.random() * junk.length)]).join('');
    let addr = 0xF4A0 + Math.floor(Math.random() * 400);
    print('password required. 4 attempts. likeness = correct letters in the correct position.', 'd');
    print('<div class="hx">' + pool.map(w => '<div><b class="d">0x' + (addr += 12).toString(16).toUpperCase() + '</b> ' + esc(rnd(4)) + '<span data-word="' + w + '">' + w + '</span>' + esc(rnd(4)) + '</div>').join('') + '</div>');
  };
  const guess = (w: string) => {
    w = w.toUpperCase().trim();
    if (!ctx.pool.includes(w)) { print('not in dump: ' + esc(w), 'e'); return; }
    tout.querySelectorAll('[data-word="' + w + '"]').forEach(e => e.classList.add('dud'));
    if (w === ctx.pw) { hacking = false; won = true; setPS(); print('access granted', 'l'); return; }
    const like = [...w].filter((c, i) => c === ctx.pw[i]).length; ctx.tries--;
    print(esc(w) + ': denied, likeness ' + like + ', ' + ctx.tries + ' left');
    if (ctx.tries <= 0) { hacking = false; setPS(); print('locked. password was ' + ctx.pw, 'e'); }
  };

  const MAN: Record<string, string> = { help: 'list commands', ls: 'list files', cd: 'change directory', cat: 'print a file', pwd: 'print working directory', ask: 'ask the oracle a question', fortune: 'one answer from the oracle', stare: 'turn the oracle around', hack: 'break the password', matrix: 'rain', glitch: 'signal burst', light: 'light display', dark: 'dark display', auto: 'light by day, dark by night', bg: 'swap the background poster', history: 'command history', date: 'date and time', echo: 'print text', clear: 'clear the screen', exit: 'close the terminal', man: 'man <command>' };
  const cmds: Record<string, (args: string[]) => unknown> = {
    help: () => print(Object.keys(MAN).join('  ')),
    man: args => { const c = (args[0] || '').toLowerCase(); print(MAN[c] ? c + ': ' + MAN[c] : 'usage: man <command>', MAN[c] ? '' : 'd'); },
    ls: args => {
      const all = args.includes('-a'), tgt = args.filter(a => a[0] !== '-')[0], p = tgt ? resolve(tgt) : cwd, dir = nodeAt(p);
      if (!dir || typeof dir !== 'object') { print('ls: ' + esc(tgt || '') + ': no such directory', 'e'); return; }
      print(Object.keys(dir).filter(k => all || k[0] !== '.').map(k => { const n = dir[k]; return n !== null && typeof n === 'object' ? '<span class="c">' + esc(k) + '/</span>' : esc(k); }).join('   '));
    },
    cd: args => { const t = args[0] || '~', p = resolve(t), n = nodeAt(p); if (n && typeof n === 'object') { cwd = p; setPS(); } else print('cd: ' + esc(t) + ': not a directory', 'e'); },
    pwd: () => print(pathStr()),
    cat: args => {
      if (!args[0]) { print('usage: cat <file>', 'd'); return; }
      const n = nodeAt(resolve(args[0]));
      if (n === null) { if (won) print(secretsText()); else print('cat: ' + esc(args[0]) + ': permission denied', 'e'); return; }
      if (typeof n === 'string') print(esc(n)); else print('cat: ' + esc(args[0]) + (n ? ': is a directory' : ': no such file'), 'e');
    },
    fortune: () => print(esc(answers[Math.floor(Math.random() * answers.length)].join(' ').toLowerCase())),
    stare: () => { open('oracle'); setTimeout(() => flip(6000), 300); },
    hack, matrix,
    glitch: () => burst(),
    light: () => { setTheme('light'); print('display: light (pinned). type auto to follow the time of day', 'd'); },
    dark: () => { setTheme('dark'); print('display: dark (pinned). type auto to follow the time of day', 'd'); },
    bg: () => swapBackdrop(),
    auto: () => { setTheme('auto'); print('display: follows the time of day (light 7am–5pm)', 'd'); },
    history: () => print(hist.map((h, i) => String(i + 1).padStart(3) + '  ' + esc(h)).join('\n')),
    date: () => print(new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'medium' })),
    echo: args => print(esc(args.join(' '))),
    clear: () => { tout.innerHTML = ''; },
    exit: () => close(wins.terminal),
  };

  const run = (raw: string) => {
    const line = raw.trim();
    if (hacking) { print('<span class="w">&gt;</span> ' + esc(line)); if (/^(quit|exit)$/i.test(line)) { hacking = false; setPS(); return; } if (line) guess(line); return; }
    print('<span class="w">' + esc(ps1.textContent) + '</span> ' + esc(line)); if (!line) return;
    hist.push(line); hi = hist.length;
    const [c, ...args] = line.split(/\s+/), k = c.toLowerCase();
    if (k === 'ask') {
      const q = args.join(' '), s = q && secretFor(q);
      if (s) { roll(); setTimeout(s.go, 1200); return; }
      roll(fin => print(esc(fin.join(' ').toLowerCase()), 'l')); return;
    }
    if (cmds[k]) { cmds[k](args); return; }
    const s = secretFor(line);
    if (s) { setTimeout(s.go, 300); return; }
    print(esc(c) + ': command not found', 'e');
  };

  $('#tform')!.addEventListener('submit', e => { e.preventDefault(); const v = tin.value; tin.value = ''; run(v); });
  tout.addEventListener('click', e => { const w = (e.target as HTMLElement).closest<HTMLElement>('[data-word]'); if (w && hacking && !w.classList.contains('dud')) { print('<span class="w">&gt;</span> ' + w.dataset.word); guess(w.dataset.word!); } });
  tin.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && !hacking && hi > 0) { hi--; tin.value = hist[hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown' && !hacking) { hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || ''; e.preventDefault(); }
    else if (e.key === 'c' && e.ctrlKey) { e.preventDefault(); if (hacking) run('quit'); else { print('<span class="w">' + esc(ps1.textContent) + '</span> ' + esc(tin.value) + '^C'); tin.value = ''; } }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); tout.innerHTML = ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      if (hacking) { const m = ctx.pool.filter(w => w.startsWith(tin.value.toUpperCase())); if (m.length === 1) tin.value = m[0]; return; }
      const parts = tin.value.split(/\s+/);
      if (parts.length === 1) { const m = Object.keys(cmds).concat('ask').filter(c => c.startsWith(parts[0].toLowerCase())); if (m.length === 1) tin.value = m[0] + ' '; }
      else {
        const last = parts.pop()!, base = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : '';
        const dir = nodeAt(resolve(base || '.'));
        if (!dir || typeof dir !== 'object') return;
        const m = Object.keys(dir).filter(k => k[0] !== '.' && k.startsWith(last.slice(base.length)));
        if (m.length === 1) { parts.push(base + m[0] + (dir[m[0]] && typeof dir[m[0]] === 'object' ? '/' : '')); tin.value = parts.join(' '); }
      }
    }
  });
  $('#w-terminal .body')!.addEventListener('mouseup', e => { if (!getSelection()?.toString() && !(e.target as HTMLElement).closest('a,button,[data-word],input') && !small.matches) tin.focus({ preventScroll: true }); });
  onOpen(id => { if (id === 'terminal' && !small.matches) setTimeout(() => tin.focus({ preventScroll: true }), 50); });
  setPS();
}
