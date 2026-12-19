import test from "node:test";
import assert from "node:assert/strict";
import { cutPines } from "./chopping.js";

function forest() {
  const player = { logs: 0, orders: 0, axe: 0, luck: 0, stumps: {} };
  const streak = { count: 0, until: 0, rushUntil: 0 };
  let id = 0;
  const cut = (n, now, multiplier = 1) =>
    cutPines(
      player,
      Array.from({ length: n }, () => ({
        target: { id: id++, x: id, y: 1 },
        multiplier,
      })),
      streak,
      now,
      1000,
    );
  return { player, streak, cut };
}
test("a volley pays once per pine, starting double wood on the fifth", () => {
  const { player, cut } = forest();
  assert.deepEqual(cut(6, 1), { logs: 24, rare: false, rush: true });
  assert.equal(player.logs, 24);
  assert.deepEqual(Object.values(player.stumps), Array(6).fill(31000));
  assert.equal(cut(1, 3, 2).logs, 12);
  assert.equal(cut(1, 6).logs, 3);
});
test("streak resets after a gap and upgraded axes retain their yield", () => {
  const { player, streak, cut } = forest();
  player.orders = 1;
  player.axe = 8;
  assert.equal(cut(4, 1).logs, 24);
  assert.equal(cut(1, 3.1, 3).logs, 18);
  assert.equal(streak.count, 1);
});
