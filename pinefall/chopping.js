import { golden } from "./progression.js";

export const contact = 0.085;
export const fallDuration = 0.31;

export function cutPines(state, hits, streak, now, time) {
  let logs = 0,
    rare = false;
  const boosted = now < streak.rushUntil;
  for (const { target: tree, multiplier } of hits) {
    if (now >= streak.rushUntil) {
      streak.count = now < streak.until ? streak.count + 1 : 1;
      streak.until = now + 2;
      if (streak.count === 5) {
        streak.count = 0;
        streak.rushUntil = now + 5;
      }
    }
    const special = golden(tree, state.luck);
    rare ||= special;
    logs +=
      ((state.orders ? 4 : 3) + Math.floor(state.axe / 4)) *
      (now < streak.rushUntil ? 2 : 1) *
      (special ? 3 : 1) *
      multiplier;
    state.stumps[tree.id] = time + 30000;
  }
  state.logs += logs;
  return { logs, rare, rush: !boosted && now < streak.rushUntil };
}
