import test from "node:test";
import assert from "node:assert/strict";
import { areaAt, createJump, elevation } from "./terrain.js";
import { createWorld } from "./world.js";
test("Frostspire requires two jumps and allows walking back down", () => {
  const p = { x: 300, y: 0 };
  const jump = createJump(p);
  const move = (dir, frames) => {
    for (let i = 0; i < frames; i++) jump.move(dir * 3, 0, 1 / 60);
  };
  move(1, 60);
  assert.equal(jump.height, 0);
  assert.ok(p.x < 322);
  jump.start();
  move(1, 12);
  jump.start();
  move(1, 48);
  assert.equal(jump.height, 24);
  assert.ok(p.x < 394);
  jump.start();
  move(1, 23);
  move(0, 30);
  assert.equal(jump.height, 48);
  assert.equal(createJump(p).height, 48);
  move(-1, 72);
  assert.equal(jump.height, 0);
});
test("camp routes and deterministic forests", () => {
  assert.equal(elevation(0, 0), 0);
  assert.deepEqual(
    [
      [-450, 0],
      [450, 0],
      [0, 450],
      [0, -450],
    ].map((p) => areaAt(...p).name),
    ["Jade Hollow", "Frostspire", "Emberwood", "Violet Ridge"],
  );
  const load = createWorld();
  const grove = { x: -450, y: 0 };
  const first = load(grove, 210, 400).trees.filter((t) => t.region === 0);
  assert.ok(first.length > 25);
  load({ x: 9000, y: 9000 }, 210, 400);
  assert.deepEqual(
    load(grove, 210, 400).trees.filter((t) => t.region === 0),
    first,
  );
});
test("tap jumps, holding flies for five seconds, and staying held cannot relaunch", () => {
  const p = { x: 0, y: 0 };
  const jump = createJump(p);
  jump.start();
  for (let i = 0; i < 60; i++) jump.move(0, 0, 1 / 60, i < 5);
  assert.equal(p.airtime, 0);
  jump.start();
  for (let i = 0; i < 280; i++) jump.move(0, 0, 1 / 60, true);
  assert.equal(jump.form.name, "Snow Finch");
  assert.ok(jump.height > 85);
  for (let i = 0; i < 180; i++) jump.move(0, 0, 1 / 60, true);
  assert.equal(jump.height, 0);
  assert.equal(jump.form, null);
  assert.equal(p.airtime, 5);
});
test("release lands on a summit and saves only time in flight", () => {
  const p = { x: 300, y: 0 };
  const jump = createJump(p);
  jump.start();
  for (let i = 0; i < 75; i++) jump.move(2, 0, 1 / 60, true);
  assert.equal(p.x, 450);
  assert.ok(jump.height > 48);
  const seconds = p.airtime;
  for (let i = 0; i < 60; i++) jump.move(0, 0, 1 / 60, false);
  assert.equal(jump.height, 48);
  assert.equal(p.airtime, seconds);
  assert.equal(jump.form, null);
});
test("all five forms upgrade after landing and survive reloads", () => {
  let p = { x: 0, y: 0 };
  for (const [unlock, seconds] of [
    [0, 5],
    [20, 6],
    [60, 7],
    [120, 8],
    [240, 10],
  ]) {
    p.airtime = unlock;
    p = JSON.parse(JSON.stringify(p));
    const jump = createJump(p);
    jump.start();
    for (let i = 0; i < 20; i++) jump.move(0, 0, 1 / 60, true);
    assert.equal(jump.form.seconds, seconds);
    for (let i = 0; i < seconds * 60 + 40; i++) jump.move(0, 0, 1 / 60, true);
    assert.equal(p.airtime, unlock + seconds);
    assert.equal(jump.height, 0);
  }
});
