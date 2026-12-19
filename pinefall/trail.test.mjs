import test from "node:test";
import assert from "node:assert/strict";
import { trailAhead, collectPrint, enterClearing } from "./trail.js";
import { startRescue } from "./rescue.js";

const sites = [
  { x: 0, y: 557, index: 0 },
  { x: 1000, y: 0, index: 1 },
];
const player = () => ({ x: 0, y: 0, rescued: [], paws: [] });
test("prints stay in place as Pip approaches, then switch after rescue", () => {
  const p = player();
  const trail = trailAhead(p, sites);
  p.y = 14;
  const next = trailAhead(p, sites, trail);
  const print = trail.prints[3];
  const same = next.prints.find((point) => point.key === print.key);
  assert.deepEqual([same.x, same.y], [print.x, print.y]);
  p.rescued.push(0);
  assert.equal(trailAhead(p, sites, next).site, sites[1]);
  p.rescued.push(1);
  assert.equal(trailAhead(p, sites, next), null);
});
test("spawning on a print gives no credit and three distinct prints add one heart", () => {
  const p = player();
  let trail = trailAhead(p, sites);
  assert.ok(trail.prints.some((point) => point.distance < 23 && point.gold));
  assert.equal(collectPrint(p, trail), undefined);
  for (p.y = 1; p.y < 400; p.y += 6) {
    const next = trailAhead(p, sites, trail);
    collectPrint(p, next, trail);
    assert.equal(collectPrint(p, next, trail), undefined);
    trail = next;
  }
  assert.equal(new Set(p.paws).size, 3);
  const fight = startRescue(sites[0]);
  enterClearing(p, fight);
  assert.equal(fight.lives, 5);
  assert.equal(fight.maxLives, 5);
  assert.equal(p.paws.length, 0);
  const retry = startRescue(sites[0]);
  enterClearing(p, retry);
  assert.equal(retry.lives, 4);
});
