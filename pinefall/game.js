import {
  canvas,
  cacheSprite,
  c,
  box,
  pine,
  log,
  person,
  cabin,
  stall,
  fire,
  bear,
  label,
  bar,
} from "./art.js";
const $ = (id) => document.getElementById(id);
const shop = document.querySelector("dialog");
const key = "pinefall.v1";
const market = { x: 41, y: -47 },
  camp = { x: -33, y: 46 },
  house = { x: -45, y: -68 };
const trees = [];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const fresh = {
  x: 0,
  y: 0,
  hp: 5,
  logs: 0,
  coins: 0,
  axe: 0,
  coat: 0,
  pack: 0,
  sold: 0,
  defeated: 0,
  stumps: {},
  bears: [
    [-61, -173],
    [70, -203],
    [0, -291],
  ].map(([x, y], i) => ({ x, y, hp: 8 + i * 3, max: 8 + i * 3 })),
};
for (let x = -5; x <= 5; x++)
  for (let y = -6; y <= 3; y++) {
    const tree = {
      x: x * 49 + Math.round(10 * Math.sin(x * 6 + y)),
      y: y * 50 + Math.round(9 * Math.cos(y + x * 3)),
      id: x + "," + y,
    };
    if (
      Math.abs(tree.x) < 30 ||
      [market, camp, house, ...fresh.bears].some((p) => distance(tree, p) < 45)
    )
      continue;
    trees.push(tree);
  }
let saved = true,
  state = fresh;
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (
    data &&
    Number.isFinite(data.x) &&
    Number.isFinite(data.y) &&
    Array.isArray(data.bears) &&
    data.stumps
  )
    state = data;
} catch {
  saved = false;
}
let dirty = false;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    saved = true;
    dirty = false;
  } catch {
    dirty = false;
    saved = false;
  }
}
const maxHP = () => 5 + state.coat * 2;
const capacity = () => 15 + state.pack * 6;
const costs = { axe: [12, 35, 65], pack: [10, 25, 45], coat: [15, 30, 50] };
function gear() {
  $("balance").textContent =
    state.coins + " coins · " + state.defeated + "/3 bears defeated";
  for (const [name, prices] of Object.entries(costs)) {
    const price = prices[state[name]],
      button = $(name);
    button.disabled = !price || price > state.coins;
    const title = {
      axe: "Axe +1 power",
      pack: "Pack +6 logs",
      coat: "Coat +2 hearts",
    }[name];
    button.textContent = title + " · " + (price ? price + " coins" : "Max");
    button.onclick = () => {
      if (state.coins < price || !price) return;
      state.coins -= price;
      state[name]++;
      if (name === "coat") state.hp += 2;
      save();
      gear();
      hud();
    };
  }
  $("record").textContent = saved
    ? "Saved in this browser · " + state.sold + " logs sold"
    : "Storage unavailable · Progress won’t save";
}
let pointer = null,
  dx = 0,
  dy = 0;
