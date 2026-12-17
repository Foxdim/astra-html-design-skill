# 27. Make the framework fit the product

**Start with a visual rule, not a class name.** First describe what should stand out. Then translate that choice into the project's tools. A Bootstrap page does not need to look like the Bootstrap docs. A Tailwind page does not need to look like a grid of gray cards.

## 1. Write a small design brief

Example: “A print workshop visitor compares times. The poster shows the craft. The selected time and the next action must be easy to tell apart. Keep prices and availability visible. Do not imply that a seat was booked.”

| Role | Example choice | How to check it |
|---|---|---|
| Page | Quiet off-white | The poster stands out without extra decoration. |
| Text | Dark ink | Small print is readable against the actual surface. |
| Main action | Deep blue with white text | It is clear which control moves the task forward. |
| Selection | Tinted surface plus native checked state | The chosen time is still clear without color. |
| Focus | A separate visible outline | It is possible to focus an unselected option and see the difference. |
| Unavailable | Written “Full” plus a disabled control | People understand why it cannot be selected. |

If the project already has values for these roles, use them first. Keep a special poster color local. Do not change a shared brand color just to match one illustration.

## 2. Pick the smallest place for a change

1. **One instance:** change its existing utility or use a component option.
2. **One repeated component:** change the component template or local class. Check all its states.
3. **Several components share a meaning:** use a named design value. Example: a focus color used by links, buttons, and inputs.
4. **Whole product:** update framework theme settings only when the request covers the whole product. Compare other routes before shipping.

Avoid changing all `.btn`, `.container`, `h1`, or `input` elements from one page. Do not solve a local conflict by adding a second global reset.

## 3. Translate one action into each framework

### Tailwind

Define `harbor` as in [25 Tailwind](25-tailwind-css.md). Use complete class names. Preserve keyboard focus and a disabled state.

```html
<button type="button" class="min-h-12 rounded-lg bg-harbor px-5 py-3 font-semibold text-white hover:bg-harbor/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-harbor disabled:cursor-not-allowed disabled:opacity-60">
  Review selection
</button>
```

If the list of classes repeats, put the markup in a project component. Do not put a different copy on every page. A utility such as `bg-harbor/90` changes the final color with the background. Test it on each real surface. Prefer a separate solid hover token when the background varies.

### Bootstrap 5.3

Use a new component class with `.btn`. Load the following CSS after Bootstrap. Do not add `.btn-primary` or a background utility that competes with it.

```html
<button type="button" class="btn workshop-action">Review selection</button>
```

```css
.btn.workshop-action {
  --bs-btn-color: white;
  --bs-btn-bg: #173e74;
  --bs-btn-border-color: #173e74;
  --bs-btn-hover-color: white;
  --bs-btn-hover-bg: #102e58;
  --bs-btn-hover-border-color: #102e58;
  --bs-btn-active-color: white;
  --bs-btn-active-bg: #0b2141;
  --bs-btn-active-border-color: #0b2141;
  --bs-btn-disabled-color: white;
  --bs-btn-disabled-bg: #425a76;
  --bs-btn-disabled-border-color: #425a76;
  --bs-btn-focus-shadow-rgb: 23, 62, 116;
  --bs-btn-border-radius: .5rem;
  --bs-btn-font-weight: 600;
  min-block-size: 3rem;
}
.btn.workshop-action:focus-visible { outline: 3px solid #173e74; outline-offset: 4px; }
```

For Bootstrap 5.0 or 5.1, check which variables the component actually reads. If they are absent, use the existing Sass setup or scoped CSS for each state. Do not silently upgrade Bootstrap to make one snippet work.

These button snippets show styling only. Attach a real action or use a submit button in a working form. The [complete examples](30-framework-examples.md) connect selection, review, and return.

## 4. Know when plain CSS is better

Use a named class for a special crop, an unusual grid, a print layout, a complex selector, or a shared focus treatment. If you need five one-off values to describe the same repeated object, a short class may be clearer. Do not turn the entire page into custom CSS just to avoid learning its existing framework.

**Check:** Compare the page with a nearby project screen. Try long labels, hover, keyboard focus, pressed, selected, full, and error states. Verify dark mode if the product supports it. Inspect the actual rule that wins. See [15 Design systems](15-design-systems.md) for shared changes.
