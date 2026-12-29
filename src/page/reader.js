// Reads X's own fetch/XHR responses and picks out post IDs and their counts.
import {
  API_PATH,
  COUNT_FIELDS,
  COUNT_GROUPS,
  POST_ID,
  VIEWS_FIELD,
  VIEWS_GROUP,
} from "./selectors.js";

// Calls onPosts with a list of posts each time X loads some.
export function startReading(onPosts) {
  const report = (data) => {
    const posts = findPosts(typeof data === "string" ? parseJson(data) : data);
    if (posts.length > 0) onPosts(posts);
  };
  watchFetch(report);
  watchXhr(report);
}

// Browsers have two ways to request data, fetch and XMLHttpRequest (XHR). We replace each with
// a version that makes the same request, hands X the same result, and also looks at the reply.
function watchFetch(report) {
  const originalFetch = window.fetch;
  window.fetch = function (...args) {
    const request = originalFetch.apply(this, args);
    request.then(
      async (response) => {
        if (!response.url.includes(API_PATH)) return;
        // A response can only be read once, so read a copy and leave the original for X.
        const text = await response.clone().text().catch(() => "");
        report(text);
      },
      () => {}, // The request failed. X gets the same error and handles it.
    );
    return request;
  };
}

function watchXhr(report) {
  const xhr = window.XMLHttpRequest.prototype;
  const originalSend = xhr.send;
  xhr.send = function (...args) {
    const onLoad = () => {
      if (this.responseURL.includes(API_PATH)) report(this.response);
    };
    this.addEventListener("load", onLoad, { once: true });
    return originalSend.apply(this, args);
  };
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// Searches every level of a response, so it keeps working if X moves posts around inside it.
export function findPosts(data, posts = []) {
  if (data === null || typeof data !== "object") return posts;

  const post = toPost(data);
  if (post) posts.push(post);

  for (const child of Object.values(data)) findPosts(child, posts);
  return posts;
}

// Turns one of X's objects into our own shape, or returns null if it isn't a post.
function toPost(object) {
  const id = object[POST_ID];
  // User profiles also have an ID and a "legacy" group, but no like count.
  const counts = COUNT_GROUPS.map((name) => object[name]).find(
    (group) => group?.[COUNT_FIELDS.likes] !== undefined,
  );
  if (!id || !counts) return null;

  return {
    id,
    views: toCount(object[VIEWS_GROUP]?.[VIEWS_FIELD]),
    likes: toCount(counts[COUNT_FIELDS.likes]),
    reposts: toCount(counts[COUNT_FIELDS.reposts]),
    replies: toCount(counts[COUNT_FIELDS.replies]),
    bookmarks: toCount(counts[COUNT_FIELDS.bookmarks]),
  };
}

// X sends views as text ("12000"). null means "not sent", which is different from 0.
function toCount(value) {
  return value === undefined || value === null ? null : Number(value);
}
