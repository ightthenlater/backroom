# The Backroom (LW.OS)

The Later Works easter egg: a hidden copy of LW.OS where people who find it can play mini games, ask the oracle and grab downloads. It's separate from the main laterworks.net site on purpose. You get in by clicking the oracle on the laterworks.net homepage.

Built with [Astro](https://astro.build). It's a static site, so no server is needed.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## What's where

| Path | What it is |
| --- | --- |
| `src/data/apps.ts` | **Every app in one list.** Desktop icons, dock, menu bar, phone tiles and the terminal's `open`/`play` all read from it. |
| `src/data/downloads.ts` | The Downloads list. Flip `status` to `'ready'` when a file is uploaded. |
| `src/components/` | `Desktop` (menu bar, wallpaper, icons, dock), `Phone` (home screen, taskbar), `Window` (shared window chrome) |
| `src/components/apps/` | Readme, Oracle, Terminal, Downloads |
| `src/scripts/os.ts` | Boot, theme, clocks, window manager (drag, focus, minimize, double-click to maximize), phone taskbar, toasts |
| `src/scripts/oracle.ts` | The 8-ball: answers, flip-and-stare, tilt, shake-to-ask, and **secret codes** |
| `src/scripts/terminal.ts` | lwsh: the file system, commands, the hack minigame and matrix rain |
| `src/styles/os.css` | All styles. Desktop above 760px, phone launcher below. |
| `public/pitboss/` | PIT BOSS (copied as-is from `laterworks/pitbeef.html`) |
| `public/necro/` | N.E.C.R.O (copied as-is from `laterworks/necro/`). It's an installable web app (scope `/necro/`). |
| `public/downloads/` | Files people can download |

## Add a mini game

1. Put the game at `public/<id>/index.html` (with any assets next to it).
2. Add an entry to `src/data/apps.ts` with `kind: 'frame'` and `src: '/<id>/'`.
3. Optional: give it a secret code in `secrets` in `src/scripts/oracle.ts`.

It then shows up on the desktop, the dock, the phone home screen and in the terminal's `games`.

## Downloads

- **N.E.C.R.O** installs from `/necro/?install`. That opens the game full page and shows its own install prompt. On iPhone it shows the Add to Home Screen steps.
- **Shellshok.vst**: a `.vst` is a folder (bundle) on macOS, so zip it first. Save it as `public/downloads/shellshok/Shellshok.vst.zip`, then set its `status` to `'ready'` in `src/data/downloads.ts`. GitHub rejects files over 100 MB. For anything that big, host it on Cloudflare R2 or as a GitHub Release asset and put the full URL in `href`.
- **Wallpapers**: placeholders for now. Add the images under `public/downloads/wallpapers/`, give each entry an `href` and set it to `'ready'`. Ready wallpapers show as thumbnails that download when clicked.

## Secret codes

Type them into the oracle or the terminal:

| Code | Does |
| --- | --- |
| `CVHC` / `PITBOSS` | opens PIT BOSS |
| `NECRO` | opens N.E.C.R.O |
| `LOOT` | opens Downloads |
| `UPSTAIRS` | back to laterworks.net |

Winning `hack` in the terminal unlocks `cat .secrets`, which lists them.

## Deploy

Any static host works. For Cloudflare Pages: connect this repo, set build command `npm run build` and output directory `dist`. Every push gets a preview URL, and you can point a subdomain like `backroom.laterworks.net` at it. If you use a different domain, update `site` in `astro.config.mjs`.

`robots.txt` and a `noindex` tag keep it out of search engines. It's an easter egg.
