import test from "node:test";
import assert from "node:assert/strict";
import { dispatch, settle, teamSize, harvested } from "./couriers.js";
import { trade } from "./orders.js";

function player() {
  return {
    x: 900,
    y: 400,
    orders: 0,
    rescued: [0],
    sold: 0,
    logs: 9,
    meat: 0,
    meatSold: 0,
    deliveredLogs: 0,
    deliveredMeat: 0,
    coins: 0,
    bonusXP: 0,
    trips: [],
  };
}
test("Ember finishes a first delivery once across reloads", () => {
  const s = player();
  const trip = dispatch(s, 100);
  assert.equal(harvested(s), 9);
  assert.equal(settle(s, trip.arrival - 1).length, 0);
  const loaded = JSON.parse(JSON.stringify(s));
  assert.equal(settle(loaded, trip.arrival)[0].unlocked, "Lumberjack");
  assert.equal(loaded.coins, 27);
  assert.equal(teamSize(loaded), 1);
  assert.equal(settle(loaded, trip.end + 1).length, 0);
  assert.equal(harvested(loaded), 9);
  assert.equal(loaded.trips.length, 0);
});
test("direct and animal sales only credit the cargo delivered", () => {
  const s = { ...player(), orders: 1, logs: 40, meat: 3 };
  const trip = dispatch(s, 10);
  assert.equal(dispatch(s, 20), undefined);
  assert.equal(trade(s).value, 57);
  assert.equal(s.orders, 1);
  assert.equal(settle(s, trip.end)[0].value, 99);
  assert.equal(s.orders, 2);
  assert.equal(s.coins, 156);
  assert.equal(harvested(s), 40);
});
test("rescues unlock parallel couriers without losing progress", () => {
  const s = { ...player(), orders: 4, logs: 200 };
  for (const [i, sold] of [9, 60, 180, 360].entries()) {
    s.sold = sold;
    s.rescued = Array.from({ length: i + 1 }, (_, j) => j);
    assert.equal(teamSize(s), i + 1);
    assert.equal(dispatch(s, 1000).index, i);
  }
  assert.equal(dispatch(s, 1001), undefined);
  assert.equal(harvested(s), 560);
  assert.equal(s.logs, 40);
  assert.equal(settle(s, 10000).length, 4);
  assert.equal(s.coins, 480);
  assert.equal(harvested(s), 560);
});
test("snowmobiles and rally sleds use lifetime sales and improve speed and capacity", () => {
  const run = (sold) =>
    dispatch({ ...player(), sold, orders: 4, logs: 200 }, 0);
  const foot = run(399),
    sled = run(400),
    rally = run(2400);
  assert.deepEqual([foot.logs, sled.logs, rally.logs], [24, 40, 56]);
  assert.ok(foot.arrival > sled.arrival && sled.arrival > rally.arrival);
});
