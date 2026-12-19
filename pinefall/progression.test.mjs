import test from "node:test";
import assert from "node:assert/strict";
import {
  upgrades,
  priceFor,
  purchase,
  golden,
  axeCount,
  moveSpeed,
  ride,
  maxPlan,
} from "./progression.js";
import { dispatch } from "./couriers.js";
import { createGuard } from "./defense.js";

test("all six upgrades continue past rank three and charge exactly once", () => {
  for (const name of Object.keys(upgrades)) {
    const s = { [name]: 0, hp: 5, coins: 0 };
    for (let i = 0; i < 20; i++) {
      const price = priceFor(name, i);
      assert.ok(price < priceFor(name, i + 1));
      s.coins = price - 1;
      assert.equal(purchase(s, name), false);
      s.coins++;
      assert.ok(purchase(s, name));
      assert.equal(s.coins, 0);
      assert.equal(s[name], i + 1);
    }
    assert.equal(s.hp, name === "coat" ? 45 : 5);
  }
});
test("saddlebags and archery affect trips and shots", () => {
  const trip = (delivery) =>
    dispatch(
      {
        delivery,
        rescued: [0],
        trips: [],
        orders: 1,
        logs: 90,
        meat: 0,
        sold: 20,
        meatSold: 0,
        x: 500,
        y: 0,
      },
      0,
    );
  assert.equal(trip(3).logs, 48);
  assert.ok(trip(3).arrival < trip(0).arrival);
  const g = createGuard();
  g.update(0.1, 24, [{ x: 90, y: 90, hp: 10 }], () => {}, 4);
  assert.equal(g.arrows[0].damage, 6);
});
test("golden pines are stable and higher ranks include every previous find", () => {
  const trees = Array.from({ length: 1000 }, (_, x) => ({ x, y: 78 }));
  const list = (rank) => trees.filter((t) => golden(t, rank));
  assert.equal(list(0).length, 0);
  assert.ok(list(1).length > 0);
  assert.ok(list(1).length < list(5).length);
  assert.ok(list(1).every((t) => golden(t, 5)));
});
test("max preview leaves the save untouched and buys the cheapest next ranks", () => {
  const s = {
    axe: 3,
    coat: 3,
    archery: 0,
    luck: 0,
    delivery: 0,
    speed: 0,
    coins: 9034,
    hp: 11,
  };
  const before = { ...s };
  const plan = maxPlan(s);
  assert.deepEqual(s, before);
  const costs = () =>
    Object.keys(upgrades).map((name) => priceFor(name, s[name]));
  for (const name of plan.ranks) {
    assert.equal(priceFor(name, s[name]), Math.min(...costs()));
    assert.ok(purchase(s, name));
  }
  assert.equal(before.coins - s.coins, plan.cost);
  assert.ok(s.coins < Math.min(...costs()));
  assert.equal(s.hp, 5 + s.coat * 2);
  assert.equal(maxPlan(s).ranks.length, 0);
});
test("axes stack with the twin perk and rides get faster", () => {
  assert.deepEqual(
    [0, 2, 4, 6, 8, 10, 12, 14].map((rank) => axeCount(rank, 4)),
    [2, 3, 4, 5, 6, 7, 8, 8],
  );
  assert.equal(axeCount(0, 0), 1);
  assert.deepEqual([0, 1, 3, 6].map(ride), [
    "Boots",
    "Ice skates",
    "Snowboard",
    "Rocket sled",
  ]);
  for (let i = 1; i < 25; i++) {
    assert.ok(moveSpeed(i, false) > moveSpeed(i - 1, false));
    assert.ok(moveSpeed(i, true) > moveSpeed(i, false));
  }
});
