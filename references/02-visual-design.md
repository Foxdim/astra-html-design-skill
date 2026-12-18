# 02 · Visual language and art direction

## Look at the big shapes first

Zoom out. Look at the top, middle, and end of the page. Which area stands out first? Size, dark colors, bright colors, detail, a face, or a large empty space around an item can draw attention. Does the most important item stand out? This is a design check. It is not a measurement of where real people looked.

1. Count the main vertical edges in the image: page boundary, text start, number end, action axis. Align repeats that miss by a few pixels into a common container unless a different function explains them.
2. Group by proximity. Example starting values: label and field 6 px, fields 16 px, field groups 32 px. The ratio between gaps matters more than the exact values. Check by eye which field an error belongs to, the one below or the one above.
3. Establish a group's relationship first with flow and spacing. Only if needed, pick one of: divider line, surface, or frame. A card makes sense for a clickable independent object; locking article paragraphs into cards breaks reading.
4. Choose a balanced or uneven layout on purpose. Align values for comparison. Give a story a clear starting point. If one side has a large photo, try a smaller block of text with more room around it on the other side. Do not move items by a few pixels at random.
5. Set a repetition rule, break it only when meaning changes. A larger product image can signal a selection, a thicker row a total, red a loss. Do not change something just because it is the third item.

### Crowded or empty?

If a region's outer margin is large and its inner gaps are equally large, relationships are lost. Reduce the inner gaps first. If content still stacks, move low-priority information to a second read. If two items side by side cannot take their needed space, allow wrapping; shrinking text is the last option. Do not add six useless stats because it "looks empty": enlarge the main object, narrow the content column, or pull the next section closer. Forcing full-screen height creates empty space on short content and overflow on short laptops.

## Calibrate typography with real words

Start values assume a default 16 px root size; the project's scale and the font's x-height take priority.

| Role | First try | What to look for |
|---|---|---|
| Long reading | 1-1.25rem, line height 1.5-1.75, 55-75ch | Is the return to the start of the line easy? |
| Forms, controls | 1rem, 1.35-1.5 | Is inner padding and target kept across two lines? |
| Supporting data | 0.875rem, 1.4-1.6 | Low contrast and small size together? |
| Section heading | 1.375-2rem, 1.15-1.3 | Separate from body but not competing with the main heading? |
| Big display heading | `clamp(2rem, 1.25rem + 3vw, 4.5rem)`, 1.05-1.2 | What happens with a long word, accent, zoom, and a short screen? |

`ch` depends on the width of the zero glyph, it is not the real character count. When you change the font, re-test heading wrap, card height, number column, and button width. Sizing type only with `vw` can neutralize zoom. `clamp` is not an automatic guarantee either. Scale the text to 200%; if things overlap, fix the upper bound or the layout.

- Build hierarchy first inside one family with size, weight, and spacing. Move to a second family only if you give it a genuinely new role. Do not trust the browser to fake a weight that failed to load. Check the glyph source used via DevTools > Rendered Fonts.
- Test string: `0O 1Il, gjpqy, Éclair, Zürich, Kraków, Ångström, €1,234.56`. Check diacritics and accents above uppercase and lowercase letters. Check descenders on letters like `g`, `j`, `p`, `q`, and `y`. Do not let `overflow:hidden` or tight `line-height` clip ascenders or descenders.
- In finance and time columns try `font-variant-numeric: tabular-nums`, align numbers to the last edge, keep units visible. If the font does not support it, measure. In long identifiers prefer distinguishable letters and digits.
- For short headings `text-wrap: balance` and for paragraphs `pretty` can be used where supported. Fix the column measure and the text first. Do not place a manual `<br>` to break every device at the same spot outside a custom poster.
- Set `lang` to match the content. Use locale-aware casing such as `toLocaleUpperCase(locale)` when needed instead of mutating stored text. After increasing letter spacing, check that each word is still easy to read.

## Define color by role

Sample palette: `background #f7f9fc`, `surface #ffffff`, `text #18243a`, `secondary #485970`, `action #1746ad`, `on-action #ffffff`, `error #9d2337`. These are a starting palette, not approved for every brand or pairing. Bind the theme by use, not by color name. The same gray can carry different weight as a decorative divider line and as the only border of an input field.

1. Check the text on each background. Make it easy to read before you add an accent color.
2. Separate action, selected state, warning, and data series. A selected item should also differ in text, icon, or shape. Do not give instructions with color alone or position alone.
3. Compare default, hover, pressed, focus, selected, disabled, and error states on the real background. The focus ring must be visible on both surfaces and colored buttons. You may need `outline-offset` or a two-tone ring.
4. For a new interface, design light and dark surfaces together. Do not invert the whole page. Set `color-scheme` for native controls. Follow the device automatically while no manual choice is saved; once toggled manually, preserve the user's chosen theme. Test images, inline SVG charts, autofill, selection, and system high contrast. See [31 Themes](31-themes.md).

### Measure contrast

For WCAG 2.2 AA: normal text 4.5:1, large text 3:1 (at least 18 pt, about 24 CSS px; bold 14 pt, about 18.67 CSS px). For visual information needed to tell control or state apart, and meaningful graphic detail, target 3:1 with the relevant neighboring color. Check exemptions from the standard, like decoration, logo, and inactive controls. Do not round 4.49 up to 4.5. Placeholders must be readable too, and a placeholder does not replace a label.

A browser color picker or this plain JS works for two **opaque sRGB** six-digit HEX values:

```js
function contrast(a, b) {
  function luminance(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Six-digit HEX required');
    const [r, g, blue] = hex.slice(1).match(/../g).map(pair => {
      const c = parseInt(pair, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
  }
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
contrast('#18243a', '#ffffff');
```

If the background has a gradient, photo, filter, or transparent layer, check the colors after the browser combines them. Find the lowest contrast under the text at each screen size and state. Do not sample the softened edge of a letter as the text color. If the contrast is too low, put the text on a solid background.

## Imagery, icons, depth

- What is the image's job: introduce the object, show scale, evidence, mood, direction? If there is no function, try removing it. Do not fill the missing image with a fake product screen or an unverified customer photo.
- Short brief for needed material: `subject | viewpoint | light | background | space to leave | ratios | detail to preserve | forbidden`. Example: "Open notebook on a desk, daylight from the upper left, right page sharp, 3:2 and 4:5, no text or fake brand." You need an image generator for production, an editor for retouching, and usage rights. Do not present a generated product photo as real product evidence.
- Preserve the focal point in photos with `cover` and `object-position`. If the whole product package, interface screen, or diagram is required, use `contain`. If the same framing loses meaning on mobile, consider a separate crop and `picture`.
- Icon visible stroke weight, inner spacing, and end shape must come from one family. The same `24×24` box does not guarantee two icons look equally heavy. Fix `viewBox` bounds first; a small optical offset is the last resort. Use `currentColor` in symbols; `aria-hidden="true"` in decorative SVG, and an accessible name when the control stands alone.
- Pick the corner radius by object hierarchy. For nested surfaces start with about `inner radius = outer radius - padding between`, then correct by eye. Keep light direction and layer meaning in shadows. Do not shade a persistent flat row like a floating panel.

## Last visual question

Think of the screen without color and shrunk down; if possible, actually try it in an image editor. Do the heading, main object, and next step still stand apart? Then turn off one single decoration at normal size. If meaning is not lost and scanning got easier, remove it. If brand character is lost, bring it back. This experiment is not a reason to delete a style the user explicitly asked for.
