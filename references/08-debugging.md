# 08 · Finding bugs and fixing the root cause

## Keep evidence separate from opinion

`Observation`: at 390 px the Save button is cut off at the bottom. `Effect`: the last step may not finish. `Hypothesis`: the fixed bottom bar covers it. `Test`: at the end of the scroll, compare the button's bottom coordinate with the visible window and the element above it. Without this split you can jump to the wrong CSS cause from a screenshot.

Priority order:

- **P0:** data loss, wrong price or wrong object, real privacy leak, or a risky irreversible action. Do not keep testing a risky action just for coverage; isolate the scope safely.
- **P1:** one main task cannot be finished for a group of users. Examples: a modal you cannot close with the keyboard, a form you cannot submit, critical text lost.
- **P2:** the work can be done but there is a wrong choice or serious friction. Examples: an active filter is hidden, help text overlaps, delay is not announced.
- **P3:** the function still works but the visuals are inconsistent. Examples: bad optical alignment or needless repetition. Judge the impact against the brand and context.

Say how you know: `I reproduced it`, `I saw it in a picture`, `I found a risk in the code`, or `This is a guess`. A serious risk is not always a confirmed bug. Sort by impact first, then by strength of evidence.

## Find the cause one step at a time

1. Find the smallest reproduction case: which route, data, user role, width, theme, and step? Is the same effect present on a clean load and on client-side navigation? Is the source version actually loaded?
2. Find which layer the failure is in. Element missing from the DOM: data, conditional rendering, template. Present but invisible: styles, size, clipping, stacking. Visible but not working: target, local state, event, request. Working but the result is unclear: feedback and hierarchy.
3. Pick the cheapest isolation test. Temporarily disable one rule in DevTools, replace the content with a short sample, or switch to a controlled response. If the problem does not disappear, undo the change. Do not pollute the test with other patches.
4. A temporary rule that fixes it may not show the cause. `overflow:hidden` can remove scrolling and hide content. Compare the sizes of the child, parent, and siblings together.
5. Make the smallest verified change in the right source. If a shared token changes, check the other consumers. Look at copied components, load order, and media queries for side effects.
6. Rerun the first condition exactly. Then try a neighboring width, different data, and a related opposite case. For a repeatable risk, leave the smallest test that catches the result. Do not call it fixed just because the screenshot changed.

## DOM probes

Use the DevTools Console on your own authorized test page. The snippets are temporary, read-only inspection. `$0` is the element selected in the Elements panel in DevTools; it does not exist in normal page JS. Do not paste unknown code from someone else into the console. Do not share sensitive data in diagnostic output.

### A. Which ancestor sets the limit?

```js
function traceBox(el) {
  const rows = [];
  for (let node = el; node; node = node.parentElement) {
    const r = node.getBoundingClientRect(), s = getComputedStyle(node);
    rows.push({ node: node.localName, x: r.x, right: r.right, width: r.width,
      client: node.clientWidth, scroll: node.scrollWidth,
      min: s.minInlineSize, max: s.maxInlineSize, overflow: s.overflow,
      display: s.display, position: s.position, z: s.zIndex,
      transform: s.transform, columns: s.gridTemplateColumns, flex: s.flex });
  }
  console.table(rows);
}
traceBox($0);
```

`getBoundingClientRect()` is the visible box after transforms; `clientWidth` includes padding but not borders; `scrollWidth` can include hidden content. Start from the first box that differs and inspect one layout owner above it. For pseudo elements and closed shadow roots, inspect the component separately. Do not confuse sub-pixel rounding with a large layout error.

### B. Who receives the click?

```js
const box = $0.getBoundingClientRect();
const x = box.left + box.width / 2;
const y = box.top + box.height / 2;
console.table(document.elementsFromPoint(x, y).map(el => ({
  tag: el.localName, position: getComputedStyle(el).position,
  pointer: getComputedStyle(el).pointerEvents
})));
```

