# 17. Design a dashboard people can act on

**First question:** What decision will someone make after looking at this page? If the answer is only “check the numbers”, find the comparison, exception, or next action behind that request.

## Choose the right starting view

| Job | Put first | Put next | Common mistake |
|---|---|---|---|
| Handle a queue | Blocked or urgent records, due time, status | Selected record and the action it needs | A large chart above the work |
| Check business progress | Main measure, target, time period, and comparison | Trend and the records behind a change | A percentage with no starting value |
| Follow up with customers | Next contact, owner, and last interaction | Account history and a safe next action | A colorful sales funnel with no route to a person |
| Watch a service | Current health, affected area, and update time | Incidents and related events | A green total that hides one serious failure |
| Plan capacity | Demand and available capacity in matching units | Conflicts and alternatives | Treating a missing estimate as zero |

## Define the numbers before drawing them

For each measure, write: **name, meaning, unit, source, period, filters, update time, and action**. Do not show a total you cannot explain. Label sample data. A last update time is not the same as a due time. A completed order is not the same as a paid order.

Example: Six jobs in a sample queue. Four need review. Two are ready. Selecting “Needs review” should show four rows. Searching for one of the four may leave one row. Decide whether the status counts show the whole queue or only search matches. Make the choice clear. If the counts include the search, compute them from the search results **before** applying the status filter. Otherwise the other tabs may all show zero.

```js
const locale = document.documentElement.lang || 'en-US';
const fold = text => String(text).toLocaleLowerCase(locale);
const term = fold(query.trim());
const matches = jobs.filter(job => fold(job.title).includes(term));
const waiting = matches.filter(job => job.state === 'review');
const ready = matches.filter(job => job.state === 'ready');
const visible = { all: matches, review: waiting, ready }[filter];
```

Fold the query and the data with the **same** locale-aware function. Plain `toLowerCase()` breaks languages with special case rules: in Turkish, `"AYAKKABI".toLowerCase()` gives `ayakkabi`, which never matches `ayakkabı`. Test one uppercase query that contains a locale-specific letter.

**Status filters are toggle buttons, not tabs.** A row of "All / Rising / Falling" chips that filters one shared list should be `<button type="button" aria-pressed="true|false">` inside a labeled group (`role="group" aria-label="Filter by status"`). Use `role="tablist"` / `role="tab"` only when each tab owns its own `role="tabpanel"` with `aria-controls`, roving `tabindex`, and arrow-key support. A tablist with no tabpanels announces a broken pattern.

This example uses English titles and two states. Validate `filter` if it comes from a URL. Do not count only the current page of a paged API and label it “all records”. If the server owns the totals, ask for totals with the same filters.

## Build the shell and working area

1. **Collapsible sidebar + mobile drawer:** When the dashboard has multiple sections in a desktop sidebar, include an icon + label on every link, a **collapse-to-icon-rail button at the top-right of the sidebar header** (`aria-expanded`, persisted state, `aria-label` + `title` on every link so rail mode keeps names, flex or `--sidebar-w` layout so `<main>` expands smoothly with zero dead gap), a **sticky desktop sidebar** (`lg:sticky lg:top-0 lg:h-dvh`, never `lg:static`) so footer controls stay on screen, and a working mobile drawer that is `inert` while closed, keeps focus inside while open, and returns focus to the menu button. Verify every sidebar link (`#overview`, `#issues`, `#keywords`, etc.) uses English IDs and points to a real section on the page (`scroll-mt-*` for sticky headers). Details: [12 Modern GUI, Step 4B](12-modern-gui.md).
2. **Single adaptive theme toggle:** Follow the device theme automatically on first visit and provide one theme-adaptive light/dark toggle button (icon morph, sliding switch, or mode chip styled to match the dashboard—do not render a 3-button `System / Light / Dark` bar unless requested). See [31 Themes](31-themes.md).
3. **Break the "4 identical slate KPI cards" habit:** Give the view a short, specific title and period scope. Avoid a large welcome banner for returning operators, and do not dump every metric into four identically weighted white-on-slate boxes by default. Lead with the primary exception, target comparison, or hero metric + trend, and let supporting metrics take a quieter secondary row or integrated strip.
4. **Put filters close to their results:** Do not repeat a selected date in every row unless it differs. If a period or filter choice changes other sections, update KPIs, charts, and summaries together or label the exception.
5. **Pick the reading order:** Compare numbers in a table (`tabular-nums`, right-aligned numeric columns). Use a list for objects with a name and a few facts. Use a chart for a real pattern, not as a decoration. Keep important values accessible without hovering.
6. **Make selection clear in more than one way:** For example, use a border/accent marker and `aria-current="true"` on the current record button. Selected, urgent, and disabled are different states. Do not use one orange dot for all three.
7. **Master-detail across screen sizes:** On a wide screen, place detail beside the list when people switch often. On a narrow screen, put it below or in a dedicated drawer/view; move to it only after the user selects a row, and provide a real way back.
8. **Handle row removal and undo:** Decide what happens when an action resolves or removes the current row. Choose the next visible row or return focus to the list/filter. If the last row disappears, explain why and give a reset path. Do not send focus to a hidden button.

## Choose and check a chart

- **Use inline `<svg>` (or theme-synced canvas), never static external `<img src="chart.svg">` for dark/light dashboards:** An external SVG loaded in `<img>` only sees OS `prefers-color-scheme` and ignores manual `data-theme` toggles! Build inline `<svg>` charts using `currentColor`, CSS custom properties, or theme classes so grid lines, labels, and series recolor immediately when the user clicks the theme toggle.
- For change over time, use a line and equal time steps. Leave a gap for missing data. Label a partial period.
- For category comparison, use bars with a zero baseline. Sort by value unless the order itself matters. Put units next to the values or axis.
- For a part of a whole, start with a labeled ratio such as “8 of 12”. If you use a stacked bar, make sure the parts have the same base. Show the total.
- For exact lookup, use a table. An impressive chart is a bad replacement for a searchable list of invoice numbers.
- Check zero, one point, a negative value, a huge value, two equal values, and no data. Use text, line patterns, or symbols as well as color. Verify directional polarity (for example, in search rankings, moving from position 20.4 to 18.3 is an improvement even though the number decreased—label "up 2.1 spots" or "(lower is better)" consistently). Provide a useful summary or expandable data table.
- **Reconcile labels with data.** A "last 30 days" range ending 17 Dec starts 18 Nov, not 18 Dec. Derive the start label, axis ticks, and the mid-point tick from the same date math. Keep axis and tick text at least 11–12 px rendered; a 600-wide `viewBox` scaled into a 360 px phone card shrinks 10 px labels to about 6 px.
- **Proofread visible copy** once before delivery: spelling in the UI language, no mixed-language fragments ("ince duplicated title"), no code-like terms in labels (`domain.authority` → "Domain authority").

## Reconcile the result

Try the [working print queue](../examples/dashboard/index.html). Search, filter, select, change status, then undo. Compare the number on screen with the rows at each step. Try a search with no matches. Clear it. Check where focus goes. Reload and verify the stated storage behavior. The sample is local only. It does not approve a real order.

In a real dashboard, also test partial data, permission changes, a failed refresh, and records updated by someone else. Keep the last known data clearly marked if it remains on screen. Never imply stale information is live.
