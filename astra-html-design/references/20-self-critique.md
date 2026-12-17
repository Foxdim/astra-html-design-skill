# 20. Review your own design

**Goal:** Catch a mistake before delivery. Do not give yourself a high score from memory. Use the page, a picture, a measurement, or a user action as evidence. If you cannot see the page, review the code and label visual questions as untested.

## First pass: use it without explaining it

Start at the first screen. Pretend the user has not read your plan. Try one real task without reading your code. If you need to explain a control before using it, inspect its name, location, and appearance.

Try the “wrong” order too. Open details before selecting a filter. Clear a search when nothing matches. Go back while a panel is open. If a step leads to a dead end, record the exact last action and what should have happened instead.

## Second pass: challenge the choice

| Claim | Try to prove it wrong |
|---|---|
| The main action is clear | Compare it with the strongest decoration and the nearest secondary button. Is it still clear which item it affects? |
| The layout is responsive | Test inside a narrow parent on a wide page. Try the width where the columns change. |
| The list is easy to scan | Find two similar names and compare one value. Try a three-line name in between. |
| The color system works | Remove color in an image editor or use a browser simulation. Can you still identify an error and a selection? |
| The page is accessible | Try keyboard only, larger text, and a real screen reader if available. A clean automated scan is not enough. |
| The new design is faster | Measure the same action under the same conditions. A shorter animation is not proof. |
| The new design is original | Name what would stop making sense if you changed the product to a different industry. |
| The fix is complete | Replay the original failure, then change one nearby condition. |

## Third pass: write a short finding

```text
Task: Find a print proof that needs review.
Condition: Narrow screen, current job selected.
Observed: The action is visible, but its job title is missing.
Effect: The operator may change the wrong job.
Possible cause: The mobile layout hides the only copy of the title.
Test: Show the title next to the action and try two similar jobs.
Pass condition: The user can identify the target before pressing the button.
```

This is a sample finding, not a claim about a test you ran. A picture can confirm a missing title. It cannot prove the cause. A code rule can support a theory. A repeatable test gives stronger evidence.

## Choose the next change

1. First stop data loss, wrong actions, or a blocked main task.
2. Then fix problems that hide important facts, break keyboard use, or make the user choose the wrong record.
3. Next fix reading order, spacing, and visual hierarchy. Finish with small details.
4. If there are many issues, fix one cause that explains several symptoms. Change one thing, then repeat the test. Do not force a list of three problems when you found only one.
5. If you cannot reproduce a problem, state the conditions you tried. Do not keep adding CSS until the symptom disappears by chance.

## Stop rule

Use `passed`, `failed`, `not tested`, or `not relevant` for the checks that matter. A test that was not run cannot pass. Do not average away serious failures. If you only have a preference and the request is met, stop. If an important test is impossible, explain the missing tool and the smallest manual check that remains.

For a review request, report findings without editing. For an implementation request, fix what is in scope and run the check again. Use [10 Review](10-review.md) to finish.
