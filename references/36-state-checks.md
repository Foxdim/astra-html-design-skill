# 36. Inspect the open, changed and rejected states

**The first page is only one state.** Pick a safe test record. Use the real input path, not a JS call that bypasses the UI. Do not submit, cancel, charge or delete anything in a live account. Use isolated fixtures. For a review-only task, do not edit the page.

## Test a local modal

From the skill directory use a trusted, standalone sample. Inspect the chosen opener first. It must only open the panel. The [modal tool](../scripts/check-dialog.cjs) clicks that exact selector once per run. It presses Tab, Shift+Tab and Escape. It does not press Save. Do not point it at an action that can change data. HTTP(S) is blocked for the run but this is not a sandbox.

```sh
node scripts/check-dialog.cjs "$PWD/examples/atelier/desk.html" new-edit-check '#classes li:nth-child(2) button' 'dialog'
```

Replace both selectors. Use a fresh private folder. The opener and modal must each match one element. For an app that needs a local server or setup, run your own Playwright test with safe fixtures. Use `inspect(page, opener, dialog, axePath(), screenshotPath)` from `check-dialog.cjs` after importing `axePath` from `capture.cjs`. Check its returned `warnings`. For permanent non-modal sidebars, skip focus trapping and test the intended navigation instead; for an off-canvas mobile drawer with a backdrop, test `inert` while closed, focus containment while open, and focus return to the menu button on Escape.

The command takes six screenshots: 390 px in both themes, 1280 dark, 667 x 320 light, and large root text at 320 light and 1024 dark. It checks local widths, panel bounds, initial focus, a short Tab sequence and the original selector after Escape. If available, axe checks the open state too. `bodyFocus` can mean browser chrome took focus. Confirm the next Tab returns inside. A small sample of key presses cannot prove a complete focus loop.

**Read the output.** Exit 1 means the tool failed. Exit 2 means inspect warnings. Exit 0 means no automatic warnings, not approval. Open the pictures. Verify the heading is visible on entry. Reach the last action and scroll back. A long dialog can scroll vertically; do not squeeze the content or hide overflow. Check a focused field with the keyboard open on a device when possible. In a long native dialog, try focusing a heading with `tabindex="-1"` on open if focusing the last action hides the context. Keep a visible close path.

## Test what the command cannot decide

Run the [working test](../scripts/test-atelier.cjs) as an example, then adapt the cases to your page. Replace expected values with independent results from the [rule sheet](35-rules-and-copy.md).

| State | Try | What must be true |
|---|---|---|
| First use | Start without saved data. Use only the keyboard. | The real name, price or time is readable. Controls come before the decision. |
| Second record | Open a non-first row. Press Escape. Open it again. | Title, input and accessible button name identify the same record. Focus returns to that row. |
| Error | Clear the field. Try a negative, a fraction, an out-of-range value and a conflict. Submit each. | No invalid write. A useful message is visible. The previous value remains after cancel. |
| Success | Submit a different valid value. Reopen the item. | New value, list, counts and total agree. Feedback remains visible outside the closed panel. |
| Reorder or remove | Change the sort key or move the item outside the filter. | Focus follows the record ID, not its old row index. If absent, use the next item, filter or empty-state action. No stale selection or total. |
| Loading and retry | In a local mock, delay, reject and retry. Trigger a second save. | The app does not duplicate the write, lose the draft or let an old result replace a newer one. |
| Recovery | Clear filter or undo. Try a reload. | State and focus follow the product's persistence policy. Do not silently promise persistence. |

Use stable selectors or accessible names, not just `activeElement.textContent === 'Edit'`. A list can have ten Edit buttons. Check the record ID or exact button. If a framework replaces DOM nodes, wait for the new item and restore focus by key. Check that the success message is actually visible. An assertion about a hidden node's text is not enough.

```js
// Inside a Playwright test with the sample staff view already open.
const edit = page.getByRole('button', { name: 'Edit 14:00 class' });
await edit.click();
await page.getByLabel('Places booked').fill('4');
await page.getByRole('button', { name: 'Save count' }).click();
if (!await edit.evaluate(el => el === document.activeElement)) throw Error('Lost edited row');
const result = page.locator('#result');
if (!await result.isVisible() || !/14:00: 4 of 6/.test(await result.innerText())) throw Error('Missing result');
```

For small models: do not stop after the first green test. Change one value that should fail, one value that should work, and one state that should reverse the work. Check the result each time. If there is no browser, list the specific unverified cases instead of claiming a pass.
