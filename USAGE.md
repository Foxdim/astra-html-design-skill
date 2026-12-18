# Astra HTML Design v2.6.0: setup and use

**Start with [SKILL.md](SKILL.md).** This is a set of instructions, examples, and tools. It does not train a model or give it new permissions. A text-only model cannot see a PNG just because it has this skill. All guides work offline. Browser automation is optional.

## Install the skill

**Kilo:** The path must be `<project>/.kilo/skills/astra-html-design/SKILL.md`. This project already has that folder. For a new project, extract the ZIP into `.kilo/skills/`. The ZIP contains the `astra-html-design` folder. Do not put it inside another folder with the same name. Start a new session and check the skill list. Ask for `astra-html-design` by name if it does not load automatically.

**Another agent:** If it supports `SKILL.md`, put the whole folder in its skill search path. Keep the file names and relative paths. If it cannot load skills, give it the text of `SKILL.md` first. Then give it only the guide needed for the current step. An agent cannot read an archive just from its file name.

**Check the loaded copy:** Look at the path and version of `SKILL.md`. A project and a global skill folder may contain different copies. If the loader shows an old version, start a new session or open the intended file directly. Resolve its guides, examples and scripts from that same folder.

**Small context window:** Give one task at a time. Keep the six-line handoff from the main file. Do not send every guide or every image at once. If the answer must stop, finish the current file, name the next file, and keep the last known working state. On “continue”, resume there. Do not replace missing code with comments.

| Task | Reading order after `SKILL.md` |
|---|---|
| Learn the method | 11, then 01 and 02 for a new task, then 10 |
| New page | [33 Art direction](references/33-art-direction.md), then [34 Images](references/34-images.md) if needed. Use 01, 06 and 02 for details. Check with 32 and 36. |
| Rules, copy, forms and editing | [35 Rules and copy](references/35-rules-and-copy.md), then [36 State checks](references/36-state-checks.md) |
| Match a picture | 07 reference steps, 02, 04, 03, 05, then 07 comparison and 10 |
| Fix a bug | 08, the guide for the cause, 07 to repeat the case, then 10 |
| Fix speed | 09, the guide for the cause, then measure again |
| Review only | 07, 08, 10. Do not change files. |
| Modern web app | 12, then 15 if styles are shared, then 19 and 20 |
| More original visual design | 16, then 13 or 14. Use 21 if you need a starting layout. |
| Dashboard or CRM | 17, then 22. Try the print queue below. |
| Small UI effects | 18 for feedback, 05 for state, 09 if motion is slow |
| Model loses track of instructions | [23 Small steps](references/23-weak-model-protocol.md), then one guide for the current step |
| Existing CSS framework | [24 Identify the stack](references/24-framework-selection.md), then [25 Tailwind](references/25-tailwind-css.md) or [26 Bootstrap](references/26-bootstrap.md) |
| Theme or integration | [27 Customize](references/27-framework-customization.md) or [28 Integrate](references/28-framework-integration.md) |
| Styles missing or in conflict | [29 Debugging](references/29-framework-debugging.md) |
| Compare plain CSS, Tailwind 3, Tailwind 4, and Bootstrap 5 | [30 Working examples](references/30-framework-examples.md) |
| Automatic device theme and single adaptive toggle | [31 Themes](references/31-themes.md), then the relevant CSS guide |

## Example prompts

```text
Use astra-html-design. Read guide 24. Check which CSS framework and
version this page loads. Keep the current build. Make the booking form
easy to use on a phone. Use the project's own controls and colors.
Preserve field names, validation, and submission. Do not add a CDN.
Check the production build and the keyboard path if tools are available.
```

```text
Use astra-html-design v2.2. Read guide 23 first. Build a modern web app
for a support team. The main job is to find the oldest unanswered message.
Use sample records. Do not send messages. Follow guide 17 for the queue.
Keep the list easy to scan. Show one selected conversation on a wide screen.
On a phone, make it easy to read the conversation and return to the list.
Test one long name, no matches, and the keyboard path. Tell me what you
actually checked. Keep the interface in English.
```

