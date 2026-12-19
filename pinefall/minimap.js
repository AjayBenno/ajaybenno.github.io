import { crew } from "./couriers.js";
const step = 50;
const key = (i, j) => Math.floor(i / 5) + "," + Math.floor(j / 5);
const bit = (i, j) => 1 << ((((i % 5) + 5) % 5) + 5 * (((j % 5) + 5) % 5));
const visible = (map, i, j) => map.tiles[key(i, j)] & bit(i, j);
export const mapRange = (map) => Math.min(1100, 300 + map.count * 0.9);
export function explore(map, x, y) {
  const a = Math.floor(x / step),
    b = Math.floor(y / step);
  for (let i = a - 4; i <= a + 4; i++)
    for (let j = b - 4; j <= b + 4; j++) {
      if ((i - a) ** 2 + (j - b) ** 2 > 16 || visible(map, i, j)) continue;
      map.tiles[key(i, j)] |= bit(i, j);
      map.count++;
    }
}
export function discovered(map, site) {
  return !!visible(map, Math.floor(site.x / step), Math.floor(site.y / step));
}

export function chartBounds(map) {
  let left = 0,
    right = 0,
    top = 0,
    bottom = 0;
  for (const id of Object.keys(map.tiles)) {
    const [i, j] = id.split(",").map(Number);
    left = Math.min(left, i * step * 5);
    right = Math.max(right, (i + 1) * step * 5);
    top = Math.min(top, j * step * 5);
    bottom = Math.max(bottom, (j + 1) * step * 5);
  }
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    range: Math.max(right - left, bottom - top) * 0.55 + 50,
  };
}

const headings = ["D", "SD", "S", "SA", "A", "WA", "W", "WD"];
export function nearestCompanion(state, clearings) {
  let closest = null,
    range = Infinity;
  for (const site of clearings) {
    if (state.rescued.includes(site.index)) continue;
    const d = Math.hypot(site.x - state.x, site.y - state.y);
    if (d < range) {
      closest = site;
      range = d;
    }
  }
  if (!closest) return null;
  const angle = Math.atan2(closest.y - state.y, closest.x - state.x);
  return {
    site: closest,
    range,
    angle,
    keys: headings[(Math.round((angle * 4) / Math.PI) + 8) % 8],
  };
}

export function companionHints(state, clearings) {
  const hints = [];
  for (const site of clearings) {
    if (state.rescued.includes(site.index) || discovered(state.chart, site))
      continue;
    const dx = site.x - state.x,
      dy = site.y - state.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0 && distance <= 900)
      hints.push({
        index: site.index,
        distance,
        dx: dx / distance,
        dy: dy / distance,
      });
  }
  return hints.sort((a, b) => a.distance - b.distance).slice(0, 3);
}

