# 30. One design, four working pages

**Task:** Pick a time for a screen printing class. Review the choice and change it. The example must not book a real place. All pages use the same illustration, text, and local behavior. Each page loads only its own CSS stack. You can open them directly from disk with a browser. No CDN or server is needed.

| Open this page | Read the source | What to learn |
|---|---|---|
| [Plain CSS](../examples/frameworks/plain/index.html) | [Layout and states](../examples/frameworks/plain/style.css) | Start with the browser's own layout and form controls. |
| [Tailwind 3](../examples/frameworks/tailwind-3/index.html) | [JS config](../examples/frameworks/tailwind-3/tailwind.config.cjs), [CSS input](../examples/frameworks/tailwind-3/input.css) | Use content paths and `theme.extend`. |
| [Tailwind 4](../examples/frameworks/tailwind-4/index.html) | [CSS input](../examples/frameworks/tailwind-4/input.css) | Register sources and colors in CSS. |
| [Bootstrap 5.3](../examples/frameworks/bootstrap/index.html) | [Local theme](../examples/frameworks/bootstrap/theme.css) | Use the grid, spacing helpers, and local button variables. |

The [illustration](../examples/frameworks/print.svg), [form behavior](../examples/frameworks/session.js), [theme script](../examples/frameworks/appearance.js), and [palette and picker](../examples/frameworks/appearance.css) are shared across these four static benchmark pages. **Note:** This benchmark fixture uses a 3-radio picker solely for automated regression testing (`scripts/test-themes.cjs`); when building new interfaces, follow [31 Themes](31-themes.md) to use automatic device detection with a **single theme-adaptive toggle control** (no visible "System" button unless explicitly requested). Read the HTML before the generated CSS. The generated files are included for offline use. They are not files to edit by hand.

### Reference pictures

The same **System** button is selected in all four pictures. Compare the page, the checked time, and the action. The illustration keeps its print colors.

![Light workshop at 1280 CSS pixels](../examples/frameworks/wide.png)

![Dark workshop at 1280 CSS pixels](../examples/frameworks/wide-dark.png)

![Light workshop at 390 CSS pixels](../examples/frameworks/narrow.png)

![Dark workshop at 390 CSS pixels](../examples/frameworks/narrow-dark.png)

These are initial views in Chromium 160.0.8195.19 at DPR 1. At 390 and 1280 px, the four versions produced identical PNGs for each width and theme. The layout test compares three boxes within 2 CSS pixels. It does not compare hashes.

**What if the files differ?** At 320 px in dark mode, the Tailwind 4 image differed from plain CSS in nine pixels along one rounded corner. The largest channel difference was 1 out of 255. The picker position, size, border, and background matched. We kept the CSS. Use [the image comparison steps](07-screenshots.md) to locate a difference before changing a layout. A tiny change to a check mark can matter more than a large change to a shadow.

## 1. Read the design without framework names

- The page has one subject, one piece of art, one group of choices, and one next action. It is a sample, not a checkout.
- On a narrow screen, the art goes above the choices. At 768 CSS pixels in the standard test setup, two equal columns sit side by side. The text column can grow taller than the artwork.
- The selected time has a checked radio and a different surface. The full time says “Full” and cannot be chosen. The price stays visible. Keep the focus marker distinct from the chosen state.
- The review step shows the time, not a fake success message. Returning to the choices keeps the previous value. No personal data, network request, or storage is needed.

## 2. Compare the same decision in code

| Decision | Plain CSS | Tailwind 3 and 4 | Bootstrap 5.3 |
|---|---|---|---|
| One column, then two | Grid with a media query | `grid grid-cols-1 md:grid-cols-2` | `row g-0` with two `col-12 col-md-6` children |
| 1.5rem padding, then 2rem | `padding` in two rules | `p-6 md:p-8` | A local `.content` rule at both sizes. Avoid `p-4` here because its `!important` may beat the wider rule. |
| Full-width action | `width:100%` | `w-full` | `w-100` |
| 1rem space below | `margin-bottom:1rem` | `mb-4` | `mb-3` |
| Brand color | Custom property | Named theme color | Local `--bs-btn-*` variables |
| Checked state | Native radio and a label selector | Native radio and a state variant or a component rule | Native radio and a scoped label rule |

Notice that the same number in two frameworks can mean different spacing. Translate the intended size. Do not translate utility names one by one. The table describes default scales, not every customized project.

## 3. Run the same checks on all pages

1. Start at 320 px. Look for horizontal scrolling and clipped options. Test 767, 768, and 769 px. Check the two columns on a wider screen.
2. Tab to the theme buttons. Use the arrow keys to change the theme. Tab again to reach the time choices. Change the time and check that the unavailable time stays disabled.
3. Review the choice. Read the result and check focus. Go back. The chosen option should still be selected and focused. Try another choice.
4. Compare the four pages at the same width. Check column edges, usable control height, text wrap, focus, and the visible result. Differences in browser resets are useful evidence. Matching the layout does not prove every pixel is identical.
5. Reload offline. Confirm there are no external requests. If a style is missing, inspect the loaded file and the source that produced it. Use [29 Debugging](29-framework-debugging.md).

For an automated check, use the [test script](../scripts/test-frameworks.cjs). See [USAGE.md](../USAGE.md) for setup, screenshots, and rebuilding CSS. The test is for these four static examples. It is not a test of your Laravel application or of all Bootstrap plugins.

## 4. Practice transfer

Replace the workshop with a product size selector. Keep the same rule: a full or unavailable choice must be explained. Change the example so only two options remain. Then give one option a long translated name. Choose the framework used by the target project. The user task and behavior should survive a change of CSS tool.