```text
Use astra-html-design. Read SKILL.md first. Read one guide at a time.
Fix horizontal scrolling in the order list on a narrow screen.
Keep the existing design and form fields. Try a long product name,
a negative total, no results, and keyboard input. Tell me what you
measured, what you saw, and what you could not test.
```

```text
Use astra-html-design. Build a plain HTML, CSS, and JavaScript page
for a weekend pottery class. Help visitors choose a date.
Use a calm style. No external dependencies. No photos are available.
Mark sample data. Compare two layouts and build one. Test a narrow
screen, a short screen, a full class, and the keyboard path.
Do not pretend to send a real booking.
```

```text
Use astra-html-design for a review only. Compare the reference image
with the page under the same conditions. List blocked tasks first.
For each issue, give the location, effect, evidence, possible cause,
and one way to test it. Do not edit files.
```

## Plain English for common terms

| Term | Simple meaning | What to do |
|---|---|---|
| Visual hierarchy | The order in which things stand out | Make the most useful thing easy to notice first. |
| Baseline | The line that most letters sit on | Compare text positions, not only box centers. |
| Viewport | The part of the page the browser can show at once | Record its width and height before comparing pictures. |
| Breakpoint | A size where a layout rule changes | Check just below it, at it, and just above it. |
| Overflow | Content needs more room than its box gives it | Find the first box that cannot fit. Do not just hide the extra part. |
| Clipping | A box cuts off part of its content | Look for missing text, controls, and focus rings. |
| State | What is true about the UI right now | Name the normal, waiting, empty, failed, and finished views that apply. |
| Focus | Where keyboard input goes next | Press Tab. Look for a visible mark on the right control. |
| DOM | The live tree of elements in a browser | Check whether missing content exists in the tree. |
| Accessible name | The name a browser gives a control for assistive tools | Check that the name tells a user what the control does. |
| Regression | Something that worked before a change but fails now | Repeat a nearby task that used to work. |
| Evidence | Something you actually saw or measured | Give the test, conditions, and result. Label guesses as guesses. |
| Utility | A class that does one small job | Check the computed value, not just the class name. |
| CSS entry | The source file that starts a bundle of styles | Follow it from the actual page before editing anything. |
| Reset | Global rules that change browser defaults | Check the impact on plain headings, inputs, and lists. |
| Source scanning | How Tailwind finds which classes to generate | Put complete class names in files the compiler reads. |
| Plugin | Code that adds behavior to a tool or component | Check which version loads it. Avoid starting it twice. |
| Theme override | Optional saved `light` or `dark` choice (`null` on first visit) | Keep storage empty on first visit so OS changes apply automatically. |
| Resolved theme | The actual light or dark colors | Use this value for the page, controls, inline SVG charts, and framework selector. |

If the model gets stuck, give it one small instruction: “Find the first failing step. Tell me what you observed. Pick one test that can prove your guess wrong. Run that test if you have the tool.”

## Open the example without installing tools

Open [examples/index.html](examples/index.html) in a local browser. It needs no server, network, build step, or extra package. Pick Screen 2. Check “Only shows with seats”. Try “Clear filters”. See [11 Workshop](references/11-workshop.md) for the expected result and sample screenshots.

Open [examples/dashboard/index.html](examples/dashboard/index.html) for a second example. It needs JavaScript but no network or server. Search for “Night Market”. Choose “Needs review”, mark it ready, and undo. Reload to restore all six jobs. It only changes sample data in the current tab. See [22 Before and after](references/22-good-vs-bad.md) for the visual exercise.

## Optional: run browser tests

You need a supported Node.js version such as 22 or 24, Playwright or `playwright-core`, a matching Chromium browser, and its system libraries. These are not inside the ZIP. If your setup already has them, skip the install. The scripts look for the driver near the script and in your current working folder.

If you have permission to install tools, open a terminal in a new, empty tools folder **outside the app**. These commands download packages and a browser. They need network access and disk space.

