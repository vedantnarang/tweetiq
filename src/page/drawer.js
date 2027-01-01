// Draws counts and labels under each post.
import { ACTION_BAR, POST_ELEMENT } from "./selectors.js";

// Highest first. A post gets the first label whose minimum percentage it reaches.
const LABELS = [
  { name: "High", min: 3, color: "rgb(0, 150, 100)" },
  { name: "Average", min: 1, color: "inherit" },
  { name: "Low", min: 0, color: "inherit" },
];

const shortNumber = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const fullNumber = new Intl.NumberFormat("en");

// Turns counts into the words we show, or null if there is nothing useful to say.
export function describe(counts) {
  if (!counts?.views) return null;

  const engagements = counts.likes + counts.reposts + counts.replies + counts.bookmarks;
  // Round before picking the label, so "3%" is never called Average.
  const percent = Math.round((engagements / counts.views) * 1000) / 10;
  const { name, color } = LABELS.find(({ min }) => percent >= min);

  return {
    rate: percent === 0 && engagements > 0 ? "<0.1%" : `${percent}%`,
    label: name,
    color,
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
  line.style.cssText =
    "margin-top: 8px; color: rgb(113, 118, 123); font: 13px/16px TwitterChirp, system-ui, sans-serif;";
  return line;
}

function fillLine(line, { rate, label, color, views, explanation }) {
  const labelText = document.createElement("span");
  labelText.textContent = label;
  labelText.style.color = color;
  line.replaceChildren(`${rate} engagement · `, labelText, ` · ${views} views`);
  line.title = explanation; // Shown when you hover over the line.
}

function placeLine(element, line) {
  // A post can hold other groups, such as video controls. The buttons are the last one.
  const bar = [...element.querySelectorAll(ACTION_BAR)]
    .filter((group) => group.closest(POST_ELEMENT) === element)
    .at(-1);
  if (bar) bar.after(line);
  else element.append(line);
}
