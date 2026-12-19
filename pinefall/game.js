import { trailAhead, collectPrint, enterClearing } from "./trail.js";
import { runClock, formatTime, newRun } from "./run.js";
import { victoryStage } from "./victory.js";
import { chopAudio } from "./chop-audio.js";
import { contact, fallDuration, cutPines } from "./chopping.js";
import { volley, skills } from "./strikes.js";
import { paintStrike, fallingPine, paintHaul } from "./strike-art.js";
import { minimap, nearestCompanion } from "./minimap.js";
import {
  startRescue,
  advanceRescue,
  recruit,
  radius,
  regions,
} from "./rescue.js";
import { arena } from "./arena.js";
import {
  flightForms,
  flightRank,
  createJump,
  terrain,
  areas,
} from "./terrain.js";
import { landscape } from "./landscape.js";
import { golden, moveSpeed, axeCount, ride } from "./progression.js";
import {
  crew,
  vehicle,
  revenue,
  teamSize,
  dispatch,
  settle,
  harvested as totalHarvest,
} from "./couriers.js";
import { equipment, upgradeKeys } from "./upgrades.js";
import {
  tiers,
  tierFor,
  createGuard,
  startRaid,
  advanceRaid,
} from "./defense.js";
import { nextOrder, orderProgress, trade, perks } from "./orders.js";
import {
  createWorld,
  rescueSites,
  market,
  camp,
  house,
  distance,
  fort,
  homeBears,
} from "./world.js";
import {
  canvas,
  onCanvas,
  cacheSprite,
  c,
  wings,
  axe,
  transport,
  courier,
  snowmobile,
  strongholdPiece,
  gate,
  keep,
  archer,
  arrow,
  box,
  pine,
  pawPrint,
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
const shop = $("gear"),
  atlas = $("atlas"),
  victory = $("victory"),
  confirmReset = $("confirm-reset");
const key = "pinefall.v1";

let world;
const fresh = {
  seed: Math.floor(Math.random() * 4294967296),
  elapsed: 0,
  finished: false,
  x: 0,
  y: 0,
  hp: 5,
  logs: 0,
  coins: 0,
  axe: 0,
  speed: 0,
  coat: 0,
  delivery: 0,
  archery: 0,
  luck: 0,
  pack: 0,
  sold: 0,
  defeated: 0,
  stumps: {},
  meat: 0,
  meatSold: 0,
  wildlife: {},
  orders: 0,
  rescued: [],
  paws: [],
  deliveredLogs: 0,
  deliveredMeat: 0,
  bonusXP: 0,
  waves: 0,
  trips: [],
  summits: {},
  chart: { tiles: {}, count: 0 },
};
let saved = true,
  state = fresh;
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (
    data &&
    Number.isFinite(data.x) &&
    Number.isFinite(data.y) &&
    data.stumps
  ) {
    state = { ...fresh, ...data };
    if (state.rescued.length === crew.length) state.finished = true;
    state.bears?.forEach((bear, i) => {
      if (bear.hp !== homeBears[i]?.max)
        state.wildlife["home" + i] = {
          hp: bear.hp,
          expires: Date.now() + 90000,
        };
    });
    delete state.bears;
  }
} catch {
  saved = false;
}
const timer = runClock(state);
let resetting = false,
  stageStart = 0;
let dirty = false;
function prune() {
  const time = Date.now();
  for (const [id, end] of Object.entries(state.summits))
    if (end <= time) delete state.summits[id];
  for (const [id, end] of Object.entries(state.stumps))
    if (end <= time) delete state.stumps[id];
  for (const [id, change] of Object.entries(state.wildlife))
    if (change.expires <= time) delete state.wildlife[id];
}
function save() {
  if (resetting) return;
  prune();
  try {
    localStorage.setItem(key, JSON.stringify(state));
    saved = true;
    dirty = false;
  } catch {
    dirty = false;
    saved = false;
  }
}
const { areaAt, elevation, visibleAreas } = terrain(state.seed);
const clearings = rescueSites(state.seed);
const stream = createWorld(state.seed, clearings);
const { drawMap, drawAtlas } = minimap($("minimap"), state, clearings, areaAt);
const jump = createJump(state, elevation);
let cameraLift = elevation(state.x, state.y);
const jumpButton = $("jump");
let jumpPointer = null;
jumpButton.onpointerdown = (e) => {
  if (e.button !== 0 || jumpPointer !== null) return;
  jumpPointer = e.pointerId;
  jumpButton.setPointerCapture(e.pointerId);
  jump.start();
};
jumpButton.onlostpointercapture = (e) => {
  if (jumpPointer === e.pointerId) jumpPointer = null;
};
jumpButton.oncontextmenu = (e) => e.preventDefault();
jumpButton.onclick = (e) => {
  if (!e.detail) jump.start();
};
const recruitedGuard = (post) =>
  state.rescued.some((id) => crew[id].animal === post.animal);
const garrison = createGuard(recruitedGuard);
let rescue = null,
  trail = null;
const encounters = clearings.map((site) => startRescue(site));
let raid = null,
  zoom = 1;
const ember = { x: state.x - 20, y: state.y + 12 };
const streak = { count: 0, until: 0, rushUntil: 0 };
const chop = chopAudio($("chop-sounds"), state, save);
let pendingCut = null,
  haulLabel = null,
  rewardUntil = 0;
const falls = new Map();
const blades = () => axeCount(state.axe, state.orders);

const maxHP = () => 5 + state.coat * 2;
const harvested = () => totalHarvest(state);
const xp = () =>
  harvested() + state.defeated * 12 + state.pack * 15 + state.bonusXP;
const level = () => 1 + Math.floor(xp() / 30);
const power = () =>
  state.axe + 1 + Math.max(Math.floor((level() - 1) / 2), level() - 6);
