const selector = document.querySelector("#language");
const pageDefaults = {
  title: document.title,
  copy: Object.fromEntries([...document.querySelectorAll("[data-copy]")].map(node => [node.dataset.copy, node.textContent])),
  aria: Object.fromEntries([...document.querySelectorAll("[data-label]")].map(node => [node.dataset.label, node.getAttribute("aria-label")]))
};
const screenshots = {
  guide: document.querySelector("#hero-guide"),
  mock: document.querySelector("#hero-mock"),
  walkthrough: document.querySelector("#walk-image")
};
const buttons = [...document.querySelectorAll("[data-mode]")];
const url = new URL(window.location.href);
let language = "en-US";
let mode = "practice";

function preferredLanguage(tag) {
  const normalized = (tag || "").toLowerCase();
  if (normalized.startsWith("zh")) {
    return /hant|-(tw|hk|mo)(-|$)/.test(normalized) ? "zh-Hant" : "zh-Hans";
  }
  if (normalized.startsWith("ja")) return "ja";
  if (normalized.startsWith("ko")) return "ko";
  return "en-US";
}

function setScreenshot(image, type, alt) {
  const src = `assets/${language}-${type}.webp`;
  if (image.getAttribute("src") !== src) image.setAttribute("src", src);
  image.alt = alt;
}

function updateMode(nextMode) {
  mode = nextMode;
  const [title, description, ...pointsAndAlt] = translations[language].modes[mode];
  const alt = pointsAndAlt.pop();
  document.querySelector("#walk-title").textContent = title;
  document.querySelector("#walk-description").textContent = description;
  document.querySelector("#walk-list").replaceChildren(...pointsAndAlt.map(point => {
    const item = document.createElement("li");
    item.textContent = point;
    return item;
  }));
  setScreenshot(screenshots.walkthrough, mode, alt);
  for (const button of buttons) {
    const active = button.dataset.mode === mode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
}

function updateLanguage(nextLanguage) {
  language = Object.hasOwn(translations, nextLanguage) ? nextLanguage : "en-US";
  const locale = translations[language];
  document.documentElement.lang = language === "en-US" ? "en" : language;
  document.title = locale.title || pageDefaults.title;
  selector.value = language;
  for (const node of document.querySelectorAll("[data-copy]")) {
    const key = node.dataset.copy;
    node.textContent = locale.copy?.[key] || pageDefaults.copy[key];
  }
  for (const node of document.querySelectorAll("[data-label]")) {
    const key = node.dataset.label;
    node.setAttribute("aria-label", locale.aria?.[key] || pageDefaults.aria[key]);
  }
  setScreenshot(screenshots.guide, "guide", locale.modes.guide.at(-1));
  setScreenshot(screenshots.mock, "mock", locale.modes.mock.at(-1));
  updateMode(mode);
}

for (const button of buttons) button.addEventListener("click", () => updateMode(button.dataset.mode));
selector.addEventListener("change", () => {
  updateLanguage(selector.value);
  if (!/^https?:$/.test(window.location.protocol)) return;
  const next = new URL(window.location.href);
  next.searchParams.set("lang", language);
  window.history.replaceState(null, "", next);
});
updateLanguage(url.searchParams.get("lang") || preferredLanguage(navigator.language));
