import test from "node:test";
import assert from "node:assert/strict";
import { newRun, formatTime, runClock } from "./run.js";
test("active time survives pauses and reload, then freezes at victory", () => {
  let t = 1000;
  const s = { elapsed: 0 };
  const clock = runClock(s, () => t);
  clock.start();
  t += 61234;
  clock.pause();
  assert.equal(formatTime(s.elapsed, true), "01:01.23");
  t += 10000;
  const loaded = structuredClone(s);
  const resumed = runClock(loaded, () => t);
  resumed.start();
  t += 766;
  resumed.finish();
  t += 8000;
  resumed.start();
  resumed.tick();
  assert.equal(loaded.elapsed, 62000);
  assert.equal(loaded.finished, true);
  assert.equal(formatTime(loaded.elapsed), "01:02");
});
test("retry replaces progress and seed but keeps comfort settings", () => {
  const run = {
    seed: 52,
    finished: true,
    coins: 40,
    calm: true,
    muteChops: true,
    elapsed: 9200,
    rescued: [1, 3],
  };
  const next = newRun(run);
  assert.notEqual(next.seed, run.seed);
  assert.ok(next.calm && next.muteChops);
  for (const field of ["finished", "coins", "elapsed", "rescued"])
    assert.ok(!(field in next));
});
