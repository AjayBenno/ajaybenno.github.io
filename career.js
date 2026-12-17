const jobs = [
  [
    "Aaru",
    "Oct 2026 – Present",
    "Member of Technical Staff",
    "aaru",
    "Platform",
    2026.75,
    2027,
  ],
  [
    "Pace",
    "Jun – Oct 2026",
    "Member of Technical Staff",
    "computer",
    "Engineering",
    2026.42,
    2026.75,
  ],
  [
    "Assembled",
    "2024 – 2026",
    "Senior Software Engineer",
    "calendar",
    "Infrastructure",
    2024,
    2026,
  ],
  [
    "Yext",
    "Aug 2019 – May 2024",
    [
      ["Engineering Manager", "Aug 2023 – May 2024"],
      ["Senior Software Engineer", "May – Aug 2023"],
      ["Software Engineer", "Aug 2019 – May 2023"],
    ],
    "store",
    "Analytics",
    2019.58,
    2024.42,
  ],
  [
    "Carnegie Mellon",
    "Class of 2019",
    [
      ["B.S. in Electrical and Computer Engineering", "May 2019"],
      ["Teaching Assistant", "Aug – Dec 2018"],
      ["Undergraduate Researcher", "Dec 2017 – May 2018"],
    ],
    "database",
    "Academia",
    2017.92,
    2019.42,
  ],
].map(([company, date, title, scene, area, start, end]) => ({
  company,
  date,
  title,
  scene,
  area,
  start,
  end,
}));

const brands = ["aaru", "pace", "assembled", "yext", "cmu"];
const intro = document.querySelector("#intro");
const party = document.querySelector("#party");
const roster = document.querySelector("#roster");
const detail = document.querySelector("#detail");
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");
const years = document.querySelector("#years");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pad = (n) => String(n).padStart(2, "0");
let current = -1;
const cards = jobs.map(({ company, title, date, area }, i) => {
  const brand = brands[i];
  const tab = document.createElement("button");
  tab.dataset.brand = brand;
  tab.innerHTML = `<canvas width="160" height="104" aria-hidden="true"></canvas><span>${brand === "cmu" ? "CMU" : company}<small>${date}</small></span><b>${pad(i + 1)}</b>`;
  tab.onclick = () => select(i);
  roster.append(tab);
  const card = document.createElement("article");
  card.dataset.brand = brand;
  card.innerHTML = `<div class="art"><canvas width="160" height="104" aria-hidden="true"></canvas>
    <span>№ ${pad(i + 1)}</span><span>${area}</span></div>
    <div class="record"><h3><img src="marks/${brand}.svg" alt="${brand === "yext" ? "" : company}">${brand === "yext" ? company : ""}</h3>
    <div class="roles">${(Array.isArray(title) ? title : [[title, date]]).map(([role, dates]) => `<div>${role}<small>${dates}</small></div>`).join("")}</div></div>`;
  return {
    card,
    tab,
    icon: tab.querySelector("canvas"),
    art: card.querySelector("canvas"),
  };
});
for (let year = 2026; year >= 2017; year--) {
  const button = document.createElement("button");
  button.textContent = year;
  button.dataset.short = "’" + String(year).slice(-2);
  button.onclick = () =>
    select(jobs.findIndex((job) => Math.floor(job.start) <= year));
  years.append(button);
}
function select(index) {
  if (index < -1 || index >= jobs.length) return;
  current = index;
  const open = index >= 0;
  document.body.classList.toggle("open", open);
  intro.inert = open;
  party.inert = !open;
  if (!open) return;
  const job = jobs[index];
  cards.forEach(({ tab }, i) => tab.setAttribute("aria-pressed", i === index));
  for (const button of years.children) {
    const year = Number(button.textContent);
    button.setAttribute(
      "aria-current",
      year >= Math.floor(job.start) && year < job.end,
    );
  }
  detail.replaceChildren(cards[index].card);
  prev.disabled = index === 0;
  next.disabled = index === jobs.length - 1;
  paintParty(reduced.matches ? 0 : performance.now() / 1000);
}
document.querySelector("#start").onclick = () => select(0);
document.querySelector("#home").onclick = document.querySelector(
  "#back",
).onclick = () => select(-1);
prev.onclick = () => select(current - 1);
next.onclick = () => select(current + 1);
window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if ((e.key === "Enter" || e.key === " ") && e.target.closest("button, a"))
    return;
  const index = {
    ArrowDown: current + 1,
    ArrowUp: current - 1,
    ArrowRight: current + 1,
    ArrowLeft: current - 1,
    Home: -1,
    Escape: -1,
    End: jobs.length - 1,
    " ": current + 1,
    Enter: 0,
    PageDown: current + 1,
    PageUp: current - 1,
  }[e.key];
  if (Number.isInteger(index)) {
    e.preventDefault();
    select(index);
  }
});
let wheel = 0,
  lastInput = 0,
  lastStep = -1000;
window.addEventListener("wheel", (event) => {
  if (event.ctrlKey) return;
  const now = performance.now();
  const delta =
    Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;
  const gap = now - lastInput;
  lastInput = now;
  if (gap > 135 || wheel * delta < 0) wheel = 0;
  if (gap < 135 && now - lastStep < 520) return;
  wheel += delta * (event.deltaMode ? 32 : 1);
  if (Math.abs(wheel) > 30) {
    select(current + Math.sign(wheel));
    lastStep = now;
    wheel = 0;
  }
});
let touch;
window.addEventListener("pointerdown", (e) => {
  if (e.isPrimary) touch = { x: e.clientX, y: e.clientY };
});
window.addEventListener("pointercancel", () => (touch = null));
window.addEventListener("pointerup", (e) => {
  if (!touch || !e.isPrimary) return;
  const dx = touch.x - e.clientX,
    dy = touch.y - e.clientY;
  const distance = Math.abs(dy) > Math.abs(dx) ? dy : dx;
  touch = null;
  if (Math.abs(distance) > 42) {
    select(current + Math.sign(distance));
    window.addEventListener("click", (e) => e.stopImmediatePropagation(), {
      capture: true,
      once: true,
      signal: AbortSignal.timeout(240),
    });
  }
});
function paintParty(t) {
  cards.forEach(({ icon }, i) => drawHabitat(icon, i, t, true));
  if (current >= 0) drawHabitat(cards[current].art, current, t);
}
let previous = -1000;
function paint(now) {
  if (!reduced.matches) {
    const time = now / 1000;
    const changing = advanceTime(now);
    const idleFrame = now - previous > 48;
    if (changing || (current < 0 && idleFrame)) drawWorld(time);
    if (idleFrame) {
      if (current >= 0) paintParty(time);
      previous = now;
    }
  }
  requestAnimationFrame(paint);
}
function refresh() {
  prepareWorld();
  drawWorld(0);
  paintParty(0);
}
function updateLighting() {
  changeTime(performance.now(), reduced.matches);
  if (reduced.matches) drawWorld(0);
}
reduced.addEventListener("change", () => {
  updateLighting();
  refresh();
});
window.addEventListener("resize", refresh);
window.addEventListener("themechange", updateLighting);
refresh();
requestAnimationFrame(paint);
