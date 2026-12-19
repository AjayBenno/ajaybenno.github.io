import { distance, fort } from "./world.js";

export const tiers = [
  { logs: 0, name: "Outpost" },
  { logs: 144, name: "Stonehold" },
  { logs: 240, name: "Frostgate" },
  { logs: 360, name: "Winter Keep" },
  { logs: 540, name: "Aurora Citadel" },
];
export const tierFor = (logs) =>
  tiers.findLastIndex((tier) => logs >= tier.logs);
export const archers = fort
  .filter((p) => p.kind === "tower")
  .map((p, i) => ({
    ...p,
    animal: ["Rabbit", "Owl", "Raccoon", "Cat"][i],
  }));

export function startRaid(wave, tier) {
  const hp = 3 + tier;
  return {
    wave,
    hp,
    max: hp,
    remaining: wave + 4,
    delay: 0,
    foes: [],
    spawned: 0,
  };
}

export function advanceRaid(raid, dt) {
  raid.delay -= dt;
  if (raid.delay <= 0 && raid.remaining) {
    const side = (raid.spawned + raid.wave) % 4;
    const x = [0, 1, 0, -1][side],
      y = [-1, 0, 1, 0][side];
    const hp = 4 + raid.wave * 2;
    raid.foes.push({ x: x * 167, y: y * 167, hp, max: hp });
    raid.spawned++;
    raid.remaining--;
    raid.delay = Math.max(0.5, 1.65 - raid.wave * 0.09);
  }
  raid.foes = raid.foes.filter((foe) => {
    if (!foe.hp) return false;
    const d = Math.hypot(foe.x, foe.y);
    if (d < 14) {
      raid.hp--;
      return false;
    }
    const step = Math.min(d, dt * Math.min(56, 26 + raid.wave * 2)) / d;
    foe.x -= foe.x * step;
    foe.y -= foe.y * step;
    return true;
  });
  if (raid.hp <= 0) return "lost";
  if (!raid.remaining && !raid.foes.length) return "won";
}

export function createGuard(recruited = () => true) {
  const guards = archers.map((post) => ({
    ...post,
    cooldown: 0,
    face: -Math.sign(post.x),
  }));
  const arrows = [];
  function update(dt, logs, targets, hit, archery = 0) {
    const tier = tierFor(logs);
    for (let i = arrows.length - 1; i >= 0; i--) {
      const shot = arrows[i];
      shot.age += dt;
      if (!shot.target.hp || !targets.includes(shot.target))
        arrows.splice(i, 1);
      else if (shot.age >= shot.flight) {
        hit(shot.target, shot.damage);
        arrows.splice(i, 1);
      }
    }
    for (const guard of guards) {
      guard.cooldown = Math.max(0, guard.cooldown - dt);
      if (guard.logs > logs || guard.cooldown || !recruited(guard)) continue;
      let target,
        range = 142 + tier * 10;
      for (const foe of targets) {
        const d = distance(guard, foe);
        if (foe.hp && d < range) {
          target = foe;
          range = d;
        }
      }
      if (!target) continue;
      guard.face = target.x >= guard.x ? 1 : -1;
      guard.cooldown = 0.95 - tier * 0.08;
      arrows.push({
        x: guard.x + 10 * guard.face,
        y: guard.y - (tier ? 55 : 38),
        target,
        age: 0,
        flight: 0.14 + range / 430,
        damage: 2 + tier + archery,
      });
    }
  }
  return { guards, arrows, update };
}
