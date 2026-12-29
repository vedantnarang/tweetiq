// Entry point. Runs inside X's page at document_start and wires the modules below together.
import { startReading } from "./reader.js";

// Temporary: print what the reader finds. In step 2 the posts go to the store instead.
startReading((posts) => {
  console.log(`[TweetIQ] read ${posts.length} posts`);
  console.table(posts);
});
