# 06 · Product and component patterns

Use only the section that matches your task. Ask three questions. How often does the user do this? What happens if they make a mistake? Do they need to compare items? Use the answers to decide what goes first.

## Page types

### Intro and campaign

The first screen should answer: What is this? Who is it for? What makes it different? What can I do next? Use one heading, real evidence, and a clear action. Show a demo if the product's behavior matters most. Show a photo with a sense of scale if its appearance matters most. For a service, show the steps and a real example of the result. Do not repeat one idea in three slogans.

Flow example: recognize the need → show the result → explain how it is achieved → state the limits and cost → answer objections → the fitting step. Not every step is needed for every job. If the offer is clear, do not force a long story. Do not use `href="#"` that goes nowhere, fake companies, fake scores, or a random number that mimics a live visitor counter. Test that there is no pointless gap between heading and action on short laptops, and that the image does not push important information away on mobile.

### Catalog and product detail

Choose the layout based on how people compare products. Show texture and color for fabric, a compatibility code for a spare part, or time and price for a ticket. Show the same facts in the same order for each item. Show how many filters are on, which ones they are, and how to clear them. When users go back, keep their selection and, if possible, their scroll position. For long lists, plan how to link to a page and where focus goes after “Show more”.

On the detail page, name, price unit, selected variant, stock, delivery, returns, and action form one decision group. Variant selection must change consistently with image, price, and stock. A color swatch must have a written name. Do not remove an out-of-stock option without explanation. Test quantity caps, changing price, the last item selling out, and double clicks. A sticky mobile action bar must not cover the final text or cookie preference.

### Admin dashboard and data table

First define the decision the user can change. If it is "What went wrong today?", put exceptions first; if "How much progress?", put target and period first. Explain the total, the base, the time range, the last update, and the comparison baseline. Do not put all metrics into equally weighted boxes. When a summary is selected, the detail must open with the same filter.

For the navigation shell, give every desktop sidebar item an icon and a label, and place a **collapse-to-icon-rail button at the top-right of the sidebar** so operators can shrink the sidebar into an icon rail (`64–72px`) with accessible names/tooltips while the main content widens smoothly (use flex/grid or a shared `--sidebar-w` variable, never a rigid `lg:pl-64` that leaves an empty gap). Always pair a desktop sidebar with a working mobile drawer/menu on narrow screens, and make sure every sidebar link points to a real view or existing `#section-id`.

In the table use an explanatory `caption`, `thead`, correct `th scope`, a row header when needed, and comparable number alignment. In a sortable header use a real button and current `aria-sort` on the active `th`. Distinguish row actions by the row name. State the selection scope: "25 records on this page" and "1,482 records matching the filter" are not the same. Plan the partial-error return for bulk actions.

On a narrow screen, if the job is comparing two rows, local horizontal scroll with headers is fine. If it is reading a single record, a labeled summary with expandable detail may be better. Do not silently drop a critical column. Check that a sticky first column does not cover the others, keyboard focus stays visible, and row height fits the longest header.

Chart choice: line for a trend over time, bar for differences between categories, scatter for the relation of two variables, table for exact values. Bars must start at zero. If a line chart has a cropped axis, give a clear scale and honest context. Do not draw a missing value as zero. In a dense series, highlight the selected series instead of giving every category its own color; use direct labels, line patterns, or shapes next to color. A tooltip must not be the only way to reach a data point. Test with a single data point and a negative value.

### Reading, publication, and portfolio

Reading order should be heading, context, content, and supplementary information. For long text: a reasonable measure, paragraph rhythm, logical subheadings, and a table of contents if needed. Source, date, author, and image caption must not mix. Code examples keep their indentation and can scroll internally. If print is needed, test `@media print`, page breaks, black-and-white contrast, and a wide table preview.

In a portfolio, after the first image show the role in the work, the constraint, the contribution, and the result. Full-screen media must not swallow the reading order. Not every project needs the same number of cards. The destination of image links must be understandable from the name. Reserve space for large lazily loaded media.

### Settings, sign-in, and long operations

