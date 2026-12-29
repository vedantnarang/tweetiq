# TweetIQ

A Chrome extension that shows and explains engagement numbers on posts in your X feed. Written in plain JavaScript.

## Layout

```
src/
  manifest.json   Extension manifest
  page/           Runs inside X's page
    main.js         Entry point
    reader.js       Reads counts from X's responses
    store.js        Keeps post ID -> counts in memory
    matcher.js      Finds the post ID for each post on screen
    drawer.js       Draws counts and labels
    selectors.js    All X-specific selectors and field names
  bridge/         Passes settings from Chrome storage to the page
  popup/          Toolbar popup
  shared/         Settings names and defaults
  icons/          Extension icons
scripts/build.js  Bundles src/ into dist/
tests/fixtures/   Saved sample X responses
```

The modules are placeholders for now.

## Develop

```
npm install
npm run build
```

Then open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and select `dist/`.

`npm test` runs any `*.test.js` files in `tests/`.
