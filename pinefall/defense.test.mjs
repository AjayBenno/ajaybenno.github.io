import test from "node:test";
import assert from "node:assert/strict";
import { tierFor, createGuard, startRaid, advanceRaid } from "./defense.js";

test("archers require a built tower and hit only after arrow flight", () => {
  const team = createGuard();
  const bear = { x: -96, y: -120, hp: 10 };
  const hit = (target, damage) => (target.hp -= damage);
  team.update(1, 5, [bear], hit);
  assert.equal(team.arrows.length, 0);
  team.update(1, 6, [bear], hit);
  assert.equal(bear.hp, 10);
  assert.equal(team.arrows.length, 1);
  team.update(0.4, 6, [bear], hit);
  assert.equal(bear.hp, 8);
  team.update(1, 6, [bear], hit);
  team.update(1, 6, [], hit);
  assert.equal(bear.hp, 8);
  assert.equal(team.arrows.length, 0);
});

function simulate(wave, logs) {
  const team = createGuard();
  const raid = startRaid(wave, tierFor(logs));
  for (let i = 0; i < 3600; i++) {
    const status = advanceRaid(raid, 1 / 60);
    if (status) return status;
    team.update(
      1 / 60,
      logs,
      raid.foes,
      (foe, dmg) => (foe.hp = Math.max(0, foe.hp - dmg)),
    );
  }
}
test("animal archers can defend the first wave without Pip", () => {
  assert.equal(simulate(1, 0), "lost");
  assert.equal(simulate(1, 24), "won");
});
test("advanced fortifications increase defense against larger waves", () => {
  assert.deepEqual([143, 144, 240, 360, 540].map(tierFor), [0, 1, 2, 3, 4]);
  assert.equal(simulate(7, 24), "lost");
  assert.equal(simulate(7, 540), "won");
});
