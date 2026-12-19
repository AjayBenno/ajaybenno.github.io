import { axeCount } from "./progression.js";
import { distance } from "./world.js";

export const skills = [
  [2, "Spectral axes", "Strike multiple targets at once"],
  [4, "Critical strike", "Every fourth volley hits for double damage"],
  [6, "Chain lightning", "Jump to two more targets"],
  [8, "Frost burst", "Shatter nearby targets on a critical hit"],
  [12, "Thunderfall", "Triple critical damage and four lightning jumps"],
];

export function volley(player, foes, trees, alive, elevation, critical) {
  const rank = player.axe;
  const count = axeCount(rank, player.orders);
  const range = (38 + (count - 1) * 4) * (player.orders >= 3 ? 1.25 : 1);
  const floor = elevation(player.x, player.y);
  const candidates = [];
  const limit = range + (rank >= 6 ? 105 : 0);
  function add(target, tree) {
    if (
      Math.abs(player.x - target.x) > limit ||
      Math.abs(player.y - target.y) > limit
    )
      return;
    const d = distance(player, target);
    if (
      d > limit ||
      (tree ? !alive(target) : !target.hp) ||
      elevation(target.x, target.y) !== floor
    )
      return;
    candidates.push({ target, tree, d });
  }
  for (const foe of foes) add(foe, false);
  for (const tree of trees) add(tree, true);
  candidates.sort((a, b) => Number(a.tree) - Number(b.tree) || a.d - b.d);
  const hits = [];
  function hit(item, type, from) {
    item.type = type;
    item.from = from;
    item.multiplier = critical ? (rank >= 12 ? 3 : 2) : 1;
    hits.push(item);
  }
  for (const item of candidates) {
    if (item.d <= range) hit(item, hits.length ? "spectral" : "axe", player);
    if (hits.length === count) break;
  }
  if (!hits.length || rank < 6) return hits;
  let from = hits[0].target;
  for (let i = 0; i < (rank >= 12 ? 4 : 2); i++) {
    let nearest,
      gap = 76;
    for (const item of candidates) {
      if (item.type) continue;
      const d = distance(from, item.target);
      if (d < gap) {
        nearest = item;
        gap = d;
      }
    }
    if (!nearest) break;
    hit(nearest, "bolt", from);
    from = nearest.target;
  }
  if (critical && rank >= 8) {
    hits[0].frost = true;
    for (const item of candidates) {
      if (!item.type && distance(item.target, hits[0].target) <= 82)
        hit(item, "ice", hits[0].target);
    }
  }
  return hits;
}
