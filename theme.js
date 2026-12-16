const preference = matchMedia("(prefers-color-scheme: dark)");
let choice;
try {
  choice = localStorage.getItem("theme");
} catch {}
function applyTheme() {
  const theme = choice || (preference.matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  document
    .getElementById("theme")
    ?.setAttribute("aria-pressed", theme === "dark");
  window.dispatchEvent(new Event("themechange"));
}
applyTheme();
preference.addEventListener("change", applyTheme);
document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  document.getElementById("theme").onclick = () => {
    choice =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme();
    try {
      localStorage.setItem("theme", choice);
    } catch {}
  };
});