First verify the target is inside the visible area. An icon inside the button may be first; that is normal. If the action is lost when `event.target` is an inner SVG, consider `currentTarget` or a scoped `closest()`. If a transparent overlay is on top, fix the real layer rule. `pointer-events:none` is fine on purely decorative overlays; do not use it to punch through an interactive modal. A center check does not prove all edges.

### C. How is the text wrapping?

```js
const range = document.createRange();
range.selectNodeContents($0);
console.table([...range.getClientRects()].map(r => ({
  left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width)
})));
```

Different top values in a simple text element can signal line breaks. Nested elements, mixed direction, and different fonts on one line give more than one rectangle. Do not treat the rectangle count as the line count directly. On a fixed line-height sample without padding, `height / line-height` is a rough check. Make the final call against the rendered view.

### D. Keyboard and forms

After each Tab, check `document.activeElement` and, if needed, the focus inside an open shadow root. If focus lands on `body` after a button closes, the trigger may have been removed. If submit does not fire, check local validation, `type`, `disabled`, form ownership, and wrongly nested forms. Even `checkValidity()` can fire the `invalid` event; use safe test data first. Inspect `name` and submission state without dumping form values into the console.

## First test by symptom

| Symptom | Test | Expected conclusion and fix |
|---|---|---|
| Looks like a template | Mentally remove the brand and colors | If nothing product-specific remains, lead with the first real object, task, or proof |
| Everything is shouting | Temporarily neutralize the accent colors | If size and spacing carry the same weight, fix hierarchy first, then add accent |
| Page feels dead | Check the result of the main task | If the result is unclear, use clear feedback instead of motion; if identity is weak, use original content at scale |
| Aligned but looks skewed | Compare SVG inner bounds, text line box, and real glyphs | Check inner padding and baseline first, local optical fix last |
| Edges differ | Highlight the shared container and inner paddings with color | Merge double padding or a different `max-width` source |
| Button label sits low | Inspect the real font, line-height, default styles, and icon box | Use internal alignment and flexible height instead of a fixed pixel position |
| Jumps on first load | Slow the network, block font and image separately | Size reserve, metric match, or a banner added late |
| Part of a dropdown is missing | Check which parent cuts it off or covers it | Move the menu outside the part that clips it if needed. Then check focus, position, and scrolling. |
| Sticky header fails on mobile | Find the real scroll owner and the inset values | Wrong ancestor, not enough scroll height, or stretch |
| No way out of an empty result | Produce the filtered-empty and first-ever-empty states separately | Keep the selections, add visible clearing and focus return |
| One click does two things | Compare network request count with submit and click listeners | One submit path; check re-binding and server deduplication |
| Old results come back | Reverse the response order | Query version and cancellation; only the last request closes the pending indicator |
| The Back button shows the wrong view | Compare the URL, form values, and state on `pageshow` | Restore the view from one source. Do not clear saved choices when the page opens again. |
| Fine locally, broken in production | Inspect production CSS, cache, MIME, CSP, asset paths, and font network response | Solve the deploy or build cause, do not add the style twice |
| Tests pass but users cannot do it | Look for direct JS and `force` usage in automation | Use role/name with real input, visible target, and a result condition |

## Sample review record

```text
P1, reproduced: Frame Cinema booking summary / 320 px / two-line seat note.
Expected: the total and the Confirm button stay reachable in one scroll flow.
Observation: the last line sits behind the fixed bottom action bar. Keyboard focus is invisible.
Test: moving the bar back into normal flow makes the total and focus visible.
Change: return the bar to normal flow; keep the wide-screen behavior.
Retest: 320, 390, short landscape view, error text, and Tab order for Screen 1 and Screen 2.
Boundary: this is an example report format; no real payment test was done.
```

If a review was requested, first give the most important verified finding with a file/line or view/condition. If you have no code access, do not invent a line number. If a fix was requested, do not stop at diagnosis: apply the allowed change and retest the same scenario.
