// Draws counts and labels under each post.
import { ACTION_BAR, POST_ELEMENT } from "./selectors.js";

// Highest first. A post gets the first label whose minimum percentage it reaches.
const LABELS = [
  { name: "High", min: 3 },
  { name: "Average", min: 1 },
  { name: "Low", min: 0 },
];

const shortNumber = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const fullNumber = new Intl.NumberFormat("en");

// Turns counts into the words we show, or null if there is nothing useful to say.
export function describe(counts) {
  if (!counts?.views) return null;

  const engagements = counts.likes + counts.reposts + counts.replies + counts.bookmarks;
  // Round before picking the label, so "3%" is never called Average.
  const percent = Math.round((engagements / counts.views) * 1000) / 10;
  const { name } = LABELS.find(({ min }) => percent >= min);

  return {
    rate: percent === 0 && engagements > 0 ? "<0.1%" : `${percent}%`,
    label: name,
    views: shortNumber.format(counts.views),
    explanation:
      `${fullNumber.format(engagements)} likes, reposts, replies and bookmarks` +
      ` ÷ ${fullNumber.format(counts.views)} views`,
  };
}

// Post box -> the line we added to it.
const lines = new WeakMap();

// Adds, updates or removes the line under one post.
export function draw(element, counts) {
  const info = describe(counts);
  let line = lines.get(element);

  if (!info) {
    line?.remove();
    return;
  }

  if (!line) {
    line = createLine();
    lines.set(element, line);
  }
  // Only touch the page when something is different. Our own changes also wake up
  // watchScreen, so redrawing every time would never stop.
  if (line.title !== info.explanation) fillLine(line, info);
  if (!element.contains(line)) placeLine(element, line);
}

function createLine() {
  const line = document.createElement("div");
  line.className = "tweetiq-summary";
  line.dir = "ltr";
  return line;
}

function fillLine(line, { rate, label, views, explanation }) {
  const brand = document.createElement("span");
  brand.className = "tweetiq-brand";
  brand.textContent = "TweetIQ";

  const metric = document.createElement("span");
  metric.textContent = `${rate} engagement`;

  const level = document.createElement("span");
  level.className = "tweetiq-level";
  level.dataset.level = label;
  level.textContent = label;

  const audience = document.createElement("span");
  audience.textContent = `${views} views`;
  line.replaceChildren(brand, metric, level, audience);
  line.title = explanation;
}

function placeLine(element, line) {
  // A post can hold other groups, such as video controls. The buttons are the last one.
  const bar = [...element.querySelectorAll(ACTION_BAR)]
    .filter((group) => group.closest(POST_ELEMENT) === element)
    .at(-1);
  if (bar) bar.after(line);
  else element.append(line);
}
