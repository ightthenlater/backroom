/* Every app in the Backroom, in one place. The desktop icons, dock, menu bar, phone home screen,
   and the terminal's `open` command all read from this list, so adding a mini game means:
   1. drop the game in public/<id>/index.html
   2. add an entry here with kind: 'frame' and src: '/<id>/'
   That's it. */

export type App = {
  id: string;
  name: string;          // label under the icon
  title: string;         // window title bar
  meta: string;          // one-line description (phone tile, terminal)
  kind: 'native' | 'frame';
  src?: string;          // for kind 'frame': the page loaded in the window
  popout?: string;       // optional full-page link shown in the title bar
  width?: string;        // CSS width of the desktop window
  x?: number; y?: number;// optional fixed desktop position (negative x = from the right)
  dock?: boolean;        // show in the dock (default true)
  icon: string;          // inner SVG markup, 24x24 viewBox, stroke = currentColor
};

export const apps: App[] = [
  {
    id: 'readme', name: 'Readme', title: 'readme.txt — the backroom', meta: 'you found it',
    kind: 'native', width: '560px', x: 128, y: 24, dock: false,
    icon: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
  },
  {
    id: 'oracle', name: 'Oracle', title: 'oracle.sys', meta: 'ask it anything',
    kind: 'native', width: '380px', x: -40, y: 40,
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5 16 15H8z"/>',
  },
  {
    id: 'pitboss', name: 'Pit Boss', title: 'pitboss.exe — PIT BOSS', meta: 'get in the pit',
    kind: 'frame', src: '/pitboss/', popout: '/pitboss/', width: 'min(1180px, calc(100vw - 150px))',
    icon: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h4M9 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13.5" r="1"/>',
  },
  {
    id: 'necro', name: 'N.E.C.R.O', title: 'necro.app — N.E.C.R.O', meta: 'commander duels vs the machine',
    kind: 'frame', src: '/necro/?embed', popout: '/necro/', width: 'min(1320px, calc(100vw - 150px))',
    icon: '<rect x="5" y="3" width="14" height="18"/><path d="M9 16V8l6 8V8"/>',
  },
  {
    id: 'downloads', name: 'Downloads', title: 'downloads — /backroom/dl', meta: 'apps, plugins, wallpapers',
    kind: 'native', width: '620px',
    icon: '<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
  },
  {
    id: 'terminal', name: 'Terminal', title: 'terminal — lw@backroom', meta: 'hack · matrix · stare · ask',
    kind: 'native', width: '660px',
    icon: '<path d="M4 6l6 6-6 6M12 18h8"/>',
  },
];

export const svg = (inner: string, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${inner}</svg>`;