```sh
npm init -y
npm install --save-dev playwright
npx playwright install chromium
```

Keep the lock file in that tools folder. If a system library is missing, check the Playwright setup guide and your permissions. Do not turn off security settings.

These examples use paths from the skill folder. If you are in the tools folder, replace `scripts/...` with the full path to the script. Quote paths with spaces. The output folder is relative to your current working folder. Use a new private folder name each time. Its parent must exist.

```sh
node scripts/test-demo.cjs
node scripts/test-demo.cjs new-workshop
node scripts/test-dashboard.cjs new-dashboard
node scripts/test-frameworks.cjs new-comparison
node scripts/test-themes.cjs new-themes
node scripts/capture.cjs demo new-scan "#count"
node scripts/capture.cjs http://127.0.0.1:3000/shows new-page "main h1"
```

The last command is only an example. It needs an approved local site already running at that address. The script does not start a server. No script overwrites an existing output folder. If a run fails, it may leave partial results. Use a new name when you retry.

### How to use the four framework examples

The four static benchmark pages include a 3-radio fixture used strictly to test multi-framework parity in `scripts/test-themes.cjs` (new user interfaces should follow [31 Themes](references/31-themes.md) and build a single theme-adaptive toggle with silent OS detection). Start with [the plain CSS example](examples/frameworks/plain/index.html). Select Dark, Light, then System. The manual choice is stored under `astra.workshop.appearance` if storage works. System removes the override. A browser may handle storage differently for `file:` URLs. To test between tabs, use the same HTTP origin. The package does not change the host application's theme.

The [theme test](scripts/test-themes.cjs) uses Playwright to serve only the demo files through intercepted browser requests. No server or public URL is needed. It checks the initial choice, device changes, manual overrides, reload, keyboard controls, two tabs, unavailable storage, invalid data, and CSS with JavaScript off. The optional output folder receives dark screenshots. A browser simulation does not replace testing on a real phone.

Open [30 Framework examples](references/30-framework-examples.md). Each example has local CSS and uses the same JS and SVG. You do not need npm, a server, or a CDN to open a page. The `test-frameworks.cjs` command needs Playwright and Chromium. It checks all four pages at six widths. If you pass a new output folder, it also records small and large screens for comparison. This tests the included examples, not the application that hosts the skill.

**Only rebuild if you edit the Tailwind inputs, templates, or bundled framework versions.** Editing `output.css` by hand is temporary. The next build replaces it. The Bootstrap example uses local CSS, not its JS bundle. Its theme file stays separate. The build copies each framework's MIT license. It removes the Bootstrap source map link because the source map is not bundled.

To reproduce the CSS, use Node 22 or 24 and npm in a **new, empty tools directory outside the project**. The following commands use a POSIX shell. They download three separate sets of packages. Do not run these installs in the application. Create the subfolders first. If your package manager blocks optional native packages, the v4 compiler may not start.

```sh
mkdir v3 v4 bs
npm install --prefix ./v3 --ignore-scripts --save-exact tailwindcss@3.4.17
npm install --prefix ./v4 --ignore-scripts --save-exact tailwindcss@4.3.5 @tailwindcss/cli@4.3.5
npm install --prefix ./bs --ignore-scripts --save-exact bootstrap@5.3.8
```

Then, from the skill folder, pass the actual absolute path to that tools directory. The [build script](scripts/build-frameworks.cjs) checks the versions and runs the installed compilers. Use trusted packages only. The command writes CSS and license files only inside the examples and uses temporary build folders under the tools directory. Keep the tools directory and its lock files out of the distributed skill.

```sh
node scripts/build-frameworks.cjs /absolute/path/to/tools
node scripts/test-frameworks.cjs
```

### What does `test-dashboard.cjs` do?

It opens the local print queue. It adds and removes two practice styles in the browser. If you give it a new folder, it saves six PNG files: wide and narrow comparisons, a narrow detail view, and a short laptop view. Without a folder it runs checks without saving pictures.

