# Pinefall rescue log

- [x] 01–05 · Pine Pass · Ember, Pipkin, Maple, Wisp, Mochi · charges
- [x] 06–10 · Glacier Bay · Pebble, Flurry, Nori, Biscuit, Finn · shockwaves
- [x] 11–15 · Moonwood · Hazel, Sprig, Clover, Luna, Echo · ice shards
- [x] 16–20 · Aurora Peak · Poppy, Bram, Nova, Sunny, Aster · falling stars
- [x] Place all 20 cages in separate seeded chunks and allow any rescue order
- [x] Reveal the minimap while exploring and keep discoveries across reloads
- [x] Check combat, retreat, recruitment, map progress and reloading in Chromium

## Playing

Explore until a red marker appears. Enter the clearing to face its guardian. Move close to attack and jump or sidestep the red warnings. Run clear to retreat. Losing returns you to camp. You can retry the same guardian. A green marker means the animal is safe.

Every recruit takes a turn delivering cargo. The four newest recruits follow you when idle. Rabbit, Owl, Raccoon and Cat also staff built towers. Open Gear → Rescue team to see the roster, directions and world seed.

## Generation and checks

Each game saves its own seed. Camp and the four starter landmarks stay familiar. The seed determines the wilderness, including distant terrain types and the positions of rescue sites. The game derives the sites again on load and stores recruited IDs and exploration masks in `pinefall.v1`.

Run `node --test pinefall/*.test.mjs`. The suite checks all four batches, out-of-order recruitment, delivery rotation, map discovery, chunk regeneration and clearance across 48 seeds. Local Chromium checks covered 390×844, 640×320 and 1280×800. They sampled Ember, Pebble and Aster encounters and verified Ember's recruitment across a reload.
