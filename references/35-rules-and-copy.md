# 35. Make the words and the behavior agree

**Use before building a form, a cart, a booking flow or an editor.** First find the actual rules in the product, tests, service and brief. Do not invent fees, quotas or legal terms. For a fictional practice case, state the assumptions. A demo can be local. A real system must enforce its rules on the server too.

## Make a small rule sheet

Run `node --test scripts/test-rules.cjs` from the skill folder. The [worked cases](../scripts/test-rules.cjs) use a fixed calendar, an included meal, one room and two resource types. They need only Node. They do **not** test your app. Use the cases that match your actual rules against the real UI or the project's validation function. Do not copy a second implementation into a test and claim you tested the first one.

Write one line per risky choice. Do not turn the sheet into UI copy. Example assumptions for a fictional stay:

| Fact | Show | Reject | Independent check |
|---|---|---|---|
| One room, capacity three | 1 to 3 people | Empty, 0, -1, 1.5, 4 | Save 3. Reopen. Try 4. The saved value stays 3. |
| Two nights at 2400, one cleaning fee of 600 | 4800 + 600 = 5400 | Charging once per night for cleaning | Extend one night. The difference must be 2400. |
| Breakfast included | No separate charge | Price rising with guest count for breakfast | Switch from one guest to two. Total stays 5400. |
| Optional breakfast instead, 150 per person per stay | Opt-in and unit next to total | Charging without consent | Select it for two people. Total becomes 5700. Turn off. Back to 5400. |

The last two rows are **alternative policies**. Never combine them. Check the headline, facts, control, summary, dialog, receipt and edit view against one policy. Write the expected result independently of the app. A test using the app's own math can repeat its mistake.

## Reject bad data before changing state

Use one validator for every place that writes the value. A disabled button is not a validator. Set `required`, `min`, `max` and `step` where appropriate. Do not turn validation off with `novalidate` unless you provide equivalent checks. `Number('')` is zero. For a numeric input use `valueAsNumber` and a visible label. Zero guests is invalid. Zero occupied seats in a staff view can be correct.

```js
function validGuests(field, capacity) {
  const count = field.valueAsNumber;
  return field.validity.valid && Number.isInteger(count) && count >= 1 && count <= capacity;
}
```

Before changing any record, validate the full draft. If it fails, keep the draft, link a specific error to its field and keep the saved record intact. When valid, recalculate dependent values from the source, then update the list and summary together. After a failed request, restore a usable action. After a successful change, show feedback outside a closing dialog. Clear stale feedback when its meaning changes. Preserve entered values on retry. For money, use the currency's smallest unit or the project's decimal type. Round at the agreed business step and format at display time.

## Check shared resources and dates

1. Find the business time zone and date policy. Calendar nights are not always 24 hours. Compare valid calendar dates, not localized display strings. Avoid deriving local today with `new Date().toISOString()` near midnight. Freeze the clock for tests, or use a clearly labeled fixed sample day. Try the previous day, today, same-day checkout, month end and the next available slot.
2. Model the start as included and the end as excluded when adjacent bookings are allowed. Test overlap, containment, identical slots, touching edges and a slot ending after closing. Check the end, not only the start. Include setup buffers if required. Check step alignment against the defined starting point, not a rounded display label.
3. Check **every exclusive resource**, not just the visible filter. A room can be free while its engineer is in another room. Use the unfiltered records for checks. Exclude the record being edited, not all records in that room. Apply the actual policy for cancelled bookings and shared capacity.

```js
// Validated intervals on the same timeline, in minutes. Nonempty resource IDs.
function conflicts(draft, records) {
  return records.some(saved => saved.id !== draft.id && !saved.cancelled &&
    draft.start < saved.end && saved.start < draft.end &&
    draft.resources.some(id => saved.resources.includes(id)));
}
```

Example: room A and engineer 7 are busy 09:30 to 12:00. Room B with engineer 7 at 10:00 fails. Room B with engineer 8 can work. Room A at 12:00 can work if no buffer is required. Use stable namespaced resource IDs, such as `room:A` and `person:7`. In a real system check permissions, availability and duplicates at commit time, not only on the client. Test a stale second tab safely against fixtures. Show a useful next option on conflict.

## Edit the language like product data

**Read from both directions.** For every advertised option, find its actual control and reproduce its price. For every control, check the price, units, restrictions and confirmation. An advertised student ticket at 75 with only 120 and 180 available needs a real selection or a clear eligibility or sales-channel explanation. Do not promise unavailable prices. Derive the weekday, date and review text from one record. For a date-only calendar label, `new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date('2027-03-14T00:00:00Z'))` gives `Sunday`, not Saturday. For a timed event, use the venue's time zone. Confirm the labels against a calendar independently. Do not reuse the same hard-coded copy as your expected result.

- Read the full rendered path in the product's UI language while keeping all underlying HTML/CSS/JS identifiers in English. Use one name for each object. Keep one unit and one price format. Check all variants and plural forms. Use native terms for the domain. Do not translate proper names or invent certifications. If you cannot verify a claim, remove it or label the uncertainty.
- Replace vague praise with verifiable details: “Hand-finished excellence” becomes “Hand-thrown stoneware, 320 ml” only when those facts are known. A size in meters above sea level describes elevation, not competition. Check local characters, including accented letters, special glyphs and currency marks, in the chosen font.
- Avoid layout-dependent directions. “See the total on the right” fails when the summary stacks. Use “Total includes cleaning” if true. “Invalid entry” becomes “Choose 1 to 3 guests.” “Success” becomes “14:00 class updated to 4 of 6 places.”
- Mark a demo once near the decision. Keep test instructions, model names and internal case IDs out of product copy. Never imply a sample is paid, delivered, published or saved on a server. If data resets, tell the user when.

Finish with [36 State checks](36-state-checks.md). A screenshot cannot prove the rule works.