export function minimap(canvas, state, clearings, areaAt) {
  const map = state.chart;
  let lastX,
    lastY,
    next = 0,
    range = mapRange(map);
  function drawMap(time) {
    const a = Math.floor(state.x / step),
      b = Math.floor(state.y / step);
    if (a !== lastX || b !== lastY) {
      explore(map, state.x, state.y);
      lastX = a;
      lastY = b;
    }
    if (time < next) return;
    next = time + 0.06;
    range += (mapRange(map) - range) * 0.2;
    paint(canvas, state.x, state.y, range, false);
  }
  function drawAtlas(surface, nearby) {
    const view = nearby
      ? { x: state.x, y: state.y, range: 320 }
      : chartBounds(map);
    paint(surface, view.x, view.y, view.range, true);
  }
  function paint(surface, x, y, radius, large) {
    const c = surface.getContext("2d");
    const width = large ? 360 : 144,
      center = width / 2;
    c.setTransform(surface.width / width, 0, 0, surface.height / width, 0, 0);
    const scale = center / radius;
    const screenX = (v) => Math.round(center + (v - x) * scale);
    const screenY = (v) => Math.round(center + (v - y) * scale);
    function rect(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    rect(0, 0, width, width, "#242644");
    for (let i = 6; i < width; i += 12)
      for (let j = 6; j < width; j += 12) rect(i, j, 1, 1, "#464870");
    const size = Math.ceil(step * scale);
    function tile(i, j) {
      const left = screenX(i * step),
        top = screenY(j * step);
      const area = areaAt((i + 0.5) * step, (j + 0.5) * step);
      rect(left, top, size, size, area?.shade ?? "#c9e5f1");
      if (size >= 4 && (area || (i * 17 + j * 11) % 5 === 0)) {
        const cx = left + size / 2,
          cy = top + size / 2;
        const leaves = area?.leaves ?? "#519695";
        rect(cx - 1, cy - 2, 3, 4, leaves);
        if (size > 9) {
          rect(cx - 3, cy, 7, 2, leaves);
          rect(cx - 2, cy - 2, 5, 2, leaves);
          rect(cx, cy + 2, 1, 2, "#694548");
        }
      }
    }
    if (large && radius > 1200) {
      for (const [id, mask] of Object.entries(map.tiles)) {
        const [i, j] = id.split(",").map(Number);
        for (let k = 0; k < 25; k++)
          if (mask & (1 << k)) tile(i * 5 + (k % 5), j * 5 + Math.floor(k / 5));
      }
    } else {
      const a = Math.floor(x / step),
        b = Math.floor(y / step),
        r = Math.ceil(radius / step);
      for (let i = a - r; i <= a + r; i++)
        for (let j = b - r; j <= b + r; j++) if (visible(map, i, j)) tile(i, j);
    }
    const playerX = screenX(state.x),
      playerY = screenY(state.y);
    const ink = "#100f2a",
      gold = "#ffdc37";
    function disc(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    const placed = [];
    for (const hint of companionHints(state, clearings)) {
      const name = crew[hint.index].name;
      c.font = "20px Jersey, monospace";
      const half = large ? Math.ceil(c.measureText(name).width / 2) + 6 : 15;
      const reach = Math.max(
        large ? 68 : 34,
        Math.min(
          hint.distance * 0.8 * scale,
          (center - 20) / Math.max(Math.abs(hint.dx), Math.abs(hint.dy)),
        ),
      );
      const px = Math.round(
        Math.max(
          half + 4,
          Math.min(width - half - 4, screenX(state.x) + hint.dx * reach),
        ),
      );
      const py = Math.round(
        Math.max(
          20,
          Math.min(
            width - (large ? 43 : 20),
            screenY(state.y) + hint.dy * reach,
          ),
        ),
      );
      if (
        placed.some(
          (p) =>
            Math.abs(p.x - px) < p.half + half &&
            Math.abs(p.y - py) < (large ? 57 : 30),
        )
      )
        continue;
      placed.push({ x: px, y: py, half });
      disc(px, py, 16, ink);
      disc(px, py, 13, gold);
      for (const side of [-1, 1]) {
        disc(px + side * 7, py - 2, 2.25, ink);
        disc(px + side * 2.7, py - 6, 2.3, ink);
        disc(px + side * 3, py + 5, 3.4, ink);
      }
      disc(px, py + 3, 4.4, ink);
      if (large) {
        rect(px - half, py + 14, half * 2, 22, ink);
        c.fillStyle = gold;
        c.textAlign = "center";
        c.fillText(name, px, py + 31);
      }
    }
    const hx = screenX(0),
      hy = screenY(0);
    rect(hx - 6, hy - 5, 13, 11, "#382847");
    rect(hx - 4, hy - 3, 9, 7, "#ffbb57");
    rect(hx - 7, hy - 7, 15, 4, "#b85648");
    for (const site of clearings) {
      if (!discovered(map, site)) continue;
      const px = screenX(site.x),
        py = screenY(site.y);
      const saved = state.rescued.includes(site.index);
      rect(px - 5, py - 6, 11, 13, "#252347");
      rect(px - 4, py - 5, 9, 11, saved ? "#24ba88" : "#f54763");
      if (!saved) {
        rect(px - 1, py - 4, 3, 5, "white");
        rect(px - 1, py + 2, 3, 2, "white");
      }
    }
    disc(playerX, playerY, 14, ink);
    disc(playerX, playerY, 11, "#fff");
    disc(playerX, playerY, 8, "#7816ed");
    for (const side of [-1, 1]) {
      rect(playerX + side * 15 - 3, playerY - 2, 7, 5, ink);
      rect(playerX - 2, playerY + side * 15 - 3, 5, 7, ink);
    }
    if (large) {
      const labelX = Math.max(24, Math.min(width - 24, playerX));
      const campAbove =
        Math.abs(hx - labelX) < 31 && Math.abs(hy - playerY + 29) < 20;
      const labelY =
        playerY < 48 || (campAbove && playerY < width - 44)
          ? playerY + 18
          : playerY - 40;
      rect(labelX - 22, labelY, 44, 22, ink);
      c.fillStyle = "#fff";
      c.font = "20px Jersey, monospace";
      c.textAlign = "center";
      c.fillText("YOU", labelX, labelY + 17);
    }
  }
  return { drawMap, drawAtlas };
}
