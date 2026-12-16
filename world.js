const world = document.querySelector("#world");
const landscapes = [];
const skies = [];
const stars = [];
const sun = document.createElement("canvas");
const moon = document.createElement("canvas");
const ctx = world.getContext("2d");
let width, height;
const themeTime = () =>
  document.documentElement.dataset.theme === "dark" ? 1 : 0;
let phase = themeTime();
let destination = phase;
let lastTransition = 0;
function changeTime(now, instant) {
  destination = themeTime();
  if (instant) phase = destination;
  lastTransition = now;
}
function advanceTime(now) {
  if (phase === destination) return false;
  const step = Math.max(0, now - lastTransition) / 2350;
  lastTransition = now;
  phase +=
    Math.sign(destination - phase) *
    Math.min(step, Math.abs(destination - phase));
  return true;
}
const { floor, round, sin, cos } = Math;
function block(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(round(x), round(y), round(w), round(h));
}
function disc(c, x, y, rx, ry, color) {
  for (let i = -ry; i <= ry; i++) {
    const d = round(rx * Math.sqrt(1 - (i * i) / (ry + 0.25) ** 2));
    block(c, x - d, y + i, 2 * d + 1, 1, color);
  }
}
function prepareWorld() {
  height = Math.max(216, Math.min(330, round(innerHeight / 3)));
  width = round((height * innerWidth) / innerHeight);
  world.width = width;
  world.height = height;
  prepareOrb(sun, false);
  prepareOrb(moon, true);
  stars.length = 0;
  for (let i = 0; i < 3; i++) {
    const layer = (landscapes[i] ??= document.createElement("canvas"));
    layer.width = width;
    layer.height = height;
    buildLandscape(layer.getContext("2d"), i);
  }
}
function buildLandscape(terrain, stage) {
  const night = stage === 2;
  const sunset = stage === 1;
  const mid = round(width / 2);
  const sea = round(height * 0.655);
  const draw = (...args) => block(terrain, ...args);
  let seed = 60;
  const rnd = (n) => {
    seed = (seed * 16807) % 2147483647;
    return floor((n * seed) / 2147483647);
  };
  const gradient = ctx.createLinearGradient(0, 0, 0, sea);
  const sky = [
    ["#387ed2", "#69c6f3", "#b8ecff", "#ffe7ae", "#ffad7b"],
    ["#403b91", "#b462af", "#ff866d", "#ffca66", "#fff3ab"],
    ["#080f35", "#232568", "#6447a1", "#cd779c", "#ffae97"],
  ][stage];
  sky.forEach((v, i) => gradient.addColorStop([0, 0.41, 0.72, 0.9, 1][i], v));
  skies[stage] = gradient;
  for (let i = 0; i < width * 0.72; i++) {
    const x = rnd(width),
      y = rnd(sea);
    if (night) stars.push({ x, y });
  }
  const sunX = mid + round(width * 0.27);
  for (let i = 0; i < width / 18; i++) {
    const x = rnd(width);
    const y = round(height * ((x > mid ? 0.4 : 0.28) + rnd(29) / 100));
    if (Math.abs(mid - x) < width * 0.29 && y < height * 0.46) continue;
    const sizes = Array.from(
      { length: 9 },
      (_, i) => rnd(9) + 10 - Math.abs(i - 4) * 2,
    );
    for (let layer = 0; layer < 3; layer++) {
      const color = (
        night
          ? ["#6658a0", "#8c6cbd", "#cc8fc9"]
          : sunset
            ? ["#ffeb99", "#ffad69", "#dd5980"]
            : ["#fffbea", "#fff0d8", "#f8c8bd"]
      )[layer];
      sizes.forEach((v, i) =>
        disc(
          terrain,
          x + i * 7 - 28,
          y + layer * 3,
          v + 2,
          Math.max(1, v - 2 * layer),
          color,
        ),
      );
      draw(x - 42, y + layer * 4, 87, 3, color);
    }
    draw(
      x - 55,
      y + 13,
      68,
      1,
      night ? "#ffc3d7" : sunset ? "#ffaf82" : "#fff8e9",
    );
  }
  const peaks = night
    ? ["#965a9b", "#644580", "#353865"]
    : sunset
      ? ["#cb6684", "#90426c", "#533765"]
      : ["#d99cac", "#999aca", "#637eb3"];
  peaks.forEach((color, j) => {
    for (let x = 0; x < width; x++) {
      const y = round(
        sea -
          9 +
          j * 6 -
          (Math.abs(mid - x) / width) ** 2 * height * 0.5 +
          7 * sin(x * 0.042 + j * 3) +
          3 * sin(x * 0.12) +
          rnd(2),
      );
      draw(x, y, 1, sea - y, color);
    }
  });
  const buildings = night
    ? ["#574880", "#353163", "#20204a"]
    : sunset
      ? ["#925075", "#603868", "#392f54"]
      : ["#8295c1", "#5874a2", "#344c79"];
  for (let j = 0; j < 3; j++) {
    for (let x = mid - width * 0.35; x < mid + width * 0.35; ) {
      const w = 3 + rnd(9),
        h = 5 + rnd(20) + round(13 * cos(((x - mid) / width) * 4)) - j * 6;
      const y = sea - h;
      draw(x, y, w, h, buildings[j]);
      draw(x, y, 2, h, night ? "#85609b" : sunset ? "#ffae75" : "#bdadca");
      if (rnd(3) === 0) draw(x + 2, y - 3, w - 4, 3, buildings[j]);
      for (let v = 3; v < h; v += 3)
        for (let u = 2; u < w - 1; u += 3)
          if (rnd(3))
            draw(
              x + u,
              y + v,
              1,
              1,
              night || (sunset && (x + u + v) % 4 < 1)
                ? "#ffcc86"
                : sunset
                  ? "#755877"
                  : "#c9ebf6",
            );
      x += w + rnd(3);
    }
  }
  const spire = mid - round(width * 0.14);
  for (let j = 0; j < 5; j++) {
    const w = 8 - j * 2;
    draw(spire - w, sea - 35 - j * 5, w * 2 + 1, 35 + j * 5, buildings[2]);
    for (let k = -w; k < w; k += 3)
      draw(
        spire + k,
        sea - 34 - j * 5,
        1,
        30 + j * 5,
        night ? "#db9b91" : sunset ? "#e49278" : "#9caac7",
      );
  }
  draw(spire, sea - 62, 1, 14, buildings[2]);
  draw(spire, sea - 63, 1, 1, "#ff765a");
  const water = terrain.createLinearGradient(0, sea, 0, height * 0.86);
  water.addColorStop(0, night ? "#ce7daf" : sunset ? "#ffe28e" : "#ffcf9a");
  water.addColorStop(0.5, night ? "#5a558f" : sunset ? "#ed7f73" : "#79bada");
  water.addColorStop(1, night ? "#1e2355" : sunset ? "#884479" : "#4b83b4");
  draw(0, sea, width, height - sea, water);
  for (let i = 0; i < width * 1.6; i++) {
    const x = rnd(width),
      y = sea + rnd(round(height * 0.19));
    draw(
      x,
      y,
      rnd(10) + 1,
      1,
      Math.abs(x - (sunset ? mid + width * 0.15 : sunX)) < rnd(35)
        ? night
          ? "#fddaff88"
          : "#fff7b5"
        : "#27335c36",
    );
  }
  const pine = (x, y, h, color) => {
    draw(x - 1, y - h, 3, h, color);
    for (let j = 0; j < 7; j++) {
      const size = round(h * (0.12 + j * 0.024));
      for (let k = 0; k < size; k++) {
        const span = round(k * 0.88) + rnd(2);
        draw(x - span, y - h + j * round(h * 0.11) + k, span * 2 + 1, 1, color);
      }
    }
  };
  for (let i = 0; i < 2; i++) {
    for (let x = 0; x < width; x += 4) {
      const d = Math.abs(x - mid) / width;
      if (d < 0.17 + i * 0.07) continue;
      const h = round((d - 0.16) * height * (0.55 + i * 0.3)) + rnd(18);
      pine(
        x,
        round(height * 0.84),
        h,
        (night
          ? ["#2c285d", "#181b42"]
          : sunset
            ? ["#513256", "#393156"]
            : ["#346682", "#174966"])[i],
      );
    }
  }
  const grass = night
    ? ["#855f9c", "#46487f", "#272958", "#151638"]
    : sunset
      ? ["#ffd273", "#be7c61", "#764258", "#342944"]
      : ["#d9ec82", "#7cbe71", "#428c70", "#164d53"];
  for (let x = 0; x < width; x++) {
    const d = Math.abs(x - mid) / width;
    const y = round(
      height * (0.788 - d * d * 0.27) + 2 * sin(x * 0.067) + rnd(2),
    );
    draw(x, y, 1, height - y, grass[0]);
    draw(x, y + 2 + rnd(4), 1, height - y, grass[1]);
    draw(x, y + 9 + rnd(7), 1, height - y, grass[2]);
    draw(x, y + 17 + rnd(11), 1, height - y, grass[3]);
  }
  for (let i = 0; i < width * 2; i++) {
    const x = rnd(width),
      y = round(height * (0.82 + rnd(18) * 0.01));
    const color = grass[1 + rnd(3)];
    draw(x, y, 4, 1, color);
    draw(x + 1, y - 2, 1, 2, color);
    if (rnd(7) === 0) {
      draw(x, y - 3, 3, 2, rnd(2) ? "#ffba75" : "#efa2c9");
      draw(x + 1, y - 4, 1, 2, "#fff7cf");
    }
  }
  for (let i = 0; i < 2; i++)
    pine(
      i ? width - 3 : 4,
      height,
      round(height * 0.58),
      night ? "#101431" : sunset ? "#282341" : "#143c4e",
    );
}
function prepareOrb(canvas, isMoon) {
  const r = round(Math.min(height, width * 1.3) * (isMoon ? 0.047 : 0.064));
  const x = r + 19;
  const y = x;
  canvas.width = canvas.height = x * 2 + 1;
  const paint = canvas.getContext("2d");
  for (let i = 3; i > 0; i--)
    disc(paint, x, y, r + i * 6, r + i * 6, isMoon ? "#d9ceff13" : "#fff29620");
  if (isMoon) {
    for (let dy = -r; dy <= r; dy++) {
      const edge = round(Math.sqrt(r * r - dy * dy));
      const cut =
        Math.abs(dy + r * 0.26) > r
          ? -edge
          : round(Math.sqrt(r * r - (dy + r * 0.26) ** 2) - r * 0.45);
      const start = Math.max(-edge, cut);
      if (start <= edge)
        block(paint, x + start, y + dy, edge - start + 1, 1, "#fff6c5");
    }
  } else disc(paint, x, y, r, r, "#fff8b2");
}
function smoothStep(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}
function drawSky(t) {
  const stage = phase < 0.5 ? 0 : 1;
  const blend = smoothStep(phase * 2 - stage);
  ctx.fillStyle = skies[stage];
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = blend;
  ctx.fillStyle = skies[stage + 1];
  ctx.fillRect(0, 0, width, height);
  if (phase > 0.38)
    stars.forEach(({ x, y }, i) => {
      ctx.globalAlpha =
        smoothStep((phase - 0.38 - (i % 9) * 0.044) * 4) *
        (0.72 + 0.27 * sin(t * 2 + i));
      block(ctx, x, y, 1, 1, "#fff8d5");
      if (i % 19 === 0 && sin(t * 2 + i) > 0.6) {
        block(ctx, x - 1, y, 3, 1, "#fff8d5");
        block(ctx, x, y - 1, 1, 3, "#fff8d5");
      }
    });
  const rising = phase > 0.55;
  const orb = rising ? moon : sun;
  const arc = smoothStep(rising ? (1 - phase) / 0.45 : phase / 0.55);
  const apex = width < height ? 0.14 : 0.206;
  const x = width * (0.83 - 0.2 * arc * arc);
  const y = height * (apex + (0.7 - apex) * arc);
  const center = (orb.width - 1) / 2;
  ctx.globalAlpha = 1 - smoothStep((arc - 0.74) / 0.26);
  ctx.drawImage(orb, x - center, y - center);
  ctx.globalAlpha = 1;
  ctx.drawImage(landscapes[stage], 0, 0);
  ctx.globalAlpha = blend;
  ctx.drawImage(landscapes[stage + 1], 0, 0);
  ctx.globalAlpha = 1;
}
function drawKathleen(x, y, t) {
  const ink = "#191934";
  const p = (...args) => block(ctx, ...args);
  ctx.save();
  ctx.translate(x, y);
  for (const foot of [-6, 1]) {
    p(foot, -10, 5, 10, ink);
    p(foot + 1, -7, 2, 4, "#544779");
    p(foot - 1, -2, 7, 3, ink);
    p(foot - 1, 0, 7, 1, "#f8dcce");
  }
  ctx.translate(0, round(sin(t * 2 + 0.6) * 0.65));
  p(-9, -23, 18, 16, ink);
  p(-11, -20, 22, 10, ink);
  p(-10, -19, 20, 7, "#6543bc");
  p(-7, -20, 14, 11, "#8554e3");
  p(-7, -11, 14, 2, "#502c98");
  p(7, -19, 3, 5, "#ab87ff");
  p(8, -12, 2, 2, "#ffbc91");
  p(-12, -13, 4, 2, "#f6a47d");
  p(-10, -24, 20, 5, "#a37af9");
  p(-9, -21, 18, 3, "#513089");
  disc(ctx, -1, -30, 11, 10, ink);
  disc(ctx, -1, -30, 9, 9, "#49303b");
  const breeze = round(sin(t * 2.6));
  for (let i = 0; i < 16; i++) {
    const left = -11 + i + (i > 10 ? 1 : 0);
    const end = -15 - Math.abs(i - 7) * 0.55 + sin(i * 1.4);
    const drift = i < 6 ? breeze - 1 : breeze;
    p(left, -31, 2, 11, ink);
    p(left + drift, -22, 2, end + 23, ink);
    p(left + drift, -24, 1, end + 23, i % 4 ? "#402739" : "#775045");
  }
  p(-9, -35, 4, 1, "#82594c");
  p(-6, -36, 5, 1, "#684449");
  p(1, -36, 3, 1, "#976454");
  p(5, -34, 2, 4, "#684449");
  p(7, -28, 2, 3, "#f7a475");
  p(8, -26, 3, 3, "#ffda68");
  p(9, -25, 1, 1, ink);
  ctx.restore();
}
function drawWorld(t) {
  drawSky(t);
  const mid = round(width / 2),
    base = round(height * 0.8);
  const p = (...args) => block(ctx, ...args);
  for (let i = 0; i < 26; i++) {
    const x = (i * 83 + t * ((i % 3) + 1)) % width,
      y = height * (0.39 + ((i * 17) % 34) / 100) + sin(t + i) * 3;
    if (i < 6) {
      p(x, y, 2, 1, "#31345e");
      p(x + 2, y + 1, 2, 1, "#31345e");
      p(x + 4, y + (sin(t * 4 + i) > 0 ? 0 : 1), 2, 1, "#31345e");
    } else if (phase > 0.6) {
      ctx.globalAlpha = smoothStep((phase - 0.6) * 4);
      p(x, y, 1, 1, "#fff8ca");
      ctx.globalAlpha = 1;
    }
  }
  const line = "#191934",
    hair = "#362947",
    coat = "#3e4d88",
    bag = "#bf563a",
    shine = "#ff9d51";
  ctx.save();
  ctx.translate(mid - 15, base);
  disc(ctx, 17, 0, 35, 3, "#17193577");
  for (const x of [-7, 2]) {
    p(x, -11, 6, 11, line);
    p(x + 1, -9, 3, 6, coat);
    p(x - 1, -2, 8, 3, line);
    p(x - 1, 0, 8, 1, "#ddd1b9");
  }
  ctx.translate(0, round(sin(t * 2) * 0.65));
  p(-9, -23, 18, 14, line);
  p(-11, -20, 22, 9, line);
  p(-9, -19, 18, 7, coat);
  p(-10, -13, 2, 2, "#d78860");
  p(8, -13, 2, 2, "#d78860");
  for (let i = 0; i < 17; i++)
    p(
      -10 - i,
      -25 + sin(t * 4 - i * 0.32) * 2,
      1,
      3,
      i < 8 ? "#ef623b" : "#ff9252",
    );
  p(-10, -26, 20, 5, line);
  p(-9, -25, 18, 3, "#f56543");
  p(-7, -21, 14, 14, line);
  p(-6, -20, 12, 12, bag);
  p(-5, -20, 10, 2, shine);
  p(-5, -14, 10, 5, line);
  p(-4, -13, 8, 4, shine);
  p(-1, -17, 2, 3, "#ffd174");
  p(-10, -39, 20, 13, line);
  p(-12, -37, 24, 9, line);
  p(-8, -42, 16, 15, line);
  p(-10, -36, 20, 7, hair);
  p(-8, -39, 15, 5, hair);
  for (let j = 0; j < 7; j++) p(-10 + j * 3, -40 - (j % 3), 4, 6, line);
  p(-10, -42, 6, 5, line);
  p(-7, -44, 2, 4, line);
  p(-11, -30, 2, 3, "#d5825c");
  p(9, -30, 2, 3, "#d5825c");
  p(-7, -38, 5, 1, "#6a5370");
  p(-2, -39, 4, 1, "#6a5370");
  ctx.restore();
  ctx.save();
  drawKathleen(mid + 7, base, t);
  ctx.translate(mid + 29, base - 7);
  disc(ctx, 0, 0, 7, 8, line);
  disc(ctx, 0, -1, 6, 6, "#5c69dc");
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) p(s * (6 + i), -2 - i, 2, 6, "#b1f6ff");
    p(s * 4, -10, 2, 6, "#a2edff");
  }
  disc(ctx, 0, -13 + sin(t * 3), 6, 2, "#ffcf51");
  disc(ctx, 0, -13 + sin(t * 3), 4, 1, "#774e87");
  ctx.restore();
}