const updateEquipment = equipment(state, () => {
  save();
  hud();
  if (shop.open) gear();
});
function fortStatus() {
  const next = fort.find((piece) => piece.logs > harvested());
  const tier = tierFor(harvested());
  const upgrade = tiers[tier + 1];
  return next
    ? "Fort " +
        fort.indexOf(next) +
        "/" +
        fort.length +
        " · " +
        (next.logs - harvested()) +
        (next.logs - harvested() === 1 ? " log to " : " logs to ") +
        (next.kind === "side" ? "wall" : next.kind)
    : upgrade
      ? tiers[tier].name +
        " · " +
        (upgrade.logs - harvested()) +
        " logs to " +
        upgrade.name
      : "★ Aurora Citadel · Wave " + (state.waves + 1);
}
function flightProgress() {
  const rank = flightRank(state.airtime);
  const next = flightForms[rank + 1];
  return next
    ? Math.ceil(next.unlock - state.airtime) + "s to " + next.name
    : "Final form";
}
function gear() {
  $("results").hidden = !state.finished;
  $("run-time").textContent =
    (state.finished ? "Final time · " : "Run time · ") +
    (state.finished && !state.elapsed
      ? "Untimed"
      : formatTime(state.elapsed, true));
  const rank = flightRank(state.airtime);
  $("flight-title").textContent =
    "Flight · " + flightForms[rank].name + " · " + (rank + 1) + "/5";
  $("flight-levels").textContent = flightForms
    .map(
      (form, i) =>
        (i <= rank ? "★ " : "◇ ") +
        form.name +
        " · " +
        form.seconds +
        "s flight" +
        (i <= rank ? "" : " · " + form.unlock + "s to unlock"),
    )
    .join("\n");
  $("airtime").textContent =
    Math.floor(state.airtime) + "s flown · " + flightProgress();
  $("balance").textContent =
    ride(state.speed) +
    " · " +
    state.coins +
    " coins · " +
    state.defeated +
    (state.defeated === 1 ? " bear defeated" : " bears defeated");
  updateEquipment();
  $("progress").textContent =
    "Lv. " +
    level() +
    " · " +
    (xp() % 30) +
    "/30 XP · Power " +
    power() +
    " · " +
    blades() +
    (blades() === 1 ? " axe" : " axes");
  $("skills").textContent = skills
    .map(
      ([rank, name, effect]) =>
        (state.axe >= rank ? "★ " : "Axe " + rank + " · ") +
        name +
        " — " +
        effect,
    )
    .join("\n");
  $("xpDetails").textContent =
    xp() +
    " XP · " +
    harvested() +
    " from logs + " +
    state.defeated * 12 +
    " from bears + " +
    (state.pack * 15 + state.bonusXP) +
    " bonus. Each level takes 30 XP.";
  $("perks").textContent = [
    "Orders filled · " + state.orders,
    ...perks(state.orders),
  ].join("\n");
  $("fort").textContent = fortStatus();
  const count = teamSize(state);
  $("seed").textContent = "World seed · " + state.seed;
  $("roster").textContent = "Rescue team · " + count + "/" + crew.length;
  $("crew").textContent = regions
    .map((region, batch) =>
      [
        region.name +
          " · " +
          state.rescued.filter((id) => Math.floor(id / 5) === batch).length +
          "/5",
        ...crew.slice(batch * 5, batch * 5 + 5).map((friend, j) => {
          const id = batch * 5 + j;
          const found = state.rescued.includes(id);
          const stage = vehicle(friend, revenue(state));
          return (
            (found ? "★ " : "◇ ") +
            friend.name +
            " · " +
            friend.animal +
            " · " +
            (found
              ? ["On foot", "Snowmobile", "Rally sled"][stage] +
                (stage < 2
                  ? " → " + (stage ? friend.rally : friend.sled) + " sales"
                  : "")
              : friend.boss + " " + direction(clearings[id]))
          );
        }),
      ].join("\n"),
    )
    .join("\n\n");
  const guards = garrison.guards.filter(
    (g) => g.logs <= harvested() && recruitedGuard(g),
  );
  $("guards").textContent = guards.length
    ? guards.map((g) => g.animal).join(" · ") +
      " · Arrow power " +
      (2 + tierFor(harvested()) + state.archery)
    : "Build towers and rescue archers";
  $("raid").disabled = !!rescue || harvested() < 24;
  $("raid").textContent = raid
    ? "Retreat to camp"
    : harvested() < 24
      ? "Defend camp · " + (24 - harvested()) + " more logs"
      : "Defend camp · Wave " + (state.waves + 1);
  $("home").hidden = !!raid || !!rescue;
  $("record").textContent = saved
    ? "Saved in this browser · " +
      state.sold +
      " logs and " +
      state.meatSold +
      " meat sold"
    : "Storage unavailable · Progress won’t save";
}
let pointer = null,
  dx = 0,
  dy = 0;
