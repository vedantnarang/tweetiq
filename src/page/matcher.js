// Works out which post ID belongs to each post on screen.
import { POST_ELEMENT, POST_LINKS } from "./selectors.js";

// Returns [{ element, id }] for every post currently on the page.
export function findPostsOnScreen() {
  const found = [];
  for (const element of document.querySelectorAll(POST_ELEMENT)) {
    const id = findPostId(element);
    if (id) found.push({ element, id });
  }
  return found;
}

// X adds and removes posts as you scroll. Calls onChange after the page changes, at most once
// per frame, because X can make hundreds of small changes at a time.
export function watchScreen(onChange) {
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      onChange();
    });
  });
  observer.observe(document, { childList: true, subtree: true });
}

// Post box -> the link we found in it. A WeakMap drops entries once X removes the box.
const knownLinks = new WeakMap();

function findPostId(element) {
  let link = knownLinks.get(element);
  // Search only if this box is new to us, or X has replaced the link inside it.
  if (!link || !element.contains(link)) {
    link = findPostLink(element);
    if (!link) return null;
    knownLinks.set(element, link);
  }
  // Read the address every time, because X can reuse a box and its link for another post.
  return idFromLink(link.getAttribute("href"));
}

function findPostLink(element) {
  for (const selector of POST_LINKS) {
    for (const link of element.querySelectorAll(selector)) {
      // Skip links that belong to another post nested inside this one, such as a quote.
      if (link.closest(POST_ELEMENT) === element) return link;
    }
  }
  return null;
}

// "/someone/status/123/analytics" -> "123"
export function idFromLink(href) {
  return href.match(/\/status\/(\d+)/)?.[1] ?? null;
}
