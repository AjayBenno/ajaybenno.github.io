export const upgrades = {
  axe: {
    title: "Axe",
    prices: [12, 35, 65],
    effect: (rank) =>
      (rank % 2 === 0 && rank <= 12 ? "+1 axe" : "+1 power") +
      (rank % 4 === 0 ? " & +1 log" : ""),
  },
  coat: { title: "Coat", prices: [15, 30, 50], effect: () => "+2 hearts" },
  delivery: {
    title: "Saddlebags",
    prices: [90],
    effect: () => "+8 cargo & faster trips",
  },
  archery: { title: "Archery", prices: [110], effect: () => "+1 arrow damage" },
  luck: {
    title: "Golden pines",
    prices: [150],
    effect: (rank) =>
      rank === 1 ? "Find 3× wood trees" : "More 3× wood trees",
  },
  speed: {
    title: "Speed",
    prices: [60, 110, 165, 235, 320, 420],
    effect: (rank) =>
      rank === 1
        ? "Ice skates"
        : rank === 3
          ? "Snowboard"
          : rank === 6
            ? "Rocket sled"
            : ride(rank) + " · Faster",
  },
};
export const ride = (rank) =>
  rank >= 6
    ? "Rocket sled"
    : rank >= 3
      ? "Snowboard"
      : rank
        ? "Ice skates"
        : "Boots";
export function moveSpeed(rank, boost) {
  const speed =
    184 + Math.min(rank, 6) * 27 + (90 * Math.max(0, rank - 6)) / (rank + 2);
  return speed * (boost && rank ? 1.22 : 1);
}
export function axeCount(rank, orders) {
  return 1 + Number(orders >= 4) + Math.min(6, Math.floor(rank / 2));
}
export function maxPlan(state) {
  const next = { ...state },
    ranks = [];
  const names = Object.keys(upgrades);
  while (true) {
    let cheapest,
      price = Infinity;
    for (const name of names) {
      const cost = priceFor(name, next[name]);
      if (cost < price) {
        cheapest = name;
        price = cost;
      }
    }
    if (price > next.coins) break;
    purchase(next, cheapest);
    ranks.push(cheapest);
  }
  return { ranks, cost: state.coins - next.coins };
}
export function priceFor(name, rank) {
  const { prices } = upgrades[name];
  if (rank < prices.length) return prices[rank];
  const n = rank - prices.length + 1;
  return prices.at(-1) + n * 40 + n * n * 10;
}
export function purchase(state, name) {
  const price = priceFor(name, state[name]);
  if (state.coins < price) return false;
  state.coins -= price;
  state[name]++;
  if (name === "coat") state.hp += 2;
  return true;
}
export function golden(tree, rank) {
  if (!rank) return false;
  const seed = Math.imul(tree.x, 374761393) ^ Math.imul(tree.y, 668265263);
  const value = Math.imul(seed ^ (seed >>> 13), 1274126177) >>> 0;
  return value / 4294967296 < (0.5 * rank) / (rank + 4);
}
