# 29. Find a framework bug without guessing

**Ask one question at a time.** Is the class in the HTML? Is its rule in the built CSS? Did the browser load that CSS? Did the rule apply? Did it win? Did JS change the element later?

## A. Follow one broken property

Example: a button should have 16px padding but has 8px. Select it in DevTools. Read Computed for `padding-inline-start`. Expand the property to see its source. Toggle just that rule. Compare the box before and after. Write down the selector and file, not just the property.

| What you find | Likely area | Next test |
|---|---|---|
| The element or class is missing | Template, condition, state, or stale markup | Compare the rendered DOM before and after the action. Check the real route. |
| Class present, no built rule | Tailwind detection, wrong version, or custom Sass build | Search the generated file for the selector. Check actual input paths. |
| Rule exists in a file, not in the browser | Wrong bundle or old cache | Inspect Network URL, status, MIME type, response, and manifest. |
| Rule present but inactive | Breakpoint, container, theme, state, or unsupported feature | Read the condition around the rule. Test the boundary. |
| Rule crossed out | Another rule wins | Check importance, cascade layer, selector strength, and source order. |
| Rule wins but result looks wrong | Parent layout, inherited value, box model, or transform | Measure the parent and child. See [08 Debugging](08-debugging.md). |
| Works until a second visit | Replaced DOM or duplicate setup | Count listeners and plugin instances. Check cleanup. |

## B. Tailwind symptoms

| Symptom | Try this |
|---|---|
| A status works in one color only | Replace assembled strings with a fixed map of full classes. Make sure the map file is scanned. |
| Works in dev, missing in a clean build | Check the install and version, working directory, v3 content paths, v4 source rules, ignored paths, and which templates were present at build time. |
| The CLI cannot run | In v3 the CLI is in `tailwindcss`. In v4 it is `@tailwindcss/cli`. Check the local binary and working folder. Do not install a random global version. |
| `@tailwind` or `@theme` reaches the browser unchanged | The browser got source CSS. Check the actual Vite, PostCSS, or CLI pipeline. |
| `@apply` reports an unknown class | Check spelling, version, theme, and whether this is a separate CSS module that needs a v4 `@reference`. Try using the class directly in markup. |
| `p-2 p-4` gives the wrong padding | Remove the unwanted utility. The order of words in `class` does not decide which rule wins. |
| A dark style never appears | Test the actual system preference or ancestor selector. Check for a custom `dark` variant. |
| A release changed border or focus colors | Compare generated defaults for the two versions. Set an explicit color or width where the design needs it. |

## C. Bootstrap symptoms

| Symptom | Try this |
|---|---|
| A dropdown or collapse looks right but does nothing | Check that the plugin loaded once. Match `data-bs-*` attributes, target ID, version, and Popper needs. Check console errors. |
| The modal opens and closes immediately | Look for duplicate bundles, a second click handler, or a component library opening it twice. |
| The page stays locked after closing | Check for a lost `hidden.bs.modal` event, leftover backdrop, or removal before cleanup. Do not simply force body scrolling on all pages. |
| Two columns wrap at 100% | Inspect row gutters, direct children, extra gap, margins, and column totals. |
| `.p-3` beats a later local rule | Inspect `!important` on the utility. Remove the conflicting utility rather than adding another override. |
| A button ignores the new brand color | Inspect `--bs-btn-bg`, hover, focus, and active variables on that component. Check if the installed version uses them. |
| A form looks invalid but no message is read | Check `aria-invalid`, the message ID, `aria-describedby`, and keyboard focus. CSS cannot announce the cause. |

## D. When styles collide

One common example: Bootstrap uses `.collapse` for a plugin. A Tailwind build may generate `.collapse` for `visibility: collapse`. A panel can have `.show` and still be invisible. Inspect both `display` and `visibility`. A higher `z-index` cannot fix either. Check `.container`, `.border`, `.rounded`, `.table`, and global resets the same way.

1. Identify which file owns each rule. Turn one off temporarily in DevTools, not in the shared production bundle.
2. If the frameworks belong to separate pages, fix the imports for the affected route. If both are required, use the project's prefix or isolation strategy. A v3 prefix such as `tw-` produces `tw-flex`. A v4 import with `prefix(tw)` uses `tw:flex`. Do not switch syntax without updating the matching markup.
3. Check cascade layers. Normal unlayered CSS can beat normal layered utilities even when the utility appears later. For important declarations, layer order reverses. Avoid escalating with global `!important`.
4. Check a page from each system and a shared component. Verify both the development and built versions. If a conflict remains, state it clearly.

## E. Save a small bug report

```text
Page and state:
Framework and version, with evidence:
Expected property and value:
Actual computed value and winning source:
One test that changed the result:
Source fix:
Retest in the original case and a nearby case:
Not tested:
```

Do not edit minified files to make a permanent fix. Do not clear all caches or reinstall dependencies without evidence. If you cannot run a build, say which rule and route a person should inspect next.
