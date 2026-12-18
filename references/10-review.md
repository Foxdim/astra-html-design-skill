# 10 · Quality gates and delivery

Pick the relevant checks. Mark each one as `passed`, `failed`, `not tried`, or `not applicable`. Not applicable is not the same as not tried. Use one piece of evidence only for the check it covers. Do not hide a critical error behind a total score.

## Gate 1: Requirements

- Match every concrete deliverable in the request to a file, screen, or result. Which behavior must be preserved? What is the constraint? Is a new dependency, data source, or route really needed?
- Is the user's task completed end to end? Is the result of an action observable? Are cancel, back, retry, and safe recovery present?
- Is the integration real? If an endpoint is mocked, data is fake, or no payment or submission happens, say so clearly. Do not count a check that performs no action as done.

## Gate 2: Content and states

Test [the rules](35-rules-and-copy.md) on creation and editing. Use [the state checks](36-state-checks.md) with each important window open. A clean first load is not evidence about a modal, an invalid save, or the row that receives focus after a filter changes.

| Test data | Acceptance criteria |
|---|---|
| Normal record | Main name, extra info, and action look like they belong to the same object |
| No data at all | A clear start path; first-time use differs from an empty search result |
| One record, many records | One record does not spread out needlessly; with many records the last action stays reachable |
| Very long name and an 80-character unbroken string | Critical values are not cut; no needless page scroll |
| Image failed, font rejected | Meaning and main task still work; no big jump or invisible text |
| `0`, `null`, negative, high amount | Missing and zero are told apart; unit and sign are kept |
| Slow, offline, 4xx/5xx, missing response | No endless waiting; a suitable message and safe exit exist |
| Two fast actions, reversed responses, back button | No wrong record, double submit, stale result, or lost focus |
| Accented characters, non-English scripts, long dates | Language, time zone, and expected direction are right; the control can grow |

## Gate 3: Visual

Compare [the two views of the same studio](33-art-direction.md#one-studio-two-jobs). Name what your particular audience needs to see. Inspect [the actual crop](34-images.md) at normal and enlarged text sizes. If you could not open the pictures, keep visual approval untested.

- Does the most important item stand out first? Does each section have a job? Do similar items look and work alike?
- At actual size, check line breaks, shared edges, gaps, icon thickness, and contrast. If removing a style helps, find out why.
- Checked on narrow, mid, wide, and short screens; at the required breakpoint boundaries; in light/dark and error states. No page overflow, hidden clipping, unusable local scroll, or fixed-layer overlap.
- If there is a reference, do not mix design direction with fidelity demands. Report measured deviations, missing assets, and mobile assumptions separately. If the review is only static, do not claim a visual pass.

## Gate 4: Accessibility

- For [theme support](31-themes.md), test a clean first visit in both OS schemes (empty storage must follow the device silently with no "System" text button). Toggle manually with the single adaptive control, verify icon/state/palette/chart update, reload, confirm OS changes no longer override the saved choice, and test a second tab plus blocked storage. Do not count a dark screenshot as proof that preferences work.

- Can you finish and exit with the keyboard alone? Tab forward and back. Check that focus is visible. Close a dialog and check where focus returns.
- Meaningful document title, language, heading structure, regions, lists and tables, link targets, accessible names, and state/error relationships. No duplicate `id` and no unlabeled controls.
- Image alternatives, captions, and text equivalents. Color or an icon alone does not carry meaning. Text and required control boundaries were measured on the real background.
- 200% text zoom, reflow in narrow space, text spacing, required themes, and reduced motion. Touch area, drag alternative, time limit, and auto-motion control.
- If a screen reader or real device was used, which one and which scenario? If not, state this gap. This list alone is not a WCAG conformance assessment.

## Gate 5: Technical integrity

- The change was made in the right source, with the smallest necessary scope. Form contract, validation, data escaping, URL, user permission, and other shared screens are preserved.
- Run the project's relevant lint, type check, unit/component tests, production build, and browser flow as needed. Do not guess command names. Separate a pre-existing error only if you have a baseline measurement. Do not hide an unrelated error or grow the task to fix it.
- Inspect console, network, missing resources, double requests, load and transition cost. For a performance claim, use a real before/after measurement under the same conditions.
- Read the final diff. Verify all code identifiers (`id`, `class`, `data-*`, JS variables/functions, storage keys) are in English and every `#anchor` link has a matching target ID. No experimental rules, empty links, unresolved TODOs, needless libraries, local absolute paths, secrets, or personal notes left behind. Generated documents and images only within the requested scope.

## Decide

If the main task fails or you confirm a serious issue (P0 or P1), fix it and test again when edits are allowed. In a review, report it instead. If you cannot finish, say what blocks you. A saved image is not a completed visual check. Explain the effect of any remaining risk. Stop when the requested work is complete.

### Short context handoff

```text
Request and scope:
Source files / routes / affected components:
Contracts to preserve:
Decisions made and why:
Last working state and command:
Reproducible defect / evidence:
Failed attempts and why they were rejected:
The one unfinished item and its acceptance criteria:
```

When context gets tight, carry this record first. It lets the next model continue from the last evidence instead of redesigning the whole project. This is a task summary, not hidden information or a raw session log. Do not keep producing files when the user did not ask for them.

### Delivery patterns

**Implementation:** "I moved the session list to two columns on narrow screens. Seat availability now sits under the show info. In Chromium at 320 px width, horizontal overflow went from 192 px to 0. I did not test on a real phone." Use numbers only if you actually got that result.

**Code access only:** "I removed the fixed minimum in the layout. I checked the source; there is no browser in this environment. At 320 px, someone needs to open the longest title and check the right edge and keyboard focus."

**Review:** "P1 · `component: row` · condition. Observed result and impact. Reproduction steps. Fix direction. Areas not tested." If there are no findings, say what scope you did not cover; do not guarantee perfection.

### Basic references

[HTML standard](https://html.spec.whatwg.org/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [WCAG understanding docs](https://www.w3.org/WAI/WCAG22/Understanding/), [ARIA APG](https://www.w3.org/WAI/ARIA/apg/), [MDN CSS](https://developer.mozilla.org/en-US/docs/Web/CSS), [Playwright screenshots](https://playwright.dev/docs/screenshots). Do not mix required standards, recommendations, sample code, and design preference. If a version or normative detail is critical, check the real source when you have access.
