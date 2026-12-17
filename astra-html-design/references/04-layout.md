# 04 · Durable CSS and responsive layout

## Compute breakpoints from the content

Do not just shrink a desktop page. Find the width where each part stops working. For example:

- Side panel: 15rem. Gap after the panel: 2rem.
- Main area: two 16rem columns and a 1rem gap.
- Required **inner** width: 15 + 2 + 16 + 16 + 1 = 50rem.
- With 1rem of page padding on each side, the **window** needs about 52rem.

If the component can sit in different containers, measure the container, not the window. Test just below and above the limit with the longest text.

1. Build a single-column normal flow first. Decide the meaningful order on a narrow screen. Do not leave the main content after a left menu, a hundred links away.
2. Use Flexbox only when packing along one axis, Grid when you need alignment on two axes or shared columns, and a table for semantic row/column comparison. Do not lay out a paragraph with flex.
3. Write what should change as horizontal space grows: the control group goes side by side, the detail moves to a side panel, the reading column stops growing. Do not just stretch the page on a huge screen.
4. Do not render a copy for big screens and a copy for mobile in separate DOM trees. Otherwise you get duplicate `id`s, double data, double tab order, and state that cannot be shared.

### Small base for a standalone document

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.55 system-ui, sans-serif; }
button, input, select, textarea { font: inherit; }
img, video { max-inline-size: 100%; block-size: auto; }
:focus-visible { outline: 3px solid var(--focus, #1746ad); outline-offset: 3px; }
.shell {
  --gutter: clamp(1rem, 4vw, 4rem);
  inline-size: min(100% - 2 * var(--gutter), 76rem);
  margin-inline: auto;
}
.flow > * { margin-block: 0; }
.flow > * + * { margin-block-start: var(--space, 1rem); }
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: clamp(1rem, 2vw, 2rem);
}
.toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; }
.toolbar > * { min-inline-size: 0; max-inline-size: 100%; }
.user-text { overflow-wrap: anywhere; }
```

Use only the parts you need. Do not replace the global styles of an existing project. `min(100%, 17rem)` lets a column fit a narrow container. `auto-fit` collapses empty columns. `auto-fill` keeps them. If one item gets too wide, limit its width or choose a fixed number of columns.

Use `overflow-wrap:anywhere` for long text with no spaces. For a normal heading, fix the width first. Move a price and its unit to the next line together.

### Container query

```css
.slot { container: product / inline-size; }
.product { display: grid; gap: 1rem; }
.product__copy { min-inline-size: 0; }
@container product (min-width: 34rem) {
  .product { grid-template-columns: 12rem minmax(0, 1fr); align-items: start; }
}
```

The queried element is the outer `.slot`; the changing element is the inner `.product`. Do not expect the outer container's size from its child; `inline-size` containment affects the natural size. Without support, the base flow stays functional. Use media queries for dark theme, motion, and primary input type; use the area the component lives in for its layout when possible. Width does not tell you whether the device is touch.

## Find overflow from the page down to the child

| Symptom | Suspect cause | Try |
|---|---|---|
| Horizontal scroll on a narrow screen | `100vw` counts the scrollbar too; width plus padding; fixed `min-width` | Return to `100%` or normal block width; check the box model |
| Flex child never shrinks | `min-inline-size:auto` content floor | `min-inline-size:0` on the real flex child; add wrapping inside as well |
| `1fr` overflows | Automatic minimum of the grid track | `minmax(0,1fr)` on the needed track; check content too |
| Inner panel does not scroll | A parent has no height limit, or a flex or grid child cannot shrink | Check parent heights. Try `min-block-size:0` on the child. Choose one element to scroll. |
| Heading or error is cut | Fixed height, `nowrap`, `line-clamp`, `overflow` | Turn the constraints off one by one; use `min-block-size` and normal flow |
| No horizontal scroll but content is missing | Clipping ancestor, mask, `clip`, `transform` | Find the nearest clipping ancestor; limit decoration in a separate layer |
| Table grows the page | Columns needed for comparison | Labeled, keyboard-scrollable local wrapper; only the table scrolls, not the page |

`body { overflow-x:hidden }` does not fix the root cause. Negative margins, absolute positioning, transformed decoration, pseudo elements, `pre`, SVG, long file names, local `select`, `fieldset`, and `iframe` need separate checks. Matching `scrollWidth` alone is not proof of visibility.

## Short screens, mobile keyboard, fixed areas

- Let the content grow. For an intro section meant to fill a short screen, consider `min-block-size:100svh`; `dvh` fits a tracked panel as browser bars change. Do not lock the whole page with `height:100vh`. Dynamic units do not resolve the virtual keyboard everywhere.
- If a panel has a header, content, and a bottom action row, try `grid-template-rows:auto minmax(0,1fr) auto` with a bounded `max-block-size`. The middle area scrolls; at very short heights, allow the whole panel to scroll. Close and final controls must never become unreachable.
- If a fixed bottom action covers real content, prefer normal flow or `sticky`. If it must be fixed, reserve space for the bar's real height; account for two rows and the safe area. Use `padding-block-end:calc(1rem + env(safe-area-inset-bottom, 0px))` for the notch when needed. Verify the policy for spreading to edges on the device.
- For a fixed top area, use `scroll-padding-block-start` on the real scroll owner or `scroll-margin-block-start` on the target. Do not apply the same offset twice. `sticky` needs an inset; an ancestor with `overflow:auto/hidden` can change the scroll context. If a grid item stretches in its row, try `align-self:start`.
- A desktop preview may not show what happens when the phone keyboard opens. On a real phone, tap the last field, type, show a validation error, rotate the phone, focus again, and reach the submit button.

## Layers and style management

1. Find which rule wins in DevTools Styles. Before source order, check origin, importance, layer, and specificity. A normal rule outside a layer can beat a normal author rule inside a layer; layer priority flips for `!important`. Do not accumulate random `!important`.
2. Name CSS variables by role. Take shared values from the project; for example `--surface`, `--text-muted`, `--gap-section`, `--control-height`. Do not make every single number a global token. `:where()` is useful for low-specificity base rules.
3. If one item covers another, find their closest shared parent. Properties such as `transform`, `opacity` below 1, `isolation:isolate`, and `filter` can create separate groups of layers. A child with `z-index:99999` cannot move its whole group above another group. A bigger number also cannot undo clipping. For a modal, consider a native `dialog` opened with `showModal()`.
4. Reduce direction dependence with logical properties like `margin-inline`, `padding-block`, `inset-inline-end`, and `text-align:start`. Test the flow with `dir="rtl"` and review direction-indicating arrows. Do not blindly mirror logos and media playback icons. Consider `bdi` for mixed-direction user data.

## Touch and zoom

WCAG 2.2 AA 2.5.8 sets the general floor at 24×24 CSS px or the defined spacing/other exceptions; for small targets, "there are 4 px between them" alone is not sufficient evidence. In practice, make frequently tapped controls 44-48 CSS px tall and easy to separate when possible. A visual icon can be 18 px; its target does not have to be 18. Add secondary hover effects inside `@media (hover:hover) and (pointer:fine)`; do not hide functionality behind this condition.

Keep these different experiments separate: reflow at about 320 CSS px width, 200% text zoom, and zooming a 1280 px desktop window to 400%. Changing the device pixel ratio is not zooming. For a text spacing test, temporarily apply line height 1.5, 2em after paragraphs, letter spacing .12em, and word spacing .16em; look for content or function loss. These are not mandatory design values but a durability trial.
