// Passes settings from chrome.storage to the page script, which cannot use chrome.* APIs.
import { DEFAULTS, SETTINGS_EVENT } from "../shared/settings.js";

async function sendSettings() {
  const settings = await chrome.storage.local.get(DEFAULTS);
  // The two scripts share the page but not their variables, so send the settings as text.
  document.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: JSON.stringify(settings) }));
}

sendSettings();
chrome.storage.local.onChanged.addListener(sendSettings);
