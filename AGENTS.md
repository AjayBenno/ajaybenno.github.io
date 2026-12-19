# Ajay’s personal site

Default to **no code comments**. Use clear names and structure first. Add a comment only when the code cannot explain itself.

## Run locally

This is a static HTML, CSS, and JavaScript site. There is no dependency install or build step. Serve the repository root over HTTP so browser modules and relative asset paths work.

```sh
python3 -m http.server 8027 --bind 127.0.0.1
```

Open the [homepage](http://127.0.0.1:8027/) or [Pinefall](http://127.0.0.1:8027/pinefall/). Keep the same hostname and port when testing saves. Local storage is separate for each origin, including localhost, 127.0.0.1, and production.

## Where to edit

- The homepage uses `index.html` and `style.css`. Keep the script order in `index.html`. The scripts share globals.
- `career.js` owns the newest-first job list, timeline, and menu controls. `world.js` draws the skyline and day/night transition. `sprites.js` draws the characters. `theme.js` applies the saved preference or system theme before paint.
- Pinefall is a separate canvas game under `pinefall/`. Its `index.html` and `snow.css` define the controls and overlays. `game.js` handles input, simulation, rendering, and saves. `art.js` draws pixel art and `music.js` handles opt-in audio.
- `pinefall/world.js` generates terrain by chunk coordinates. Keep generation deterministic so unloaded areas can be recreated. Bound the active chunk set and persist changes without serializing the entire map.
- Assume players reload the page after game code changes. There is no requirement to preserve old game data, migrate previous saves, or support updates in an already open session. Keep normal progress saving across reloads within the current version and keep the game playable when storage is blocked.
- Pinefall rescues use `pinefall/rescue.js` for combat and `pinefall/arena.js` for rendering. The roster in `pinefall/couriers.js` is grouped by difficulty. Animals can be rescued in any order. Use the saved world seed for chunk generation and rescue sites. `pinefall/minimap.js` tracks exploration. Track batches in `RESCUES.md`.

## Verify changes

Run `node --test pinefall/*.test.mjs` for world generation, orders, and fort defense checks. `pinefall/defense.js` handles construction tiers, animal archers, and raid waves. `pinefall/orders.js` tracks village deliveries and perks. Fort progress counts carried, in-transit, and sold logs. `pinefall/couriers.js` saves delivery timestamps and cargo so each trip pays once. Stumps and bear changes expire.

Terrain and jumping live in `pinefall/terrain.js`, with cached ground tiles in `pinefall/landscape.js`. Check both Space and the touch jump control on the ridge east of camp.

Pinefall uses automatic directional attacks. `pinefall/strikes.js` selects targets and `pinefall/strike-art.js` draws brief impacts. Keep the camera steady during play and respect reduced motion in Gear and system settings.

Workshop pricing, purchases, and golden pines live in `pinefall/progression.js`. Keep the menu and keyboard shortcuts on the same purchase path in `pinefall/upgrades.js`.

Run `git diff --check` and test affected pages in a browser at phone and desktop sizes. Check for console errors and failed asset requests.

- On the homepage, switch themes, navigate jobs with scroll, swipe, and keyboard, and open Pinefall.
- In Pinefall, try drag and keyboard movement, chopping, hunting, trading, and Gear. Travel several chunks away and return. Reload to verify inventory, level, and fort progress.

## Publish

Pushing to `origin/master` publishes the repository root through GitHub Pages. Keep previews local until publication is requested. After pushing, verify the Pages build commit and check the affected page on [ajaybenno.com](https://ajaybenno.com/). See [README.md](README.md) for the build check, rollback, and Cloudflare DNS setup. Keep `CNAME` set to `ajaybenno.com`.
