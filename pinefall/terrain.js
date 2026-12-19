const spacing = 450;
export const stepHeight = 24;
export const areas = [
  { name: "Jade Hollow", shade: "#acdccc", leaves: "#329c86", tips: "#65dfb0" },
  { name: "Emberwood", shade: "#ffdfbf", leaves: "#d9683b", tips: "#ffb750" },
  {
    name: "Frostspire",
    shade: "#b0e8f9",
    leaves: "#3976b2",
    tips: "#79dafa",
    peak: true,
  },
  {
    name: "Violet Ridge",
    shade: "#d7ccff",
    leaves: "#7457ab",
    tips: "#d29afa",
    peak: true,
  },
];
function region(i, j, seed) {
  if (!i && !j) return;
  const index =
    i === -1 && !j
      ? 0
      : i === 1 && !j
        ? 2
        : !i && j === 1
          ? 1
          : !i && j === -1
            ? 3
            : (Math.imul(
                seed ^ Math.imul(i, 73244475) ^ Math.imul(j, 19349663),
                0x45d9f3b,
              ) >>>
                16) &
              3;
  return { i, j, x: i * spacing, y: j * spacing, type: index, ...areas[index] };
}
export function radius(x, y) {
  const a = Math.abs(x),
    b = Math.abs(y);
  return Math.max(a, b, (a + b) * 0.64);
}
export function areaAt(x, y, seed = 0) {
  const site = region(Math.round(x / spacing), Math.round(y / spacing), seed);
  if (site && radius(x - site.x, y - site.y) <= 144) return site;
}
export function elevation(x, y, seed = 0) {
  const site = areaAt(x, y, seed);
  if (!site?.peak) return 0;
  const r = radius(x - site.x, y - site.y);
  return r <= 56 ? 48 : r <= 128 ? 24 : 0;
}
export function visibleAreas(x, y, w, h, seed = 0) {
  const list = [];
  for (
    let j = Math.ceil((y - h / 2 - 180) / spacing);
    j <= (y + h / 2 + 180) / spacing;
    j++
  )
    for (
      let i = Math.ceil((x - w / 2 - 154) / spacing);
      i <= (x + w / 2 + 154) / spacing;
      i++
    ) {
      const site = region(i, j, seed);
      if (site) list.push(site);
    }
  return list;
}

export function terrain(seed) {
  return {
    areaAt: (x, y) => areaAt(x, y, seed),
    elevation: (x, y) => elevation(x, y, seed),
    visibleAreas: (x, y, w, h) => visibleAreas(x, y, w, h, seed),
  };
}

export const flightForms = [
  { name: "Snow Finch", unlock: 0, seconds: 5, speed: 1.2 },
  { name: "Dusk Bat", unlock: 20, seconds: 6, speed: 1.3 },
  { name: "Crystal Moth", unlock: 60, seconds: 7, speed: 1.4 },
  { name: "Sun Phoenix", unlock: 120, seconds: 8, speed: 1.5 },
  { name: "Aurora Dragon", unlock: 240, seconds: 10, speed: 1.65 },
];
export const flightRank = (seconds) =>
  flightForms.findLastIndex((form) => seconds >= form.unlock);

export function createJump(player, elevationAt = elevation) {
  player.airtime ??= 0;
  const ground = () => elevationAt(player.x, player.y);
  let height = ground(),
    velocity = 0,
    held = 0,
    remaining = 0,
    form = null;
  return {
    get height() {
      return height;
    },
    get form() {
      return form;
    },
    get remaining() {
      return remaining;
    },
    reset() {
      height = ground();
      velocity = held = remaining = 0;
      form = null;
    },
    start() {
      if (velocity || height > ground() || form) return;
      velocity = 280;
      held = 0;
    },
    move(dx, dy, dt, holding = false) {
      if (!form && holding && velocity > 0) {
        held += dt;
        if (held >= 0.18) {
          form = flightForms[flightRank(player.airtime)];
          remaining = form.seconds;
          velocity = 0;
        }
      }
      if (form && !holding) remaining = 0;
      const previous = ground();
      const limit = form ? height : Math.min(height, previous + stepHeight);
      if (elevationAt(player.x + dx, player.y) <= limit) player.x += dx;
      if (elevationAt(player.x, player.y + dy) <= limit) player.y += dy;
      if (remaining > 0) {
        const powered = Math.min(remaining, dt);
        remaining = Math.max(0, remaining - powered);
        player.airtime += powered;
        if (remaining < 1e-8) {
          remaining = 0;
          player.airtime = Math.round(player.airtime * 1000000) / 1000000;
        }
        height += (92 - height) * (1 - Math.exp(-powered * 5));
        return false;
      }
      const floor = ground();
      if (height > floor || velocity || form) {
        height += velocity * dt - 500 * dt * dt;
        velocity -= 1000 * dt;
        if (height <= floor && velocity < 0) {
          this.reset();
          return true;
        }
      }
      return false;
    },
  };
}
