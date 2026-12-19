import { c, box } from "./art.js";
import { areas, radius } from "./terrain.js";

function tile(area) {
  const sheet = document.createElement("canvas");
  sheet.width = 320;
  sheet.height = 360;
  const ctx = sheet.getContext("2d");
  ctx.translate(160, 190);
  function fill(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function shape(r, z, color, thickness = 0) {
    for (let y = -r; y <= r; y += 2) {
      const half = Math.min(r, Math.floor(r / 0.64 - Math.abs(y)));
      fill(-half, y - z, half * 2, 2 + thickness, color);
    }
  }
  function cliff(r, z) {
    shape(r + 3, z - 25, "#769ac590", 5);
    shape(r + 1, z, "#293e65", 24);
    for (let x = -r; x < r; x += 8) {
      const y = Math.floor(Math.min(r, r / 0.64 - Math.abs(x))) - z;
      fill(x, y - 8, 8, 30, "#526694");
      fill(x, y, 3, 20, "#8394c0");
      fill(x, y + 9, 7, 2, "#3c5278");
      fill(x, y + 20, 8, 2, "#354976");
      if (x % 24 === 0) fill(x, y + 3, 3, 9, "#c6f8ff");
    }
    shape(r, z, "#f5fdff", 3);
    shape(r - 5, z, area.shade);
    shape(r - 10, z, "#ffffff4d");
  }
  shape(144, 0, area.shade + "aa");
  if (area.peak) {
    cliff(128, 24);
    cliff(56, 48);
  }
  for (let i = 1; i < 430; i++) {
    const x = Math.round(Math.sin(i * 72) * 142),
      y = Math.round(Math.sin(i * 113) * 142);
    const r = radius(x, y);
    if (r > 140) continue;
    const z = !area.peak ? 0 : r <= 56 ? 48 : r <= 128 ? 24 : 0;
    fill(x, y - z, 3 + (i % 6), 2, i % 3 ? "#ffffff99" : area.leaves + "44");
    if (i % 13 === 0) {
      fill(x, y - z - 3, 2, 5, area.leaves);
      fill(x + 3, y - z - 1, 2, 3, area.leaves);
      fill(x - 1, y - z - 4, 3, 2, "#fffbe2");
    }
  }
  return sheet;
}
const tiles = areas.map(tile);
export function landscape(site, t, claimed) {
  c.drawImage(tiles[site.type], site.x - 160, site.y - 190);
  if (!site.peak) return;
  c.save();
  c.translate(site.x, site.y - 48);
  box(-13, -3, 26, 7, "#40416a");
  box(-11, -4, 22, 5, "#8694bd");
  box(-7, -4, 14, 2, "#fff49c");
  if (!claimed) {
    const y = -20 + Math.sin(t * 3) * 3;
    for (let i = -12; i <= 12; i++) {
      const w = Math.round(9 - Math.abs(i) * 0.7);
      box(-w - 1, y + i, 2 * w + 3, 1, "#462154");
      box(-w, y + i, w + 1, 1, "#ffdf5d");
      box(0, y + i, w + 1, 1, "#ff835a");
    }
    box(-4, y - 4, 2, 8, "#fffde9");
    box(-6, y - 2, 6, 2, "#fffde9");
    for (let i = 0; i < 6; i++) {
      const a = t * 1.5 + i * 1.047;
      box(19 * Math.cos(a), y + 14 * Math.sin(a), 2, 2, "#fff");
    }
  }
  c.restore();
}
