import { crew } from "./couriers.js";
import { distance } from "./world.js";

export const regions = [
  { name: "Pine Pass", color: "#28978b", attack: "Charge" },
  { name: "Glacier Bay", color: "#3486d5", attack: "Wave" },
  { name: "Moonwood", color: "#8461bf", attack: "Shards" },
  { name: "Aurora Peak", color: "#dd6556", attack: "Stars" },
];
export const radius = 115;
export function startRescue(site) {
  const { index } = site;
  if (!crew[index]) return null;

  const region = regions[Math.floor(index / 5)];
  const max = 8 + index * 3;
  return {
    index,
    region,
    friend: crew[index],
    site,
    x: site.x,
    y: site.y - 18,
    hp: max,
    max,
    lives: 4,
    immune: 0,
    cooldown: 0,
    phase: "rest",
    timer: 1.45,
    round: 0,
    hazards: [],
  };
}

export function recruit(state, fight) {
  if (fight.hp > 0 || !fight.lives || state.rescued.includes(fight.index))
    return;
  state.rescued.push(fight.index);
  const prize = 20 * state.rescued.length;
  state.coins += prize;
  return prize;
}

export function shardAngles(f) {
  const spread = 2 + (f.index % 5);
  return Array.from(
    { length: 2 * spread + 1 },
    (_, i) => f.angle + (i - spread) * 0.38,
  );
}
export function advanceRescue(f, p, dt, height, strikes, power) {
  const d = distance(f, p);
  f.cooldown -= dt;
  f.immune -= dt;
  f.timer -= dt;
  const multiplier = f.cooldown <= 0 && strikes(f, d);
  if (multiplier) {
    f.cooldown = 0.29;
    f.hp = Math.max(
      0,
      f.hp - multiplier * Math.min(1 + Math.floor(f.index / 3), power),
    );
    if (!f.hp) return "won";
  }
  const dashing = f.phase === "dash";
  if (f.phase === "rest" && f.timer <= 0) {
    f.attack = f.round % 2 ? "Charge" : f.region.attack;
    f.phase = "aim";
    f.timer = 0.88 - (f.index % 5) * 0.065;
    f.angle = Math.atan2(p.y - f.y, p.x - f.x);
    if (f.attack === "Stars") {
      f.targets = [{ x: p.x, y: p.y }];
      for (let i = 0; i < 4 + (f.index % 5); i++) {
        const a = f.angle + (i * Math.PI * 2) / (4 + (f.index % 5));
        f.targets.push({
          x: f.site.x + Math.cos(a) * 75,
          y: f.site.y + Math.sin(a) * 75,
        });
      }
    }
    f.round++;
  } else if (f.phase === "aim" && f.timer <= 0) {
    if (f.attack === "Charge") {
      f.phase = "dash";
      f.timer = 0.43;
    } else {
      f.phase = "rest";
      f.timer = 1.3;
      if (f.attack === "Stars") {
        for (const target of f.targets)
          f.hazards.push({ ...target, type: "Star", r: 0 });
      } else if (f.attack === "Shards") {
        for (const angle of shardAngles(f))
          f.hazards.push({ type: "Shard", angle, x: f.x, y: f.y, r: 0 });
      } else f.hazards.push({ type: "Wave", x: f.x, y: f.y, r: 0 });
    }
  } else if (f.phase === "dash") {
    f.x += Math.cos(f.angle) * dt * 390;
    f.y += Math.sin(f.angle) * dt * 390;
    const r = distance(f, f.site);
    if (r >= radius - 16 || f.timer <= 0) {
      if (r >= radius - 16) {
        f.x = f.site.x + ((f.x - f.site.x) * (radius - 16)) / r;
        f.y = f.site.y + ((f.y - f.site.y) * (radius - 16)) / r;
      }
      f.phase = "rest";
      f.timer = 1.1;
    }
  }
  let hit = dashing && distance(f, p) < 23;
  for (const h of f.hazards) {
    h.r += dt * 160;
    if (h.type === "Star") {
      if (h.r < 20 && distance(h, p) < 27) hit = true;
    } else if (h.type === "Shard") {
      h.x += Math.cos(h.angle) * dt * 160;
      h.y += Math.sin(h.angle) * dt * 160;
      if (distance(h, p) < 11) hit = true;
    } else if (Math.abs(distance(h, p) - h.r) < 9) hit = true;
  }
  if (f.hazards.length)
    f.hazards = f.hazards.filter((h) => h.r < (h.type === "Star" ? 55 : 250));
  if (hit && height < 10 && f.immune <= 0) {
    f.immune = 0.9;
    if (--f.lives === 0) return "lost";
  }
}
