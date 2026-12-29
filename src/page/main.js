// Entry point. Runs inside X's page at document_start and wires the modules below together.
import { findPostsOnScreen, watchScreen } from "./matcher.js";
import { startReading } from "./reader.js";
import { createStore } from "./store.js";

const store = createStore();

// Counts can arrive before or after their post is drawn, so check again in both cases.
startReading((posts) => {
  store.save(posts);
  update();
});
watchScreen(update);

// Temporary: print the matches. In step 3 the drawer shows them under each post instead.
let lastPrinted = "";
function update() {
  const rows = findPostsOnScreen().map(({ element, id }) => ({
    text: element.textContent.slice(0, 40),
    ...(store.get(id) ?? { id, views: "no counts yet" }),
  }));
  const summary = rows.map((row) => `${row.id}:${row.views}`).join();
  if (summary === lastPrinted) return;
  lastPrinted = summary;
  const matched = rows.filter((row) => store.get(row.id)).length;
  console.log(`[TweetIQ] ${rows.length} posts on screen, ${matched} matched`);
  console.table(rows);
}
