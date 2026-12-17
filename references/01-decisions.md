# 01 · From request to design decision

## Turn adjectives into testable goals

You cannot test the word “modern”. Ask what should change on screen. Pick one visible improvement and one risk to avoid. A modern photo gallery and a modern bank statement need different layouts.

| Request | First move | Check | Wrong shortcut |
|---|---|---|---|
| Clean | Remove repeated instructions and boxes that do not group anything | Can a first-time visitor find the next step? | Deleting help text, labels, or focus |
| Premium | Show the material clearly. Align edges. Use a steady pattern of gaps. | Can you tell what the product is without its logo? | Gold color, thin light text, random serif |
| Lively | Make the result of interaction clear; limit the highlight area | Is a static frame still explanatory? | Everything moving all the time |
| Trustworthy | Bring price, source, date, responsibility, and return path to the decision point | Is the outcome understood before the action? | Fake stars, fake reviews, fake security badges |
| Dense | Make rows comparable; move repeats into column headers | Did scanning time to find the target row go down? | Shrinking every piece of text |
| Spacious | Separate unrelated groups, keep related items close | Is each heading close to its own content? | Making every gap equal |
| More striking | Change the size or position of one important item | Do the right two things stand out first? | Giving every word a different color |

## Inventory of information

First separate the binding facts: required outputs, forbidden things, provided assets, verified data, language, and browser target. Then classify what you do not know:

- If wrong, the work breaks: fee unit, permissions, real transaction, delete scope, target route. Check the source; if it is not there, ask or limit the integration explicitly.
- If wrong, the look changes but can be undone: choosing between two valid densities, neutral surface tone, breakpoint. Make a reasonable choice and note it if needed.
- Testable with examples: product name length, empty list, three-digit badge. Try with representative data; do not let it look like a real record.

The shape of one content row: `field | user benefit | source | hardest example | if missing | priority`. Example: `delivery date | order decision | shipping API | Thursday Dec 31 | could not compute + check the address | before purchase`. `null` and `0` are not synonyms. A zero fee can mean free; an unknown fee is not free.

## Pick the structure

1. Write the user's first question. "Is this right for me?", "Which problem is urgent?", "How do I get back to my booking?" need different starting points.
2. Link each next decision to the previous information. Fix flows that force a purchase before explaining price, ask for permission without showing the result, or ask to retry without explaining the error.
3. Split the page by tasks, not sections. For each section ask `what new question does this answer?` If there is no answer, merge or remove it. Legal and accessibility requirements are exempt from this filter.
4. If you can choose the layout, try two ways to organize the same data. A color change is not a new layout. If the user wants a close match, list the differences from the reference instead.
5. Priority order: function and correctness, accessibility, match with the brief, cost of finding information, visual identity, maintenance. When improving one, state in one sentence what the others lose.

### Decision example: Frame Cinema program

Frame Cinema, an independent cinema with Evening shows. Request: "Let me find a film I can see tonight." Data: start time, film title, screen, language, occupancy. No ticket sales. A poster-driven gallery is good for discovery; finding the showtime means reading every card separately. A time schedule reduces repeated scanning. For this task pick the second one. Do not add a fake "Buy ticket" button.

```text
Wide:
Evening shows
[All screens]   [ ] Only shows with seats
18:30   The Shore               Seats available
        Screen 1, English
19:15   Leaving the City ...    Sold out
        Screen 2, Subtitles

Narrow:
Evening shows
[All screens]
[ ] Only shows with seats
18:30   The Shore
        Screen 1, English
        Seats available
19:15   Leaving the City ...
        Screen 2, Subtitles
        Sold out
```

Check that the times line up. State seat availability in words. Make sure a long title still belongs clearly to one show. If the goal were to discover new films, posters and summaries might work better. Do not turn this example into a rule that cards are bad.

## Find material for the visual identity

Find three concrete traits from the product's world: material, working tool, user habit. Turn one of them into the composition. For example, in a vinyl archive the catalog number is a search hint and deserves a fixed place in the row. Putting the same number as decoration in every section header does not make searching easier. For a ceramic product, a close-up that shows the surface texture carries more information than a generic abstract background. For inventory management, the correct count and the exception are worth more than texture.

Write a one-sentence direction: "Scan the evening along a shared time axis; leave detail optional; mark sold-out sessions in text." This sentence describes the right information order before font, color, or animation. For every new effect, check: "What does this add to that sentence?"

## Text is design too

- Put the object, and the result if needed, in the heading. Instead of "Welcome to a new experience" write "October invoices". The subheading must not repeat the same thing.
- Write the expected result on buttons: "Select delivery address" instead of "Continue", "Confirm payment" on the last step. In a confirm dialog, use "Delete file / Cancel" instead of two vague "Yes/No".
- Name the empty state type. First use: "No records yet. Create the first one." Filter: "No records on these dates. Change the date range." No permission: "Viewing permission is required for this report." Do not turn one type into another.
- Error text: object + what happened + was data kept + action the user can take. Write "Connection lost. Your changes are kept in this tab. Try again." only if the data really is kept in the tab.
- Name the same object with the same term across the whole flow. Move the technical error code to a secondary spot only if support needs it. Do not show raw server messages, personal data, or stack traces.
- Use fewer words, but keep the meaning. Do not hide terms, dates, units, minus signs, taxes, stock, or the effect of canceling an order just to save space.

## Change limits in an existing project

First inspect two similar screens. Find the component that does the same task, the form error, the status color, and the spacing variables. If the change makes sense on one screen only, keep it local. If the shared component's contract is truly wrong, list its consumers, and try the common fix in different instances. Do not break `name`, `value`, CSRF fields, template escaping, analytics hooks, routing, or the accessible name for appearance. In a server template, print the same component twice and look for duplicated `id`. If a framework already manages state, do not build a second hand-made DOM system.

Scope test: "The user only asked me to fix the button on narrow screens. Can I do the job without changing this file?" If yes, leave that file alone. For a big design, fix the cause in the shared structure before patching individual symptoms.
