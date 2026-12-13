/* LW-OS: desktop, system bar, dock and a window manager. NECRO.app runs in the main window;
   terminal and oracle.sys are separate apps. Game logic is untouched: the OS only positions
   the game's own layers inside the app window and presses the game's own buttons. */
{
const D = document, H = D.documentElement, B = D.body;
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => RM.matches || B.classList.contains('lowmotion');
const site = () => D.getElementById('dsite');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let store = null; try { store = window.localStorage; } catch(_){}
const get = k => { try { return store && store.getItem(k); } catch(_){ return null; } };
const set = (k,v) => { try { store && store.setItem(k,v); } catch(_){} };
const mob = () => innerWidth < 900;
/* inside laterworks.net's own LW-OS window (an iframe, or ?embed): the host draws the OS, so NECRO draws none */
const EMBED = (() => { try { return window.top !== window.self || /[?&]embed\b/.test(location.search); } catch(_){ return true; } })();
if (EMBED) H.classList.add('lw-embed');
const el = (tag, attrs = {}, html = '') => { const e = D.createElement(tag); for (const [k,v] of Object.entries(attrs)) e.setAttribute(k, v); e.innerHTML = html; return e; };

/* ---------- game navigation: press the game's own buttons ---------- */
const NAV = { home:['nav','home'], play:['nav','play'], watch:['watchrandom','x'], decks:['nav','decks'], 'import':['nav','new'], rivals:['nav','rivals'], top20:['metarivals','meta'], records:['nav','records'], help:['nav','how'], settings:['nav','settings'] };
function go(k){
  const s = site(); if (!s) return; restore();
  if (k === 'home'){ const t = s.querySelectorAll('.tabs button')[0]; if (t) { t.click(); return; } }
  const [ds, v] = NAV[k] || []; if (!ds) return;
  const b = el('button', {'data-ds':ds, 'data-v':v, hidden:''}); (s.querySelector('.app') || s).appendChild(b); b.click(); b.remove();
}

/* ---------- light / dark ---------- */
const applyMode = m => { H.dataset.lw = m; const b = D.querySelector('#lw-sys .mode'); if (b){ b.innerHTML = m === 'light' ? 'LIGHT <span>/ DARK</span>' : '<span>LIGHT /</span> DARK'; b.setAttribute('aria-pressed', String(m === 'light')); } };

/* ---------- desktop, bars, dock ---------- */
const desk = el('div', {id:'lw-desk','aria-hidden':'true'}, '<div class="mark">LW-OS<small>corrupted. still takes contracts.</small></div>');
const grime = el('div', {id:'lw-grime','aria-hidden':'true'});
const load = el('div', {id:'lw-load','aria-hidden':'true'});
const tz = (()=>{ try { return new Intl.DateTimeFormat([], {timeZoneName:'short'}).formatToParts(new Date()).find(p=>p.type==='timeZoneName')?.value || ''; } catch(_){ return ''; } })();
const MENU = [['home','Home'],['play','Play'],['decks','Decks'],['rivals','Rivals'],['records','Records']];
const sys = el('header', {id:'lw-sys'}, `<button class="os" type="button" data-a="desk" aria-label="LW-OS: show desktop"><i></i><span>LW-OS</span></button>
<button class="app" type="button" data-a="app" aria-label="NECRO.app"><b></b>NECRO.app</button>
<nav class="lw-menu" aria-label="NECRO.app">${MENU.map(([k,t])=>`<button type="button" data-go="${k}">${t}</button>`).join('')}</nav>
<span class="sp"></span><span class="st" aria-hidden="true"><i></i><span class="sl">link ok</span></span>
<span class="clk"><span class="t">--:--</span><small>${esc(tz)}</small></span>
<button class="mode" type="button" aria-label="Toggle light or dark"></button>`);
const dock = el('nav', {id:'lw-dock','aria-label':'Dock'}, `<button type="button" class="ic-necro run" data-a="app" data-tip="NECRO.app" aria-label="NECRO.app">N</button>
<button type="button" class="ic-term" data-a="term" data-tip="terminal" aria-label="Terminal">&gt;_</button>
<button type="button" class="ic-oracle" data-a="oracle" data-tip="oracle.sys" aria-label="oracle.sys"><span></span></button>
<button type="button" class="ic-sys" data-a="settings" data-tip="system" aria-label="Settings">⚙</button>`);
const icons = el('div', {id:'lw-icons'}, `<button class="lw-ico" type="button" data-a="app"><i class="ic-necro">N</i>NECRO.app</button><button class="lw-ico" type="button" data-a="term"><i class="ic-term">&gt;_</i>terminal</button><button class="lw-ico" type="button" data-a="oracle"><i class="ic-oracle"><span></span></i>oracle.sys</button>`);
const homeClock = el('div', {id:'lw-home-clock','aria-hidden':'true'}, '<span class="t"></span><small>LW-OS · 0 meetings scheduled</small>');
B.prepend(desk); B.append(grime, load, sys, dock, icons, homeClock); setTimeout(()=>load.remove(), 1400);
applyMode((EMBED ? get('lw-theme') : get('lw-mode')) === 'light' ? 'light' : 'dark');
if (EMBED) addEventListener('storage', e => { if (e.key === 'lw-theme') applyMode(e.newValue === 'light' ? 'light' : 'dark'); });
const tick = () => { const d = new Date(), p = n => String(n).padStart(2,'0'); const t = `${p(d.getHours())}:${p(d.getMinutes())}`; sys.querySelector('.t').textContent = t; homeClock.querySelector('.t').textContent = t; };
tick(); setInterval(tick, 5000);

/* ---------- windows ---------- */
const appWin = el('section', {id:'lw-app', class:'lw-win focus', 'aria-label':'NECRO.app window'}, `<div class="lw-tb"><span class="sq"></span><span class="t"><b>NECRO.app</b> <span class="pg"></span></span><span class="live">running</span>
<button class="ctl home" type="button" data-a="desk" aria-label="Home screen">◧</button><button class="ctl min" type="button" data-a="min" aria-label="Minimise">_</button><button class="ctl max" type="button" data-a="max" aria-label="Maximise">□</button><button class="ctl x" type="button" data-a="min" aria-label="Close">✕</button></div>`);
B.appendChild(appWin);
let maxed = get('lw-max') === '1';
function layout(){
  const W = innerWidth, Hh = innerHeight, top = sys.getBoundingClientRect().bottom, duel = B.classList.contains('lw-duel');
  let x, y, w, h;
  if (EMBED){ x = -1; y = -1; w = W + 2; h = Hh + 2; }
  else if (mob() || duel || maxed){ x = 0; y = top; w = W; h = Hh - top; }
  else { x = Math.max(14, Math.round((W - 1500) / 2)); y = top + 12; w = W - 2*x; h = Hh - y - 72; }
  Object.assign(appWin.style, {left:x+'px', top:y+'px', width:w+'px', height:h+'px'});
  const tb = EMBED ? 0 : appWin.querySelector('.lw-tb').getBoundingClientRect().height;
  const s = H.style; s.setProperty('--nx-x', (x+1)+'px'); s.setProperty('--nx-y', (y+tb+1)+'px'); s.setProperty('--nx-w', (w-2)+'px'); s.setProperty('--nx-h', (h-tb-2)+'px');
  appWin.querySelector('.ctl.max').textContent = maxed ? '❐' : '□';
}
function restore(){ B.classList.remove('lw-min'); focus(appWin); layout(); }
function minimise(){ if (B.classList.contains('lw-duel')) return; B.classList.add('lw-min'); }
function focus(w){ D.querySelectorAll('.lw-win').forEach(x => x.classList.toggle('focus', x === w)); if (w !== appWin) w.style.zIndex = 60 + (++zTop); }
let zTop = 0;
addEventListener('resize', layout);

/* small apps: draggable windows */
function smallWin(id, title, body, w){
  let win = D.getElementById(id); if (win){ win.hidden = !win.hidden; if (!win.hidden) focus(win); syncDock(); return win; }
  win = el('section', {id, class:'lw-win', 'aria-label':title}, `<div class="lw-tb"><span class="sq"></span><span class="t"><b>${title}</b></span><span class="live">live</span><button class="ctl x" type="button" aria-label="Close">✕</button></div>${body}`);
  B.appendChild(win);
  const W = innerWidth; Object.assign(win.style, {left: Math.max(16, W - w - 40 - (D.querySelectorAll('.lw-win').length - 2) * 30)+'px', top: (80 + (D.querySelectorAll('.lw-win').length - 2) * 30)+'px'});
  win.querySelector('.ctl.x').onclick = () => { win.hidden = true; syncDock(); };
  win.addEventListener('pointerdown', () => focus(win));
  const tb = win.querySelector('.lw-tb'); let drag = null;
  tb.addEventListener('pointerdown', e => { if (mob() || e.target.closest('button')) return; const r = win.getBoundingClientRect(); drag = {dx: e.clientX - r.left, dy: e.clientY - r.top}; tb.setPointerCapture(e.pointerId); });
  tb.addEventListener('pointermove', e => { if (!drag) return; win.style.left = Math.min(innerWidth - 80, Math.max(-200, e.clientX - drag.dx)) + 'px'; win.style.top = Math.min(innerHeight - 40, Math.max(sys.getBoundingClientRect().bottom, e.clientY - drag.dy)) + 'px'; });
  tb.addEventListener('pointerup', () => drag = null);
  focus(win); syncDock(); return win;
}
function syncDock(){ dock.querySelector('[data-a=term]').classList.toggle('run', !!D.getElementById('lw-term') && !D.getElementById('lw-term').hidden);
  dock.querySelector('[data-a=oracle]').classList.toggle('run', !!D.getElementById('lw-oracle') && !D.getElementById('lw-oracle').hidden); }

/* ---------- oracle.sys ---------- */
const ANSWERS = ['ATTACK.','HOLD PRIORITY.','IT SEES YOU.','GO OFF.','COUNTER IT.','PASS.','NOT TODAY.','MULLIGAN? NO.','ASK LATER.','TAP OUT. LIVE.','REPLY HAZY. DRAW.','YES. LOUDLY.'];
let reading = ANSWERS[2];
function oracle(){
  const win = smallWin('lw-oracle', 'oracle.sys', `<div class="body"><button class="lw-ball" type="button" aria-label="Shake for a reading"><span class="lw-win8"><span class="lw-die"><span>${esc(reading)}</span></span></span></button><p>tap to ask. it sees you.</p></div>`, 300);
  const b = win.querySelector('.lw-ball'); if (b.dataset.on) return; b.dataset.on = 1;
  b.onclick = () => { if (b.classList.contains('shake')) return; b.classList.add('shake'); setTimeout(()=>{ let n; do { n = ANSWERS[(Math.random()*ANSWERS.length)|0]; } while (n === reading); reading = n; b.querySelector('.lw-die span').textContent = n; b.classList.remove('shake'); }, calm() ? 0 : 480); };
}

/* ---------- terminal ---------- */
let log = null;
const L = (...segs) => segs;
const render = () => log.map(l => l.map(([c,t]) => `<span class="${c}">${t}</span>`).join('')).join('\n');
function terminal(){
  const pool = site()?.querySelector('.pool')?.textContent.trim();
  if (!log) log = [L(['p','lw:~$ '],['','boot']),L(['d','mounting /apps/necro.app ..... '],['ok','ok'])],
    log.push(L(['d','mounting /pool ..... '],['ok', pool ? esc(pool) : 'ok']), L(['d','mounting /meetings ..... '],['v','not found. good.']), L(['ok','ready. tap a command or type one.']));
  const win = smallWin('lw-term', 'terminal', `<pre class="body" aria-live="polite"></pre><div class="cmds">${Object.keys(NAV).map(k=>`<button type="button" data-c="${k}">${k}</button>`).join('')}</div><form><b>lw:~$</b><input aria-label="Type a command" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ls"></form>`, 560);
  const pre = win.querySelector('pre'); pre.innerHTML = render(); pre.scrollTop = pre.scrollHeight;
  if (win.dataset.on) return; win.dataset.on = 1;
  const run = raw => { const c = raw.trim().toLowerCase().replace(/\s+/g,'-'); if (!c) return; log.push(L(['p','lw:~$ '],['',esc(c)]));
    if (c === 'clear') log = [L(['ok','cleared.'])];
    else if (c === 'ls') log.push(L(['d', Object.keys(NAV).join('  ') + '  oracle  whoami  clear']));
    else if (c === 'whoami') log.push(L(['d','a commander player. 0 meetings scheduled.']));
    else if (c === 'oracle'){ log.push(L(['v','launching oracle.sys ..... it sees you.'])); const o = D.getElementById('lw-oracle'); if (!o || o.hidden) oracle(); }
    else if (NAV[c]){ log.push(L(['d',`necro.app → ${c} ..... `],['ok','ok'])); go(c); }
    else log.push(L(['v',`${esc(c)}: command not found. try ls.`]));
    pre.innerHTML = render(); pre.scrollTop = pre.scrollHeight; };
  win.querySelector('.cmds').onclick = e => { const b = e.target.closest('button'); if (b) run(b.dataset.c); };
  win.querySelector('form').onsubmit = e => { e.preventDefault(); const i = win.querySelector('input'); run(i.value); i.value = ''; };
}

/* ---------- OS actions ---------- */
const act = a => {
  if (a === 'app') { if (B.classList.contains('lw-min')) restore(); else focus(appWin); }
  else if (a === 'desk') { if (B.classList.contains('lw-min')) restore(); else minimise(); }
  else if (a === 'min') minimise();
  else if (a === 'max') { maxed = !maxed; set('lw-max', maxed ? '1' : '0'); layout(); }
  else if (a === 'term') terminal();
  else if (a === 'oracle') oracle();
  else if (a === 'settings') go('settings');
  else if (a === 'mode') { const m = H.dataset.lw === 'light' ? 'dark' : 'light'; applyMode(m); set('lw-mode', m); }
};
D.addEventListener('click', e => { const b = e.target.closest('#lw-sys [data-a],#lw-dock [data-a],#lw-icons [data-a],#lw-app>.lw-tb [data-a]'); if (b){ act(b.dataset.a); return; }
  const g = e.target.closest('#lw-sys [data-go]'); if (g) go(g.dataset.go); });
sys.querySelector('.mode').addEventListener('click', () => act('mode'));
appWin.addEventListener('pointerdown', () => focus(appWin));
appWin.querySelector('.lw-tb').addEventListener('dblclick', () => act('max'));

/* ---------- NECRO.app: title, menu state, start screen ---------- */
let queued = false;
function sync(){
  queued = false;
  const duel = B.classList.contains('induel') || B.classList.contains('duelon');
  if (duel !== B.classList.contains('lw-duel')){ B.classList.toggle('lw-duel', duel); if (duel) restore(); layout(); }
  const s = site(); let page = 'home';
  if (duel){ const w = D.querySelector('.whose')?.textContent || D.querySelector('.mph b')?.textContent || ''; page = 'duel' + (w ? ' — ' + w.replace(/❚❚\s*menu/i,'').trim().toLowerCase() : ''); }
  else if (s){ const h = s.querySelector('.top h1')?.textContent.trim(); page = h ? h.toLowerCase() : 'home'; }
  const pg = appWin.querySelector('.pg'); const txt = '— ' + page; if (pg.textContent !== txt) pg.textContent = txt;
  if (s){ const on = [...s.querySelectorAll('.tabs button')].findIndex(b => b.classList.contains('on'));
    sys.querySelectorAll(".lw-menu button").forEach((b,i) => b.classList.toggle('on', i === on && !duel)); }
  sys.querySelector(".lw-menu").hidden = duel;
  // life bars: each player plate shows life as a share of where it started
  if (duel) D.querySelectorAll('.pbar').forEach(pb => { const n = parseInt((pb.querySelector('.life')?.textContent || '').replace(/[^0-9-]/g,''), 10); if (isNaN(n)) return;
    const max = Math.max(+(pb.dataset.lmax || 0), n, 20); pb.dataset.lmax = max; pb.style.setProperty('--lp', Math.max(0, Math.min(1, n / max)).toFixed(3)); });
  // start screen
  const wm = s?.querySelector('.pg-home .wm');
  if (wm && !wm.querySelector('.nx-mark')) wm.insertAdjacentHTML('beforeend', `<h2 class="nx-mark" aria-label="NECRO">NECRO<i aria-hidden="true"></i></h2>
    <p class="nx-meta"><span class="bc" aria-hidden="true"></span><span>× ⊡ 40 · 99</span><span>NECRO.app / LW-OS</span><q>Read the table. Win it now.</q></p>
    <p class="nx-sub">Commander duels against the computer. Bring your own deck, or face the <b>cEDH top 20</b>.</p>`);
}
const queue = () => { if (!queued){ queued = true; requestAnimationFrame(sync); } };
new MutationObserver(queue).observe(B, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
layout(); queue();

/* ---------- the wordmark glitches every few seconds ---------- */
setInterval(() => { if (calm() || D.hidden) return; const m = D.querySelector('#dsite .nx-mark'); if (!m) return; let f = 0;
  const step = () => { m.classList.toggle('glitch', f % 2 === 0); m.style.transform = f % 2 === 0 ? `translateX(${(Math.random()*6-3)|0}px)` : ''; if (++f < 5) setTimeout(step, 50); else { m.classList.remove('glitch'); m.style.transform = ''; } };
  step(); }, 6000);
/* ---------- the OS glitches now and then (never mid-duel) ---------- */
(function jolt(){ setTimeout(()=>{ if (!EMBED && !calm() && !D.hidden && !B.classList.contains('lw-duel') && !D.querySelector('#dsite .modal,#dsite .sheetbg')){ H.classList.remove('lw-jolt'); void H.offsetWidth; H.classList.add('lw-jolt'); setTimeout(()=>H.classList.remove('lw-jolt'), 220); } jolt(); }, 9000 + Math.random()*9000); })();
}
