# 32. Test your own page before you hand it over

**When you build a page, you own the fix.** Do not hand the user a broken page and a list of tests they could run. For review only, stop at the findings. If a tool is missing, name the check you could not do. Do not invent evidence.

## Start with the real page

Run the [review command](../USAGE.md) on the page you just made, not the skill demo. Pick one visible sign of readiness and one main action. A selector that matches every button is not useful. For each warning, fix a confirmed problem, explain an intentional result with evidence, or say what is unknown.

Open `390x844-view.png` and `1280x720-view.png` at readable size. The `full` image answers a different question: what comes later? A saved screenshot is not an image you inspected. If you cannot open pictures, use the report and DOM checks. Do not claim a visual review.

## A. Sell or select a product

1. Cover the title and caption. Can you identify the object? If a bag is just a rectangle with dots, the caption is doing all the work. Use an approved photo, an original illustration with a clear shape, or a layout led by type. If you can create an asset, check the label and crop. Do not invent an award, a popularity claim, or a product origin to fill space. Mark demo data near the decision.
2. Find the price, variant and next step. In a practice run the first add button began at y=2666 on a phone 844 px tall. The user had to pass the brand story and three tasting cards first. Test the product, price, options and action together before the story. A button below the first screen is a question, not always a bug. Do not shrink all text to make it fit.
3. Check one source of truth. A 250 g pack for 240 costs `240 / 250 = 0.96` per gram, not `1.04`. Use numbers for math and format only the result. Compare the option, unit price, button, cart row and total. Read the visible UI copy carefully. Check for made-up words and conflicting dates or stock claims.
4. Add two packs at 440 each. Expect 880. Increase once. Expect 1320. Add the same size with a different grind. Expect two lines. Add the original combination again. Check the count, price and total. Remove the last unit. Check the empty state, focus and disabled checkout. Try the same limit from the form and the cart. Never report a successful addition if nothing changed.

## B. Find a record

1. At 320 and 390 px, read the first **entire** record: identifier, destination, state, date and action. Inspect the longest record too. The page may fit while six squeezed columns overlap. A five-letter action stacked over five lines fails even if you can click it.
2. Check computed `table-layout`, cell widths, `white-space`, `overflow-wrap` and padding. A later desktop rule can override an earlier mobile rule. `overflow-x: auto` on a wrapper does not help if a fixed table already squeezed the columns. Check `cellSpills` and `splitWords` inside the table. A scrollable container is not permission to ignore its children.
3. For lookup, try a compact row with the identifier and status first, then key facts and a real detail button. For comparison, keep useful column widths and allow only the labeled table region to scroll. Reach both edges by keyboard. Check [17 Dashboards](17-dashboard-design.md) and [04 Layout](04-layout.md). Test the width where the columns return, not just phone and desktop.
4. Search for a sample name, then pick a status with no matches. Verify the empty message. Clear the filters. Check the count and focus. If status counts stay global, label their scope. Use locale-aware case folding (`toLocaleLowerCase(locale)`) so accented queries match reliably. A fixed sample day must not silently turn into today's date.

## C. Open a drawer or modal

1. Open it from the second item, not just the first. Check the title and the actual item. If the background is blocked for the mouse, it must also be blocked for the keyboard. Try a native `dialog` with `showModal()` for a modal. Do not trap focus in a non-modal sidebar.
2. Press Shift+Tab at the first control, then Tab from the last. Check that page controls behind the overlay are not reachable. After changing quantity or deleting a row, check where focus went. Escape should return focus to the **actual opener**, not always a header button. Repeat from another opener. If that element disappeared, use a logical nearby control.
3. Check a short screen and larger text. Reach the last action and close button. A closed drawer with `visibility: hidden` is not a visible spill. An open one still needs testing. The capture script does not click anything. Use [36 State checks](36-state-checks.md) for the separate dialog tool. Test [35 Rules and copy](35-rules-and-copy.md) on both create and edit.

## D. Test the theme, sidebar, and code hygiene

Read [31 Themes](31-themes.md). Run contrast checks on the same text and inline SVG charts with both backgrounds. In one example the light page passed, but the dark subtitle was only 4.02:1 against its background. Small normal text needs 4.5:1. If one accent is both text and a button fill, check both pairs before changing it. Use separate color roles when needed. Never load a dark/light dashboard chart via `<img src="chart.svg">` with only `@media (prefers-color-scheme: dark)`—verify that inline chart strokes and labels update when the page's theme toggle is clicked, and check that custom CSS dark rules match `html[data-theme="dark"]` rather than an unused `.dark` class.

Verify that a clean first visit follows the device theme automatically without saving to `localStorage` and without rendering a 3-button `System / Light / Dark` bar (unless requested). Click the single adaptive toggle button, try keyboard activation (`Tab` + `Enter`/`Space`), reload on a local HTTP origin, and test a second tab plus blocked storage and invalid stored values. If the page has an admin/dashboard sidebar, click the top-right collapse button on desktop to verify icon-rail mode (icons centered, labels hidden cleanly, every link still has an accessible name, `<main>` expanding with zero dead padding gap). Scroll to the bottom at 1280 px and confirm the sidebar footer (theme toggle) is still on screen. At 390 px: press Tab from the top with the drawer closed and confirm focus never lands on an off-screen link; open the drawer, Tab past its last control and confirm focus stays inside; press Escape and confirm focus returns to the menu button. Search with an uppercase query that contains a locale-specific letter (for Turkish: `AYAKKABI` must find `ayakkabı`). Finally, scan your HTML and JS to ensure all code identifiers and comments (`id`, `class`, `data-*`, variables, functions, `//` and `<!-- -->` comments) are in English and every `#anchor` link matches an existing element ID.

## Fix and repeat

For each confirmed problem keep one short record: **condition / evidence / cause / change / same test after the change**. Example: “390 px, Details action wrapped across five lines. The table forced six equal columns. I changed the phone layout to rows. At 390 and 320 px the action fits on one line and opens the correct record.” Only say this after checking it. If warnings remain, explain them. Do not change selectors to avoid a problem or hide overflow at the page edge.

## When the task is to evaluate the skill

Keep the builder's original HTML and assets unchanged. Record the brief, version, screenshots and failed conditions. Separate a missing instruction from a skipped instruction and a tool limit. Put the smallest useful check in the main route, not only in a new guide. Test that the updated tool catches the old failure and does not flag a known good example. A detector finding a problem is **not** proof that a model can fix it. To measure that, have the builder use the revised skill in a new output folder when authorized. Compare the same task and conditions. Do not pass the builder a hand-corrected page.

For a fair comparison keep the model, tools, time budget, language and brief fixed. Use another subject to test transfer separately. Do not compare scores across unrelated briefs. Hide the version labels when reviewing two results if possible. Ask which first screen makes the decision clearer, which detail belongs to this subject, and which result still works after a mistake. Record the evidence for each answer. A repeated failure across runs matters more than a single lucky success.

Use four labels: **observed**, **failed**, **not checked**, **not relevant**. Keep these separate: visual character, truthful content, decisions and recovery, keyboard use, layout under stress, theme behavior, and runtime cost. Invalid writes, inaccessible primary actions, lost work and misleading totals block release even if the page is beautiful. Do not average them away.
