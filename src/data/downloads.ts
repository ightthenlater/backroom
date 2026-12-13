/* The Downloads app reads this list.
   status 'ready' shows a working button; 'soon' shows a locked slot.
   To publish a file: put it in public/downloads/... , set href to its path, set status to 'ready'.
   Files over 100 MB can't go in GitHub; host those elsewhere (Cloudflare R2, a GitHub Release)
   and put the full URL in href. */

export type Download = {
  id: string;
  name: string;
  file: string;        // what it looks like in the listing
  kind: string;        // short type label
  size?: string;
  note: string;
  href?: string;
  action?: 'install' | 'file';
  status: 'ready' | 'soon';
};

export type Group = { id: string; label: string; items: Download[] };

export const groups: Group[] = [
  {
    id: 'apps', label: 'Apps',
    items: [
      {
        id: 'necro', name: 'N.E.C.R.O', file: 'necro.app', kind: 'App · installs', size: '5.8 MB',
        note: 'Commander duels vs the machine. Installs to your phone home screen, dock or desktop, and plays offline once it has loaded.',
        href: '/necro/?install', action: 'install', status: 'ready',
      },
    ],
  },
  {
    id: 'audio', label: 'Audio plugins',
    items: [
      {
        id: 'shellshok', name: 'Shellshok', file: 'Shellshok.vst.zip', kind: 'VST',
        note: 'Audio plugin. Unzip and drop Shellshok.vst into your plug-ins folder.',
        href: '/downloads/shellshok/Shellshok.vst.zip', action: 'file', status: 'soon',
      },
    ],
  },
  {
    id: 'walls', label: 'Wallpapers',
    items: [
      { id: 'wall-desk-01', name: 'Desktop 01', file: 'lwos-desktop-01.png', kind: 'Desktop · 5K', note: 'Placeholder.', status: 'soon' },
      { id: 'wall-desk-02', name: 'Desktop 02', file: 'lwos-desktop-02.png', kind: 'Desktop · 5K', note: 'Placeholder.', status: 'soon' },
      { id: 'wall-desk-03', name: 'Desktop 03', file: 'lwos-desktop-03.png', kind: 'Desktop · 5K', note: 'Placeholder.', status: 'soon' },
      { id: 'wall-phone-01', name: 'Phone 01', file: 'lwos-phone-01.png', kind: 'Phone', note: 'Placeholder.', status: 'soon' },
      { id: 'wall-phone-02', name: 'Phone 02', file: 'lwos-phone-02.png', kind: 'Phone', note: 'Placeholder.', status: 'soon' },
      { id: 'wall-phone-03', name: 'Phone 03', file: 'lwos-phone-03.png', kind: 'Phone', note: 'Placeholder.', status: 'soon' },
    ],
  },
];
