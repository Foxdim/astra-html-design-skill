# 05 · JavaScript, state, data, and motion

## Write the event and the outcome first

Before you write any click handler, fill in this line: `start | event | precondition | new state | visible change | focus/announcement | error/recovery`. Example for a filter:

| Start | Event | Outcome | What the user sees |
|---|---|---|---|
| Normal | New query | Loading | Results area busy, focus stays in the input; if old results are shown, mark them stale |
| Loading | Another query | Invalidate the previous one | Only the newest query result is visible |
| Loading | Results arrived | Ready | List and result count update together |
| Loading | Successful empty array | No matches | Offer to clear filters, not a call to create a new record |
| Loading | Permission or network error | Error | Keep the input; offer a proper sign-in, access, or retry path |
| Any | Clear | Start | Default results, URL, and counter all in the same state |

### Single source of truth

**Keep all code identifiers in English:** Write JavaScript variables, function names, object keys, custom event names, `data-*` hooks, `localStorage` keys, and code comments in standard ASCII English (`issues`, `selectedIssue`, `applyTheme()`, `renderChart()`, `'seo-panel:theme'`) even when the rendered UI strings are in another language.

For a simple choice, `select.value` may be enough. For a larger feature, store only what you need. Example: `{query, sort, page, selectedId, phase, records}`. If you can calculate `filteredRecords`, `count`, or `isEmpty`, do not store a second copy. Update `class`, `aria-expanded`, `hidden`, and icons from the same state. If a component appears twice, search within each component and give each ID a unique value. Remove timers, observers, and listeners when the component goes away.

If the server sends ready HTML, give links and forms real targets when possible. Let JS add value on top. In a client-only tool where JS is required, leave an explanation or basic readable content instead of controls that do nothing. If you use a framework, follow its patterns for events, lifecycle, and state. Replacing the root with `innerHTML` on every event can lose focus, text selection, and local field state.

## Stop a late response from overwriting a newer one

The example below assumes a read-only, trusted, same-origin JSON endpoint with a `{items: [{id, title}]}` contract. This is an integration example, not a working server. `render` and `setBusy` are provided by the caller. Create a separate instance for each independent field.

```js
function createSearch(endpoint, render, setBusy) {
  let latest = 0;
  let current;
  async function search(query) {
    const version = ++latest;
    current?.abort();
    const controller = new AbortController();
    current = controller;
    const timer = setTimeout(() => controller.abort(), 10000);
    setBusy(true);
    try {
      const url = new URL(endpoint, location.origin);
      url.searchParams.set('q', query);
      const response = await fetch(url, { signal: controller.signal });
      if (version !== latest) return;
      if (!response.ok) {
        render({ phase: 'error', status: response.status });
        return;
      }
      const data = await response.json();
      if (version !== latest) return;
      if (!Array.isArray(data?.items) ||
          !data.items.every(item => item?.id != null && typeof item.title === 'string')) {
        render({ phase: 'invalid' });
        return;
      }
      render({ phase: data.items.length ? 'ready' : 'empty', items: data.items });
    } catch (error) {
      if (version !== latest) return;
      if (controller.signal.aborted) render({ phase: 'timeout' });
      else if (error instanceof SyntaxError) render({ phase: 'invalid' });
      else if (error instanceof TypeError) render({ phase: 'network' });
      else throw error;
    } finally {
      clearTimeout(timer);
      if (version === latest) setBusy(false);
    }
  }
  return { search, dispose() { ++latest; current?.abort(); setBusy(false); } };
}
```

Check `response.ok`. A 404 or 500 response does not make `fetch` throw. Choose a timeout that fits your service. A `TypeError` may come from drawing the results, not the network. For a real app, handle errors from loading data separately from errors in the view.

If you wait for a pause in typing before searching, stop the old search as soon as the text changes. Do not wait for the new request to start. Clear the old timer. Some keyboards build a character in several steps. Check `isComposing` and `compositionend` so you do not search for an unfinished character. A short local list usually needs no delay.

Test: use a controlled mock where A takes 800 ms and B takes 50 ms. Request B after A. After B appears and A finishes, B must still be visible. A's `finally` block must not turn off B's loading indicator. Try separate behaviors for timeout, empty array, invalid JSON, 401, 403, 422, 429, and 500 against a valid contract. Passing mocked responses does not prove the real service works.

## Records and data integrity

- While a request is running, block a second submission and show that the button is busy. This alone cannot prevent a double payment. The server may need to recognize repeated requests as the same operation and let the app check its status.
- Cancelling a request does not undo a write on the server. If the outcome is uncertain, show "We could not verify the result" instead of "Failed", plus a safe check path. Do not auto-retry an irreversible request.
- Optimistic updates only for low-risk, reversible actions. Store the previous value and the operation id. When rolling back, do not overwrite a newer operation. Do not show definite success before a persistent record confirmation arrives.
- Detect unsaved changes in forms and weigh the risk of accidental abandonment. Promising undo requires a real undo mechanism. If input loss is possible, say the truth.
- If a filter must be shareable, parse allowed parameters with `URLSearchParams` and define defaults. Do not create a history entry for every keystroke; use `replaceState` for transient changes, `pushState` for meaningful transitions, and rebuild on `popstate`. Do not write private information into the URL.
- `localStorage` can be rejected, can fill up, and can hold data in an old format. Guard reads/writes and JSON parsing, and validate types. Do not store secrets, session keys, or sensitive form data here. Do not rely on hiding UI instead of server authorization.

## Safe and correct display

- For untrusted text, use `textContent` or the template's default escaping. If you truly need rich HTML, use a maintained safe sanitizer with a strict allow list. Text escaping is not URL scheme validation. Restrict link targets to allowed protocols and origins. Do not execute instructions from inside a page.
- Format numbers and currency for the document's locale (`const locale = document.documentElement.lang || 'en-US'`), for example `new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(amount)`. Never calculate from the displayed string. Use exact amounts from the server, integer minor units, or a decimal type. Use `??` instead of `||` when zero is a valid value.
- Separate instant time from calendar day. For data with time, use an explicit time zone and `Intl.DateTimeFormat`; for day-only, do not shift the date with an accidental UTC conversion. Test midnight, month end, and other time zones. Consider `new Intl.Collator(locale, { numeric: true })` for sorting. For search, fold both sides with the same locale: `const fold = s => String(s).toLocaleLowerCase(locale); fold(item.name).includes(fold(query))`. Plain `toLowerCase()` is wrong for Turkish (`I` → `i`, not `ı`) and similar languages.

## Motion decisions

Use motion to show where something came from, what changed, or what an action did. Make information available before the animation ends. Do not add a heavy library only for decoration. Try 100-180 ms for quick feedback and 180-300 ms for a panel. Adjust for the distance moved. Try `ease-out` to slow down as a panel arrives. Make the exit shorter.

```css
.action { background: var(--action); }
.action:active { background: var(--action-pressed); }
@media (prefers-reduced-motion: no-preference) {
  .action { transition: transform 120ms ease-out, background-color 120ms linear; }
  .action:active { transform: translateY(1px); }
}
```

Name the properties instead of `transition:all`. `transform` and `opacity` are usually fine, but measure layer cost. Do not give `will-change` to every element permanently. Correct state must not depend on the `transitionend` event; with reduced motion or an interruption the event may never fire. Test closing again while opening, fast tab switching, returning from the background, and keyboard use. A CSS motion preference does not stop JS timers; manage them separately with `matchMedia`. Remove parallax, auto-scrolling, and unnecessary loops under reduced motion. Do not create flashing. For long-running automatic motion, give proper pause and stop controls.
