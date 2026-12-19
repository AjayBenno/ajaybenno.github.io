import { contact, fallDuration } from "./chopping.js";
import { axe, box, c } from "./art.js";

function bolt(dx, dy) {
  c.beginPath();
  c.moveTo(dx, dy);
  const length = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < 6; i++) {
    const kink = i % 2 ? 3 : -3;
    c.lineTo(
      dx * (1 - i / 6) + (dy * kink) / length,
      dy * (1 - i / 6) - (dx * kink) / length,
    );
  }
  c.lineTo(0, 0);
  c.strokeStyle = "#4e57b0";
  c.lineWidth = 4;
  c.stroke();
  c.strokeStyle = "#a8fcff";
  c.lineWidth = 2;
  c.stroke();
}

function shatter(age) {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = 9 + age * 95;
    c.save();
    c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.7);
    c.rotate(a);
    box(-4, -2, 9, 5, "#3986bf");
    box(-3, -1, 7, 3, "#74f5ff");
    box(-2, 0, 5, 1, "#fff");
    c.restore();
  }
}

export function paintStrike(hit, age, rank, floor, calm) {
  const { x, y, fromX, fromY, type, multiplier, tree, frost } = hit;
  const dx = fromX - x,
    dy = fromY - y;
  const crit = multiplier > 1;
  c.save();
  c.translate(x, y - floor - (tree ? 7 : 13));
  const impact = tree ? age - contact : age;
  if (!calm && impact < 0.15) {
    if (type === "bolt") {
      if (impact >= 0) {
        c.globalAlpha = 1 - impact / 0.15;
        bolt(dx, dy);
      }
    } else if (type !== "ice") {
      const spectral = type === "spectral";
      const offset = tree
        ? impact < 0
          ? 1 - (age / contact) ** 2
          : Math.max(0, (impact - 0.035) / 0.115) ** 2
        : age < 0.055
          ? (1 - age / 0.055) ** 2
          : ((age - 0.055) / 0.095) ** 2;
      c.save();
      c.globalAlpha = (spectral ? 0.72 : 1) * Math.min(1, (0.15 - impact) * 14);
      c.translate(dx * offset, dy * offset - 6 * offset);
      c.rotate(Math.atan2(-dy, -dx) + 0.42 - offset * 0.85);
      c.scale(spectral ? 0.68 : 0.8, 0.72);
      axe(rank, crit, spectral);
      c.restore();
    }
  }
  if (impact < 0) {
    c.restore();
    return;
  }
  c.globalAlpha = Math.min(1, (0.32 - age) * 5);
  if (frost && !calm) shatter(impact);
  const color = crit ? "#ffb22c" : tree ? "#dc8b48" : "#ff685d";
  if (impact < (tree ? 0.085 : 0.16)) {
    box(-5, -1, 11, 3, color);
    box(-1, -5, 3, 11, color);
    box(-1, -1, 3, 3, "#fff");
  }
  if (crit && !tree && type === "axe") {
    c.font = "16px Jersey, monospace";
    c.textAlign = "center";
    c.lineWidth = 3;
    c.strokeStyle = "#322040";
    c.fillStyle = "#ffdf62";
    const text = multiplier + "×",
      top = calm ? -19 : -16 - age * 24;
    c.strokeText(text, 0, top);
    c.fillText(text, 0, top);
  }
  c.restore();
}

export function fallingPine(sprite, age, side) {
  const t = age / fallDuration;
  c.save();
  c.globalAlpha *= Math.min(1, (1 - t) * 3);
  c.translate(0, -10);
  c.rotate(side * (0.07 + 1.4 * t * t));
  c.translate(0, 10);
  c.beginPath();
  c.rect(-26, -60, 52, 50);
  c.clip();
  sprite();
  c.restore();
  c.save();
  c.globalAlpha *= 1 - t * t;
  for (let i = -2; i <= 2; i++) {
    const x = i * (3 + 9 * t) + side * 6 * t;
    const y = -10 - (13 + 4 * (i % 2)) * 4 * t * (1 - t) + 9 * t;
    box(x, y, 4, 3, "#854339");
    box(x, y, 3, 2, "#ffbf65");
    box(i * 6 + side * 11 * t, -30 + 3 * i + 34 * t * t, 4, 3, "#ffffff");
  }
  c.restore();
}

export function paintHaul(haul, age, calm) {
  const t = age / 0.55;
  c.save();
  c.translate(haul.x, haul.y - 38 - (calm ? 0 : 12 * (1 - (1 - t) ** 3)));
  c.globalAlpha = Math.min(1, (1 - t) * 4);
  c.font = "20px Jersey, monospace";
  c.textAlign = "center";
  c.lineWidth = 4;
  c.lineJoin = "round";
  c.strokeStyle = "#221b3c";
  c.fillStyle = haul.hot ? "#ffdc46" : "#fff9db";
  const text = "+" + haul.logs;
  c.strokeText(text, 0, 0);
  c.fillText(text, 0, 0);
  c.restore();
}
