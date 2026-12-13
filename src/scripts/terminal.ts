/* lwsh: the Backroom terminal. */
import { $, reduce, mobile, wins, open, close, onOpen, setTheme, burst } from './os';
import { answers, roll, flip, secretFor } from './oracle';
import { apps } from '../data/apps';
import { groups } from '../data/downloads';

const tout = $('#tout'), tin = $<HTMLInputElement>('#tin'), ps1 = $('#ps1');
if (tout && tin && ps1) {
  const hist: string[] = []; let hi = 0, cwd: string[] = [], mode: null | 'hack' = null;
  let ctx: { pw?: string; pool?: string[]; tries?: number } = {}; let won = false;
  const T0 = Date.now();
  const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  const K = (c: string, label?: string) => `<span class="c" data-cmd="${esc(c)}">${esc(label || c)}</span>`;
  const print = (html: string, cls?: string) => { const p = document.createElement('div'); if (cls) p.className = cls; p.innerHTML = html; tout.appendChild(p); tout.scrollTop = tout.scrollHeight; return p; };
  let q0 = Promise.resolve();
  const type = (lines: [string, string?][]) => { q0 = q0.then(() => new Promise<void>(res => { let i = 0; const nx = () => { if (i >= lines.length) return res(); const l = lines[i++]; print(l[0], l[1]); setTimeout(nx, reduce ? 0 : 28); }; nx(); })); return q0; };

  /* the file system */
  const dl = groups.flatMap(g => g.items);
  type Node = string | null | { [k: string]: Node };
  const FS: { [k: string]: Node } = {
    'readme.txt': 'LW.OS 0.9 // sublevel b2\nthe room behind the room. nobody linked you here; the oracle did.\n\nplay:     ' + K('play pitboss') + '   ' + K('play necro') + '\ntake:     ' + K('downloads') + '\nexplore:  ' + K('ls') + '  ' + K('cd games') + '  ' + K('hack') + '  ' + K('matrix') + '  ' + K('stare'),
    'house-rules.txt': '1. the house always wins.\n2. the oracle is never wrong. it is sometimes early.\n3. what happens in b2 stays in b2.\n4. leave the door how you found it.',
    '.secrets': null,
    games: {
      'pitboss.exe': 'PIT BOSS\nrun the floor. don\'t get caught. it\'s a pit, not a casino.\nrun: ' + K('play pitboss'),
      'necro.app': 'N.E.C.R.O // Navigating Execution &amp; Combo Route Optimization\ncommander duels against the machine. bring a deck or face the top 20.\nrun: ' + K('play necro') + '   take it with you: ' + K('install necro'),
    },
    downloads: Object.fromEntries(dl.map(i => [i.file, `${i.name} · ${i.kind}${i.size ? ' · ' + i.size : ''}\n${i.note}\nstatus: ${i.status === 'ready' ? '<span class="l">ready</span> · ' + K('downloads', 'open downloads') : '<span class="d">uploading soon</span>'}`])),
  };
  const pathStr = () => '~' + (cwd.length ? '/' + cwd.join('/') : '');
  const setPS = () => { ps1.textContent = mode === 'hack' ? 'pwd>' : 'lw:' + pathStr() + '$'; };
  const resolve = (arg: string) => { const p = arg.startsWith('~') ? [] : [...cwd]; arg.replace(/^~\/?/, '').split('/').filter(Boolean).forEach(s => { if (s === '..') p.pop(); else if (s !== '.') p.push(s); }); return p; };
  const nodeAt = (p: string[]): Node | undefined => { let n: Node = FS; for (const k of p) { if (n && typeof n === 'object' && k in n) n = n[k]; else return undefined; } return n; };

  /* matrix rain */
  const matrix = () => {
    if (reduce) { print('matrix: reduced motion is on, skipping the rain.', 'd'); return; }
    const body = $('#w-terminal .body')!, cv = document.createElement('canvas'); cv.id = 'rain'; cv.setAttribute('aria-hidden', 'true'); body.appendChild(cv);
    const c2 = cv.getContext('2d')!, dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.width = body.clientWidth * dpr, H = cv.height = body.clientHeight * dpr, fs = 14 * dpr, cols = Math.ceil(W / fs), y = Array(cols).fill(0).map(() => Math.random() * -40);
    const ch = 'BACKROOMB20123456789$#%&アカサタナハマヤラワ'.split(''); let raf = 0; const t0 = performance.now();
    const step = (t: number) => {
      c2.fillStyle = 'rgba(0,0,0,.12)'; c2.fillRect(0, 0, W, H); c2.font = fs + 'px JetBrains Mono, monospace';
      for (let i = 0; i < cols; i++) { c2.fillStyle = Math.random() < .04 ? '#c2fe0c' : (Math.random() < .5 ? '#5200ff' : '#9a6bff'); c2.fillText(ch[Math.floor(Math.random() * ch.length)], i * fs, y[i] * fs); if (y[i] * fs > H && Math.random() > .975) y[i] = 0; y[i]++; }
      if (t - t0 < 7000) raf = requestAnimationFrame(step); else stop();
    };
    const stop = () => { cancelAnimationFrame(raf); cv.remove(); removeEventListener('keydown', stop); print('wake up. the pit is still open: ' + K('play pitboss'), 'd'); tin.focus({ preventScroll: true }); };
    cv.addEventListener('click', stop); setTimeout(() => addEventListener('keydown', stop, { once: true }), 100); raf = requestAnimationFrame(step);
  };

  /* hack minigame: win it to read .secrets */
  const WORDS = ['SIGNAL', 'ORACLE', 'GLITCH', 'CASINO', 'CHIPS', 'DEALER', 'SHUFFLE', 'TOKENS', 'ARCADE', 'CIPHER', 'VAULTS', 'PLAYER', 'TABLES', 'RIGGED', 'BYPASS', 'SECRET', 'MOSHER', 'STEREO'].filter(w => w.length === 6);
  const hack = () => {
    const pool = [...WORDS].sort(() => Math.random() - .5).slice(0, 10), pw = pool[Math.floor(Math.random() * pool.length)];
    mode = 'hack'; ctx = { pw, pool, tries: 4 }; setPS();
    const junk = '!@#$%^&*()_+-=[]{};:<>?/\\|.,~', rnd = (n: number) => Array.from({ length: n }, () => junk[Math.floor(Math.random() * junk.length)]).join('');
    let addr = 0xB200 + Math.floor(Math.random() * 400); const rows: string[] = [];
    pool.forEach(w => rows.push('<div><b class="d">0x' + (addr += 12).toString(16).toUpperCase() + '</b> ' + esc(rnd(4)) + '<span data-word="' + w + '">' + w + '</span>' + esc(rnd(4)) + '</div>'));
    type([['LW.OS SECURITY // TERMLINK B2', 'l'], ['enter password. likeness = letters in the right spot. 4 attempts.', 'd']]).then(() => {
      print('<div class="hx">' + rows.join('') + '</div>'); print('attempts: <span class="l">▮ ▮ ▮ ▮</span>  ·  click a word or type it  ·  ' + K('quit'), 'd');
    });
  };
  const SECRETS = '<span class="l">/.secrets</span>\nthe oracle listens for codes. so does this terminal.\n  CVHC ........ the pit\n  NECRO ....... the duel\n  LOOT ........ the stash\n  UPSTAIRS .... the way out\nthere are more. they show up when the games do.';
  const guess = (w: string) => {
    w = w.toUpperCase().trim();
    if (!ctx.pool!.includes(w)) { print('not in memory dump: ' + esc(w), 'e'); return; }
    tout.querySelectorAll('[data-word="' + w + '"]').forEach(e => e.classList.add('dud'));
    if (w === ctx.pw) { mode = null; won = true; setPS(); type([['> ' + w, 'w'], ['> exact match.', 'l'], ['> ACCESS GRANTED', 'l'], ['decrypting /.secrets ...', 'd'], [SECRETS]]); return; }
    const like = [...w].filter((c, i) => c === ctx.pw![i]).length; ctx.tries!--;
    print('> ' + esc(w) + '  ·  entry denied  ·  likeness=' + like + '  ·  attempts: <span class="l">' + '▮ '.repeat(ctx.tries!) + '</span><span class="d">' + '▯ '.repeat(4 - ctx.tries!) + '</span>');
    if (ctx.tries! <= 0) { mode = null; setPS(); type([['> TERMINAL LOCKED. password was ' + ctx.pw + '.', 'e'], ['run ' + K('hack') + ' to try again.', 'd']]); }
  };

  /* system bits */
  const uptime = () => { const s = Math.floor((Date.now() - T0) / 1000); return Math.floor(s / 60) + 'm ' + (s % 60) + 's'; };
  const logo = '<pre class="c">     ▄▄██████▄▄\n   ▄██▀▀    ▀▀██▄\n  ██     ▄▄     ██\n ██    ▄████▄    ██\n ██   ▀▀▀▀▀▀▀▀   ██\n  ██    B-2     ██\n   ▀██▄▄    ▄▄██▀\n     ▀▀██████▀▀</pre>';
  const neofetch = () => print('<div class="nf">' + logo + '<div><span class="l">lw</span>@<span class="l">backroom</span>\n<span class="d">----------------</span>\n<span class="c">os</span>       LW.OS 0.9\n<span class="c">host</span>     sublevel b2\n<span class="c">uptime</span>   ' + uptime() + '\n<span class="c">shell</span>    lwsh\n<span class="c">wm</span>       glitch-wm\n<span class="c">games</span>    ' + apps.filter(a => a.kind === 'frame').length + ' installed\n<span class="c">visitors</span> few\n<span class="c">exits</span>    1\n\n<span class="sw" style="background:#000;outline:1px solid #26282c"></span><span class="sw" style="background:#fff"></span><span class="sw" style="background:#8e8e8e"></span><span class="sw" style="background:#5200ff"></span><span class="sw" style="background:#c2fe0c"></span></div></div>');
  const shutdown = () => {
    type([['closing the pit ...', 'd'], ['dimming the lights ...', 'd'], ['powering down.', 'e']]).then(() => setTimeout(() => {
      document.body.insertAdjacentHTML('beforeend', '<div id="off"><div><b>LW.OS has shut down.</b>the backroom is dark. it is now safe to leave.<br><br>click anywhere to boot.</div></div>');
      const o = $('#off')!; o.addEventListener('click', () => { o.remove(); print('back online. you came back. they always do.', 'l'); tin.focus({ preventScroll: true }); }, { once: true });
    }, 400));
  };

  const appIds = Object.fromEntries(apps.map(a => [a.id, a.id]));
  const alias: Record<string, string> = { ...appIds, pit: 'pitboss', 'pit-boss': 'pitboss', pitbeef: 'pitboss', 'necro.app': 'necro', 'pitboss.exe': 'pitboss', '8ball': 'oracle', dl: 'downloads', readme: 'readme', term: 'terminal' };
  const launch = (raw: string) => { const id = alias[(raw || '').toLowerCase()]; if (!id) return false; print('launching ' + id + ' ...', 'd'); setTimeout(() => open(id), 250); return true; };

  const MAN: Record<string, string> = { help: 'list commands', ls: 'list files (-a shows hidden)', cd: 'change directory', cat: 'print a file', tree: 'show the whole drive', open: 'open an app: open downloads', play: 'start a game: play pitboss | play necro', games: 'list the games', downloads: 'open the downloads app', install: 'install an app to your device: install necro', neofetch: 'system readout', hack: 'crack the terminal password', matrix: 'make it rain', ask: 'consult the oracle: ask <question>', fortune: 'one 8-ball answer', stare: 'make the oracle turn around', glitch: 'force a signal burst', shutdown: 'turn LW.OS off', light: 'light display', dark: 'dark display', history: 'command history', date: 'local time', uptime: 'time since boot', whoami: 'who are you', echo: 'repeat after me', clear: 'clear screen', exit: 'close the terminal', upstairs: 'leave the backroom', man: 'manual: man <command>' };
  const cmds: Record<string, (args: string[]) => unknown> = {
    help: () => type([
      ['LW.OS // b2 commands  ·  tab completes  ·  ↑ ↓ history', 'd'],
      [K('play pitboss') + '   ' + K('play necro') + '   ' + K('games')],
      [K('downloads') + '   ' + K('install necro') + '   ' + K('open oracle', 'open') + ' &lt;app&gt;'],
      [K('ls') + ' ' + K('cd') + ' ' + K('cat') + ' ' + K('tree') + '  browse the drive'],
      [K('neofetch') + '   ' + K('hack') + '   ' + K('matrix') + '   ' + K('stare') + '   ' + K('glitch') + '   ' + K('shutdown')],
      [K('ask am i lost?', 'ask') + ' &lt;q&gt;   ' + K('fortune') + '   ' + K('light') + ' / ' + K('dark')],
      [K('date') + '   ' + K('uptime') + '   ' + K('history') + '   ' + K('whoami') + '   ' + K('clear') + '   ' + K('upstairs') + '   ' + K('man') + ' &lt;cmd&gt;'],
    ]),
    ls: args => {
      const all = args.includes('-a'), tgt = args.filter(a => a[0] !== '-')[0], p = tgt ? resolve(tgt) : cwd, dir = nodeAt(p);
      if (!dir || typeof dir !== 'object') { print('ls: ' + esc(tgt || '') + ': no such directory', 'e'); return; }
      print(Object.keys(dir).filter(k => all || k[0] !== '.').map(k => { const full = [...p, k].join('/'), n = dir[k]; return n !== null && typeof n === 'object' ? K('cd ~/' + full, k + '/') : n === null ? '<span class="e">' + k + '</span>' : K('cat ~/' + full, k); }).join('   '));
    },
    cd: args => { const t = args[0] || '~', p = resolve(t), n = nodeAt(p); if (n && typeof n === 'object') { cwd = p; setPS(); } else print('cd: ' + esc(t) + ': not a directory', 'e'); },
    pwd: () => print('/b2/lw/' + pathStr().replace(/^~\/?/, '')),
    tree: () => { const walk = (n: { [k: string]: Node }, pre: string): string => Object.keys(n).filter(k => k[0] !== '.').map((k, i, a) => { const last = i === a.length - 1, line = pre + (last ? '└── ' : '├── ') + k, c = n[k]; return c && typeof c === 'object' ? line + '/\n' + walk(c, pre + (last ? '    ' : '│   ')) : line; }).join('\n'); print('<span class="c">~</span>\n' + esc(walk(FS, ''))); },
    cat: args => {
      if (!args[0]) { print('usage: cat &lt;file&gt;', 'd'); return; }
      const n = nodeAt(resolve(args[0]));
      if (n === null) { print(won ? SECRETS : 'cat: .secrets: permission denied. maybe ' + K('hack') + ' your way in.', won ? '' : 'e'); return; }
      if (typeof n === 'string') print(n); else if (n) print('cat: ' + esc(args[0]) + ': is a directory', 'e'); else print('cat: ' + esc(args[0]) + ': no such file', 'e');
    },
    open: args => { if (!launch(args[0])) print('usage: open ' + apps.map(a => a.id).join('|'), 'd'); },
    play: args => { if (!args[0]) return cmds.games([]); if (!launch(args[0])) print('play: no game called ' + esc(args[0]) + '. try ' + K('games'), 'e'); },
    run: args => cmds.play(args),
    games: () => print(apps.filter(a => a.kind === 'frame').map(a => K('play ' + a.id, a.id) + '  <span class="d">' + esc(a.meta) + '</span>').join('\n')),
    pitboss: () => launch('pitboss'), necro: () => launch('necro'), downloads: () => launch('downloads'), oracle: () => launch('oracle'),
    install: args => {
      const a = (args[0] || '').toLowerCase().replace(/\.(app|pkg)$/, '');
      if (a !== 'necro') { print('usage: install necro  ·  everything else lives in ' + K('downloads'), 'd'); return; }
      type([['lwpkg: resolving necro ...', 'd'], ['  found necro.app · 5.8 MB · plays offline once loaded', 'd'], ['opening the installer in a new tab. your browser will ask to add it.', 'l']])
        .then(() => window.open('/necro/?install', '_blank', 'noopener'));
    },
    neofetch, hack, matrix, shutdown,
    fortune: () => { const a = answers[Math.floor(Math.random() * answers.length)]; print('the ball says: <span class="l">' + esc(a.join(' ')) + '</span>'); },
    glitch: () => { burst(); print('signal burst forced.', 'd'); },
    light: () => { setTheme('light'); print('display: light. weird choice for a basement.', 'd'); },
    dark: () => { setTheme('dark'); print('display: dark', 'd'); },
    history: () => print(hist.map((h, i) => String(i + 1).padStart(3) + '  ' + esc(h)).join('\n') || '(empty)', 'd'),
    date: () => print(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'full', timeStyle: 'medium' }) + ' · Modesto, two floors down'),
    uptime: () => print('up ' + uptime() + ', 1 user, load average: one more hand'),
    whoami: () => print('someone who clicks on things they shouldn\'t. welcome.'),
    echo: args => print(esc(args.join(' '))),
    man: args => { const c = (args[0] || '').toLowerCase(); print(MAN[c] ? '<span class="c">' + c + '</span> — ' + MAN[c] : 'what manual page do you want? try ' + K('man play'), MAN[c] ? '' : 'd'); },
    clear: () => { tout.innerHTML = ''; },
    exit: () => close(wins.terminal),
    upstairs: () => { type([['taking the stairs ...', 'd']]).then(() => setTimeout(() => { location.href = 'https://laterworks.net'; }, 500)); },
    sudo: args => print(/rm\s+-rf/.test(args.join(' ')) ? 'nice try. the backroom survives.' : 'lw is not in the sudoers file. the oracle has been notified.', 'e'),
    rm: () => print('rm: the backroom refuses.', 'e'),
    stare: () => { open('oracle'); setTimeout(() => flip(6000), 300); print('oracle.sys has turned around. it sees you.', 'l'); },
    eyes: () => cmds.stare([]), flip: () => cmds.stare([]),
    ping: args => { const h = esc(args[0] || 'upstairs'); type([['PING ' + h + ': 56 data bytes', 'd'], ['64 bytes from ' + h + ': time=0.4 ms'], ['64 bytes from ' + h + ': time=999 ms (they can\'t hear you down here)'], ['request timed out.', 'e']]); },
    vim: () => print('you are now trapped in vim. just kidding. type ' + K('help') + '.', 'd'),
    hello: () => print('hey. you found it. try ' + K('play pitboss') + '.'), hi: () => cmds.hello([]),
    quit: () => print('nothing to quit.', 'd'),
  };

  const run = (raw: string) => {
    const line = raw.trim();
    if (mode === 'hack') { print('<span class="l">pwd&gt;</span> ' + esc(line)); if (/^(quit|exit|\^c)$/i.test(line)) { mode = null; setPS(); print('connection dropped.', 'd'); return; } if (line) guess(line); return; }
    print('<span class="l">' + esc(ps1.textContent) + '</span> ' + esc(line)); if (!line) return;
    hist.push(line); hi = hist.length;
    const bare = line.replace(/^(ask|open|run|unlock|code|sudo)\s+/i, '').replace(/^\.\//, '');
    const [c, ...args] = line.split(/\s+/), k = c.toLowerCase();
    const s = !cmds[k] || k === 'upstairs' ? (secretFor(line) || secretFor(bare)) : undefined;
    if (s && k !== 'ask') { roll(); type([['code accepted: <span class="l">' + esc(bare.toUpperCase()) + '</span>', 'd'], ['oracle.sys says: <span class="l">' + esc(s.say) + '</span>']]); setTimeout(s.go, 1400); return; }
    if (k === 'ask') {
      const q = args.join(' '), sk = secretFor(q);
      if (sk) { print('the oracle recognizes that word.', 'l'); roll(); setTimeout(sk.go, 1400); return; }
      print('consulting oracle' + (q ? ' re: "' + esc(q) + '"' : '') + ' ...', 'd'); roll(fin => print('&gt; <span class="l">' + esc(fin.join(' ')) + '</span>')); return;
    }
    if (cmds[k]) cmds[k](args); else print('command not found: ' + esc(c) + '. try ' + K('help'), 'e');
  };

  $('#tform')!.addEventListener('submit', e => { e.preventDefault(); const v = tin.value; tin.value = ''; run(v); });
  tout.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    const w = t.closest<HTMLElement>('[data-word]'); if (w && mode === 'hack' && !w.classList.contains('dud')) { print('<span class="l">pwd&gt;</span> ' + w.dataset.word); guess(w.dataset.word!); return; }
    const c = t.closest<HTMLElement>('[data-cmd]'); if (c && !mode) run(c.dataset.cmd!);
  });
  $('#chips')!.addEventListener('click', e => { const c = (e.target as HTMLElement).closest<HTMLElement>('[data-cmd]'); if (!c) return; if (mode && c.dataset.cmd !== 'clear') run('quit'); run(c.dataset.cmd!); if (!mobile.matches) tin.focus({ preventScroll: true }); });
  tin.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && !mode && hi > 0) { hi--; tin.value = hist[hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown' && !mode) { hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || ''; e.preventDefault(); }
    else if (e.key === 'c' && e.ctrlKey) { e.preventDefault(); if (mode) run('quit'); else { print('<span class="l">' + esc(ps1.textContent) + '</span> ' + esc(tin.value) + '^C'); tin.value = ''; } }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); tout.innerHTML = ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      if (mode === 'hack') { const m = ctx.pool!.filter(w => w.startsWith(tin.value.toUpperCase())); if (m.length === 1) tin.value = m[0]; return; }
      const parts = tin.value.split(/\s+/);
      if (parts.length === 1) { const m = Object.keys(cmds).filter(c => c.startsWith(parts[0].toLowerCase())); if (m.length === 1) tin.value = m[0] + ' '; else if (m.length > 1) print(m.join('   '), 'd'); }
      else {
        const last = parts.pop()!, base = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : '';
        const dir = (nodeAt(resolve(base || '.')) || {}) as { [k: string]: Node };
        const m = typeof dir === 'object' ? Object.keys(dir).filter(k => k.startsWith(last.slice(base.length))) : [];
        if (m.length === 1) { parts.push(base + m[0] + (dir[m[0]] && typeof dir[m[0]] === 'object' ? '/' : '')); tin.value = parts.join(' '); } else if (m.length > 1) print(m.join('   '), 'd');
      }
    }
  });
  $('#w-terminal .body')!.addEventListener('mouseup', e => { if (!getSelection()?.toString() && !(e.target as HTMLElement).closest('a,button,[data-cmd],[data-word],input') && !mobile.matches) tin.focus({ preventScroll: true }); });
  onOpen(id => { if (id === 'terminal') setTimeout(() => tin.focus({ preventScroll: true }), 50); });
  setPS();
  type([['LW.OS 0.9 — lwsh // sublevel b2', 'l'], ['you\'re not supposed to be down here. ' + K('help') + ' anyway.', 'd'], ['']]);

  /* phone home-screen terminal tile types little demos */
  const tp = $('#tpeek');
  if (tp && !reduce) {
    const lines: [string, string][] = [['play pitboss', 'launching pitboss ...'], ['ask is the pit rigged?', '&gt; HOUSE ALWAYS WINS'], ['stare', 'oracle.sys has turned around.'], ['ls', 'games/  downloads/  readme.txt'], ['hack', 'TERMLINK B2 // 4 attempts']];
    let li = 0;
    const nxt = () => { const [c, o] = lines[li++ % lines.length]; let k = 0; const iv = setInterval(() => { k++; tp.innerHTML = '<b>lw:~$</b> ' + c.slice(0, k); if (k >= c.length) { clearInterval(iv); setTimeout(() => { tp.innerHTML = '<b>lw:~$</b> ' + c + '\n' + o; setTimeout(nxt, 2600); }, 350); } }, 55); };
    setTimeout(nxt, 1800);
  }
}
