const songs = [
  ["Track 02", "track-02.mp3"],
  ["Neon Drift", "neon-drift.mp3"],
  ["Lantern Grove", "lantern-grove.mp3"],
  ["Polar Night", "polar-night.mp3"],
];
const button = document.getElementById("music");
const next = document.getElementById("next-song");
const title = document.getElementById("song");
const track = new Audio();
track.preload = "none";
let enabled = false,
  index = 0,
  failed = false;
try {
  enabled = localStorage.getItem("pinefall.music") === "on";
  const saved = songs.findIndex(
    ([, file]) => file === localStorage.getItem("pinefall.song"),
  );
  if (saved >= 0) index = saved;
} catch {}

function render() {
  button.textContent = failed
    ? "Retry music"
    : enabled
      ? "♫ Music on"
      : "♫ Music off";
  button.setAttribute("aria-pressed", String(enabled));
  title.textContent = index + 1 + "/" + songs.length + " · " + songs[index][0];
}
function remember() {
  try {
    localStorage.setItem("pinefall.music", enabled ? "on" : "off");
    localStorage.setItem("pinefall.song", songs[index][1]);
  } catch {}
}
function play() {
  if (!enabled || document.hidden || !track.paused) return;
  track.play().catch((error) => {
    if (error.name === "AbortError" || error.name === "NotAllowedError") return;
    failed = true;
    enabled = false;
    render();
  });
}
function select() {
  failed = false;
  track.src = new URL("./" + songs[index][1], import.meta.url).href;
  render();
}
function advance() {
  index = (index + 1) % songs.length;
  enabled = true;
  select();
  remember();
  play();
}
button.onclick = () => {
  if (failed) select();
  enabled = !enabled;
  if (enabled) play();
  else track.pause();
  render();
  remember();
};
next.onclick = advance;
track.onended = () => {
  if (enabled) advance();
};
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  if (e.code === "KeyN") {
    if (!e.repeat) advance();
    e.preventDefault();
  } else if (e.target !== button && e.target !== next) play();
});
window.addEventListener("pointerup", (e) => {
  if (!button.contains(e.target) && !next.contains(e.target)) play();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) track.pause();
  else play();
});
select();
