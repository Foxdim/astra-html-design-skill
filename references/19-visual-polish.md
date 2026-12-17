# 19. Finish a screen without redesigning it

**When to use this:** The main task already works. You can name something that looks wrong or feels hard to scan. If the task itself fails, use [08 Debugging](08-debugging.md) first.

## Pass 1. Check the whole screen

Use the intended screen size. Compare the opening area, middle, and end of the page. Pick the first two things that stand out. If a secondary banner beats the main object, first reduce the banner's contrast, size, or empty space. Do not make the whole page louder.

Draw two temporary guides through the main left and right edges in an image editor, or turn on the grid overlay in DevTools. Look for repeated near misses. A label may start 12 px inside a panel while a heading starts 16 px inside it. Check whether the difference has a job before changing it.

## Pass 2. Check each group at actual size

| Look at | Common problem | Smallest useful test |
|---|---|---|
| Titles | One letter or one weak word on the last line | Change the available width before changing the font |
| Amounts | A number ends one line and its short unit starts another | Keep only the value and unit together. Let the group move to a new line. |
| Text and icons | A centered icon looks too low | Compare the visible drawing inside the SVG, not just its box |
| Buttons | Text jumps when the border appears | Reserve the border space or use an outline |
| Forms | An error looks attached to the next field | Reduce the gap to its own field. Increase the gap after the error. |
| Tables | Prices move left and right as digits change | Use aligned columns and tabular digits if supported |
| Images | A face or product edge is cut | Change the focal point or use a separate mobile crop |
| Panels | A line, shadow, and background all mark the same edge | Remove one at a time. Keep the clearest boundary. |
| Active item | It looks the same as hover | Keep a persistent mark and expose the state to assistive tools |
| Empty result | A large blank area looks like a loading failure | Name the reason and show a real recovery action |

### Example: a number and its unit

```html
<p>Screen 2 · Subtitles · 112&nbsp;min</p>
```

The non-breaking space keeps the short duration together. It does not prevent the rest of the paragraph from wrapping. Do not put `white-space:nowrap` on the entire row. If a translated unit is long, let the phrase wrap rather than force page overflow.

## Pass 3. Check the edges of the state space

Try a very short title and a very long one. Compare the first, middle, last, and only row. Open a menu near the bottom of the screen. Tab into the last field with an error. Make the text larger. Test the shortest supported height. Check the focus outline against both the control and the surrounding page. Turn off the web font if you can.

If a row moves, measure its box in both states. Look for different font weights, added borders, images with no reserved space, or a message inserted above the row. Do not set a fixed height until you know how a two-line label will fit.

## Pass 4. Keep or reject the change

Use the same width, data, focus, and scroll position for both images. Write: “I changed X because Y. The new picture shows Z. I also tested W.” If the new version only looks different and solves no problem, keep the simpler version. Remove your temporary guides. Do not leave experimental CSS in the product.

**Pass:** The main task still works. Important information is easier to read. No new clipping, layout shift, or focus problem appeared in the cases you checked. Say which cases remain untested.