The script checks the list, filters, selection, keyboard return, status change, empty state, undo, reset, page width, and reload at 14 widths. It also checks the action position at 1280 x 720. At 320 and 1024 px with a 200% root font, it checks that “Night Market” fits on one or two lines and its due time stays on one line. The theme test checks the heading and time labels at 320 and 768 px with larger text. See [how to test short values](references/04-layout.md). A larger CSS font is not the same as browser zoom. These checks do not judge the design or test a real printer.

### What does `test-demo.cjs` do?

It runs only on the local example. It adds a bad layout in memory, checks for overflow, removes the bad rule, and measures again. It also shows a bad line break that a width check misses. It tests the normal title, page width, some clipping signs, duplicate body IDs, the list, screen filter, empty result, Tab, Space, Enter, reset, and focus return. Widths: 320, 390, 607, 608, 609, 768, 1280, and 1440 CSS pixels. It also checks the basic list with JavaScript turned off. A failed check gives a nonzero exit code.

If you give an output folder, the script saves `before.png`, `after.png`, `bad-wrap.png`, and `empty.png`. It does not change the HTML or CSS files. Different fonts can change line breaks.

### Test the same data in two layouts

Compare the [visitor page](examples/atelier/index.html) with the [staff page](examples/atelier/desk.html). See [why they differ](references/33-art-direction.md). Both work offline. Their initial schedule is shared, not their live state. Run these commands from the skill folder with trusted local fixtures and new output folders:

```sh
node scripts/test-atelier.cjs
node --test scripts/test-rules.cjs
node scripts/check-dialog.cjs "$PWD/examples/atelier/index.html" new-visit '#review' 'dialog'
node scripts/check-dialog.cjs "$PWD/examples/atelier/desk.html" new-desk '#classes li:nth-child(2) button' 'dialog'
```

The atelier test checks the two directions at seven size and theme settings. It tests the image source, totals, rejected inputs, cancel, save, filters and exact focus. The [rule examples](scripts/test-rules.cjs) separately demonstrate date, price and schedule assertions without a browser. They are not a scan of your project. The [dialog command](references/36-state-checks.md) clicks a specified, safe, local opener and tests the open state at six settings. Never use it on a destructive control. Both browser commands work without axe but then skip axe checks. An unexpected result in `test-atelier.cjs` exits 1.

### What does `capture.cjs` do?

**For a page you built, use review mode first.** Run from this skill folder. Replace the path and selectors with your own. Use a new private folder for each run. For optional accessibility checks, make `axe-core` available next to Playwright in the approved tool environment. Do not change project dependencies for a scan. Set `ASTRA_LOCALE` to a BCP 47 browser locale tag such as `de-DE` to override `en-US` for capture and dialog checks.

```sh
node scripts/capture.cjs --review /absolute/path/index.html new-review 'main' '#add-btn'
node scripts/capture.cjs --review http://localhost:3000/orders new-list-review 'tbody tr:first-child' 'tbody tr:first-child button'
```

Review mode accepts a trusted absolute local HTML file or a local URL. For file input, the browser blocks HTTP(S) requests. Use an authorized local server for apps with imports, APIs or storage tests. Review adds dark mode at 390 and 1280 px and a 200% root font at 320 and 1024 px. It also resizes the light 390 px page to 768, 1280 and back to 390 px in the same tab. That makes nine page loads and 21 pictures. Compare `resize-390.png` with `390x844-view.png`. Check your own layout boundaries separately. These are sample conditions, not all combinations.

At 390 and 1280 px the optional axe check runs available WCAG 2.0, 2.1 and 2.2 A/AA tagged rules in both themes. `accessibility.failures` gives counts and up to ten targets per rule. `accessibility.manual` lists incomplete checks. Missing `accessibility` means no scan for that run. This is not a compliance verdict. Inspect gradients, pictures, keyboard use, and interaction states yourself.

