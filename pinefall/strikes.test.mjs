import test from "node:test";
import assert from "node:assert/strict";
import { volley } from "./strikes.js";

const pine = (x) => ({ x, y: 0 });
const bear = (x) => ({ ...pine(x), hp: 5 });
const hit = (axe, foes, trees, crit = false, orders = 0) =>
  volley(
    { x: 0, y: 0, axe, orders },
    foes,
    trees,
    (t) => !t.stump,
    (x) => (x < 0 ? 24 : 0),
    crit,
  );

test("one axe prioritizes the closest live bear and idles when out of reach", () => {
  const target = bear(28);
  assert.equal(
    hit(0, [bear(30), bear(-1), target], [pine(3)])[0].target,
    target,
  );
  assert.deepEqual(
    hit(0, [{ ...bear(7), hp: 0 }], [{ ...pine(3), stump: true }, pine(39)]),
    [],
  );
  assert.equal(hit(0, [], [pine(39)], false, 3).length, 1);
});
test("spectral axes hit separate targets", () => {
  assert.deepEqual(
    hit(2, [bear(35)], [pine(5), pine(10)]).map((h) => h.type),
    ["axe", "spectral"],
  );
  assert.equal(hit(2, [bear(35)], [pine(5), pine(10)], false, 4).length, 3);
});
test("lightning starts in reach, chains to new targets and stops at gaps", () => {
  assert.deepEqual(hit(6, [], [pine(58), pine(80)]), []);
  const hits = hit(6, [bear(45)], [pine(91), pine(139), pine(150)]);
  assert.deepEqual(
    hits.map((h) => h.type),
    ["axe", "bolt", "bolt"],
  );
  assert.equal(hits[2].from, hits[1].target);
  assert.equal(hit(6, [bear(26)], [pine(120)]).length, 1);
});
test("frost hits additional nearby targets once and Thunderfall triples damage", () => {
  const trees = Array.from({ length: 14 }, (_, i) => pine(i * 5 + 4));
  const hits = hit(8, [], trees, true);
  assert.ok(hits[0].frost);
  assert.ok(hits.some((h) => h.type === "ice"));
  assert.equal(new Set(hits.map((h) => h.target)).size, hits.length);
  assert.ok(hits.every((h) => h.multiplier === 2));
  assert.equal(hit(12, [bear(4)], [], true)[0].multiplier, 3);
});
