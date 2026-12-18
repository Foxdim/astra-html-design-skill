# 33. Give the page a point of view

**Use before you choose components.** A user can request a visual style, a faithful match, or a small fix. Respect that first. The steps below are for decisions left open. Do not ask for a long design interview when the brief is enough.

## Make a choice in five lines

Use these as short working notes. Each line should lead to something visible.

```text
Who and why: A first-time visitor wants to know what they will make.
Proof: Show the tool touching real-looking hot glass, not a generic studio logo.
Two orders: Hero, story, dates OR process photo beside price and choices.
Choice: The second puts the craft and the cost in the same glance.
Phone: Short photo crop, name, price, sessions, total and action. Story last.
```

Change the order if the job changes. For an urgent support queue, lead with the oldest unresolved case. For a portfolio, let one strong project carry the opening. For a checkout, put the item, cost and next step together. For a long article, try a narrow text column with hanging side notes. For an editor, reserve most space for the work itself. A reference is a source of principles, not a kit to paste into every page.

## One studio, two jobs

Open the [visitor page](../examples/atelier/index.html) and [staff view](../examples/atelier/desk.html) locally. They use [one session list](../examples/atelier/atelier.js), not a shared layout. These are fictional examples with a fixed timetable. No booking is sent. The photo is generated art, not a real studio record.

![A visitor compares glass sessions beside a close photograph](../examples/atelier/visit-wide.png)

**Visitor:** The luminous object and large type lead. A thin line groups the times. The price is near the choice, not hidden behind a click. On a phone the photo becomes a short crop. The tongs still touch the glass. On a short phone the last action may need a scroll. The visitor can already see what is offered and where to start.

![A coordinator compares filled places for the same sessions](../examples/atelier/desk-wide.png)

**Coordinator:** No large photo. The most useful picture is the pattern of filled seats. Read down the time column and compare counts on a common scale. The action stays in the same place on every row. Digits have equal widths. On a phone the contents form small groups instead of six squeezed columns. The status stays in words. See [visitor phone](../examples/atelier/visit-phone.png) and [staff phone](../examples/atelier/desk-phone.png).

**What transfers:** Decide what should be seen first. Give the largest space to evidence. Repeat a useful alignment. **What does not transfer:** this font pair, the warm paper, the graphic mark, or a two-column layout. Do not copy a craft shop into a finance app.

## Build a visual system from the subject

| Decision | Try this first | Reject it when |
|---|---|---|
| Structure | Draw a line through title, important values and action. Use one edge for a group. | Buttons drift with name length, unrelated sections look equal, or the header takes more space than the job. |
| Character | Borrow a real detail: a folded edge on a paper proof, a track index on an album, a shared scale on a schedule. | It only exists to fill space. Do not add random stickers, fake serial numbers or fake charts. |
| Type | Test the actual headline and numbers. Pair a distinctive display face with a quiet reading face, or use one family with deliberate contrast. Test local glyphs and fallback. | The smallest text is pale, the title is six short lines, or letters jump after fonts load. Try width and copy first. |
| Rhythm | Start with 6 to 8 px inside a label group, 16 to 24 between related rows, 32 to 64 between sections. Adapt to density. | Every item has identical padding and a border. Remove a wrapper and compare. |
| Color | Sample one hue from a real object. Give it separate light and dark roles. Keep alerts distinct. | An accent is used for every label or its contrast depends on a photo crop. |
| Movement | Use a short state change to explain what moved. Keep the new state clear without animation. | Motion delays work, hides content before JS, or runs without a reason. Respect reduced motion. |

## Compare before accepting

**Do not optimize the screenshot for the test.** In a museum exercise the first draft showed a distinctive letter specimen and the exhibition title, but the review button needed a scroll. A later draft started with four full-width options, pushed the title below the form and covered the total with a fixed button. The button was easier to measure. The design was worse. A better trial: keep the title and specimen beside a compact choice list on wide screens. On phones, use a shorter specimen with the title, then choices, total and action in order. Compare at the same size. If the first version explains the subject better, keep that part. Sticky controls must earn their space even on short screens. Check at the top, halfway down and at the last field, including validation messages.

1. **At a glance:** View the first screen small. Point to the largest shape and the highest contrast. Are they the right things? If a switch, banner or empty box wins, reduce it. If all parts compete, remove one treatment before adding another.
2. **At real size:** Read the first useful sentence, the longest title, one number and the next action. Check the crop at 390 and 1280 px. If the picture is a substitute rather than evidence, use [34 Images](34-images.md). For a working tool, check whether rows align and different states can be told apart without color.
3. **With the brand covered:** Name a detail that still explains the subject. If nothing remains, replace one generic section with something specific. Do not add a decorative hero to a tool just to pass this check.
4. **With the page in use:** Try a long value, empty result, error and success. Keep the same reading order and clear next step. A successful screenshot does not approve a broken dialog.
5. **Make one meaningful alternative if uncertain.** At the same viewport, compare a different crop, a tighter information group or a different dominant region. Keep the one that makes the task and character clearer. Record a concrete difference, not a score. Stop when further changes do not improve a stated goal.

Example: “The portrait cut off the tool on mobile. A separate wide crop kept both the grip and the vessel, and the first session now appears before the fold.” Do not write this unless you inspected both images. If you cannot see them, report only the geometry and request visual review in the handoff.
