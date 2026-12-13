# The back room (LW-OS)

The laterworks easter egg: a hidden desktop with the oracle, a terminal, downloads, and games that only open from secret codes. It's separate from the main laterworks.net site on purpose. You get in by clicking the oracle on the laterworks.net homepage.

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
| `src/data/apps.ts` | Every app. The ones without `hidden` get a desktop icon (Oracle, Terminal, Downloads). |
| `src/data/downloads.ts` | The Downloads list. Set `status` to `'ready'` when a file is uploaded. |
| `src/components/Desktop.astro` | The welcome line and the icons |
| `src/components/Window.astro` | Shared window frame |
| `src/components/apps/` | Oracle, Terminal, Downloads |
| `src/scripts/os.ts` | Window manager. Same on every screen size; under 760px wide, windows fill the screen. |
| `src/scripts/oracle.ts` | The 8-ball and the **secret codes** |
| `src/scripts/terminal.ts` | The terminal |
| `src/scripts/backdrop.ts`, `src/scripts/posters/` | The 3D background posters |
| `src/styles/os.css` | All styles |
| `public/pitboss/` | PIT BOSS, unchanged from `laterworks/pitbeef.html` |
| `public/necro/` | N.E.C.R.O, unchanged from `laterworks/necro/`. It's an installable web app (scope `/necro/`). |
| `public/downloads/` | Files people can download |

## Secret codes

The games have no icons. They only open from a code typed into the oracle or the terminal. Codes live in `secrets` in `src/scripts/oracle.ts`.

| Code | Opens |
| --- | --- |
| `CVHC` or `PITBOSS` | PIT BOSS |
| `NECRO` | N.E.C.R.O |

Beating `hack` in the terminal unlocks `cat .secrets`, which lists them.

## Add a mini game

1. Put it at `public/<id>/index.html`.
2. Add it to `src/data/apps.ts` with `kind: 'frame'`, `hidden: true`, `src: '/<id>/'`.
3. Give it a code in `secrets` in `src/scripts/oracle.ts`.

## Background posters

The desktop background is one of two laterworks posters in 3D, and each visit shows the other one. Type `bg` in the terminal to swap on the spot.

- **SCATTER** (`src/scripts/posters/scatter.ts`): "laterworks" pulled apart. The letters fly in, drift, and tilt toward the pointer.
- **COMPLIANCE** (`src/scripts/posters/compliance.ts`): 56 oracles turning their eyes in unison, toward the pointer or through a slow routine, while the orange one keeps facing you.

Both follow day and night: ink on paper by day, the brand's dark versions at night. `src/scripts/backdrop.ts` holds the shared 3D stage.

## Client portal

The Portal icon asks for a client name and passcode, then takes the whole page to that client's draft at `/draft/`. Back returns to the backroom, and refresh keeps the draft open in that tab. Names are forgiving: "Queen Bean", "the queen bean" and "QUEENBEAN" all work, and passcodes ignore case and spaces.

| Client | Draft source |
| --- | --- |
| The Queen Bean | `drafts/queenbean/` |
| Three Dice Supply | `drafts/3dice/` |
| Modesto Artists Movement | `drafts/mam/` |

**Update a draft or change a passcode:**

1. Edit `drafts/<client>/index.html` (put its images and scripts next to it), or change the code in `portal.codes.json`.
2. Run `npm run portal`. This rewrites `public/portal/`.
3. Commit `public/portal/` and push.

**Add a client:** add a folder in `drafts/`, an entry in `drafts/clients.json` (with the names they might type), and a code in `portal.codes.json`, then run `npm run portal`.

`portal.codes.json` is not committed. If it's missing, copy `portal.codes.example.json` and fill in the codes.

**How private it is:** each draft page is encrypted with its passcode, so the page itself can't be read without the code, and client names aren't listed anywhere on the site. Images and helper scripts are plain files under random-looking folder names. Short passcodes can be guessed by someone determined, so use longer ones for anything sensitive.

## Downloads

- **N.E.C.R.O** installs from `/necro/?install`. That opens the game full page and shows its own install prompt. On iPhone it shows the Add to Home Screen steps.
- **Shellshok.vst**: a `.vst` is a folder (bundle) on macOS, so zip it first. Save it as `public/downloads/shellshok/Shellshok.vst.zip`, then set its `status` to `'ready'` in `src/data/downloads.ts`. GitHub rejects files over 100 MB. For anything that big, host it on Cloudflare R2 or as a GitHub Release asset and put the full URL in `href`.
- **Wallpapers**: placeholders for now. Add the images under `public/downloads/wallpapers/`, give each entry an `href` and set it to `'ready'`. Ready wallpapers show as thumbnails that download when clicked.

## Deploy

Any static host works. For Cloudflare Pages: connect this repo, set build command `npm run build` and output directory `dist`. Every push gets a preview URL, and you can point a subdomain like `backroom.laterworks.net` at it. If you use a different domain, update `site` in `astro.config.mjs`.

`robots.txt` and a `noindex` tag keep it out of search engines. It's an easter egg.
