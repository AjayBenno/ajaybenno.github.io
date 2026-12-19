const milestones = [
  {
    logs: 9,
    meat: 0,
    reward: "Lumberjack",
    perk: "Extra log per tree",
  },
  {
    logs: 0,
    meat: 3,
    reward: "Hunter’s heart",
    perk: "Heal one heart per bear defeated",
  },
  {
    logs: 36,
    meat: 0,
    reward: "Long reach",
    perk: "Your axe reaches 25% farther",
  },
  {
    logs: 48,
    meat: 6,
    reward: "Twin axes",
    perk: "A second axe strikes another target",
  },
];

export function nextOrder(completed) {
  if (completed < milestones.length) return milestones[completed];
  const round = completed - milestones.length;
  const tier = Math.min(6, Math.floor(round / 3));
  const logs = [60, 0, 40][round % 3];
  const meat = [0, 6, 3][round % 3];
  return {
    logs: logs ? logs + tier * 12 : 0,
    meat: meat ? meat + 3 * Math.floor(tier / 2) : 0,
    reward: "30 XP",
    xp: 30,
  };
}

export function orderProgress(state, order, cargo = state) {
  const logs = Math.min(order.logs, state.deliveredLogs + cargo.logs);
  const meat = Math.min(order.meat, state.deliveredMeat + cargo.meat);
  return { logs, meat, ready: logs === order.logs && meat === order.meat };
}

export function trade(state, cargo = state) {
  const order = nextOrder(state.orders);
  const { logs, meat, ready } = orderProgress(state, order, cargo);
  const value = cargo.logs * 3 + cargo.meat * 12;
  state.sold += cargo.logs;
  state.meatSold += cargo.meat;
  cargo.logs = cargo.meat = 0;
  state.coins += value;
  state.deliveredLogs = ready ? 0 : logs;
  state.deliveredMeat = ready ? 0 : meat;
  if (ready) {
    state.orders++;
    state.bonusXP += order.xp ?? 0;
  }
  return { value, unlocked: ready ? order.reward : null };
}

export function perks(count) {
  return milestones.slice(0, count).map((order) => order.perk);
}
