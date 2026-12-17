# 22. Compare two designs with the same content

**Exercise:** Find the job that needs review. Check its name and its proof. Decide whether to mark it ready. Before reading the answer, look at each picture and name the first thing that draws your attention.

## A. Wide screen: too many competing areas

![Practice version with oversized heading and competing row decorations](../examples/dashboard/evidence/wide-before.png)

![Working version with a compact heading, aligned queue, and proof](../examples/dashboard/evidence/wide-after.png)

These are two versions of the [same sample dashboard](../examples/dashboard/index.html). The [test script](../scripts/test-dashboard.cjs) adds a temporary style for the first picture, then removes it for the second. It does not compare two unrelated projects. It does not measure a real person's speed.

**Find the differences.** Look at the heading height, row spacing, and the selected record. Check how much of the list fits. Compare the space given to decorative boxes with the space given to the actual proof. A stronger color is not automatically better. The task is to find a record and verify its artwork.

```css
/* Practice mistake: all rows compete with the selected row. */
.job { margin-block: 1rem; border: 2px solid #8178f5; box-shadow: 0 8px 18px #6653cf30; }
```

```css
/* Better starting point: group rows, then mark only the current one. */
.job { border: 0; border-block-end: 1px solid var(--line); }
.job[aria-current="true"] { box-shadow: inset 4px 0 var(--ink); }
```

These snippets explain one change. Read the [actual CSS](../examples/dashboard/dashboard.css) for the full layout. A row can still be a card when it represents an independent item. Here the rows form one queue, so a shared edge helps comparison.

**What changed in the 1280 x 800 captures:** The first picture shows four complete rows. The action is below the picture. The second shows all six jobs and the “Mark ready” button. The point is not to force everything onto one screen. The point is to spend space on the work instead of a repeated frame.

**Check the height too.** At 1280 x 720, the original large proof pushed the button below the first screen. For short laptop screens, reduce the proof width from 10.5rem to 9rem and the space around the heading. Keep the full button height. The test checks the bottom edge of the button, not just page width.

![Short laptop view with the action visible](../examples/dashboard/evidence/short-screen.png)

## B. Narrow screen: a list and a detail panel

![Narrow screen forced to keep a wide layout](../examples/dashboard/evidence/narrow-before.png)

![Narrow layout with search and selectable jobs](../examples/dashboard/evidence/narrow-after.png)

![Job detail after a narrow-screen selection](../examples/dashboard/evidence/narrow-detail.png)

**Bad rule:** Force the whole workspace to stay wide. The right side is outside the first screen. Hiding the overflow would also hide the proof.

At 390 x 844, the test used a 36rem list, a 21rem panel, and a 1.25rem gap. With 16px per rem, the workspace needed 932px. It started 16px from the left. The extra page width was `16 + 932 - 390 = 558px`. The normal layout had 0px of extra width. The times also need context. When the column headings disappear, each row shows “Due” above the time.

**Better rule:** Put the list first on a narrow screen. When someone chooses a job, take them to the detail heading. Keep a real return button. When they return, focus the selected job. This is more than a change in width. It is a different path through the same information.

**Test it:** At a narrow size, pick the second job with the keyboard. Read the selected title. Return to the list and check focus. Repeat the task with a filter on. If you cannot see the pictures, use the test results for dimensions and focus only. Do not claim the page looks better.

## C. State change: a record leaves the list

**Bad behavior:** A user chooses “Needs review”, marks a job ready, and the row vanishes. Nothing explains the change. Focus falls back to the page body. The user may repeat the action on the next job.

**Better behavior:** Update the status counts, list, and details from the same data. State which job changed. Provide Undo while that change is still available. If no results remain, show what to do next. Do not pretend a real service accepted a change. This demo keeps changes in memory until reload.

**Try it:** Search for the first job by title. Select “Needs review”. Mark the job ready. Check the empty state and the confirmation. Undo. Verify the original job is back under the original filter. Try a search that matches nothing. Clear it and check the keyboard position.

## D. A measurement is not a design judgment

Compare the [broken title](../examples/evidence/bad-wrap.png) and the [fixed title](../examples/evidence/empty.png) from the cinema. Both can have zero horizontal overflow. Only the first picture has a single letter on its own line. Read [11 Workshop](11-workshop.md) for the exact cause.

**Answer format:** “In the first picture I can see __. This matters because __. In the second picture __ changed. A browser test must still check __.” If you have no image reader, say so and name the check a person should make.
