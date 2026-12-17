# 26. Bootstrap 5: use components without copying the default look

Check the loaded CSS and JavaScript versions first. Bootstrap 5 does not need jQuery. Do not mix Bootstrap 4 attributes like `data-toggle` with Bootstrap 5 plugins. Check the minor release too. Many local component variables arrived in 5.2. Built-in color modes with `data-bs-theme` arrived in 5.3.

## 1. Pick what you need

- **Layout and static controls:** CSS is enough for the grid, spacing utilities, form styles, badges, and plain buttons. A real checkbox still works without Bootstrap JS.
- **Interactive plugins:** Collapse, modal, dropdown, and offcanvas need the matching JS plugin. Load the bundle once, or import the needed plugins through the project's build. Do not do both. The bundle includes Popper. Dropdowns, tooltips, and popovers need Popper where required. Tooltips and popovers also need setup; a title alone is not a full accessible help system.
- **Existing component library:** If another library owns dialogs, use its existing dialog. Adding Bootstrap behavior to the same node can create two overlays, two Escape handlers, and lost focus.

## 2. Build from narrow to wide

```html
<main class="container py-4">
  <div class="row g-4 align-items-start">
    <section class="col-12 col-md-7" aria-labelledby="session-name">
      <h1 id="session-name" class="h2 mb-2">Screen printing</h1>
      <p class="mb-0">Bring a plain cotton shirt.</p>
    </section>
    <aside class="col-12 col-md-5" aria-label="Session times">
      <p class="mb-1 fw-semibold">Morning session</p>
      <time datetime="10:00">10:00</time>
    </aside>
  </div>
</main>
```

This example targets 5.3. A row uses 12 columns. Here each part takes 12 on a phone. From `md`, the parts use 7 and 5. Keep columns as direct children of the row. Put a nested row inside a column. Standard Bootstrap rows use negative outer margins and columns use padding. A row without the expected container can make the page wider than the screen.

Default minimum widths: `sm` 576, `md` 768, `lg` 992, `xl` 1200, `xxl` 1400 CSS pixels. Use `col-12` without a prefix for the smallest size. Bootstrap has no `col-xs-12` in v5. Use `g-*`, `gx-*`, or `gy-*` for gutters. Do not add a flex `gap` to a full 7 + 5 row without checking the total width. A gap can force the second column down.

Use `.container-fluid` for a full-width area or a custom max-width for a precise design. `.container` changes width at several breakpoints. `d-none d-md-block` hides something below `md`; never hide the only copy of a required value. Use `ms-*` and `me-*` for start and end spacing. Check the project's RTL stylesheet when the language is right to left.

## 3. Style real controls

```html
<div class="mb-3">
  <label class="form-label" for="guest-email">Email address</label>
  <input id="guest-email" class="form-control" name="email" type="email"
         autocomplete="email" required aria-describedby="guest-hint">
  <div id="guest-hint" class="form-text">Used for your booking details.</div>
  <div id="guest-error" class="invalid-feedback">Enter a valid email address.</div>
</div>
```

When an error applies, add `.is-invalid`, set `aria-invalid="true"`, and link the error with `aria-describedby="guest-hint guest-error"`. Remove the error state when fixed. A red border by itself is not a message. The `.was-validated` class changes when validation styles appear. It does not validate data on the server. Keep native checks unless the app provides a complete alternative.

## 4. Connect interactive parts once

```html
<button type="button" class="btn btn-outline-secondary" data-bs-toggle="collapse"
        data-bs-target="#paper-info" aria-expanded="false" aria-controls="paper-info">
  Paper details
</button>
<div class="collapse" id="paper-info">
  <p class="pt-2">A3 uncoated paper, 200 g/m².</p>
</div>
```

This snippet needs the Collapse plugin. Without it, use native `details` instead. Each target needs a unique ID. Keep padding on an inner element, not on the animated collapse wrapper. Test a second instance. Do not use a second click handler to toggle `.show` if the plugin already owns it.

For a modal, give it a visible title, an accessible name, a close button, and a safe initial focus. If focus must move after opening, wait for `shown.bs.modal`. Test Escape, focus return, the backdrop, and page scroll after closing. A plugin method can return before its transition finishes. Clean up listeners and instances when a component leaves the page. See [28 Integration](28-framework-integration.md).

## 5. Customize without editing Bootstrap files

First use project classes. For Bootstrap 5.3, a local action can set `--bs-btn-*` values, including hover, active, disabled, and focus colors. Changing only `--bs-primary` at runtime does not rewrite every compiled `.btn-primary` rule. Utilities such as `.p-3` often use `!important`; remove a conflicting utility before adding a stronger rule. See [27 Customization](27-framework-customization.md).

For a site-wide Sass change, work in the project's source entry. Follow the import order for its exact version. Do not overwrite `bootstrap.min.css` or edit `node_modules`. Rebuild and test other pages that share the theme.

## 6. Deliver safely

Use the project's built or approved local files. If a production CDN is required, pin the exact version. Use the official integrity value for each exact file and the correct `crossorigin` setting. Never invent a hash. Check the site's content security policy and offline needs. A local CSS-only demo is included in [30 Examples](30-framework-examples.md).

Official references: [grid](https://getbootstrap.com/docs/5.3/layout/grid/), [JavaScript](https://getbootstrap.com/docs/5.3/getting-started/javascript/), [CSS variables](https://getbootstrap.com/docs/5.3/customize/css-variables/), [color modes](https://getbootstrap.com/docs/5.3/customize/color-modes/).
