const preferredDark = window.matchMedia("(prefers-color-scheme: dark)");
const determineThemeSetting = () => document.documentElement.dataset.themeSetting || "system";
const determineComputedTheme = () => {
  const setting = determineThemeSetting();
  return setting === "system" ? (preferredDark.matches ? "dark" : "light") : setting;
};

const nextTheme = { system: "light", light: "dark", dark: "system" };
const themeControl = document.getElementById("light-toggle");
function applyTheme() {
  const theme = determineComputedTheme();
  document.documentElement.dataset.theme = theme;
  if (themeControl) {
    const setting = determineThemeSetting();
    const label = `Theme: ${setting}. Switch to ${nextTheme[setting]}`;
    themeControl.title = label;
    themeControl.setAttribute("aria-label", label);
  }
  document.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

function setThemeSetting(setting) {
  document.documentElement.dataset.themeSetting = setting;
  try {
    localStorage.setItem("theme", setting);
  } catch {
    // Storage can be blocked in a private window. The current page still works.
  }
  applyTheme();
}

themeControl?.addEventListener("click", () => setThemeSetting(nextTheme[determineThemeSetting()]));
preferredDark.addEventListener("change", () => {
  if (determineThemeSetting() === "system") applyTheme();
});
applyTheme();
