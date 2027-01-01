// Toolbar popup: reads and saves settings.
import { DEFAULTS } from "../shared/settings.js";

const enabled = document.querySelector("#enabled");

chrome.storage.local.get(DEFAULTS).then((settings) => {
  enabled.checked = settings.enabled;
});

enabled.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: enabled.checked });
});
