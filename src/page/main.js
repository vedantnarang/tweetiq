// Entry point. Runs inside X's page at document_start and wires the modules below together.
import { draw } from "./drawer.js";
import { findPostsOnScreen, watchScreen } from "./matcher.js";
import { startReading } from "./reader.js";
import { createStore } from "./store.js";
import { DEFAULTS, SETTINGS_EVENT } from "../shared/settings.js";

const store = createStore();
let settings = DEFAULTS;

function update() {
  for (const { element, id } of findPostsOnScreen()) {
    // Without counts, draw() removes the line, which is what we want when switched off.
    draw(element, settings.enabled ? store.get(id) : undefined);
  }
}

// Counts can arrive before or after their post is drawn, so update in both cases.
startReading((posts) => {
  store.save(posts);
  update();
});
watchScreen(update);

// Sent by the bridge when the page opens and whenever the popup's switch changes.
document.addEventListener(SETTINGS_EVENT, (event) => {
  settings = JSON.parse(event.detail);
  update();
});
