export const scales = [85, 100, 115, 130, 150];
export const displayKey = "geh-display-v1";
const themes = ["system", "light", "dark"];
export const reducedTransparencyQuery = "(prefers-reduced-transparency: reduce)";

export function normalizeDisplay(value) {
  return {
    theme: themes.includes(value?.theme) ? value.theme : "system",
    scale: scales.includes(value?.scale) ? value.scale : 100
  };
}

export function readDisplay() {
  try {
    const saved = JSON.parse(localStorage.getItem(displayKey));
    const preferences = normalizeDisplay(saved);
    if (saved?.glass !== undefined) saveDisplay(preferences);
    return preferences;
  }
  catch { return normalizeDisplay(null); }
}

export function saveDisplay(preferences) {
  try { localStorage.setItem(displayKey, JSON.stringify(preferences)); } catch { /* Session settings still apply. */ }
}

export function applyDisplay(preferences) {
  const dark = preferences.theme === "system"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches : preferences.theme === "dark";
  const root = document.documentElement;
  const reduceTransparency = window.matchMedia(reducedTransparencyQuery).matches;
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.glass = reduceTransparency ? "off" : "clear";
  if (reduceTransparency) root.dataset.glisseRefraction = "off";
  else delete root.dataset.glisseRefraction;
  root.classList.toggle("dark", dark);
  root.style.fontSize = preferences.scale + "%";
  root.style.setProperty("--type-scale", String(preferences.scale / 100));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#15201c" : "#f6f8f4");
}
