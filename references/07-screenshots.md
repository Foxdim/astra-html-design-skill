# 07. Take, read, and compare screenshots

**Goal:** Find a problem you can describe and test. A picture shows one moment. A picture cannot prove that a button works.

## Pick a tool

| Question | Tool you need | If you do not have it |
|---|---|---|
| Does the title break in a bad place? Is the crop right? | A real screenshot and a person or model that can see it | Estimate lines from the page layout. Mark the visual check as missing. |
| Does a button work? | A browser and real input or browser automation | Inspect the event code. Do not claim it works. |
| Why is the box this wide? | Browser developer tools (DevTools) or access to the page's live HTML tree (DOM) | List possible rules in the source. Mark them as guesses. |
| Which pixels changed? | Two images from the same setup and an image comparison tool | Compare side by side at the same scale. Do not make up a match score. |
| Where did keyboard focus go? | Keyboard steps, `document.activeElement`, and the accessibility tree | Check which elements the code removes or hides. |
| Why is motion slow? | A browser performance recording, frame trace, or video | Name likely costs. A still image cannot show frame time. |
| Is the page easier for real people? | User testing or approved product data | Call your view a design judgment, not measured user behavior. |

A tool named “snapshot” may return only text. If it lists buttons and headings, use it to check names and roles. To judge spacing or color, open an actual image. A remote browser may not see your local server. Do not expose a private app on the internet to make a test work.

## Step 1. Set up a fair test

1. Use an approved test page and fake data. Check whether any action reaches a real server. Do not test with a real payment, deletion, or customer record.
2. Open the correct page. Look for a unique heading or result. A login page can return HTTP 200 too.
3. Write down the conditions. Use the same conditions again after the change.

```text
Page and build:
Test data and account type:
Language, theme, motion setting:
Browser version and operating system:
Viewport width x height in CSS pixels, device pixel ratio (DPR), zoom:
Scroll position, keyboard focus, open controls, and last action:
```

4. Wait for the result that matters. Example: wait for “3 shows”, not just a heading. Check that the right font is in use. For an important image, check `complete && naturalWidth > 0`. `document.fonts.ready` can finish even if a font failed. A fixed two-second wait is not proof. A page with live updates may never reach network idle.
5. For still comparisons, keep content, time, cursor, and motion stable. Also test the real page with motion on. Do not hide the broken area to make a comparison pass.

## Step 2. Take the pictures

Pick one method. Keep files private. Images can show account names, messages, addresses, and private URLs. Do not share session files, cookies, tokens, or traces.

### Method A: Chrome or Chromium DevTools

1. Open DevTools. Turn on the device toolbar. Enter a width and height. Check zoom and DPR. Reload if the page reads the size only at startup.
2. Open the DevTools command menu. Use `Capture screenshot` for the visible area. Use `Capture full size screenshot` for the full page. Names may vary by browser version and language.
3. In Elements, select the problem element. Use `Capture node screenshot` for a close view. Also keep the picture that shows nearby content.
4. Scroll to the middle and bottom. Take separate pictures of a fixed bar, an open dialog, an error, and a keyboard focus ring if they matter.
5. Open each PNG at 100% size. The “fit” view can hide single-pixel errors. Full-page mode may miss lazy images, items inside scroll panels, and native system menus. Use a local system screenshot if a native control is missing and recording is permitted.

### Method B: An agent with browser tools

Read the actual tool list. Do not invent tool names. Set the viewport. Navigate. Inspect the page structure. Wait for a useful result. Save a screenshot. Open the image with an image reader. Measure any suspected issue. Perform one action. Read the new page structure and take a second picture. Check console errors and network failures.

Prefer a role and name, such as button “Clear filters”, over fixed coordinates. Read new element references after the page changes. If a click is blocked, inspect what covers the target. Do not force a click to hide a bug.

### Method C: Local Playwright

Use the [setup instructions](../USAGE.md). These commands require Node.js, Playwright or Playwright Core, and a matching Chromium browser. Run from the skill folder. Use a new output folder each time.

```sh
node scripts/capture.cjs demo first-run "#count"
node scripts/test-demo.cjs workshop-run
```

The first command records the starting page. The second tests the demo's actions. Neither command judges visual quality. For another page state, write steps for that page. This example expects a Playwright `page` with the [demo](../examples/index.html) already open:

