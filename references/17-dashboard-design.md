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
const matches = jobs.filter(job => job.title.toLowerCase().includes(query.toLowerCase()));
const waiting = matches.filter(job => job.state === 'review');
const ready = matches.filter(job => job.state === 'ready');
const visible = { all: matches, review: waiting, ready }[filter];
```

This example uses English titles and two states. Validate `filter` if it comes from a URL. Do not count only the current page of a paged API and label it “all records”. If the server owns the totals, ask for totals with the same filters.

## Build the working area

1. Give the view a short, specific title. Show the current scope or date if needed. Avoid a large welcome banner for returning operators.
2. Put filters close to their results. Do not repeat a selected date in every row unless it differs. If a choice changes other sections, update them together or label the exception.
3. Pick the reading order. Compare numbers in a table. Use a list for objects with a name and a few facts. Use a chart for a real pattern, not as a decoration. Keep important values accessible without hovering.
4. Make selection clear in more than one way. For example, use a line and `aria-current="true"` on the current record button. Selected, urgent, and disabled are different states. Do not use one orange dot for all three.
5. On a wide screen, place detail beside the list when people switch often. On a narrow screen, put it below or on a separate view. Move to it only after the user asks. Provide a real way back.
6. Decide what happens when an action removes the current row. Choose the next visible row or return to the list. If the last row disappears, explain why and give a reset path. Do not send focus to a hidden button.

## Choose and check a chart

- For change over time, use a line and equal time steps. Leave a gap for missing data. Label a partial period.
- For category comparison, use bars with a zero baseline. Sort by value unless the order itself matters. Put units next to the values or axis.
- For a part of a whole, start with a labeled ratio such as “8 of 12”. If you use a stacked bar, make sure the parts have the same base. Show the total.
- For exact lookup, use a table. An impressive chart is a bad replacement for a searchable list of invoice numbers.
- Check zero, one point, a negative value, a huge value, two equal values, and no data. Use text, line patterns, or symbols as well as color. Provide a useful summary or data table.

## Reconcile the result

Try the [working print queue](../examples/dashboard/index.html). Search, filter, select, change status, then undo. Compare the number on screen with the rows at each step. Try a search with no matches. Clear it. Check where focus goes. Reload and verify the stated storage behavior. The sample is local only. It does not approve a real order.

In a real dashboard, also test partial data, permission changes, a failed refresh, and records updated by someone else. Keep the last known data clearly marked if it remains on screen. Never imply stale information is live.
