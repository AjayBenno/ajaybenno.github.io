import test from "node:test";
import assert from "node:assert/strict";
import { crew, dispatch } from "./couriers.js";
import { startRescue, advanceRescue, recruit, regions } from "./rescue.js";

import { rescueSites } from "./world.js";
const clearings = rescueSites(777);
const fight = (id) => startRescue(clearings[id]);
test("sales cannot recruit and a living guardian cannot be skipped", () => {
  const state = {
    rescued: [],
    sold: 30000,
    orders: 10,
    logs: 80,
    meat: 0,
    trips: [],
  };
  assert.equal(dispatch(state, 0), undefined);
  assert.equal(recruit(state, fight(0)), undefined);
  assert.equal(state.rescued.length, 0);
});
test("charges defeat a stationary player and jumping prevents damage", () => {
  for (const height of [0, 20]) {
    const f = fight(0);
    let outcome;
    for (let i = 0; i < 1200 && !outcome; i++)
      outcome = advanceRescue(
        f,
        { x: f.site.x, y: f.site.y + 54 },
        1 / 60,
        height,
        () => false,
        1,
      );
    assert.equal(f.lives, height ? 4 : 0);
    assert.equal(outcome, height ? undefined : "lost");
  }
});
for (const [i, region] of regions.entries()) {
  test(region.name + " has five distinct rescues, each awarded once", () => {
    const s = { rescued: Array.from({ length: i * 5 }, (_, j) => j), coins: 0 };
    for (let n = i * 5; n < i * 5 + 5; n++) {
      const f = fight(n);
      assert.equal(f.region, region);
      let result;
      for (let tick = 0; tick < 1500 && !result; tick++)
        result = advanceRescue(f, f, 1 / 60, 20, () => true, 10);
      assert.equal(result, "won");
      assert.equal(recruit(s, f), 20 * (n + 1));
      assert.equal(recruit(s, f), undefined);
      assert.equal(s.rescued.length, n + 1);
    }
  });
}
test("Glacier Bay telegraphs a wave that can be jumped", () => {
  for (const height of [0, 20]) {
    const f = fight(5);
    for (let i = 0; i < 185; i++)
      advanceRescue(
        f,
        { x: f.site.x, y: f.site.y + 32 },
        1 / 60,
        height,
        () => false,
        1,
      );
    assert.equal(f.attack, "Wave");
    assert.equal(f.lives, height ? 4 : 3);
  }
});
test("Moonwood fans shards toward the telegraphed position", () => {
  const f = fight(10);
  for (let i = 0; i < 185; i++)
    advanceRescue(
      f,
      { x: f.site.x, y: f.site.y + 32 },
      1 / 60,
      0,
      () => false,
      1,
    );
  assert.equal(f.hazards.length, 5);
  assert.equal(f.lives, 3);
});
test("Aurora stars target the position at warning time", () => {
  const f = fight(19);
  const p = { x: f.site.x, y: f.site.y };
  for (let i = 0; i < 135; i++) advanceRescue(f, p, 1 / 60, 0, () => false, 1);
  assert.equal(f.targets.length, 9);
  assert.equal(f.lives, 3);
});
test("all twenty friends can deliver in discovery order", () => {
  const s = {
    rescued: [],
    trips: [],
    logs: 5000,
    meat: 0,
    sold: 0,
    meatSold: 0,
    x: 0,
    y: 0,
    coins: 0,
  };
  assert.equal(new Set(crew.map((c) => c.animal)).size, 20);
  for (let i = 19; i >= 0; i--) recruit(s, { ...fight(i), hp: 0 });
  for (let i = 19; i >= 0; i--) assert.equal(dispatch(s, 1).index, i);
  assert.equal(dispatch(s, 2), undefined);
});
