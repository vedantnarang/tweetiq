# TweetIQ design system

Version 1.0 · [Open the interactive specimens](design-system.html)

Use **Array Regular** to identify TweetIQ and **Khand Regular** to explain what a reader can see or do. The dotted wordmark is the strongest texture on screen. Give it space, then let the setting or post take priority.

## Colour roles

| Token | Name | Hex | Default role | Inverse role |
| --- | --- | --- | --- | --- |
| --bg | Ink | #292737 | Page and popup background | Text on Lime |
| --fg | Lime | #DFEFA9 | Text, icons, active controls | Featured surface or primary button |

Ink has a violet cast that keeps the dark surface distinct from black. Lime carries enough light to define the individual dots in Array. On a busy screen, keep most of the surface Ink. Reserve a solid Lime rectangle for the action or passage that should attract attention first.

Use these hex codes throughout the interface. The decorative divider combines 32% Lime with 68% Ink.

~~~css
:root {
  --bg: #292737;
  --fg: #DFEFA9;
  --rule: #63675B;
  --display: "Array", monospace;
  --reading: "Khand", "Arial Narrow", sans-serif;
}
body {
  background: var(--bg);
  color: var(--fg);
  font: 400 1.25rem/1.4 var(--reading);
  font-synthesis: none;
}
.wordmark { font: 400 2.75rem/1.05 var(--display); }
.inverse { background: var(--fg); color: var(--bg); }
button, input, select, textarea { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
~~~

### Contrast and emphasis

The solid pair measures **11.85 to 1** using relative luminance in either direction. This exceeds the WCAG AAA normal-text threshold of 7 to 1. The figure applies to the two opaque colours. Recheck contrast after changing opacity or layering over other surfaces.

- Keep supporting copy at full contrast. Reduce size or add space to lower its priority.
- Use the 32% mix only for decorative rules. Use solid lines for essential control boundaries.
- On a Lime button surrounded by Ink, use a Lime outer focus ring with an Ink gap. Match the ring to the surrounding surface’s foreground.
- Pair state changes with words or shape. For example, show “Off” beside a left-aligned switch thumb.

## Type specifications

All styles use normal posture and weight 400. Sizes below assume a 16px root. Use rem units in production so the scale respects browser preferences.

| Role | Family | Size / line height | Example |
| --- | --- | --- | --- |
| Cover | Array | 64–96px / 1.05 | TweetIQ |
| Popup wordmark | Array | 44px / 1.05 | TweetIQ |
| Section | Khand | 32px / 36px | Post engagement |
| Body and controls | Khand | 20px / 28px | Show engagement under posts |
| Metadata | Khand | 16px / 20px | Updated today |

**Array** works best in one short line. Leave at least half the capital height clear around it. Keep its natural tracking so adjacent dots stay separate. Use the oversized title in the HTML guide as a specimen only. For a longer heading, switch to Khand.

**Khand** carries paragraphs, navigation, settings and counts. Aim for 45–60 characters per line when space permits. Use sentence case with normal tracking. For short uppercase labels, add 0.09em tracking. Align comparable figures to the right and keep units consistent across rows.

**Emphasis** comes from scale, placement and colour reversal. Avoid simulated bold or italic. Underline text links even when the pointer is elsewhere.

## Layout and interaction

Build on a 4px spacing unit.

| Space | Use |
| --- | --- |
| 4px | Focus gap or label to supporting detail |
| 8px | Closely related lines or icon to text |
| 16px | Separate controls |
| 24px | Popup padding and wordmark to first setting |
| 40px | Desktop column gap |
| 64px | Separation between major guide sections |

### Popup recipe

1. Start with a 390px maximum outer width, including padding. Allow the panel to shrink to the viewport.
2. Place the wordmark at the upper left. Align the first setting with its left edge.
3. Set the label in Khand 20/28. Give the entire row a clickable height of at least 44px. Let long text wrap while the 48 × 28px switch keeps its width.
4. Use a native labelled checkbox with switch semantics. Off has an outlined track and a left thumb. On has a filled track and a right thumb.
5. Keep keyboard focus visible. Space toggles the setting. In the guide the state is temporary. In a live popup, report a failed save in text and restore the previous state.

### Other controls

| Element | Rest | Interaction |
| --- | --- | --- |
| Primary button | Lime fill, Ink label | Add an inset edge on hover and move down 2px on press |
| Secondary button | Transparent with solid foreground border | Thicken the inner border on hover |
| Link | Underline with 5px offset | Increase underline thickness on hover |
| Unavailable action | Native disabled state | Explain the reason in adjacent readable text |

## Font setup and review

The HTML guide loads [Array Regular from Fontshare](https://www.fontshare.com/fonts/array) and [Khand Regular from Google Fonts](https://fonts.google.com/specimen/Khand). First load requires network access. The CSS above assumes the families are registered. For extension use, obtain the webfonts with their licence files, check packaging permissions and register permitted local files with @font-face at weight 400.

Before release, check both faces in browser developer tools, test the longest label at 320px and 200% zoom, navigate with Tab and Space, and verify that the setting remains understandable with the fonts unavailable.
