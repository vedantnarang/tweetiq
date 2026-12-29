import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";
import { findPosts, startReading } from "../src/page/reader.js";

// Hand-written samples, cut down to the fields that matter. Not recorded from X.
const oldLayoutPost = {
  __typename: "Tweet",
  rest_id: "111",
  views: { count: "12000", state: "EnabledWithCount" },
  legacy: { favorite_count: 400, retweet_count: 50, reply_count: 30, bookmark_count: 20 },
};

const newLayoutPost = {
  rest_id: "222",
  views: { count: "900" },
  details: { full_text: "hello" },
  counts: { favorite_count: 9, retweet_count: 3, reply_count: 2, bookmark_count: 1 },
};

test("reads counts from the old X layout", () => {
  assert.deepEqual(findPosts(oldLayoutPost), [
    { id: "111", views: 12000, likes: 400, reposts: 50, replies: 30, bookmarks: 20 },
  ]);
});

test("reads counts from the new X layout", () => {
  assert.deepEqual(findPosts(newLayoutPost), [
    { id: "222", views: 900, likes: 9, reposts: 3, replies: 2, bookmarks: 1 },
  ]);
});

test("finds posts however deeply they are nested, including quoted posts", () => {
  const timeline = {
    data: {
      home: {
        entries: [
          { content: { result: { ...oldLayoutPost, quoted_status_result: { result: newLayoutPost } } } },
          { content: { result: { __typename: "TweetWithVisibilityResults", tweet: { ...oldLayoutPost, rest_id: "333" } } } },
        ],
      },
    },
  };
  assert.deepEqual(findPosts(timeline).map((post) => post.id), ["111", "222", "333"]);
});

test("ignores user profiles, which also have an ID and a legacy group", () => {
  const user = { rest_id: "999", legacy: { favourites_count: 5, followers_count: 10 } };
  assert.deepEqual(findPosts(user), []);
});

test("uses null, not 0, when X does not send a count", () => {
  const post = { rest_id: "444", views: { state: "Enabled" }, legacy: { favorite_count: 1 } };
  assert.deepEqual(findPosts(post), [
    { id: "444", views: null, likes: 1, reposts: null, replies: null, bookmarks: null },
  ]);
});

// Listening to requests: a local server plays the part of X.
const nodeFetch = globalThis.fetch;
let server;
let baseUrl;

before(async () => {
  server = createServer((request, response) => {
    response.end(request.url.includes("broken") ? "not json" : JSON.stringify(newLayoutPost));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

// Node has no XMLHttpRequest, so this stands in for the few parts the reader uses.
class FakeXhr extends EventTarget {
  send() {
    this.dispatchEvent(new Event("load"));
  }
}

beforeEach(() => {
  class XMLHttpRequest extends FakeXhr {}
  XMLHttpRequest.prototype.send = FakeXhr.prototype.send;
  globalThis.window = { fetch: nodeFetch, XMLHttpRequest };
});

function sendXhr(responseURL, response) {
  const xhr = new window.XMLHttpRequest();
  Object.assign(xhr, { responseURL, response });
  xhr.send();
}

test("fetch: reports posts and still lets X read the response", async () => {
  const found = new Promise((resolve) => startReading(resolve));
  const response = await window.fetch(`${baseUrl}/graphql/abc/HomeTimeline`);
  assert.deepEqual(await response.json(), newLayoutPost);
  assert.deepEqual((await found).map((post) => post.id), ["222"]);
});

test("fetch: skips other addresses and replies that aren't JSON", async () => {
  const batches = [];
  startReading((posts) => batches.push(posts));
  await window.fetch(`${baseUrl}/images/abc`);
  const broken = await window.fetch(`${baseUrl}/graphql/broken`);
  assert.equal(await broken.text(), "not json");
  // This one is reported last, so by then the two above have been dealt with.
  await window.fetch(`${baseUrl}/graphql/abc/HomeTimeline`).then((response) => response.text());
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(batches.length, 1);
});

test("fetch: X still sees its own failed requests", async () => {
  startReading(() => {});
  await assert.rejects(window.fetch("http://127.0.0.1:1/graphql/abc"));
});

test("XHR: reports posts from text and JSON responses", () => {
  const ids = [];
  startReading((posts) => ids.push(...posts.map((post) => post.id)));
  sendXhr("https://x.com/i/api/graphql/abc/HomeTimeline", JSON.stringify(oldLayoutPost));
  sendXhr("https://x.com/i/api/graphql/abc/HomeTimeline", newLayoutPost);
  assert.deepEqual(ids, ["111", "222"]);
});

test("XHR: skips other addresses and responses without posts", () => {
  const batches = [];
  startReading((posts) => batches.push(posts));
  sendXhr("https://x.com/i/api/1.1/settings", JSON.stringify(oldLayoutPost));
  sendXhr("https://x.com/i/api/graphql/abc/Viewer", "{}");
  assert.deepEqual(batches, []);
});
