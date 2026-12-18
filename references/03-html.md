# 03 · HTML and accessible interaction

## Structure the HTML so it reads well even when CSS is off

Start a new document with `<!doctype html>`. Set `lang` and, if needed, `dir`. Put `charset` early in the head. Give the page a clear `title`. Set the viewport to `width=device-width, initial-scale=1`. Do not disable zoom.

**Write every HTML identifier in English:** Regardless of the human language of `<html lang="...">` or the visible UI copy, always use standard ASCII English for `id`, `class`, `name`, `data-*` attributes, and `#anchor` links (`id="main"`, `id="issue-detail"`, `data-filter="critical"`, `name="period"` — never localized or non-English identifiers). Keep non-English `name` attributes or URL slugs only when an existing server endpoint explicitly requires them. Verify that every in-page `<a href="#section-id">` matches an existing `id="section-id"` in the document.

In an existing template, do not add a second `html`, `body`, or main content area. Add a skip link before long navigation. Show the link when it gets focus. Jump to the main content only when the user activates it. Do not hide the target under a fixed header.

```html
<a class="skip" href="#main">Skip to content</a>
<header>
  <nav aria-label="Main">
    <a href="/shows" aria-current="page">Shows</a>
    <a href="/screens">Screens</a>
  </nav>
</header>
<main id="main" tabindex="-1">
  <h1>Evening shows</h1>
  <section aria-labelledby="today">
    <h2 id="today">Tonight</h2>
    <ul><li><time datetime="19:30">19:30</time> The Shore, Screen 1, Seats available</li></ul>
  </section>
</main>
```

Replace the sample links with real routes. Use headings to show the order of topics, not to set font size. Start with one visible main heading. Give each navigation area a name that explains its purpose. Not every `div` needs a role. Keep the HTML order, mobile reading order, and Tab order consistent. Do not use positive `tabindex` or CSS `order` to hide a bad reading order.

## Choosing elements

| Intent | Choose | Limits |
|---|---|---|
| Another URL or in-page target | `a` with a real `href` | Do not force new tabs unless needed; if needed, say so |
| Action | `button type="button"` | Explicit `type="submit"` only for form submission |
| Toggle visible detail | `details` with `summary` as the first child | Do not write a custom keyboard system for a simple disclosure |
| Single choice | Radio group for small sets, `select` for long lists | Do not pay the cost of a custom combobox for style |
| Independent choice | Labeled checkbox | Say whether the change applies now or after the user presses Save |
| Action that stays on | `button` with a stable name and `aria-pressed` | Do not double-announce with a changing "Add/Remove" command |
| Order or grouping | `ol`, `ul`, `li` | A visual grid does not require semantic `grid` |
| Key and value | `dl`, `dt`, `dd` | Use a table for multi-column data being compared |
| Progress or measurement | `progress` or `meter` with a name | Do not confuse a process with a value in a known range |
| Decision that blocks interaction | `dialog.showModal()` | Do not open a modal for information only |

Do not nest buttons inside buttons or links. Make the card's primary heading the link; keep the favorite button as a sibling. If you stretch the link over the whole card with an invisible layer, test text selection, other targets, and the focus ring. Adding `role="button"` does not give you Space and Enter behavior. Do not give menu application roles to ordinary site links.

## Design the form as a story of the task