**Exit 2:** Read `report.json` and open the named pictures. Investigate each warning. `cellSpills` points to possible text crossing a table cell. `actionTop` records the optional action's position. `hiddenOutside` counts hidden off-screen boxes separately. `scrollAreas` and `outside[].localScroll` help locate local scroll regions. Verify that they actually work. **Exit 1:** The run failed. **Exit 0:** Recording finished, not proof of quality. See [32 Self-check](references/32-self-check.md) for manual tests and the fix loop.

`notes` are questions, not failures. A final button below the screen can be correct. Look for the subject and the start of the task before trying to shorten a page. `covered` samples the visible centers of common controls, headings, values and elements with `data-review` for fixed or sticky layers. It can miss partial overlap, pointer-transparent layers and problems after scrolling. It skips background checks for a modal. Test with the longest error and the keyboard open. A sticky button that covers a total is worse than one that needs a short scroll.

**Basic capture without `--review`:**

It takes a target (`demo` or a local HTTP or HTTPS URL), a new output folder, and an optional CSS selector. The selector must match one visible element. Pick a sign that the data is ready. A heading alone may not prove this.

It opens a fresh Chromium page at each size: 320 x 720, 390 x 844, 768 x 1024, 1280 x 720, and 1440 x 900. It uses CSS pixels, DPR 1, `en-US`, light mode, and reduced motion. It saves two PNGs per size: `view` for the first screen and `full` for the full page. It also writes `report.json`. Resizing a desktop browser is not a physical phone test.

| Report field | Meaning |
|---|---|
| `viewport`, `document`, `overflowPx` | Visible size, scroll size, and extra page width. Zero does not mean all content is visible. |
| `outside`, `clipped` | Up to 30 possible issues per group. A closed menu, scrollable table, or decoration may be intentional. These lists do not find every clip. |
| `splitWords` | Up to 30 possible breaks inside short Latin words, numbers, or times in common labels, headings, and controls. Use the tag and vertical position to find each one. The report stores lengths and line counts, not the words. It skips text nodes over 120 characters. Intentional hyphenation, vertical writing, or mixed fonts can produce false alarms. Check the picture or the live text before editing. |
| `duplicateIds`, `missingAlt`, `missingAnchors` | Repeated IDs in the body, images without an `alt` attribute, and broken in-page `#anchor` links. This does not check the quality of alternative text. |
| `offscreenFocusable`, `unnamedControls`, `brokenTabs`, `unpinnedSidebars`, `nonAsciiCode` | Visible focusable controls off-screen (e.g. a drawer missing `inert`), links/buttons with no accessible name, `role="tab"` with no `tabpanel`, tall non-sticky desktop sidebars, and non-ASCII identifiers or comments. |
| `brokenImages`, `pendingImages`, `failedFonts` | State when measured. Lazy images may still be waiting. CSS background images are not counted. |
| `errors` | Counts for page errors, console errors, HTTP errors, and failed requests. One problem can appear in more than one count. |

**Exit code 0 means recording finished. It does not mean the design passed.** The script does not sign in, click buttons, inspect inside frames or shadow roots, or scroll through every lazy image. Very long pages may hit browser or memory limits. If fonts or data never finish, stop the run and isolate the cause. Use [07 Screenshots](references/07-screenshots.md) to read the pictures.

**Privacy:** Only test trusted local pages with sample data. A local address check is not a network sandbox. A page may redirect or load remote assets. Basic mode visits the page five times, review mode nine times. Screenshots can contain everything visible. Reports may include element IDs and selectors. Keep the output outside public folders. Do not upload it without permission.

## If something fails

| Problem | Next step |
|---|---|
| Driver not found | Check the current folder and Node install. If you only have an agent browser, use method B in guide 07. |
| Browser will not start | Check the Chromium version, system libraries, and permissions. |
| Page will not open | Check server, port, protocol, and browser location. Do not disable TLS checks. |
| Selector times out | Check the page, redirects, data state, visibility, and number of matches. |
| A PNG exists but the model cannot see it | Report the file and measurements. Say that visual review is still needed. |
| No command or write access | Review the source you have. Give manual test steps. Do not claim you ran them. |
