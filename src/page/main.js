// Entry point. Runs inside X's page at document_start and wires the modules below together.
import { draw } from "./drawer.js";
import { findPostsOnScreen, watchScreen } from "./matcher.js";
import { startReading } from "./reader.js";
import { createStore } from "./store.js";

const store = createStore();

function update() {
  for (const { element, id } of findPostsOnScreen()) draw(element, store.get(id));
}

// Counts can arrive before or after their post is drawn, so update in both cases.
startReading((posts) => {
  store.save(posts);
  update();
});
watchScreen(update);
