import { box, c, bear, label, courier, bar } from "./art.js";
import { radius, shardAngles } from "./rescue.js";

const ink = "#282844",
  danger = "#f34461";
export function arena(f, t, place) {
  const color = f.region.color;
  const { x, y } = f.site;
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fillStyle = color + "25";
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.stroke();
  place(
    x,
    y - 84,
    () => {
      box(-17, -33, 34, 36, ink);
      box(-15, -31, 30, 31, "#726797");
      courier(f.friend.animal, t, false, false);
      for (let x = -12; x <= 12; x += 8) box(x, -31, 2, 31, "#d6e7ffaa");
      box(-18, -34, 36, 4, "#fff");
      box(-4, -6, 8, 7, "#ffbf35");
      box(-1, -5, 2, 4, ink);
      label(0, -40, f.friend.name, "#ffee85");
    },
    y - 140,
  );
  if (f.phase === "aim" && f.attack === "Stars") {
    for (const point of f.targets) {
      c.beginPath();
      c.arc(point.x, point.y, 27, 0, Math.PI * 2);
      c.fillStyle = danger + "44";
      c.fill();
      c.strokeStyle = danger;
      c.stroke();
      box(point.x - 2, point.y - f.timer * 84 - 7, 4, 14, "#ffac23");
      box(point.x - 7, point.y - f.timer * 84 - 2, 14, 4, "#ffac23");
    }
  }
  if (f.phase === "aim" && f.attack === "Shards") {
    c.save();
    c.clip();
    for (const a of shardAngles(f)) {
      for (let d = 18; d < 235; d += 12)
        box(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 3, 3, danger);
    }
    c.restore();
  }
  for (const h of f.hazards) {
    if (h.type === "Star") {
      c.beginPath();
      c.arc(h.x, h.y, 27, 0, Math.PI * 2);
      c.fillStyle = h.r < 20 ? "#ff5533aa" : "#ffcb5544";
      c.fill();
      continue;
    }
    if (h.type === "Shard") {
      c.save();
      c.translate(h.x, h.y);
      c.rotate(h.angle + Math.PI / 4);
      box(-5, -5, 10, 10, ink);
      box(-4, -4, 8, 8, danger);
      box(-2, -2, 5, 5, "#fff");
      c.restore();
      continue;
    }
    c.beginPath();
    c.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    c.strokeStyle = danger;
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = "#fff";
    c.lineWidth = 2;
    c.stroke();
  }
  if (f.phase === "aim" && f.attack === "Wave") {
    c.beginPath();
    c.arc(f.x, f.y, 26 + f.timer * 24, 0, Math.PI * 2);
    c.strokeStyle = danger;
    c.stroke();
  }
  if (f.phase === "aim" && f.attack === "Charge") {
    c.save();
    c.clip();
    c.translate(f.x, f.y);
    c.rotate(f.angle);
    box(0, -23, 168, 46, danger + "44");
    for (let i = 0; i < 168; i += 12) box(i, -1, 8, 3, danger);
    c.restore();
  }
  place(f.x, f.y, () => {
    c.scale(1.55, 1.55);
    if (f.cooldown > 0.19) c.globalAlpha = 0.55;
    bear(f.phase === "dash" ? Math.sin(t * 30) * 3 : 0, f.phase !== "rest");
    box(-11, -31, 22, 4, ink);
    box(-10, -31, 20, 3, color);
    for (let i = -1; i <= 1; i++) box(i * 8 - 2, -35, 4, 6, "#ffc546");
    box(-2, -32, 4, 4, f.friend.paint);
    if (f.region.attack === "Wave")
      for (const side of [-1, 1]) {
        box(side * 5 - 1, -15, 3, 7, "#feffff");
        box(side * 5, -9, 1, 3, "#c0f1ff");
      }
    if (f.region.attack === "Shards")
      for (const side of [-1, 1]) {
        box(side * 13 - 2, -33, 4, 12, color);
        box(side * 16 - 2, -36, 4, 7, ink);
        box(side * 17 - 1, -38, 2, 6, "#fff");
      }
    if (f.region.attack === "Stars") {
      box(-14, -23, 28, 5, ink);
      box(-12, -22, 24, 2, "#ffd432");
      box(-2, -38, 4, 9, "#ff8456");
    }
    bar(0, -42, f.hp / f.max);
  });
}
