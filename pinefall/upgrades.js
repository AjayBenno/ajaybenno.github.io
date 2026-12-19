import { skills } from "./strikes.js";
import {
  priceFor,
  upgrades,
  purchase,
  maxPlan,
  axeCount,
  ride,
} from "./progression.js";
const popup = document.getElementById("upgrade");
let clearPopup;
function celebrate(name, rank, summary) {
  const axe = name !== "coat";
  const { title, effect } = upgrades[name];
  popup.hidePopover();
  popup.className = name;
  popup.querySelector("use").setAttribute("href", "#" + name + "-icon");
  popup.querySelector("strong").textContent = summary
    ? rank + " upgrades!"
    : title + " +" + rank;
  const unlock =
    name === "axe" ? skills.find(([level]) => level === rank) : null;
  popup.querySelector("span").textContent =
    summary ?? (unlock ? "★ " + unlock[1] : effect(rank));
  const sparks = popup.querySelector(".sparks");
  sparks.replaceChildren();
  if (
    !document.body.classList.contains("calm") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    for (let i = 0; i < 12 + Math.min(rank, 5) * 4; i++) {
      const spark = document.createElement("b");
      const a = i * 2.4,
        r = 68 + (i % 5) * 11;
      spark.style.setProperty("--x", Math.cos(a) * r + "px");
      spark.style.setProperty("--y", Math.sin(a) * r - (axe ? 0 : 42) + "px");
      spark.style.animationDelay = 180 + (i % 5) * 40 + "ms";
      sparks.append(spark);
    }
  }
  popup.showPopover();
  clearTimeout(clearPopup);
  clearPopup = setTimeout(() => popup.hidePopover(), 1500);
}
export const upgradeKeys = Object.keys(upgrades);
export function equipment(state, onPurchase) {
  const max = document.getElementById("max");
  const quickMax = document.getElementById("quick-max");
  quickMax.onclick = max.onclick = () => {
    const { ranks } = maxPlan(state);
    if (!ranks.length) return;
    for (const name of ranks) purchase(state, name);
    onPurchase();
    celebrate(
      ranks.includes("speed") ? "speed" : ranks[0],
      ranks.length,
      axeCount(state.axe, state.orders) + " axes · " + ride(state.speed),
    );
  };
  const controls = Object.entries(upgrades).map(([name, { title, effect }]) => {
    const menu = document.getElementById(name);
    const quick = document.getElementById("quick-" + name);
    menu.innerHTML =
      '<svg aria-hidden="true"><use href="#' +
      name +
      '-icon"/></svg><span><b></b><small></small></span><strong></strong>';
    const key = String(upgradeKeys.indexOf(name) + 1);
    menu.setAttribute("aria-keyshortcuts", key);
    const badge = document.createElement("kbd");
    badge.textContent = key;
    menu.prepend(badge);
    function buy() {
      if (!purchase(state, name)) return;
      onPurchase();
      celebrate(name, state[name]);
    }
    menu.onclick = buy;
    if (quick) quick.onclick = buy;
    return () => {
      const rank = state[name],
        price = priceFor(name, rank);
      const label = title + " · " + effect(rank + 1) + " · " + price + " coins";
      menu.setAttribute("aria-label", label);
      menu.querySelector("b").textContent = title + " " + rank;
      menu.querySelector("small").textContent = effect(rank + 1);
      menu.querySelector("strong").textContent = price;
      menu.disabled = price > state.coins;
      if (quick) {
        quick.title = label;
        quick.setAttribute("aria-label", label);
        quick.querySelector("small").textContent =
          price >= 10000 ? Math.ceil(price / 1000) + "k" : price;
        quick.disabled = menu.disabled;
      }
    };
  });
  let coins;
  return () => {
    if (coins === state.coins) return;
    coins = state.coins;
    for (const update of controls) update();
    const { ranks, cost } = maxPlan(state);
    quickMax.disabled = max.disabled = !ranks.length;
    max.textContent = ranks.length
      ? "Max · Buy " +
        ranks.length +
        (ranks.length === 1 ? " rank" : " ranks") +
        " for " +
        cost +
        " coins"
      : "Max · Earn more coins";
    quickMax.querySelector("span").textContent = "+" + ranks.length;
    quickMax.querySelector("small").textContent = cost;
    quickMax.setAttribute("aria-label", max.textContent);
    quickMax.title = max.title =
      "Cheapest first · " +
      Object.entries(upgrades)
        .flatMap(([name, item]) => {
          const n = ranks.filter((r) => r === name).length;
          return n ? [item.title + " +" + n] : [];
        })
        .join(" · ");
  };
}