const keys = new Set();
function stop() {
  pointer = null;
  dx = dy = 0;
  keys.clear();
  $("stick").style.display = "none";
  if (dirty) save();
}
$("shop").onclick = () => {
  stop();
  save();
  gear();
  shop.showModal();
};
$("resume").onclick = () => shop.close();
window.addEventListener("blur", stop);
window.addEventListener("pagehide", stop);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
window.addEventListener("keydown", (e) => {
  if (shop.open || e.metaKey || e.altKey || e.ctrlKey) return;
  if (
    [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "KeyW",
      "KeyS",
      "KeyA",
      "KeyD",
    ].includes(e.code)
  ) {
    keys.add(e.code);
    e.preventDefault();
  }
});
window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
  if (!keys.size && dirty) save();
});
canvas.onpointerdown = (e) => {
  if (pointer || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  pointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
  Object.assign($("stick").style, {
    left: e.clientX + "px",
    top: e.clientY + "px",
    display: "block",
  });
  $("stick").firstElementChild.style.transform = "none";
};
canvas.onpointermove = (e) => {
  if (e.pointerId !== pointer?.id) return;
  const x = e.clientX - pointer.x,
    y = e.clientY - pointer.y;
  const r = Math.max(30, Math.hypot(x, y));
  dx = x / r;
  dy = y / r;
  $("stick").firstElementChild.style.transform =
    "translate(" + dx * 30 + "px," + dy * 30 + "px)";
};
canvas.onlostpointercapture = (e) => {
  if (e.pointerId === pointer?.id) stop();
};
let pixels;
function resize() {
  const scale = Math.max(1.5, Math.min(innerWidth / 210, innerHeight / 330, 4));
  pixels = Math.min(5, Math.round(scale * devicePixelRatio));
  canvas.width = Math.round(innerWidth / scale) * pixels;
  canvas.height = Math.round(innerHeight / scale) * pixels;
  c.imageSmoothingEnabled = false;
  c.scale(pixels, pixels);
}
window.addEventListener("resize", resize);
resize();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const down = (a, b) => Number(keys.has(a) || keys.has(b));
let vx = 0,
  vy = 0;
let now = 0,
  last = 0,
  hit = 0,
  heal = 0,
  hurt = 0,
  walk = 0,
  face = 1,
  notice = "",
  until = 0,
  walking = false;
const bursts = [];
const pickups = [];
const runSpeed = 184;
const swingTime = 0.22;
function burst(x, y, color) {
  if (!reduced.matches) bursts.push({ x, y, color, start: now });
}
function say(text, duration = 1.3) {
  notice = text;
  until = now + duration;
}
function alive(tree) {
  return !(state.stumps[tree.id] > Date.now());
}
function tick(dt) {
  const x = dx + down("ArrowRight", "KeyD") - down("ArrowLeft", "KeyA");
  const y = dy + down("ArrowDown", "KeyS") - down("ArrowUp", "KeyW");
  const speed = runSpeed / Math.max(1, Math.hypot(x, y));
  const blend = 1 - Math.exp(-dt * (x || y ? 36 : 55));
  vx += (x * speed - vx) * blend;
  vy += (y * speed - vy) * blend;
  const pace = Math.hypot(vx, vy);
  if (walking && pace <= 2 && dirty) save();
  walking = pace > 2;
  if (walking) {
    state.x = clamp(state.x + vx * dt, -239, 239);
    state.y = clamp(state.y + vy * dt, -320, 155);
    if (Math.abs(vx) > 8) face = Math.sign(vx);
    walk += dt * pace * 0.12;
    dirty = true;
  }
  if (distance(state, market) < 30 && state.logs) {
    const value = state.logs * 3;
    burst(market.x, market.y - 18, "#ffbc25");
    state.sold += state.logs;
    state.logs = 0;
    pickups.length = 0;
    state.coins += value;
    say("Sold! +" + value + " coins");
    save();
  }
  if (distance(state, camp) < 26 && now > heal && state.hp < maxHP()) {
    state.hp++;
    heal = now + 0.6;
    say("Warming up · +1 heart", 0.6);
    save();
  }
  let nearest = null,
    range = 32;
  for (const foe of state.bears) {
    if (!foe.hp) continue;
    let d = distance(state, foe);
    if (d < 67 && d > 16 && state.y < -98) {
      const step = Math.min(dt * 55, d - 16) / d;
      foe.x += (state.x - foe.x) * step;
      foe.y += (state.y - foe.y) * step;
      dirty = true;
    }
    if (d < range) {
      nearest = foe;
      range = d;
    }
    if (d < 20 && now > hurt) {
      hurt = now + 0.76;
      state.hp--;
      if (!state.hp) {
        state.x = 0;
        state.y = 0;
        state.hp = maxHP();
        say("Back at camp · Gear and logs kept", 2);
        save();
        return;
      }
      save();
    }
  }
  if (!nearest && state.logs < capacity()) {
    for (const tree of trees) {
      const d = distance(tree, state);
      if (d < range && alive(tree)) {
        nearest = tree;
        range = d;
      }
    }
  }
  if (!nearest || now < hit) return;
  hit = now + swingTime;
  if (!walking) face = nearest.x >= state.x ? 1 : -1;
  if (nearest.max) {
    burst(nearest.x, nearest.y - 13, "#ff774a");
    nearest.hp = Math.max(0, nearest.hp - state.axe - 1);
    if (!nearest.hp) {
      state.defeated++;
      state.coins += 25;
      say(
        state.defeated === 3
          ? "★ Pinefall saved! +25 coins"
          : "Bear down! +25 coins",
        2.5,
      );
    }
    save();
  } else {
    burst(nearest.x, nearest.y - 9, "#bd733b");
    const count = Math.min(capacity() - state.logs, 3);
    if (!reduced.matches) {
      for (let i = 0; i < count; i++)
        pickups.push({
          x: nearest.x,
          y: nearest.y - 14,
          start: now + i * 0.035,
          slot: state.logs + i,
        });
    }
    state.logs += count;
    state.stumps[nearest.id] = Date.now() + 30000;
    say("+" + count + " logs", 0.35);
    save();
  }
}
function direction(point) {
  const angles = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
  return angles[
    (Math.round(
      (Math.atan2(point.y - state.y, point.x - state.x) * 4) / Math.PI,
    ) +
      8) %
      8
  ];
}
function closest(points) {
  return points.reduce((a, b) =>
    distance(state, a) < distance(state, b) ? a : b,
  );
}
function quest() {
  if (now < until) return notice;
  if (state.hp < 3 && state.defeated < 3)
    return direction(camp) + " Heal at the campfire";
  if (
    state.logs === capacity() ||
    (state.logs && state.coins + state.logs * 3 >= 12 && !state.axe)
  )
    return direction(market) + " Sell logs at the striped stall";
  if (!state.axe && state.coins >= 12) return "Open Gear · Upgrade your axe";
  if (state.defeated === 3)
    return "★ Pinefall saved · " + state.sold + " logs sold";
  if (state.axe) {
    const foe = closest(state.bears.filter((b) => b.hp));
    return direction(foe) + " Hunt the bears · " + state.defeated + "/3";
  }
  const standing = trees.filter(alive);
  return standing.length
    ? direction(closest(standing)) + " Run past pines to chop"
    : "Wait for pines to regrow";
}
function set(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
function hud() {
  set(
    "hp",
    maxHP() > 5
      ? "♥ " + state.hp + "/" + maxHP()
      : "♥".repeat(state.hp) + "♡".repeat(maxHP() - state.hp),
  );
  set("logs", state.logs + "/" + capacity());
  set("coins", String(state.coins));
  set("mission", quest());
  set(
    "hint",
    !saved
      ? "Storage blocked · Game won’t save"
      : !walking && !state.logs && !state.sold
        ? "Drag to move · WASD or arrows"
        : state.logs
          ? direction(market) + " Market · 3 coins per log"
          : "Axe Lv. " + (state.axe + 1),
  );
}
const ground = document.createElement("canvas");
ground.width = 562;
ground.height = 555;
const g = ground.getContext("2d");
g.translate(280, 360);
g.fillStyle = "#def3ff";
g.fillRect(-280, -360, 562, 555);
let seed = 1729;
function random(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
for (let i = 0; i < 850; i++) {
  const x = random(560) - 280,
    y = random(555) - 360;
  g.fillStyle = i % 2 ? "#d4ebfe" : "#ecfaff";
  g.fillRect(x, y, random(28) + 5, random(6) + 3);
}
for (let i = -330; i < 170; i++) {
  const x = Math.round(Math.sin(i / 35) * 10);
  g.fillStyle = "#c2dcf3";
  g.fillRect(x - 14 - random(4), i, 32 + random(4), 1);
  g.fillStyle = "#d0e7f7";
  g.fillRect(x - 13, i, 26 + random(4), 1);
}
for (let i = 0; i < 2000; i++) {
  const x = random(560) - 280,
    y = random(550) - 355;
  g.fillStyle = i % 3 ? "#fff" : "#9cc4e7";
  g.fillRect(x, y, random(4) + 1, 1);
  if (i % 11 === 0) {
    g.fillStyle = "#86b3c9";
    g.fillRect(x - 1, y, 1, 3);
    g.fillRect(x + 2, y + 1, 1, 2);
    g.fillRect(x - 2, y - 1, 1, 1);
  }
}
const treeSprite = cacheSprite(() => pine(false));
const stumpSprite = cacheSprite(() => pine(true));
const marketSprite = cacheSprite(stall);
const trader = cacheSprite(() => person("#2095a6"));
const customer = cacheSprite(() => person("#e8a13c"));
const snap = (value) => Math.round(value * pixels) / pixels;
function draw() {
  const w = canvas.width / pixels,
    h = canvas.height / pixels;
  const t = reduced.matches ? 0 : now;
  const cx = snap(state.x),
    cy = snap(state.y);
  c.save();
  c.translate(Math.floor(w / 2) - cx, Math.floor(h * 0.5) - cy);
  box(cx - w, cy - h, w * 2, h * 2, "#83b7d8");
  c.drawImage(ground, -280, -360);
  const layers = [];
  function place(x, y, paint) {
    if (
      Math.abs(x - cx) < w / 2 + 50 &&
      y > cy - h / 2 - 20 &&
      y < cy + h / 2 + 90
    )
      layers.push({ x, y, paint });
  }
  for (let x = -300; x <= 300; x += 23)
    for (const y of [-338, 183]) place(x, y + Math.sin(x) * 6, treeSprite);
  for (let y = -320; y < 190; y += 22)
    for (const x of [-265, 265]) place(x + Math.sin(y) * 6, y, treeSprite);
  for (const tree of trees) {
    place(tree.x, tree.y, () => {
      if (alive(tree)) treeSprite();
      else stumpSprite();
    });
  }
  place(house.x, house.y, () => cabin(t));
  place(market.x, market.y, marketSprite);
  place(market.x + 12, market.y + 24, trader);
  place(market.x + 23, market.y + 41, customer);
  place(camp.x, camp.y, () => fire(t));
  for (const foe of state.bears)
    if (foe.hp)
      place(foe.x, foe.y, () => {
        const active = distance(state, foe) < 67;
        bear(active ? Math.round(Math.sin(t * 12)) : 0, active);
        bar(0, -39, foe.hp / foe.max);
      });
  while (pickups.length && now - pickups[0].start >= 0.19) pickups.shift();
  place(state.x, state.y, () => {
    if (now < hurt - 0.8) c.globalAlpha = 0.6;
    c.scale(face, 1);
    person(
      "#7843d3",
      walking && !reduced.matches ? Math.sin(walk) : 0,
      true,
      state.logs - pickups.length,
      reduced.matches
        ? 0
        : 1.5 * Math.sin((Math.max(0, hit - now) * Math.PI) / swingTime),
    );
  });
  for (const layer of layers.sort((a, b) => a.y - b.y)) {
    c.save();
    c.translate(snap(layer.x), snap(layer.y));
    if (
      layer.y > state.y + 4 &&
      layer.y < state.y + 48 &&
      Math.abs(layer.x - state.x) < 22
    )
      c.globalAlpha = 0.52;
    layer.paint();
    c.restore();
  }
  for (const item of pickups) {
    const u = (now - item.start) / 0.19;
    if (u < 0) continue;
    const x = item.x + (state.x - face * 12 - item.x) * u;
    const y =
      item.y +
      (state.y - 7 - Math.min(14, item.slot) * 3 - item.y) * u -
      60 * u * (1 - u);
    log(x - 7, y);
  }
  while (bursts.length && now - bursts[0].start > 0.42) bursts.shift();
  for (const { x, y, color, start } of bursts) {
    const age = (now - start) / 0.42;
    c.globalAlpha = 1 - age * age;
    c.fillStyle = color;
    for (let i = -3; i <= 3; i++) {
      const lift = 20 + 12 * Math.cos(i * 4);
      c.fillRect(
        snap(x + i * 8 * age),
        snap(y - lift * 4 * age * (1 - age)),
        2,
        2,
      );
    }
  }
  c.globalAlpha = 1;
  label(market.x, market.y - 45, "SELL", "#ffe585");
  label(camp.x, camp.y + 17, "HEAL", "#ffb1b9");
  c.restore();
  for (let i = 0; i < (w * h) / 950; i++) {
    const x = (i * 73 + Math.sin(i + t) * 4 + w) % w;
    const y = (i * 97 + t * (8 + (i % 17))) % h;
    c.fillStyle = "#ffffffbc";
    c.fillRect(snap(x), snap(y), 1.5, 1.5);
  }
}
let lastSave = 0;
function loop(ms) {
  now = ms / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  if (!shop.open && !document.hidden) {
    tick(dt);
    draw();
    hud();
    if (dirty && now - lastSave > 0.8) {
      save();
      lastSave = now;
    }
  }
  requestAnimationFrame(loop);
}
save();
requestAnimationFrame(loop);
