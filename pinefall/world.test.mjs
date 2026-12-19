import test from "node:test";
import assert from "node:assert/strict";
import { terrain } from "./terrain.js";
import { rescueSites, distance, createWorld, fort } from "./world.js";

test("travel evicts distant chunks and restores identical terrain on return", () => {
  const stream = createWorld();
  const origin = { x: 0, y: 0 };
  const initial = stream(origin, 210, 440);
  const original = structuredClone(initial);
  initial.bears[0].hp = 0;
  for (let i = 1; i <= 2000; i++) {
    const x = i * 173,
      y = -i * 259;
    const { chunks } = stream({ x, y }, 210, 440);
    assert.ok(chunks.length <= 12);
    assert.ok(
      chunks.every(
        (chunk) =>
          Math.abs(chunk.left + 125 - x) <= 310 &&
          Math.abs(chunk.top + 125 - y) <= 445,
      ),
    );
  }
  const restored = stream(origin, 210, 440);
  assert.notEqual(restored.chunks[0], initial.chunks[0]);
  assert.deepEqual(restored, original);
});
test("crossing a boundary keeps nearby actors and unique resource ids", () => {
  const stream = createWorld();
  const first = stream({ x: 0, y: 0 }, 210, 440);
  const next = stream({ x: -100, y: 0 }, 210, 440);
  assert.ok(next.bears.includes(first.bears[0]));
  for (const entities of [next.bears, next.trees]) {
    assert.equal(
      new Set(entities.map((item) => item.id)).size,
      entities.length,
    );
  }
});
test("fort pieces have unique positions and increasing harvest requirements", () => {
  assert.equal(new Set(fort.map((p) => [p.x, p.y].join())).size, fort.length);
  assert.ok(fort.every((p, i) => p.logs > (fort[i - 1]?.logs ?? 0)));
});

test("the save seed reproduces rescue locations and chunk contents", () => {
  const a = rescueSites(777),
    b = rescueSites(778);
  assert.deepEqual(a, rescueSites(777));
  assert.notDeepEqual(a, b);
  const sample = (seed) => createWorld(seed)({ x: 1800, y: -2700 }, 360, 500);
  assert.deepEqual(sample(777), sample(777));
  assert.notDeepEqual(sample(777), sample(778));
});

test("seeded clearings occupy distinct chunks away from cliffs and other encounters", () => {
  for (let seed = 0; seed < 48; seed++) {
    const sites = rescueSites(seed);
    const { visibleAreas } = terrain(seed);
    assert.equal(sites.length, 20);
    assert.equal(
      new Set(
        sites.map(({ x, y }) =>
          [Math.floor(x / 250), Math.floor(y / 250)].join(),
        ),
      ).size,
      20,
    );
    for (const site of sites) {
      assert.ok(
        sites.every((other) => other === site || distance(other, site) > 410),
      );
      assert.ok(
        visibleAreas(site.x, site.y, 320, 320).every(
          (area) => !area.peak || distance(site, area) >= 302,
        ),
      );
    }
  }
});
