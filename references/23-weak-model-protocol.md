# 23. Small steps for a model with limited context

**Use this guide when a long task is hard to follow.** Do one step at a time. Keep the goal and the last test result. You do not need to remember every guide. Do not ask the user to approve every small step.

**Before design:** Choose the first thing to see, the fact to compare and the next action. If the subject sells the page, get a usable asset first. Do not draw a placeholder and call it finished. For a work tool, make the work itself the focus. See [33 Art direction](33-art-direction.md).

**Non-negotiable code rules:**
- Write **all** code identifiers (`id`, `class`, `name`, `data-*`, `#anchor` hashes, CSS variables, JS variables/functions/object keys, storage keys, comments) in **English**, even when the UI text is in another language.
- Never render a 3-button `System / Light / Dark` bar by default: follow the device theme silently on first visit and build **one** theme-adaptive toggle control styled to fit the page ([31 Themes](31-themes.md)).
- For an admin or dashboard sidebar: put an icon + label on every nav item, add a **top-right collapse-to-icon-rail button** on desktop, add a mobile menu drawer on narrow screens, and make sure every `#section` link exists ([12 Modern GUI](12-modern-gui.md)).
- Sidebar must stay in view on desktop: `lg:sticky lg:top-0 lg:h-dvh`, never `lg:static`. Every nav link gets `aria-label` + `title` so rail mode keeps names.
- Off-canvas drawer: `inert` while closed; while open, `inert` on the rest of the page; on close, focus returns to the menu button.
- Search: `text.toLocaleLowerCase(locale)` on both sides, never plain `toLowerCase()`.
- Filter chips over one list: `button` + `aria-pressed`. No `role="tab"` without real `tabpanel`s and arrow keys.

**Keep this last step even if space is short:** Open the phone picture. Read a whole row or one product offer. Use the main action. Check a number yourself. Open the second record with large text. Try one bad value, one good value and cancel or undo. Check where focus went. Fix real failures. Run each case again. Check the other theme. See [32 Self-check](32-self-check.md) and [36 State checks](36-state-checks.md). Repeat on every page.

## Start with four short lines

```text
User wants:
Must keep:
Tools I can use:
I will know it works when:
```

Example:

```text
User wants: Fix the order list on a phone.
Must keep: Prices, names, existing filters, desktop layout.
Tools I can use: File editor and browser. No image reader.
I will know it works when: At 320 px the price stays readable and the page fits.
```

These are working notes. Do not send long notes instead of completing the job. If the user asks only for a review, do not edit. If the user asks for working code, do not stop after a plan.

## Choose one route

| If... | Then... | Stop this step when... |
|---|---|---|
| You have an existing app | Find the page and the files that create it. | You can name the source of the part you will change. |
| The page uses a CSS framework | Check [24 Framework selection](24-framework-selection.md). Identify the version and the CSS this page loads. | You know which guide to use. If you cannot tell, do not change the build or install another framework. |
| You need a new page | Write the main task. Pick one [recipe](21-design-recipes.md). | You know the order of content on a phone and a large screen. |
| You are building a new page or adding themes | Read [31 Themes](31-themes.md). Follow the device automatically on first visit. Build one theme-adaptive toggle button (no System button unless requested). | Initial load matches OS without saving to storage. Clicking the single toggle updates colors, `color-scheme`, icon/thumb, and inline SVG charts, and survives reload. |
| You have a picture to match | Read [07 Screenshots](07-screenshots.md). List visible facts. | You know the main edges and what the picture cannot show. |
| A control does not work | Repeat the failure. Read [08 Debugging](08-debugging.md). | You have one cause to test. |
| The page works but looks wrong | Pick one issue from [19 Visual polish](19-visual-polish.md). | You can say what should visibly improve. |
| You cannot use a required tool | Use the next best check you have. | You know exactly which result is still unknown. |

## Work in small units

1. Pick one visible result. Example: “Show the selected record name beside the button.”
2. Read only the needed source and one relevant guide. If you have no file reader, use the text provided. Never claim to have opened a missing file.
3. Make the smallest complete change for that result. Keep existing data and unrelated work. If writing a new page, finish one real path before you add more sections.
4. Test the result. If it fails, record the actual output. Try one different cause. Do not repeat the same command with the same broken input.
5. Check a nearby case. Example: use a second record with a longer name. If that fails, fix it before moving on.
6. Compare the result with the original request. If part of the request is missing, choose it as the next unit. If the work is complete, stop.

## If you get stuck

- **You do not understand a term:** Look in the [plain English glossary](../USAGE.md). Replace the term with a concrete instruction. Example: “Improve hierarchy” means “Make the job title easier to notice than the timestamp.”
- **Two instructions seem to conflict:** Check the user's actual request and the project rules. A guide is not permission to change the task. If the answer affects a real transaction or cannot be safely inferred, ask one focused question.
- **Two fixes failed:** Undo only your own failed attempts. Make a small example that still fails. Compare parent and child sizes, or trigger and result. Try one test that can show your guess is wrong.
- **The tool reports an error:** Read the error. Check the file path, input, permissions, and setup. A failed command is not proof the product is broken.
- **You have no browser:** Check the code and name a manual test. Do not say that the page fits.
- **You can save images but cannot read them:** Report the paths and measurements. Ask for visual review only if it is needed. Do not invent an image description.
- **The user says “continue”:** Read the last handoff. Resume the next unfinished item. Do not rewrite working files just to restart.

## Save a short handoff before changing context

```text
Goal: Find an invoice and read the total on a phone.
Keep: Filter and desktop layout. No backend change.
Done: Name now wraps. Amount and unit stay together.
Proof: Measured page width at 320 px. No extra width.
Unknown: I cannot see the screenshot. Visual check still needed.
Next: Check the amount on the longest invoice and test the clear button.
```

This example is not a result you may copy into a report. Replace it with facts from the current task.

## Finish in three lines

```text
Changed: What the user can do now.
Checked: What you actually ran or saw, and the result.
Not checked: Important missing test or tool, if any.
```

If the user asked for code in the answer, include complete code. If you edited their files, point to those files. Do not say “all done” when a known failure remains. Do not claim “works on all devices” from one browser.
