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
const deck = document.querySelector("#deck");
const tabs = document.querySelector("#tabs");
const years = document.querySelector("#years");
const tenure = document.querySelector("#tenure");
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");
const count = document.querySelector("#count");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const last = jobs.length - 1;
const clamp = (value) => Math.max(0, Math.min(value, last));
const number = (value) => String(value).padStart(2, "0");
const cards = jobs.map(({ company, date, title, area }, index) => {
  const card = document.createElement("article");
  const brand = brands[index];
  card.dataset.brand = brand;
  card.innerHTML = `<div class="info">
    <div class="date">${index === 0 ? "<b></b>" : ""}${date}</div>
    <h2><img src="marks/${brand}.svg" alt="${brand === "yext" ? "" : company}">${brand === "yext" ? company : ""}</h2>
    ${Array.isArray(title) ? `<div class="roles">${title.map(([role, dates]) => `<h3>${role}<span>${dates}</span></h3>`).join("")}</div>` : `<h3>${title}</h3>`}</div>
    <canvas class="scene" width="840" height="560" aria-hidden="true"></canvas>
    <div class="folio"><span>${area}</span><span>Ajay Benno</span></div>`;
  card.canvas = card.querySelector("canvas");
  return card;
});
jobs.forEach(({ company }, i) => {
  const tab = document.createElement("button");
  tab.textContent = company === "Carnegie Mellon" ? "CMU" : company;
  tab.dataset.brand = brands[i];
  tab.onclick = () => go(i);
  tabs.append(tab);
});
const yearButtons = Array.from({ length: 10 }, (_, i) => {
  const year = 2026 - i;
  const button = document.createElement("button");
  button.textContent = year;
  button.dataset.short = "’" + String(year).slice(-2);
  button.setAttribute("aria-label", String(year));
  button.onclick = () =>
    go(jobs.findIndex((job) => Math.floor(job.start) <= year));
  years.append(button);
  return button;
});
let origin = 0;
let position = 0,
  target = 0,
  current = -1;
let frame, previousTime, drag, settle;
function render(value) {
  position = value;
  const front = Math.floor(value);
  const under = Math.min(front + 1, last);
  const progress = value - front;
  const active = Math.round(value);
  if (current !== active) {
    current = active;
    count.textContent = number(active + 1) + " / " + number(jobs.length);
    prev.disabled = active === 0;
    next.disabled = active === last;
    jobs.forEach((_, i) =>
      tabs.children[i].setAttribute("aria-pressed", i === active),
    );
    yearButtons.forEach((button) =>
      button.setAttribute(
        "aria-current",
        Number(button.textContent) === Math.floor(jobs[active].start),
      ),
    );
    cards.forEach((card, i) => card.setAttribute("aria-hidden", i !== active));
  }
  if (deck.lastElementChild !== cards[front]) {
    deck.replaceChildren(cards[front]);
    if (front !== under) deck.prepend(cards[under]);
    drawScene(
      cards[front].canvas,
      jobs[front].scene,
      reduced.matches ? 0 : performance.now() / 1000,
    );
    if (front !== under)
      drawScene(
        cards[under].canvas,
        jobs[under].scene,
        reduced.matches ? 0 : performance.now() / 1000,
      );
  }
  const angle = 90 * Math.pow(progress, 0.74);
  cards[front].style.zIndex = 1;
  cards[front].style.transform = `rotateX(${-angle}deg)`;
  cards[front].style.setProperty("--shade", progress * 0.48);
  if (front !== under) {
    cards[under].style.zIndex = 0;
    cards[under].style.transform = "translateZ(0)";
    cards[under].style.setProperty("--shade", 0.24 * (1 - progress));
  }
  const marker = (key) =>
    10 *
    (2027 - jobs[front][key] * (1 - progress) - jobs[under][key] * progress);
  tenure.style.left = marker("end") + "%";
  tenure.style.width = marker("start") - marker("end") + "%";
}
function animate(time) {
  const dt = Math.max(1, Math.min(40, time - previousTime));
  previousTime = time;
  const diff = target - position;
  if (Math.abs(diff) < 0.002) {
    render(target);
    frame = null;
    return;
  }
  const speed = drag || settle ? 40 : 92;
  render(
    position +
      Math.sign(diff) *
        Math.min(Math.abs(diff) * (1 - Math.exp(-dt / speed)), dt / 165),
  );
  frame = requestAnimationFrame(animate);
}
function move(value) {
  target = clamp(value);
  if (reduced.matches) {
    cancelAnimationFrame(frame);
    frame = null;
    render(Math.round(target));
  } else if (!frame) {
    previousTime = performance.now();
    frame = requestAnimationFrame(animate);
  }
}
function go(index) {
  clearTimeout(settle);
  settle = null;
  origin = clamp(Math.round(index));
  move(index);
}
function snap() {
  const nearest = Math.round(target);
  const distance = target - origin;
  go(
    Math.abs(distance) > 0.24 && nearest === origin
      ? origin + Math.sign(distance)
      : nearest,
  );
}
let paintFrame;
function paint(time) {
  const first = Math.floor(position);
  for (let i = first; i <= Math.ceil(position); i++)
    drawScene(
      cards[i].canvas,
      jobs[i].scene,
      reduced.matches ? 0 : time / 1000,
    );
  if (!reduced.matches) paintFrame = requestAnimationFrame(paint);
}
reduced.addEventListener("change", () => {
  cancelAnimationFrame(paintFrame);
  move(target);
  paint(performance.now());
});
window.addEventListener("themechange", () => {
  if (reduced.matches) paint(0);
});
paint(0);
render(0);
prev.onclick = () => go(Math.round(target) - 1);
next.onclick = () => go(Math.round(target) + 1);
window.addEventListener("keydown", (event) => {
  if (event.metaKey || event.altKey || event.ctrlKey || drag) return;
  const index = Math.round(target);
  const action = {
    ArrowDown: index + 1,
    ArrowRight: index + 1,
    ArrowUp: index - 1,
    ArrowLeft: index - 1,
    Home: 0,
    End: last,
  }[event.key];
  if (action !== undefined) {
    event.preventDefault();
    go(action);
  }
});
window.addEventListener(
  "wheel",
  (event) => {
    if (
      event.ctrlKey ||
      drag ||
      (document.body.scrollHeight > innerHeight &&
        !event.target.closest("section"))
    )
      return;
    const delta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    clearTimeout(settle);
    settle = setTimeout(snap, 145);
    const scale = event.deltaMode === 1 ? 30 : event.deltaMode === 2 ? 300 : 1;
    move(
      target + Math.sign(delta) * Math.min(1, (Math.abs(delta) * scale) / 300),
    );
  },
  { passive: false },
);
deck.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  deck.setPointerCapture(event.pointerId);
  go(position);
  drag = { x: event.clientX, y: event.clientY, from: position };
};
deck.onpointermove = (event) => {
  if (!drag || !event.isPrimary) return;
  const dx = drag.x - event.clientX,
    dy = event.clientY - drag.y;
  if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 5)
    drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
  if (!drag.axis) return;
  const distance = drag.axis === "x" ? dx : dy;
  move(drag.from + distance / (deck.clientHeight * 0.83));
};
deck.onlostpointercapture = () => {
  drag = null;
  snap();
};
