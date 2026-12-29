// In-memory map of post ID -> counts, with a size cap.

export function createStore(maxPosts = 5000) {
  const posts = new Map();

  return {
    save(newPosts) {
      for (const post of newPosts) {
        const merged = { ...posts.get(post.id) };
        for (const [name, value] of Object.entries(post)) {
          // null means X left the count out this time, so keep the one we have.
          merged[name] = value ?? merged[name] ?? null;
        }
        // A Map remembers insertion order. Deleting first moves this post to the newest end.
        posts.delete(post.id);
        posts.set(post.id, merged);
        if (posts.size > maxPosts) posts.delete(posts.keys().next().value);
      }
    },
    get(id) {
      return posts.get(id);
    },
  };
}
