import test from "node:test";
import assert from "node:assert/strict";
import {
  companionHints,
  nearestCompanion,
  chartBounds,
  mapRange,
  explore,
  discovered,
} from "./minimap.js";
import { rescueSites } from "./world.js";
import { elevation } from "./terrain.js";

const clearings = rescueSites(0);
test("fog lifts once, persists across reloads and expands the view in every direction", () => {
  const map = { tiles: {}, count: 0 };
  explore(map, 0, 0);
  const initial = mapRange(map);
  assert.ok(clearings.every((site) => !discovered(map, site)));
  explore(map, 0, 0);
  assert.equal(mapRange(map), initial);
  for (const site of clearings) explore(map, site.x, site.y);
  const loaded = JSON.parse(JSON.stringify(map));
  assert.ok(clearings.every((site) => discovered(loaded, site)));
  assert.ok(mapRange(loaded) > initial);
  assert.ok(!discovered(loaded, { x: 5000, y: -5000 }));
});
test("all rescue sites have room to dodge on flat terrain", () => {
  assert.equal(
    new Set(clearings.map((site) => site.x + "," + site.y)).size,
    20,
  );
  for (const site of clearings)
    for (let angle = 0; angle < 6.29; angle += 0.05)
      assert.equal(
        elevation(
          site.x + 150 * Math.cos(angle),
          site.y + 150 * Math.sin(angle),
        ),
        0,
      );
});
test("full map fits camp and distant explored terrain in every direction without revealing fog", () => {
  const map = { tiles: {}, count: 0 };
  const points = [
    [0, 0],
    [-4012, 690],
    [2134, -2796],
    [400, 9000],
  ];
  for (const [x, y] of points) explore(map, x, y);
  const before = structuredClone(map);
  const view = chartBounds(map);
  for (const [x, y] of points) {
    assert.ok(Math.abs(view.x - x) < view.range);
    assert.ok(Math.abs(view.y - y) < view.range);
  }
  assert.deepEqual(map, before);
});
test("paws point toward nearby hidden friends without lifting fog", () => {
  const chart = { tiles: {}, count: 0 };
  const state = { chart, x: 0, y: 0, rescued: [2] };
  const sites = [
    [500, 0],
    [0, -400],
    [0, 300],
    [920, 0],
    [0, 150],
  ].map(([x, y], index) => ({ x, y, index }));
  explore(chart, 0, 0);
  const before = structuredClone(chart);
  const hints = companionHints(state, sites);
  assert.deepEqual(
    hints.map((h) => h.index),
    [1, 0],
  );
  assert.equal(hints[0].dy, -1);
  assert.equal(hints[1].dx, 1);
  assert.deepEqual(chart, before);
  explore(chart, 0, -400);
  assert.deepEqual(
    companionHints(state, sites).map((h) => h.index),
    [0],
  );
});
test("tracker points beyond fog and retargets immediately on movement and rescue", () => {
  const sites = [
    { x: 1500, y: 0, index: 0 },
    { x: -2000, y: -2000, index: 1 },
  ];
  const state = { x: 0, y: 0, rescued: [] };
  assert.deepEqual(nearestCompanion(state, sites), {
    site: sites[0],
    range: 1500,
    angle: 0,
    keys: "D",
  });
  state.x = -1900;
  state.y = -1900;
  assert.equal(nearestCompanion(state, sites).keys, "WA");
  state.rescued.push(1);
  assert.equal(nearestCompanion(state, sites).keys, "SD");
  state.rescued.push(0);
  assert.equal(nearestCompanion(state, sites), null);
});