const keys = new Set();
function stopMoving() {
  pointer = null;
  dx = dy = 0;
  $("stick").style.display = "none";
}
function stop() {
  timer.pause();
  stopMoving();
  jumpPointer = null;
  keys.clear();
  if (dirty || state.elapsed) save();
}
function showResult() {
  stop();
  shop.close();
  set(
    "final-time",
    state.finished && !state.elapsed
      ? "Untimed"
      : formatTime(state.elapsed, true),
  );
  set("final-seed", "Seed " + state.seed + " · Level " + level());
  stageStart = performance.now();
  victory.showModal();
}
function restart() {
  resetting = true;
  try {
    localStorage.setItem(key, JSON.stringify(newRun(state)));
  } catch {
    try {
      if (localStorage.getItem(key)) {
        resetting = false;
        $("reset-error").hidden = false;
        if (!confirmReset.open) confirmReset.showModal();
        return;
      }
    } catch {}
  }
  location.reload();
}
$("reset-run").onclick = () => confirmReset.showModal();
$("cancel-reset").onclick = () => confirmReset.close();
$("new-world").onclick = restart;
$("try-again").onclick = restart;
$("continue").onclick = () => victory.close();
$("results").onclick = showResult;
let nearbyView = false;
function displayAtlas() {
  trackCompanion();
  drawAtlas($("terrain-map"), nearbyView);
  $("map-view").textContent = nearbyView ? "Full map" : "Nearby";
  $("map-stats").textContent =
    state.rescued.length + "/" + crew.length + " rescued";
}
$("map-view").onclick = () => {
  nearbyView = !nearbyView;
  displayAtlas();
};
$("close-map").onclick = () => atlas.close();
$("open-map").onclick = () => {
  if (atlas.open) return atlas.close();
  shop.close();
  stop();
  nearbyView = false;
  displayAtlas();
  atlas.showModal();
};
$("shop").onclick = () => {
  atlas.close();
  if (shop.open) return shop.close();
  stop();
  save();
  gear();
  shop.showModal();
};
function returnHome() {
  stop();
  vx = vy = state.x = state.y = 0;
  jump.reset();
  cameraLift = 0;
  effects.length = tracks.length = pickups.length = bursts.length = 0;
  ember.x = -20;
  ember.y = 12;
  streak.count = streak.until = streak.rushUntil = 0;
  pendingCut = haulLabel = null;
  falls.clear();
  save();
  shop.close();
  say("Welcome back to camp", 1);
}
$("quick-home").onclick = $("home").onclick = returnHome;
$("raid").onclick = () => {
  returnHome();
  garrison.arrows.length = 0;
  if (raid) {
    raid = null;
    return;
  }
  raid = startRaid(state.waves + 1, tierFor(harvested()));
  state.y = 44;
  say("Protect the crystal!", 2);
};
$("resume").onclick = () => shop.close();
window.addEventListener("blur", stop);
window.addEventListener("pagehide", stop);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
const shortcuts = {
  KeyM: "open-map",
  KeyE: "shop",
  KeyQ: "quick-max",
  KeyR: "quick-home",
  ...Object.fromEntries(upgradeKeys.map((id, i) => ["Digit" + (i + 1), id])),
  Digit7: "quick-max",
  KeyH: "quick-home",
};
window.addEventListener("keydown", (e) => {
  if (
    victory.open ||
    confirmReset.open ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    e.isComposing
  )
    return;
  const action = shortcuts[e.code];
  if (atlas.open && action !== "open-map" && action !== "shop") return;
  if (e.code === "Space" && !shop.open) {
    e.preventDefault();
    if (!e.repeat) {
      keys.add("Space");
      jump.start();
    }
    return;
  }

  if (action) {
    if (!e.repeat && !e.shiftKey) $(action).click();
    e.preventDefault();
    return;
  }
  if (shop.open) return;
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
  if (e.pointerId === pointer?.id) {
    stopMoving();
    if (dirty) save();
  }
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
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function calm() {
  return motionPreference.matches || state.calm;
}
function syncMotion() {
  document.body.classList.toggle("calm", !!calm());
  $("calm").setAttribute("aria-pressed", String(!!calm()));
  $("calm").textContent = calm() ? "Motion · Reduced" : "Motion · Standard";
  $("calm").disabled = motionPreference.matches;
}
$("calm").onclick = () => {
  state.calm = !state.calm;
  syncMotion();
  save();
};
motionPreference.onchange = syncMotion;
syncMotion();

const down = (a, b) => Number(keys.has(a) || keys.has(b));
let vx = 0,
  vy = 0;
let now = 0,
  last = 0,
  heal = 0,
  hurt = 0,
  walk = 0,
  face = 1,
  notice = "",
  until = 0,
  walking = false;
const bursts = [];
const pickups = [];
const tracks = [];

const turn = Math.PI * 2;
const effects = [];
let nextStrike = 0,
  combo = 0;
function attack(foes, trees = []) {
  if (jump.form || now < nextStrike) return [];
  const critical = state.axe >= 4 && combo === 3;
  const hits = volley(state, foes, trees, alive, elevation, critical);
  if (!hits.length) return hits;
  combo = state.axe >= 4 ? (combo + 1) % 4 : 0;
  nextStrike =
    now +
    Math.max(
      0.15,
      0.235 - Math.min(10, level() - 1) * 0.005 - blades() * 0.006,
    );
  for (const { from, target, type, multiplier, tree, frost } of hits) {
    effects.push({
      x: target.x,
      y: target.y,
      fromX: from.x,
      fromY: from.y,
      type,
      multiplier,
      tree,
      frost,
      start: now,
    });
  }
  return hits;
}
function burst(x, y, color) {
  if (!calm()) bursts.push({ x, y, color, start: now });
}
function say(text, duration = 1.3) {
  notice = text;
  until = now + duration;
}
function alive(tree) {
  return !(state.stumps[tree.id] > Date.now());
}
const origin = { x: 0, y: 0 };
function loadWorld() {
  zoom = raid
    ? Math.min(1, canvas.width / pixels / 380, canvas.height / pixels / 520)
    : Math.min(1, canvas.width / pixels / 304, canvas.height / pixels / 420);
  world = stream(
    raid ? origin : state,
    canvas.width / pixels / zoom,
    canvas.height / pixels / zoom,
  );
}
let pickupTime = 0;
function sell(time) {
  const priorSales = revenue(state);
  const receipts = settle(state, time);
  if (!raid && distance(state, market) < 30 && (state.logs || state.meat)) {
    receipts.push(trade(state));
    pickups.length = 0;
  }
  if (receipts.length) {
    const total = receipts.reduce((sum, r) => sum + r.value, 0);
    const unlock = receipts.find((r) => r.unlocked)?.unlocked;
    const driver = state.rescued
      .map((id) => crew[id])
      .find((c) => vehicle(c, priorSales) < vehicle(c, revenue(state)));
    const reward = driver
      ? driver.name +
        (revenue(state) >= driver.rally ? " · Rally sled!" : " · Snowmobile!")
      : unlock;
    burst(market.x, market.y - 18, "#ffbc25");
    if (reward) {
      rewardUntil = now + 2.4;
      burst(state.x, state.y - 25, "#74fff2");
      burst(state.x - 15, state.y - 17, "#ffd352");
      say("★ " + reward + " · +" + total + " coins", 2.4);
    } else if (now >= rewardUntil)
      say((receipts[0].name ?? "Sold") + " · +" + total + " coins", 1.2);
    save();
  }
  if (raid || (!state.logs && !state.meat)) {
    pickupTime = 0;
    return;
  }
  if (!pickupTime) pickupTime = now + 0.85;
  if (now >= pickupTime && dispatch(state, time)) {
    pickupTime = 0;
    pickups.length = 0;
    save();
  }
}
function finishCut(hits) {
  const { logs, rare, rush } = cutPines(state, hits, streak, now, Date.now());
  const critical = hits[0].multiplier > 1;
  chop(hits.length, streak.count, rare || rush || critical);
  if (!calm()) {
    for (const { target: tree, side } of hits) {
      falls.set(tree.id, { start: now, side });
      if (pickups.length < 3)
        pickups.push({
          x: tree.x,
          y: tree.y - 12 - elevation(tree.x, tree.y),
          start: now + 0.08,
          slot: state.logs,
        });
    }
  }
  const tree = hits[0].target;
  haulLabel = {
    x: tree.x,
    y: tree.y - elevation(tree.x, tree.y),
    logs,
    start: now,
    hot: rare || critical || now < streak.rushUntil,
  };
  if (rare) say("Golden pine · +" + logs + " logs", 1.1);
  else if (now >= until) say("+" + logs + " logs", 0.55);
  dirty = true;
}
function tick(dt) {
  const before = level();
  const priorTier = tierFor(harvested());
  const previousLogs = harvested();
  const next = fort.find((piece) => piece.logs > harvested());
  if (pendingCut && now >= pendingCut.at) {
    finishCut(pendingCut.hits);
    pendingCut = null;
  }
  const x = dx + down("ArrowRight", "KeyD") - down("ArrowLeft", "KeyA");
  const y = dy + down("ArrowDown", "KeyS") - down("ArrowUp", "KeyW");
  const speed =
    (moveSpeed(state.speed, now < streak.rushUntil) * (jump.form?.speed ?? 1)) /
    Math.max(1, Math.hypot(x, y));
  const blend = 1 - Math.exp(-dt * (x || y ? 36 : 55));
  vx += (x * speed - vx) * blend;
  vy += (y * speed - vy) * blend;
  const pace = Math.hypot(vx, vy);
  if (walking && pace <= 2 && dirty) save();
  walking = pace > 2;
  const oldX = state.x,
    oldY = state.y;
  const previousForm = jump.form;
  const landed = jump.move(
    walking ? vx * dt : 0,
    walking ? vy * dt : 0,
    dt,
    keys.has("Space") || jumpPointer !== null,
  );
  if (jump.form) dirty = true;
  if (landed) {
    burst(state.x, state.y, "#fff");
    if (previousForm) {
      const current = flightForms[flightRank(state.airtime)];
      if (current !== previousForm) {
        burst(state.x, state.y - 18, "#ffd246");
        say("★ Evolved · " + current.name + "!", 3);
      }
      save();
    }
  }
  const floor = elevation(state.x, state.y);
  if (state.speed && !calm() && walking && jump.height === floor) {
    const lastTrack = tracks.at(-1);
    if (
      (oldX !== state.x || oldY !== state.y) &&
      (!lastTrack || distance(state, lastTrack) > 5)
    ) {
      tracks.push({
        x: state.x,
        y: state.y,
        ground: floor,
        start: now,
        angle: Math.atan2(vy, vx),
      });
    }
  }
  const lift = jump.form ? Math.max(floor, jump.height - 40) : floor;
  cameraLift += (lift - cameraLift) * (calm() ? 1 : 1 - Math.exp(-dt * 9));
  if (walking) {
    if (Math.abs(vx) > 8) face = Math.sign(vx);
    walk += dt * pace * 0.12;
    dirty = true;
  }
  if (teamSize(state)) {
    const follow = 1 - Math.exp(-dt * 7);
    ember.x += (state.x - face * 21 - ember.x) * follow;
    ember.y += (state.y + 17 - ember.y) * follow;
  }
  loadWorld();
  const time = Date.now();
  const previousTrail = trail;
  trail = raid || rescue ? null : trailAhead(state, clearings, trail);
  if (!raid && !rescue && !jump.form) {
    const print = walking && collectPrint(state, trail, previousTrail);
    if (print) {
      burst(print.x, print.y, "#ffb229");
      say(
        state.paws.length === 3
          ? "★ Extra rescue heart ready!"
          : "Gold prints · " + state.paws.length + "/3",
        1.25,
      );
      dirty = true;
    }
    rescue =
      encounters.find(
        (f) =>
          !state.rescued.includes(f.index) && distance(state, f.site) < radius,
      ) ?? null;
    if (rescue) {
      enterClearing(state, rescue);
      trail = null;
      garrison.arrows.length = 0;
    }
  }
  if (rescue && distance(state, rescue.site) > radius + 35) {
    encounters[rescue.index] = startRescue(rescue.site);
    rescue = null;
    say("Escaped · Return to retry", 1.5);
  }
  if (rescue) {
    const hp = rescue.hp,
      lives = rescue.lives;
    const outcome = advanceRescue(
      rescue,
      state,
      dt,
      jump.height,
      () => attack([rescue])[0]?.multiplier,
      power(),
    );
    if (rescue.hp < hp) burst(rescue.x, rescue.y - 14, "#ffbe32");
    if (rescue.lives < lives) {
      hurt = now + 0.76;
      burst(state.x, state.y, "#ff5264");
    }
    if (outcome === "won") {
      const prize = recruit(state, rescue);
      rewardUntil = now + 3;
      say("★ " + rescue.friend.name + " joined! +" + prize + " coins", 3);
      for (let i = -2; i <= 2; i++)
        burst(state.x + i * 12, state.y - 14, rescue.friend.paint);
      rescue = null;
      if (state.rescued.length === crew.length) {
        timer.finish();
        showResult();
      }
      save();
    } else if (outcome === "lost") {
      encounters[rescue.index] = startRescue(rescue.site);
      rescue = null;
      returnHome();
      say("Try again · Jump the red attacks", 3);
    }
    return;
  }
  sell(time);
  const site = areaAt(state.x, state.y);
  if (
    !jump.form &&
    site?.peak &&
    distance(state, site) < 19 &&
    jump.height >= floor
  ) {
    const id = site.i + "," + site.j;
    if (!(state.summits[id] > time)) {
      state.summits[id] = time + 90000;
      state.coins += 75;
      burst(site.x, site.y - 10, "#ffd65c");
      say("Summit crystal · +75 coins", 2);
      save();
    }
  }
  if (raid) {
    state.x = Math.max(-142, Math.min(142, state.x));
    state.y = Math.max(-142, Math.min(142, state.y));
    const result = advanceRaid(raid, dt);
    function damage(foe, amount) {
      foe.hp = Math.max(0, foe.hp - amount);
      burst(foe.x, foe.y - 13, foe.hp ? "#ff8962" : "#ffde65");
    }
    for (const hit of attack(raid.foes))
      damage(hit.target, power() * hit.multiplier);
    garrison.update(dt, harvested(), raid.foes, damage, state.archery);
    if (result) {
      const won = result === "won";
      const prize = 30 + raid.wave * 10;
      if (won) {
        state.waves++;
        state.bonusXP += 30;
        state.coins += prize;
      }
      raid = null;
      garrison.arrows.length = 0;
      returnHome();
      if (won) burst(0, -25, "#ffcf55");
      say(
        won
          ? "★ Victory! +30 XP · +" + prize + " coins"
          : "Crystal fell · Retry in Gear",
        3,
      );
    }
    return;
  }
  if (distance(state, camp) < 26 && now > heal && state.hp < maxHP()) {
    state.hp++;
    heal = now + 0.6;
    say("Warming up · +1 heart", 0.6);
    save();
  }
  function damageBear(foe, amount) {
    burst(foe.x, foe.y - 13, "#ff774a");
    foe.hp = Math.max(0, foe.hp - amount);
    state.wildlife[foe.id] = { hp: foe.hp, expires: time + 90000 };
    if (!foe.hp) {
      state.defeated++;
      state.meat += 3;
      if (state.orders >= 2) state.hp = Math.min(maxHP(), state.hp + 1);
      say("+3 meat", 1.2);
    }
    dirty = true;
  }
  for (const foe of world.bears) {
    const change = state.wildlife[foe.id];
    foe.hp = change?.expires > time ? change.hp : foe.max;
    if (!foe.hp) continue;
    if (jump.form || elevation(foe.x, foe.y) !== floor) continue;
    const d = distance(state, foe);
    if (
      d < 72 &&
      d > 16 &&
      Math.max(Math.abs(state.x), Math.abs(state.y)) > 96
    ) {
      const step = Math.min(dt * 55, d - 16) / d;
      const fx = foe.x + (state.x - foe.x) * step,
        fy = foe.y + (state.y - foe.y) * step;
      if (elevation(fx, fy) === floor) {
        foe.x = fx;
        foe.y = fy;
      }
    }
  }
  const hits = attack(world.bears, world.trees);
  const trees = hits
    .filter((hit) => hit.tree)
    .map(({ target, multiplier, from }) => ({
      target,
      multiplier,
      side: Math.sign(target.x - from.x) || face,
    }));
  if (trees.length) pendingCut = { hits: trees, at: now + contact };
  for (const hit of hits)
    if (!hit.tree) damageBear(hit.target, power() * hit.multiplier);
  for (const foe of world.bears) {
    if (!foe.hp || elevation(foe.x, foe.y) !== floor) continue;
    const d = distance(state, foe);
    if (d < 20 && now > hurt && jump.height - floor < 16) {
      hurt = now + 0.76;
      if (--state.hp <= 0) {
        state.hp = maxHP();
        returnHome();
        loadWorld();
        say("Back at camp · Supplies kept", 2);
        return;
      }
      dirty = true;
    }
  }
  garrison.update(
    dt,
    harvested(),
    world.bears.filter((foe) => foe.hp && distance(foe, state) < 85),
    damageBear,
    state.archery,
  );
  checkProgress(before, priorTier, previousLogs, next);
}
function checkProgress(before, priorTier, previousLogs, next) {
  if (now < rewardUntil) return;
  if (
    tierFor(harvested()) > priorTier ||
    (previousLogs < 24 && harvested() >= 24)
  ) {
    burst(state.x, state.y - 20, "#ffcf55");
    say(
      previousLogs < 24
        ? "Towers ready · Defend in Gear"
        : "★ " + tiers[tierFor(harvested())].name + " built!",
      2.5,
    );
    rewardUntil = now + 2.5;
    return;
  }
  if (next && harvested() >= next.logs) {
    burst(next.x, next.y - 18, "#ffcf55");
    say(
      "Built " +
        (next.kind === "side" ? "wall" : next.kind) +
        " · Fort " +
        fort.filter((piece) => piece.logs <= harvested()).length +
        "/" +
        fort.length,
    );
  }
  if (level() > before) {
    burst(state.x, state.y - 28, "#fff150");
    say(
      "Level " +
        level() +
        "! · " +
        (level() % 2 || level() > 10 ? "Axe power up" : "Quicker strikes"),
      1.5,
    );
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
function updateOrder() {
  const order = nextOrder(state.orders);
  const cargo = { logs: state.logs, meat: state.meat };
  let incoming = 0;
  for (const trip of state.trips) {
    cargo.logs += trip.logs;
    cargo.meat += trip.meat;
    incoming += 3 * trip.logs + 12 * trip.meat;
  }
  const count = teamSize(state);
  set(
    "shipping",
    incoming
      ? "On the way · " + incoming + " coins"
      : count
        ? count + " courier" + (count === 1 ? "" : "s") + " · Auto-sell"
        : "",
  );
  const { logs, meat, ready } = orderProgress(state, order, cargo);
  const items = [];
  if (order.logs) items.push(logs + "/" + order.logs + " logs");
  if (order.meat) items.push(meat + "/" + order.meat + " meat");
  set(
    "order",
    ready
      ? (count ? "Delivering · " : "Sell at stall · ") + order.reward
      : items.join(" · ") + " → " + order.reward,
  );
  $("objective").classList.toggle("ready", ready);
  $("meter").firstElementChild.style.transform =
    "scaleX(" + (logs + meat * 10) / (order.logs + order.meat * 10) + ")";
  $("xp").style.transform = "scaleX(" + (xp() % 30) / 30 + ")";
  if (now < until) return notice;
  if (ready)
    return count
      ? "Your animals handle the sale"
      : direction(market) + " Sell at the stall";
  if (state.hp < 3) return direction(camp) + " Heal at camp · Gear to return";
  if (!state.axe && state.coins >= 12) return "Press 1 or tap Axe to upgrade";
  if (meat < order.meat) {
    const target = world.bears
      .filter((b) => b.hp)
      .sort((a, b) => distance(state, a) - distance(state, b))[0];
    return target
      ? direction(target) + " Hunt a bear"
      : "Explore to find bears";
  }
  if (distance(state, origin) < 130 && harvested() >= 24)
    return "← Jade Hollow · Frostspire →";
  if (trail && !harvested()) return "Follow the prints · 3 gold for +1 ♥";
  return "Run past pines · Chain 5 for 2× wood";
}
function set(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
function trackCompanion() {
  const target = raid || rescue ? null : nearestCompanion(state, clearings);
  $("tracker").hidden = !target;
  if (!target) return;
  const friend = crew[target.site.index];
  const landing = jump.form && target.range < radius;
  set("target-name", friend.name + " · " + friend.animal);
  set("target-range", landing ? "Land here" : Math.ceil(target.range) + " m");
  set("target-keys", target.keys);
  $("needle").style.transform = "rotate(" + target.angle + "rad)";
}
function hud() {
  set(
    "timer",
    state.finished && !state.elapsed ? "Done" : formatTime(state.elapsed),
  );
  set("rescues", state.rescued.length + "/" + crew.length);
  const target = trail;
  set(
    "jump-label",
    jump.form
      ? jump.remaining
        ? jump.remaining.toFixed(1) + "s"
        : "Land"
      : "Jump",
  );
  $("flight").hidden = !jump.form;
  if (jump.form) {
    set(
      "flight-name",
      jump.form.name +
        " · " +
        (jump.remaining ? jump.remaining.toFixed(1) + "s" : "Landing"),
    );
    $("fuel").style.transform =
      "scaleX(" + jump.remaining / jump.form.seconds + ")";
  }
  updateEquipment();
  $("quick-home").disabled = !!(raid || rescue);
  set(
    "hp",
    maxHP() > 5
      ? "♥ " + state.hp + "/" + maxHP()
      : "♥".repeat(state.hp) + "♡".repeat(maxHP() - state.hp),
  );
  set("level", "Lv. " + level());
  $("charge").hidden = state.axe < 4;
  if (state.axe >= 4)
    set(
      "charge",
      combo === 3
        ? "★ CRIT READY"
        : "◆".repeat(combo) + "◇".repeat(3 - combo) + "  Crit",
    );
  set("logs", String(state.logs));
  set("meat", String(state.meat));
  set("coins", String(state.coins));
  if (rescue) {
    set(
      "hp",
      "♥".repeat(rescue.lives) + "♡".repeat(rescue.maxLives - rescue.lives),
    );
    set(
      "shipping",
      innerHeight <= 480
        ? ""
        : rescue.region.name + (rescue.maxLives === 5 ? " · Bonus ♥" : ""),
    );
    set("order", rescue.friend.boss + " · " + rescue.hp + "/" + rescue.max);
    $("objective").classList.remove("ready");
    $("meter").firstElementChild.style.transform =
      "scaleX(" + rescue.hp / rescue.max + ")";
    set(
      "mission",
      "Save " + rescue.friend.name + " the " + rescue.friend.animal,
    );
    set(
      "hint",
      rescue.phase === "aim"
        ? rescue.attack + "! Jump or dodge"
        : "Move close to hit with axes",
    );
    return;
  }
  if (raid) {
    set("shipping", "");
    set(
      "order",
      "Wave " + raid.wave + " · Crystal " + raid.hp + "/" + raid.max,
    );
    $("objective").classList.remove("ready");
    $("meter").firstElementChild.style.transform =
      "scaleX(" + raid.hp / raid.max + ")";
    set("mission", now < until ? notice : "Intercept the bears!");
    set(
      "hint",
      raid.remaining +
        raid.foes.length +
        " left · " +
        tiers[tierFor(harvested())].name,
    );
    return;
  }
  const region = areaAt(state.x, state.y);
  const height = elevation(state.x, state.y);
  const orderHint = updateOrder();
  if (jump.form) {
    set("hint", flightProgress());
    set(
      "mission",
      jump.remaining
        ? target?.range < radius
          ? "Land here to rescue " + crew[target.site.index].name
          : "Release to land"
        : "Landing…",
    );
    return;
  }
  if (target && target.range < 220 && now >= until) {
    set(
      "hint",
      state.paws.length === 3 ? "Extra heart ready" : "Enter the clearing",
    );
    set("mission", crew[target.site.index].name + " needs help!");
    return;
  }
  set(
    "mission",
    region?.peak && height < 48 && now >= until
      ? "Hold Space or Jump to fly"
      : orderHint,
  );
  set(
    "hint",
    !saved
      ? "Storage blocked · Game won’t save"
      : now < streak.rushUntil
        ? (state.speed ? "★ Turbo · 2× wood · " : "★ Double wood · ") +
          Math.ceil(streak.rushUntil - now) +
          "s"
        : now < streak.until && streak.count
          ? "Tree streak " + streak.count + "/5"
          : region
            ? region.name +
              (region.peak ? " · Height " + height : " · Dense forest")
            : !walking && !harvested()
              ? "Drag to move · WASD or arrows"
              : fortStatus(),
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
for (let i = -360; i < 195; i++) {
  const x = Math.round(Math.sin((i * turn * 3) / ground.height) * 10);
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
const pond = document.createElement("canvas");
pond.width = 116;
pond.height = 72;
const ice = pond.getContext("2d");
for (let y = -34; y <= 34; y += 2) {
  const r = Math.round(Math.sqrt(1 - (y / 35) ** 2) * 50 + Math.sin(y / 4) * 3);
  ice.fillStyle = "#abd3f2";
  ice.fillRect(55 - r, 35 + y, 2 * r + 6, 3);
  ice.fillStyle = y < -26 ? "#87c4ef" : "#98dbf7";
  ice.fillRect(58 - r, 34 + y, 2 * r, 2);
  if (y % 6 === 0) {
    ice.fillStyle = "#dcfbff";
    ice.fillRect(58 - r + random(r), 34 + y, random(r) + 3, 1);
  }
}
const treeSprite = cacheSprite(() => pine(false));
const goldTree = cacheSprite(() => pine(false, true));
const groveSprites = areas.map((area) =>
  cacheSprite(() => pine(false, false, area)),
);
const stumpSprite = cacheSprite(() => pine(true));
const marketSprite = cacheSprite(stall);
const trader = cacheSprite(() => person("#2095a6"));
const customer = cacheSprite(() => person("#e8a13c"));
const snap = (value) => Math.round(value * pixels) / pixels;
function draw() {
  const w = canvas.width / pixels / zoom,
    h = canvas.height / pixels / zoom;
  const t = calm() ? 0 : now;
  const cx = raid ? 0 : snap(state.x),
    cy = raid ? 0 : snap(state.y - cameraLift);
  c.save();
  c.scale(zoom, zoom);
  c.translate(Math.floor(w / 2) - cx, Math.floor(h * 0.5) - cy);
  for (
    let x = Math.floor((cx - w / 2 + 280) / 562) * 562 - 280;
    x <= cx + w / 2;
    x += 562
  )
    for (
      let y = Math.floor((cy - h / 2 + 360) / 555) * 555 - 360;
      y <= cy + h / 2;
      y += 555
    )
      c.drawImage(ground, x, y);
  for (const { lake } of world.chunks)
    if (lake) c.drawImage(pond, lake.x - 58, lake.y - 36);
  for (const site of visibleAreas(cx, cy, w, h))
    landscape(site, t, state.summits[site.i + "," + site.j] > Date.now());
  const floor = elevation(state.x, state.y);
  const airborne = jump.height > floor;
  while (tracks.length && now - tracks[0].start > 0.32) tracks.shift();
  for (const point of tracks) {
    c.save();
    c.translate(point.x, point.y - point.ground);
    c.rotate(point.angle);
    c.globalAlpha = (1 - (now - point.start) / 0.32) * 0.85;
    for (const side of [-1, 1]) {
      box(
        -6,
        side * 5,
        9,
        3,
        now < streak.rushUntil
          ? "#ff922a"
          : state.speed >= 6
            ? "#8d5cff"
            : "#22b7e2",
      );
      box(-6, side * 5, 8, 1, "#ffffff");
    }
    c.restore();
  }
  const layers = [];
  function place(x, y, paint, depth = y, lift = elevation(x, y)) {
    if (
      Math.abs(x - cx) < w / 2 + 65 &&
      y > cy - h / 2 - 20 &&
      y < cy + h / 2 + 160
    )
      layers.push({ x, y, paint, depth, lift });
  }
  if (!raid)
    for (const fight of encounters) {
      if (
        !state.rescued.includes(fight.index) &&
        Math.abs(fight.site.x - cx) < w / 2 + 150 &&
        Math.abs(fight.site.y - cy) < h / 2 + 160
      )
        arena(fight, t, place);
    }
  for (const print of trail?.prints ?? []) {
    const lift = elevation(print.x, print.y);
    if (
      print.gold ||
      jump.form ||
      (state.paws.length === 3 && print.distance <= 96)
    ) {
      place(
        print.x,
        print.y,
        () => pawPrint({ ...print, x: 0, y: 0 }, t),
        state.y + 500,
        lift,
      );
    } else pawPrint({ ...print, y: print.y - lift }, t);
  }
  const tier = tierFor(harvested());
  if (tier >= 3)
    place(0, -110, () => {
      if (!raid && Math.abs(state.x) < 65 && state.y < -110 && state.y > -274)
        c.globalAlpha = 0.35;
      keep(t, tier >= 4);
    });
  if (tier >= 2)
    place(0, 96, () => {
      if (!raid && Math.abs(state.x) < 42 && state.y > 40 && state.y < 96)
        c.globalAlpha = 0.35;
      gate();
    });
  for (const piece of fort) {
    if (
      harvested() < piece.logs ||
      (tier >= 2 && piece.kind === "flag" && piece.y > 0)
    )
      continue;
    place(piece.x, piece.y, () => strongholdPiece(piece.kind, t, tier));
  }
  for (const post of garrison.guards) {
    if (post.logs > harvested() || !recruitedGuard(post)) continue;
    place(
      post.x,
      post.y,
      () => {
        c.translate(0, tier ? -48 : -32);
        archer(post.animal, post.face, t, post.cooldown > 0.52);
      },
      post.y + 1,
    );
  }
  if (raid)
    place(0, 0, () => {
      box(-13, -4, 27, 7, "#232441");
      box(-10, -3, 21, 4, "#899cd5");
      box(-6, -3, 13, 2, "#99ffff");
      const y = -15 + Math.sin(t * 4) * 2;
      for (let i = -10; i <= 10; i++) {
        const r = Math.round((10 - Math.abs(i)) * 0.7);
        box(-r - 1, y + i, r * 2 + 3, 1, "#303064");
        box(-r, y + i, r + 1, 1, "#80ffff");
        box(0, y + i, r + 1, 1, "#5483fa");
      }
    });
  for (const [id, fall] of falls)
    if (now - fall.start >= fallDuration) falls.delete(id);
  for (const tree of world.trees) {
    if (raid && Math.hypot(tree.x, tree.y) < 195) continue;
    const fall = falls.get(tree.id);
    const sprite = golden(tree, state.luck)
      ? goldTree
      : (groveSprites[tree.region] ?? treeSprite);
    place(
      tree.x,
      tree.y,
      fall && !calm()
        ? () => {
            stumpSprite();
            fallingPine(sprite, now - fall.start, fall.side);
          }
        : alive(tree)
          ? sprite
          : stumpSprite,
    );
  }
  place(house.x, house.y, () => cabin(t));
  place(market.x, market.y, marketSprite);
  place(market.x + 12, market.y + 24, trader);
  place(market.x + 23, market.y + 41, customer);
  place(camp.x, camp.y, () => fire(t));
  for (const foe of raid?.foes ?? world.bears)
    if (foe.hp)
      place(
        foe.x,
        foe.y,
        () => {
          const active = raid || distance(state, foe) < 67;
          bear(active ? Math.round(Math.sin(t * 12)) : 0, active);
          bar(0, -39, foe.hp / foe.max);
        },
        raid ? Math.max(foe.y, -85) : foe.y,
      );
  while (pickups.length && now - pickups[0].start >= 0.19) pickups.shift();
  if (airborne) {
    c.fillStyle = "#38528666";
    c.beginPath();
    c.ellipse(state.x, state.y - floor, 8, 3, 0, 0, turn);
    c.fill();
  }
  place(
    state.x,
    state.y,
    () => {
      if (now < hurt - 0.53) c.globalAlpha = 0.6;
      c.scale(face, 1);
      if (jump.form) wings(flightForms.indexOf(jump.form), t);
      if (
        !jump.form &&
        (calm() ||
          !effects.some((hit) => hit.type === "axe" && now - hit.start < 0.14))
      ) {
        c.save();
        c.translate(-11, -21);
        c.rotate(-2.04);
        c.scale(0.64, 0.64);
        axe(state.axe, now < streak.rushUntil);
        c.restore();
      }
      person(
        "#7843d3",
        walking && !airborne && !calm() && state.speed < 3 ? Math.sin(walk) : 0,
        true,
        rescue || raid || jump.form
          ? 0
          : Math.min(3, state.logs - pickups.length),
        state.coat,
        airborne,
      );
      if (state.speed && !jump.form)
        transport(state.speed, t, walking, now < streak.rushUntil);
    },
    jump.form ? Infinity : raid ? Math.max(-84, state.y) : state.y,
    raid && jump.form
      ? Math.min(jump.height, Math.max(10, state.y + 145))
      : jump.height,
  );
  const clock = Date.now();
  const count = rescue ? 0 : teamSize(state);
  for (let j = 0; j < count; j++) {
    const i = state.rescued[j];
    const trip = state.trips.find((trip) => trip.index === i);
    if (!trip && j < count - 4) continue;
    const slot = j % 4;
    const stage = vehicle(crew[i], revenue(state));
    const trailing = (slot % 2 ? -1 : 1) * face;
    let x = ember.x + face * 21 - trailing * (21 + Math.floor(slot / 2) * 16);
    let y = ember.y + (slot === 3 ? -22 : slot === 2 ? 16 : 0);
    if (stage) {
      x = ember.x + face * 21 + (slot % 2 ? 1 : -1) * (slot < 2 ? 38 : 58);
      y = ember.y + (slot < 2 ? 34 : -43);
    }
    let facing = face;
    const carrying = trip && clock < trip.arrival;
    if (trip) {
      const start = carrying ? trip.start : trip.arrival;
      const end = carrying ? trip.arrival : trip.end;
      const u = Math.max(0, Math.min(1, (clock - start) / (end - start)));
      const from = carrying ? trip : market,
        to = carrying ? market : { x, y };
      x = from.x + (to.x - from.x) * u;
      y = from.y + (to.y - from.y) * u;
      facing = Math.sign(to.x - from.x) || face;
    }
    place(x, y, () => {
      c.scale(facing, 1);
      c.globalAlpha = 1;
      if (stage)
        snowmobile(crew[i], t + i, walking || trip, carrying, stage === 2);
      else courier(crew[i].animal, t + i, walking || trip, carrying);
    });
  }
  for (const layer of layers.sort((a, b) => a.depth - b.depth)) {
    c.save();
    c.translate(snap(layer.x), snap(layer.y - layer.lift));
    if (
      layer.y > state.y + 4 &&
      layer.y < state.y + 48 &&
      Math.abs(layer.x - state.x) < 22
    )
      c.globalAlpha = 0.52;
    layer.paint();
    c.restore();
  }
  while (effects.length && now - effects[0].start > 0.32) effects.shift();
  for (const hit of effects)
    paintStrike(
      hit,
      now - hit.start,
      state.axe,
      elevation(hit.x, hit.y),
      calm(),
    );
  for (const item of pickups) {
    const u = (now - item.start) / 0.19;
    if (u < 0) continue;
    const x = item.x + (state.x - face * 12 - item.x) * u;
    const y =
      item.y +
      (state.y - jump.height - 7 - Math.min(3, item.slot) * 3 - item.y) * u -
      60 * u * (1 - u);
    log(x - 7, y);
  }
  if (haulLabel && now - haulLabel.start < 0.55)
    paintHaul(haulLabel, now - haulLabel.start, calm());
  while (bursts.length && now - bursts[0].start > 0.42) bursts.shift();
  for (const { x, y, color, start } of bursts) {
    const age = (now - start) / 0.42;
    c.globalAlpha = 1 - age * age;
    c.fillStyle = color;
    for (let i = -3; i <= 3; i++) {
      const lift = 20 + 12 * Math.cos(i * 4);
      c.fillRect(
        snap(x + i * 8 * age),
        snap(y - elevation(x, y) - lift * 4 * age * (1 - age)),
        2,
        2,
      );
    }
  }
  c.globalAlpha = 1;
  if (!raid && !rescue) {
    label(market.x, market.y - 45, "SELL", "#ffe585");
    label(camp.x, camp.y + 17, "HEAL", "#ffb1b9");
  }
  for (const shot of garrison.arrows) arrow(shot);
  c.restore();
  c.save();
  c.scale(zoom, zoom);
  for (let i = 0; i < (w * h) / 950; i++) {
    const x = (i * 73 + Math.sin(i + t) * 4 + w) % w;
    const y = (i * 97 + t * (8 + (i % 17))) % h;
    c.fillStyle = "#ffffffbc";
    c.fillRect(snap(x), snap(y), 1.5, 1.5);
  }
  c.restore();
}
let lastSave = 0;
function loop(ms) {
  const dt = Math.min(0.05, ms / 1000 - last);
  last = ms / 1000;
  if (victory.open && !document.hidden) {
    onCanvas($("stage"), () =>
      victoryStage(state, calm() ? 1 : Math.max(0, ms - stageStart) / 1000),
    );
  } else if (
    !shop.open &&
    !atlas.open &&
    !confirmReset.open &&
    !document.hidden
  ) {
    if (
      !state.finished &&
      (state.elapsed > 0 ||
        keys.size ||
        pointer ||
        jumpPointer !== null ||
        jump.height > elevation(state.x, state.y) ||
        rescue)
    ) {
      timer.start();
      timer.tick();
    }
    now += dt;
    tick(dt);
    draw();
    drawMap(now);
    hud();
    if (
      (dirty || (state.elapsed > 0 && !state.finished)) &&
      now - lastSave > 0.8
    ) {
      save();
      lastSave = now;
    }
  }
  requestAnimationFrame(loop);
}
save();
requestAnimationFrame(loop);
