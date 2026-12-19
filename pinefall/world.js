import { terrain, radius } from "./terrain.js";
export const market = { x: 41, y: -47 },
  camp = { x: -33, y: 46 },
  house = { x: -45, y: -68 };
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const homeBears = [
  [-61, -173],
  [70, -203],
  [0, -291],
].map(([x, y], i) => ({ x, y, hp: 8 + i * 3, max: 8 + i * 3 }));

const corners = [],
  gates = [],
  walls = [];
for (const sign of [-1, 1]) {
  for (const other of [-1, 1]) {
    corners.push({ x: sign * 96, y: other * 96, kind: "tower" });
    gates.push({ x: sign * 26, y: other * 96, kind: "flag" });
  }
  for (const offset of [-72, 72, -48, 48]) {
    walls.push({ x: offset, y: sign * 96, kind: "wall" });
    walls.push({ x: sign * 96, y: offset, kind: "side" });
  }
}
export const fort = [...corners, ...walls, ...gates].map((piece, i) => ({
  ...piece,
  logs: 6 * (i + 1),
}));

const cells = 5;
const spacing = 50;
const size = spacing * cells;
function generator(x, y, worldSeed) {
  let seed = worldSeed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  return (n) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let v = Math.imul(seed ^ (seed >>> 15), seed | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    return Math.floor((((v ^ (v >>> 14)) >>> 0) * n) / 4294967296);
  };
}
export function rescueSites(seed) {
  const { visibleAreas } = terrain(seed);
  const candidates = [];
  for (let cx = -15; cx < 15; cx++)
    for (let cy = -15; cy < 15; cy++) {
      const random = generator(cx, cy, seed ^ 0x7734fe91);
      for (let attempt = 0; attempt < 8; attempt++) {
        const x = cx * size + random(size),
          y = cy * size + random(size);
        const range = Math.hypot(x, y);
        if (
          range < 320 ||
          range > 3600 ||
          homeBears.some((b) => distance(b, { x, y }) < 185)
        )
          continue;
        if (
          visibleAreas(x, y, 320, 320).some(
            (site) => site.peak && distance(site, { x, y }) < 302,
          )
        )
          continue;
        candidates.push({ x, y, range, priority: random(1000000) });
        break;
      }
    }
  const sites = [];
  candidates.sort((a, b) => a.priority - b.priority);
  for (let index = 0; index < 20; index++) {
    const band = Math.floor(index / 5);
    const available = candidates.filter((p) =>
      sites.every((other) => distance(other, p) > 410),
    );
    const target =
      available.find(
        (p) =>
          p.range >= band * 820 + 300 &&
          p.range <= (index === 0 ? 560 : 1050 + band * 830),
      ) ?? available.reduce((a, b) => (a.range < b.range ? a : b));
    sites.push({ x: target.x, y: target.y, index });
  }
  return sites;
}
function generate(cx, cy, seed, clearings, areaAt) {
  const random = generator(cx, cy, seed);
  const left = cx * size,
    top = cy * size;
  const trees = [],
    bears = [];
  for (const [i, foe] of homeBears.entries()) {
    if (Math.floor(foe.x / size) === cx && Math.floor(foe.y / size) === cy)
      bears.push({ ...foe, id: "home" + i });
  }
  if (Math.max(Math.abs(cx + 0.5), Math.abs(cy + 0.5)) > 1 || cy === 0) {
    const x = left + 50 + random(150),
      y = top + 50 + random(150);
    if (Math.hypot(x, y) > 205) {
      const hp =
        8 + Math.min(18, Math.floor(Math.hypot(x, y) / 500) * 2) + random(4);
      bears.push({ x, y, hp, max: hp, id: cx + "," + cy });
    }
  }
  const density = 62 + random(38);
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < cells; j++) {
      const gx = cx * cells + i,
        gy = cy * cells + j;
      const tree = {
        x: gx * spacing + random(25) - 12,
        y: gy * spacing + random(25) - 12,
        id: gx + "," + gy,
      };
      if (Math.abs(gx) <= 5 && gy >= -6 && gy <= 3) {
        tree.x = gx * 49 + Math.round(10 * Math.sin(gx * 6 + gy));
        tree.y = gy * 50 + Math.round(9 * Math.cos(gy + gx * 3));
      } else if (random(100) > density && !areaAt(tree.x, tree.y)) continue;
      const region = areaAt(tree.x, tree.y);
      if (region) {
        tree.region = region.type;
        if (region.peak) {
          const r = radius(tree.x - region.x, tree.y - region.y);
          if (r < 32 || Math.abs(r - 56) < 11 || Math.abs(r - 128) < 12)
            continue;
        } else if ((gx + gy) % 2 === 0) {
          trees.push({
            x: tree.x + 23,
            y: tree.y + 21,
            id: tree.id + ",grove",
            region: region.type,
          });
        }
      }
      if (
        Math.abs(tree.x - Math.round(tree.x / 562) * 562) < 24 ||
        (Math.abs(tree.x) < 125 &&
          Math.abs(tree.y) < 125 &&
          Math.max(Math.abs(tree.x), Math.abs(tree.y)) > 70)
      )
        continue;
      if (
        [market, camp, house, ...homeBears, ...bears].some(
          (p) => distance(tree, p) < 40,
        )
      )
        continue;
      trees.push(tree);
    }
  const lake =
    !areaAt(left + 125, top + 125) &&
    Math.abs(left + 125) > 300 &&
    random(3) === 0
      ? { x: left + 75 + random(100), y: top + 55 + random(140) }
      : null;
  if (lake)
    for (let i = trees.length - 1; i >= 0; i--) {
      if (
        Math.hypot((trees[i].x - lake.x) / 68, (trees[i].y - lake.y) / 44) < 1
      )
        trees.splice(i, 1);
    }
  const nearby = clearings.filter(
    (site) =>
      Math.abs(site.x - left - size / 2) < size / 2 + 190 &&
      Math.abs(site.y - top - size / 2) < size / 2 + 190,
  );
  const clear = (point, r) => !nearby.some((site) => distance(site, point) < r);
  return {
    left,
    top,
    trees: trees.filter((tree) => clear(tree, 134)),
    bears: bears.filter((foe) => clear(foe, 165)),
    lake: lake && clear(lake, 185) ? lake : null,
  };
}
export function createWorld(seed = 0, clearings = rescueSites(seed)) {
  const { areaAt } = terrain(seed);
  const chunks = new Map();
  let bounds = "";
  let visible;
  return (player, width, height) => {
    const rx = Math.max(120, width / 2 + 80),
      ry = Math.max(120, height / 2 + 100);
    const x0 = Math.floor((player.x - rx) / size),
      x1 = Math.floor((player.x + rx) / size);
    const y0 = Math.floor((player.y - ry) / size),
      y1 = Math.floor((player.y + ry) / size);
    const next = [x0, x1, y0, y1].join(",");
    if (next === bounds) return visible;
    bounds = next;
    for (const [key, { left, top }] of chunks) {
      if (
        left < x0 * size ||
        left > x1 * size ||
        top < y0 * size ||
        top > y1 * size
      )
        chunks.delete(key);
    }
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++) {
        const key = x + "," + y;
        if (!chunks.has(key))
          chunks.set(key, generate(x, y, seed, clearings, areaAt));
      }
    const loaded = [...chunks.values()];
    visible = {
      chunks: loaded,
      trees: loaded.flatMap((chunk) => chunk.trees),
      bears: loaded.flatMap((chunk) => chunk.bears),
    };
    return visible;
  };
}