Group settings by operation frequency. Separate instantly saved preferences from batch-saved ones. No change, changed, saving, saved, conflict, and error are distinct states. It must be clear which section was saved. Dangerous operations must be separate from the normal save path; the confirmation must name the affected object.

At sign-in, username and password managers must work. Do not leak unnecessary account-existence information in error text. The show/hide password choice must not lose the value or the cursor. In a multi-step form make the step name, remaining work, back path, fields to preserve, and last action result clear. Do not throw the user back to the first step when they go back. Test session expiry and the re-authentication path.

### Messaging, files, and editing tools

Keep the typing focus in chat. If the user is reading old messages, do not jump down when a new message arrives; offer a jump to the new message count. When history loads at the top, keep the visible rows fixed. Show sending, not sent, retry, and delivered states as far as the service reports them. Do not add the same record twice. Test with a long URL, a large attachment, and an on-screen keyboard.

For files, offer a file picker as well as drag and drop. Explain file types and size limits. Show a progress percentage only when you know it. Let users cancel and retry. Show errors next to the file that failed. The `accept` attribute does not make a file safe.

**Do not capture editor shortcuts when focus is outside the editor.** If the user is typing in a search field, the editor must not take over. Test the same key inside the editor and outside it. Also test undo, saving, lost selections, and conflicting changes.

## Component decisions

| Need | Smallest fitting structure | Contract to watch |
|---|---|---|
| Site menu | `nav`, links, open button on narrow screens | `aria-expanded`, `aria-controls`, Escape and focus return; must not stay hidden when width returns |
| Admin / app sidebar | `aside` + `nav` (icons + labels), top-right collapse button on desktop, `dialog` drawer on mobile | `data-sidebar="collapsed"` shrinks to icon rail with `aria-label` + `title` on every link and fluid workspace width; desktop sidebar `sticky top-0 h-dvh` (never `static`); closed mobile drawer `inert`, open drawer makes page `inert`, focus returns to the menu button |
| Theme toggle | Single `button` or `role="switch"` styled to match the UI | Silent OS default on first visit (no "System" button); swaps icon/thumb/surface and updates `data-theme` + `color-scheme` |
| Filter chips over one list | `button type="button"` with `aria-pressed` inside `role="group"` + `aria-label` | Pressed state, live counts, clear-all path; not a `tablist` |
| Peer views | Link if there is a URL; tab only if it is really a panel on one page | `tablist/tab/tabpanel`, selected state, roving tabindex, arrows; Enter/Space activation for lazy content |
| FAQ | `details/summary` | Can answers open separately? Evaluate deep-link and print needs |
| Simple choice | `select` or radio | Selected value, group name, keyboard, long options; custom dropdown is the last resort |
| Search suggestions | Plain search if unneeded; APG combobox if needed | Keep focus in the input, open state, active option, arrows, Enter, Escape, IME, and no-results state |
| Temporary explanation | Inline text, popover info if needed | Text must be selectable and accessible; do not put interactive content inside a tooltip |
| Non-modal filter drawer | Section and open button | Do not trap focus if the background stays usable; if modal, use the real modal contract |
| Image gallery | Main image and named thumbnail buttons | Selection, alt text, keyboard next/previous, alternative to swipe, no auto-rotation |
| System message | Persistent summary in the page or `status` | Do not lock a critical error into a disappearing toast; do not announce the same event twice |
| Step or pagination | List and named navigation | `aria-current="step"` or `page`; test disabled boundaries and the back path |

If a custom component is required, check the relevant keyboard contract from the [WAI-ARIA APG patterns](https://www.w3.org/WAI/ARIA/apg/patterns/). Sample code is not a ready-made compliance certificate. If a standard element does the same job, use it first.

### Notice the unneeded component

The accordion that hides information whose heading is three words and whose answer is one line; the combobox that opens a search for only two options; the mandatory modal for one success sentence; custom routing instead of a simple `a`; an endless carousel for one line of text. For each one, ask what real difficulty the component removes. If there is none, go back to the simple structure.
