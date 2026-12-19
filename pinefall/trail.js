import { nearestCompanion } from "./minimap.js";
import { radius } from "./rescue.js";

export function trailAhead(player, clearings, previous) {
  const target = nearestCompanion(player, clearings);
  if (!target) return null;
  const { site, angle, range } = target;
  let bearing = angle;
  if (
    previous?.site === site &&
    Math.cos(previous.angle - angle) > 0 &&
    Math.abs(Math.sin(previous.angle - angle) * range) < 27
  )
    bearing = previous.angle;
  const dx = Math.cos(bearing),
    dy = Math.sin(bearing);
  const prints = [];
  const spacing = 17;
  const first = Math.max(0, Math.floor((range - radius - 182) / spacing));
  for (let i = first; i <= first + 12; i++) {
    const r = radius + spacing * i;
    if (r > range + 10) break;
    const key = site.index + "/" + i;
    const gold =
      i % 4 === 2 && player.paws.length < 3 && !player.paws.includes(key);
    const sway = Math.sin(i * 0.67) * 6 + (gold ? 0 : i % 2 ? 4 : -4);
    const x = site.x - r * dx - dy * sway,
      y = site.y - r * dy + dx * sway;
    prints.push({
      x,
      y,
      key,
      gold,
      angle: bearing,
      distance: Math.hypot(x - player.x, y - player.y),
    });
  }
  return { site, range, angle: bearing, prints };
}

export function collectPrint(player, trail, previous) {
  const print = trail?.prints.find(
    (p) =>
      p.gold &&
      p.distance < 23 &&
      previous?.prints.some((old) => old.key === p.key && old.distance >= 23),
  );
  if (!print || player.paws.length >= 3 || player.paws.includes(print.key))
    return;
  player.paws.push(print.key);
  return print;
}

export function enterClearing(player, fight) {
  if (player.paws.length === 3) {
    fight.lives++;
    player.paws = [];
  }
  fight.maxLives = fight.lives;
}
