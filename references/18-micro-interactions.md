# 18. Give clear feedback to small actions

A micro-interaction is the response to a small action. It tells the user what happened. It can be a word, a check mark, a change in shape, a short movement, or a combination. It does not need animation.

## Write the response before the effect

Fill in this line: `trigger → immediate sign → final result → failure path → focus after the action`.

| Trigger | Immediate sign | Final result | What to avoid |
|---|---|---|---|
| Hover over a row | Slight surface change where hover exists | A click or Enter opens the right item | Showing the only action on hover |
| Select an item | A visible mark and a programmatic selected state | The detail title matches the selected item | A color change with no text or shape cue |
| Submit a form | Indicate what is saving and prevent a second submit | Show the saved item or an error beside the input | A success animation before confirmation |
| Clear a filter | Remove the active choice | Results and count match. Focus stays usable. | A disappearing button that leaves focus on the page body |
| Copy a value | Attempt the clipboard write | Confirm only after success. Offer manual selection on failure. | Claiming a copy worked without clipboard access |
| Undo a change | Restore the old value if it is still safe | Update the list, details, and action label | Offering undo when the old value is gone |

## Use CSS for a small state change

This example uses a native disclosure. It works without JavaScript. The word “Details” and the open content carry the meaning. The arrow is extra.

```html
<details class="spec">
  <summary>Paper details</summary>
  <p>Uncoated stock, 200 g/m². A3, portrait.</p>
</details>
```

```css
.spec summary { cursor: pointer; padding-block: .75rem; list-style: none; }
.spec summary::-webkit-details-marker { display: none; }
.spec summary::before {
  content: '';
  display: inline-block;
  width: .45em;
  height: .45em;
  border-right: 2px solid;
  border-bottom: 2px solid;
  margin-inline: .15em .8em;
  transform: rotate(-45deg);
}
.spec[open] summary::before { transform: rotate(45deg); }
.spec summary:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .spec summary::before { transition: transform 150ms ease-out; }
}
```

For right-to-left text, check the closed arrow direction. If a browser shows two markers, prefer the native marker over a broken custom one.

## Choose the timing

For a press, show a visible response immediately. For an icon or selection change, try 100-180 ms. For a short panel movement, try 180-300 ms. These are starting points, not standards. A fast repeated action needs less delay than an occasional transition. Never add a wait just to let a spinner finish.

Use `transform` for a small move and `opacity` for a fade if they fit. A fade does not disable a button. A translated element may still cover another control. Do not use `transition: all`. Keep the final state correct even if the animation is interrupted or turned off.

## Be clear about waiting

If the service gives a reliable total, show actual progress. Otherwise use a plain message such as “Uploading proof”. A moving bar with a made-up value is misleading. Put status text in an existing polite live region when it needs to be announced. Do not announce every keystroke or animation frame. Keep a critical error on screen until it is resolved or dismissed.

## Test interruptions

1. Open, close, and open again quickly. The visible state, label, and keyboard state must agree.
2. Use Tab and Enter instead of the mouse. Then try a touch device if available. No action may require hover.
3. Turn on reduced motion. Check that the result still appears and the control still works. If JS drives motion, read `matchMedia('(prefers-reduced-motion: reduce)')` too.
4. Try a slow response, a failed response, and two fast clicks in a safe test. There should be one valid result and a clear way to recover.
5. Use a recording or a browser trace to judge movement. A screenshot only shows one frame.
