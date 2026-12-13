/* Every app in the Backroom. Apps without `hidden` get a desktop icon, in this order.
   Games are hidden and only open from a secret code (see `secrets` in scripts/oracle.ts).
   To add a game: put it in public/<id>/index.html, add an entry here with kind 'frame',
   hidden: true and src '/<id>/', then give it a code. */

export type App = {
  id: string;
  name: string;
  title: string;         // window title bar
  kind: 'native' | 'frame';
  src?: string;          // kind 'frame': the page loaded in the window
  popout?: string;       // optional full-page link in the title bar
  width?: string;        // CSS width of the window on desktop
  hidden?: boolean;      // no desktop icon
  icon: string;          // inner SVG markup, 24x24 viewBox, stroke = currentColor
};

export const apps: App[] = [
  {
    id: 'oracle', name: 'Oracle', title: 'lw-os // oracle', kind: 'native', width: '380px',
    icon: '<circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none"/><circle cx="14.6" cy="13.2" r="4.9" style="fill:var(--port)" stroke="none"/><path d="M12.2 11.4h5l-2.5 4.5z" fill="#5200FF" stroke="none"/>',
  },
  {
    id: 'terminal', name: 'Terminal', title: 'lw-os // terminal', kind: 'native', width: '660px',
    icon: '<path d="M4 6l6 6-6 6M12 18h8"/>',
  },
  {
    id: 'downloads', name: 'Downloads', title: 'lw-os // downloads', kind: 'native', width: '560px',
    icon: '<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
  },
  {
    id: 'portal', name: 'Portal', title: 'lw-os // portal', kind: 'native', width: '360px',
    icon: '<rect x="5" y="10" width="14" height="11"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  },
  {
    id: 'pitboss', name: 'Pit Boss', title: 'lw-os // games // pit boss', kind: 'frame', hidden: true,
    src: '/pitboss/', popout: '/pitboss/', width: 'min(1180px, calc(100vw - 48px))',
    icon: '',
  },
  {
    id: 'necro', name: 'N.E.C.R.O', title: 'lw-os // games // n.e.c.r.o', kind: 'frame', hidden: true,
    src: '/necro/?embed', popout: '/necro/', width: 'min(1320px, calc(100vw - 48px))',
    icon: '',
  },
];

export const svg = (inner: string, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${inner}</svg>`;