```js
await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole('combobox', { name: 'Screen' }).selectOption('2');
await page.getByRole('checkbox', { name: 'Only shows with seats' }).check();
const clear = page.getByRole('button', { name: 'Clear filters' });
await clear.waitFor({ state: 'visible' });
await page.evaluate(() => document.fonts.ready.then(() => true));
await page.screenshot({ path: '390-empty-view.png', animations: 'disabled' });
await page.locator('main').screenshot({ path: '390-empty-detail.png' });
await clear.click();
await page.waitForFunction(() => document.querySelector('#count').textContent === '3 shows');
```

An element screenshot may scroll the page. Capture the normal view first. Use a clean output path outside the public web folder.

## Step 3. Choose screen sizes

| Condition | Look for |
|---|---|
| 320 x 720 or the smallest supported size | Lost text, tiny controls, missing action, page wider than the screen |
| 390 x 844 | Image crop, mobile forms, navigation, long labels |
| 768 x 1024 and middle sizes | Columns added too early, awkward space, sidebar conflicts |
| 1280 x 720 | Tall header, unreachable dialog button, short laptop problems |
| 1440 x 900 or wider | Lines too long, far-apart controls, cards stretched too wide |
| One pixel before, at, and after a layout change | Rules that overlap or leave a gap |
| Narrow parent inside a wide page | Components that depend on the window instead of their own space |
| Keyboard, zoom, dark mode, reduced motion | Bugs hidden in the default view |
| Physical phone or a second browser engine | Touch, address bar, on-screen keyboard, fonts, native controls |

Pick the rows that matter. Drag the window slowly between sizes if you can. Two good pictures can hide a broken size between them. A tiny desktop window is not a real phone test.

## Step 4. Read an image in five passes

1. **Small view.** Name the three areas that stand out first. Is a banner stronger than the user's task? Look at the main edges, groups, and empty space. Do not judge small text here.
2. **First screen.** Ask: Where am I? What can I do? What do I need to know first? Does the main action look connected to the right item? Scrolling is fine. A hidden or unreachable action is not.
3. **Actual size.** Follow the left edge, headings, labels, fields, column ends, last lines, icons, and focus rings. Find single letters on a line, clipped accents, awkward units, weak contrast, cut-off faces, soft images, or numbers that do not line up.
4. **Before and after an action.** What changed? Is the result clear? Did focus or scroll jump? Test errors, clearing a filter, opening and closing a panel, and going back. Use video or a performance trace for motion problems.
5. **Hard case.** Try the longest name, no image, no results, one result, larger text, an error, or a short screen. Find one issue that a width check could miss. See the [single-letter example](11-workshop.md).

Use this report format: **place + visible fact + effect + confidence + next test**. Example: “At 320 px, the second title ends at the right edge. Seat status is not visible. The picture confirms the symptom. Check the grid widths to find the cause.” Do not name a CSS rule as the cause until you test it.

## Step 5. Match a reference image

1. Check if the image is cropped. Does it include browser controls? Do you know the CSS width and DPR? A 1440-pixel image is not always a 1440 CSS pixel page. If size is unknown, start with ratios.
2. Mark the page edges, logo, main columns, heading top, text baselines, image box, button height, and next section. Example: edges at 120 and 1320 in a 1440-wide picture leave 1200 units. The content uses about 83% of the width. One picture cannot tell you if the container has a maximum width.
3. Compare line breaks, letter shapes, and line spacing. If the real font is missing, choose a similar width and say it is a substitute. Sample colors inside flat areas, not at shadow edges. Use original assets only when available and allowed.
4. Build the large blocks first. Then match type and spacing. Then adjust crop, color, corners, lines, and shadows. Use real HTML. Do not turn a screenshot into a background with invisible buttons. Mark mobile layouts and states that you had to infer.
5. Take a new picture under the same conditions. Place one image over the other at 50% opacity in an image editor. Align their top-left corners. A constant shift may come from a container. A gap that grows down the page may come from repeated spacing. Fine marks around letters may be font rendering. Check each theory in the DOM.

Optional: use **ImageMagick 7** with two local PNG files of the same size. The skill does not run these commands automatically.

```sh
magick identify -format "%f %wx%h\n" before.png after.png
magick before.png after.png -compose difference -composite difference.png
magick compare -metric AE before.png after.png marked.png
```

`AE` counts changed pixels. It is not a design score. The compare command usually returns 1 for a difference and 2 for an error. If sizes differ, fix the setup or crop the same region on purpose. Do not stretch one image. Time, font smoothing, and operating system differences can create noise. Review each changed area before replacing an approved reference picture.
