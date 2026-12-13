/* NECRO: "save to home screen", asked every time the app boots.
   Only where NECRO is a real web app (the page links a manifest: laterworks.net/necro). Inside the
   claude.ai artifact there is no manifest, so this does nothing.
   Chromium (Android, desktop): the browser's own install prompt. iPhone/iPad: the Share → Add to
   Home Screen steps, since Safari doesn't let pages trigger it. Mac Safari: File → Add to Dock.
   Inside the laterworks.net window (an iframe), "Add" opens NECRO full page and asks there,
   because a home screen icon has to come from NECRO's own page. */
{
const D = document, H = D.documentElement;
if (D.querySelector('link[rel=manifest]')) {
  const EMBED = (() => { try { return window.top !== window.self || /[?&]embed\b/.test(location.search); } catch(_){ return true; } })();
  const standalone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const macSafari = !iOS && /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
  const phone = () => matchMedia('(max-width: 899px), (pointer: coarse)').matches;
  const chromium = 'onbeforeinstallprompt' in window;
  const canInstall = chromium || iOS || macSafari;
  const askNow = /[?&]install\b/.test(location.search);
  if (askNow) try { const u = new URL(location.href); u.searchParams.delete('install'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch(_){}

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', {scope: './'}).catch(() => {});

  let deferred = null, shown = false, box = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!shown && booted) show(); });
  addEventListener('appinstalled', () => { hide(); deferred = null; });

  const css = `
#nx-ins{position:fixed;inset:0;z-index:10050;display:grid;place-items:end center;padding:16px;padding-bottom:max(16px,env(safe-area-inset-bottom));background:rgba(8,8,10,.6)}
@media (min-width:600px){#nx-ins{place-items:center}}
#nx-ins .box{width:min(460px,100%);background:#16171A;color:#EDEDE8;box-shadow:inset 0 0 0 1px #C2FE0C,0 30px 80px rgba(0,0,0,.6);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px));font:15px/1.45 var(--fs,'Archivo',sans-serif)}
#nx-ins .tb{display:flex;align-items:center;gap:8px;height:30px;padding:0 10px;background:#0F1012;box-shadow:inset 0 -1px 0 #2E3036;font:11px/1 var(--fm,monospace);letter-spacing:.06em}
#nx-ins .tb i{width:10px;height:10px;background:#C2FE0C}
#nx-ins .tb span{margin-left:auto;color:#9EA0A5;font-size:9px;letter-spacing:.14em;text-transform:uppercase}
#nx-ins .in{display:flex;gap:14px;align-items:flex-start;padding:18px 18px 6px}
#nx-ins .in img{width:64px;height:64px;flex:none;border-radius:14px}
#nx-ins .k{margin:0 0 4px;font:400 8px/1.4 var(--fp,monospace);color:#C2FE0C}
#nx-ins h2{margin:0;font:900 30px/.92 var(--fd,Impact,sans-serif);letter-spacing:.02em;text-transform:uppercase}
#nx-ins .d{margin:10px 0 0;color:#B9BBC0;font-size:14px}
#nx-ins ol{margin:12px 18px 0;padding:0;list-style:none;counter-reset:s}
#nx-ins li{counter-increment:s;display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #2E3036;font-size:15px}
#nx-ins li::before{content:counter(s,decimal-leading-zero);font:400 11px/1 var(--fm,monospace);color:#9EA0A5;min-width:18px}
#nx-ins li b{font-weight:800}
#nx-ins li svg{flex:none;vertical-align:-4px;margin:0 2px}
#nx-ins .acts{display:flex;gap:8px;padding:16px 18px 18px}
#nx-ins button{min-height:46px;padding:0 16px;border:0;cursor:pointer;font:800 16px/1 var(--fd,Impact,sans-serif);letter-spacing:.06em;text-transform:uppercase;clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))}
#nx-ins .go{flex:1;background:#C2FE0C;color:#000}#nx-ins .go:hover{background:#fff}
#nx-ins .no{background:#1E2024;color:#EDEDE8;box-shadow:inset 0 0 0 1px #44474E}#nx-ins .no:hover{box-shadow:inset 0 0 0 1px #EDEDE8}
#nx-ins button:focus-visible{outline:3px solid #C2FE0C;outline-offset:2px}
html[data-lw=light] #nx-ins .box{background:#fff;color:#0D0E10;box-shadow:inset 0 0 0 1px #0D0E10,0 30px 80px rgba(0,0,0,.25)}
html[data-lw=light] #nx-ins .tb{background:#EDECE7;box-shadow:inset 0 -1px 0 rgba(0,0,0,.14)}
html[data-lw=light] #nx-ins .k{color:#0D0E10}html[data-lw=light] #nx-ins .d,html[data-lw=light] #nx-ins .tb span,html[data-lw=light] #nx-ins li::before{color:#55575C}
html[data-lw=light] #nx-ins li{border-top-color:rgba(0,0,0,.14)}html[data-lw=light] #nx-ins .no{background:#fff;color:#0D0E10;box-shadow:inset 0 0 0 1px rgba(0,0,0,.32)}
@media (prefers-reduced-motion:no-preference){#nx-ins .box{animation:nxIns .32s cubic-bezier(.2,.8,.2,1)}@keyframes nxIns{from{transform:translateY(24px);opacity:0}}}`;
  const SHARE = '<svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" stroke-width="1.8" aria-label="Share"><path d="M9 14V2M5 6l4-4 4 4M3 9H1v12h16V9h-2"/></svg>';
  const PLUS = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="1" y="1" width="16" height="16" rx="3"/><path d="M9 5v8M5 9h8"/></svg>';
  const hide = () => { if (box){ box.remove(); box = null; } };
  function show(){
    if (shown || standalone()) return;
    const handoff = EMBED && canInstall, native = !EMBED && !!deferred, steps = !EMBED && !deferred && (iOS || macSafari || (chromium && askNow));
    if (!handoff && !native && !steps) return;            // this browser has no way to save it
    shown = true;
    const mobile = phone() || iOS, title = mobile ? 'Save NECRO to your home screen?' : 'Install NECRO as an app?';
    const desc = mobile ? 'It opens full screen, like any other app, and still loads without a signal once you\'ve played it online.' : 'It gets its own window and icon, and still loads offline once you\'ve played it online.';
    const label = handoff ? (mobile ? 'Add to home screen' : 'Install') : native ? (mobile ? 'Add to home screen' : 'Install') : 'Show me how';
    if (!D.getElementById('nx-ins-css')) { const s = D.createElement('style'); s.id = 'nx-ins-css'; s.textContent = css; D.head.appendChild(s); }
    box = D.createElement('div'); box.id = 'nx-ins'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'nx-ins-t');
    box.innerHTML = `<div class="box"><div class="tb"><i></i>install.sys<span>necro.app</span></div>
      <div class="in"><img src="icon-192.png" alt=""><div><p class="k">NECRO.app</p><h2 id="nx-ins-t">${title}</h2><p class="d">${desc}</p></div></div>
      <ol hidden></ol><div class="acts"><button class="go" type="button">${label}</button><button class="no" type="button">Not now</button></div></div>`;
    D.body.appendChild(box);
    const go = box.querySelector('.go'), no = box.querySelector('.no'), ol = box.querySelector('ol');
    no.onclick = hide;
    box.addEventListener('click', e => { if (e.target === box) hide(); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    go.onclick = () => {
      if (handoff){ try { const u = new URL('./', location.href); u.searchParams.set('install', ''); window.top.location.href = u.pathname + '?install'; } catch(_){ location.href = './?install'; } return; }
      if (native){ deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; hide(); }); return; }
      ol.innerHTML = iOS
        ? `<li><span>Tap ${SHARE} <b>Share</b> in the browser toolbar.</span></li><li><span>Scroll down and tap ${PLUS} <b>Add to Home Screen</b>.</span></li><li><span>Tap <b>Add</b>. NECRO shows up with your other apps.</span></li>`
        : macSafari ? `<li><span>In the menu bar, open <b>File</b>.</span></li><li><span>Choose <b>Add to Dock</b>.</span></li><li><span>Click <b>Add</b>. NECRO opens in its own window from the Dock.</span></li>`
        : phone() ? `<li><span>Open the browser menu <b>⋮</b>.</span></li><li><span>Tap <b>Add to Home screen</b> or <b>Install app</b>.</span></li><li><span>Tap <b>Install</b>. If it's not there, NECRO is already installed.</span></li>`
        : `<li><span>Click the install icon at the right of the address bar, or open the browser menu <b>⋮</b>.</span></li><li><span>Choose <b>Install N.E.C.R.O</b> (Chrome: Cast, save and share → Install page as app).</span></li><li><span>If it's not listed, NECRO is already installed. Open it from your apps.</span></li>`;
      ol.hidden = false; go.textContent = 'Done'; go.onclick = hide; no.hidden = true;
    };
    setTimeout(() => go.focus({preventScroll: true}), 60);
  }
  // ask on every boot, once the app has drawn; Chromium's install event can arrive a little later
  let booted = false;
  const boot = () => setTimeout(() => { booted = true; if (!D.body.classList.contains('induel')) show(); }, askNow ? (chromium ? 2500 : 500) : 1800);
  if (D.readyState === 'complete') boot(); else addEventListener('load', boot);
}
}
