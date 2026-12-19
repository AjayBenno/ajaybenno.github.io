import test from "node:test";
import assert from "node:assert/strict";
import { trade, nextOrder, orderProgress } from "./orders.js";

const player = {
  orders: 0,
  logs: 0,
  meat: 0,
  coins: 0,
  sold: 0,
  meatSold: 0,
  deliveredLogs: 0,
  deliveredMeat: 0,
  bonusXP: 0,
};

test("partial deliveries survive a save and pay once", () => {
  const first = { ...player, logs: 6 };
  assert.deepEqual(trade(first), { value: 18, unlocked: null });
  const s = JSON.parse(JSON.stringify(first));
  s.logs = 3;
  assert.equal(orderProgress(s, nextOrder(s.orders)).ready, true);
  assert.equal(trade(s).unlocked, "Lumberjack");
  assert.equal(s.coins, 27);
  assert.equal(s.sold, 9);
  assert.equal(s.deliveredLogs, 0);
  assert.equal(trade(s).unlocked, null);
  assert.equal(s.orders, 1);
});
test("split orders unlock twin axes and repeatable XP rewards", () => {
  const s = { ...player, orders: 3, meat: 6 };
  trade(s);
  assert.equal(s.deliveredMeat, 6);
  s.logs = 48;
  assert.equal(trade(s).unlocked, "Twin axes");
  assert.equal(s.bonusXP, 0);
  for (let i = 0; i < 15; i++) {
    const { logs, meat } = nextOrder(s.orders);
    s.logs = logs;
    s.meat = meat;
    assert.equal(trade(s).unlocked, "30 XP");
  }
  assert.equal(s.bonusXP, 450);
});
