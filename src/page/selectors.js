// Every X-specific selector and field name. Keep them here only: these break most often.

// Appears in the address of every X request that returns posts:
//   old layout: https://x.com/i/api/graphql/...
//   new layout: https://api.x.com/graphql/...
export const API_PATH = "/graphql/";

export const POST_ID = "rest_id";

// Views sit in their own group: post.views.count
export const VIEWS_GROUP = "views";
export const VIEWS_FIELD = "count";

// The other counts share a group: post.counts in the new layout, post.legacy in the old one.
export const COUNT_GROUPS = ["counts", "legacy"];

// Our name -> X's name
export const COUNT_FIELDS = {
  likes: "favorite_count",
  reposts: "retweet_count",
  replies: "reply_count",
  bookmarks: "bookmark_count",
};

// The box around one post on screen.
export const POST_ELEMENT = "article";

// Links inside a post that contain its ID, best first.
export const POST_LINKS = [
  'a[id$="-time"][href*="/status/"]', // new layout: the post's time
  'a[href*="/status/"]:has(time)', // old layout: the post's time
  'a[href*="/status/"][href$="/analytics"]', // the view count, for posts that show no time
];

// The row of reply, repost and like buttons. Our line goes right below it.
export const ACTION_BAR = '[role="group"]';