1. Check why you are asking for optional data. Do not ask the same information twice. Group separate decisions like address, delivery, and payment. Use `fieldset` and `legend` for a group question, and give every field a visible `label` element.
2. `id` must be unique, `for` must match, and `name` must fit the server. The accessible name should include the visible label. Write hints permanently; give format and unit before input. Placeholder is an example, not a label.
3. Choose `autocomplete`, `type`, `inputmode`, `required`, and `min`, `max`, `step` when needed. Phone numbers, postal codes, and identity numbers with a leading zero are not numbers. `inputmode` is a keyboard hint, not validation. Do not block the password manager or pasting.
4. Do not show errors after the first letter. Check all rules on submit. Focus the first invalid field or an error summary with links. Clear each warning when the user fixes the field. Client checks do not replace server validation.
5. Base behavior on the form's `submit` event so Enter, the button, and assistive technology all go through the same path. Use `requestSubmit()` to keep native validation. `form.submit()` skips validation and the `submit` event. If there are multiple submitters, preserve which one was chosen.
6. Disabled fields are not in `FormData`. Collect the data first, then lock if needed. Consider `readonly` for suitable fields that must be read-only but still submitted. Do not lose input that can be safely kept on error return.

### Error link example

```html
<label for="email">Email address</label>
<p id="email-hint">We will send the confirmation link to this address.</p>
<input id="email" name="email" type="email" autocomplete="email"
       required aria-describedby="email-hint">
<p id="email-error" hidden></p>
```

```js
function showEmailError(message) {
  const field = document.getElementById('email');
  const error = document.getElementById('email-error');
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  field.setAttribute('aria-describedby', message ? 'email-hint email-error' : 'email-hint');
}
```

This code only shows or clears a message. It does not validate or submit the form. Avoid announcing one error several times. For example, do not combine a browser message, an alert, a live region, and a focus change for the same error. Use `novalidate` only if you have replaced the browser checks. Display server messages as text, not HTML. To test an error link, reach it with Tab, press Enter, fix the field, and submit again.

## Where focus should go

| Event | Expected behavior |
|---|---|
| Filter changed | Focus stays where the user changed it; the result count updates in a pre-existing `role="status"` region |
| Details opened | The trigger announces the open state; new content is reachable in source order |
| Modal opened | Pick a meaningful first focus; for long content the heading, for risky decisions the safe option. Background inert, Tab stays inside |
| Modal closed | Escape and the visible close button work; return to the trigger if it is still there, otherwise to the next sensible target if it was removed |
| Row deleted | Focus the equivalent action on the next or previous row; if the list is empty, go to the heading or the add action |
| Page changed client-side | Update the title and history, move to the new main content deliberately; keep context on back navigation |
| Transient notification | Do not steal focus; do not trap a required action in a notification that can disappear |

Do not give a `hidden` element a general `display:flex` that shows it by mistake. `opacity:0` does not remove focusability. `aria-hidden` does not stop interaction; do not apply it to an ancestor of the focused element. `inert` disables focus and interaction. `aria-disabled` only reports state; block the action code separately. Do not leave focus inside a panel while it closes. `:focus-visible` must be visible; do not destroy it with `outline: none`. Fixed bottom bars and cookie boxes must not cover the focused field.

## Non-text content

- When the same information is adjacent, a decorative image gets `alt=""`. In product selection, if color and model are distinguishing, put them in the alternative text. For the only image inside a link, the alternative should explain the target. Do not make the file name or the word "image" the automatic alternative.
- Add the main takeaway of a chart and, when needed, a data table. For controls drawn inside canvas, build an accessible HTML equivalent. Do not leave a meaningful image only in a CSS background.
- Provide proper captions in video, audio description when needed, and a text equivalent. No autoplay with sound. Design so the user can manage timeouts and auto-changing content.
- Information must not depend only on hover, color, sound, drag, or multi-finger gestures. For drag sorting, offer alternatives like up/down commands. Tooltips should open on focus, be hoverable, and close with Escape; do not put critical information only in a tooltip.

## Manual verification

Put the mouse down. Tab from start to end, Shift+Tab in reverse, and use Enter, Space, arrows, and Escape where appropriate. Does the visible name match the accessible name? Are there skipped or trapped stops? Inspect the role/name/state relations in the browser accessibility tree. If available, listen with a real pairing like NVDA + Firefox or VoiceOver + Safari: the heading list, a form error, and a dynamic result. The browser tree is not the screen reader. An automated axe scan is extra evidence, not a full conformance document.
