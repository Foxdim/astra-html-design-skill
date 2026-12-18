# 25. Tailwind CSS: use the installed version

**Choose one column. Do not combine the setup steps.** Use [24 Selection](24-framework-selection.md) if you do not know the major version. In an existing app, do not reinstall Tailwind or replace the project's CSS entry.

| Task | Tailwind 3 | Tailwind 4 |
|---|---|---|
| Main CSS | `@tailwind base;` then `components` then `utilities` | `@import "tailwindcss";` |
| Theme | `theme.extend` in the config | CSS `@theme` for new projects |
| Files to scan | `content` paths in the config | Automatic detection by default. Add `@source` for extra locations. |
| CLI package | `tailwindcss` | `@tailwindcss/cli` plus `tailwindcss` |
| PostCSS plugin | `tailwindcss` | `@tailwindcss/postcss` |
| Vite | Usually through PostCSS | `@tailwindcss/vite` is one option. Do not also run the same CSS through the PostCSS plugin. |
| Older JS config | Normal approach | Not auto-loaded. If needed, load it explicitly with `@config` and check unsupported options. |

## A. Version 3 example

This is a small standalone setup. It assumes a local v3 CLI, `input.css`, and `index.html`. Run from the folder with these files. Use `.cjs` for this CommonJS example even if the project uses ES modules.

```js
// tailwind.config.cjs
module.exports = {
  content: ['./index.html', './choices.js'],
  theme: { extend: { colors: { harbor: '#173e74' } } },
};
```

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

```sh
npx --no-install tailwindcss -c tailwind.config.cjs -i input.css -o output.css --minify
```

In a real app, include the actual paths, such as `./resources/views/**/*.blade.php`, `./resources/js/**/*.{js,ts,vue,jsx,tsx}`. By default v3 resolves non-absolute content paths from the working directory. If builds run from several directories, consider `content: { relative: true, files: [...] }` with paths relative to the config. Use `extend` to keep default values. Replacing `theme.colors` can remove colors used elsewhere.

## B. Version 4 example

For a normal app with the v4 compiler already connected, the CSS can start like this:

```css
@import "tailwindcss";
@theme {
  --color-harbor: #173e74;
}
```

The theme value makes classes such as `text-harbor` and `bg-harbor` possible. A plain `:root` variable by itself does not add a named Tailwind utility. Use `@theme inline` when a theme value should use another variable at the place where the class is applied. Check the result in each theme.

For an isolated v4.1+ example, turn off automatic scanning and list just the source files. These paths are relative to the stylesheet. This avoids getting classes by accident from a neighboring example.

```css
@import "tailwindcss" source(none);
@source "./index.html";
@source "./choices.js";
@theme { --color-harbor: #173e74; }
```

```sh
npx --no-install @tailwindcss/cli -i input.css -o output.css --minify
```

Use the project's build script instead of the CLI if Vite already handles the entry. Do not tell a v4 user to run `tailwindcss init -p`. If moving from v3, check browser support, reset changes, removed utilities, border colors, ring width, shadows, and changed defaults. A new major version is a separate task, not part of a small redesign.

## C. Build a readable component

1. Write semantic HTML first. Use a real label and control. Keep focus visible.
2. Put the smallest layout in unprefixed classes. `md:grid-cols-2` means two columns at `md` and wider, not “mobile only”. Use `min-w-0` on a child that needs to shrink. Check long text inside it too.
3. Use the existing scale. Prefer `gap-4` to `gap-[16px]` when they mean the same thing. A special aspect ratio or a precise reference measurement may justify one custom value. If it repeats, name it in the theme or component.
4. Group classes by job: layout, size, spacing, text, surface, state. Split repeated markup into one component before copying long class lists. Do not create a new helper for every short list.
5. Test the real states. Use CSS for hover and focus. Use native `checked`, `disabled`, or an accurate ARIA state for behavior. A color class does not make a control unavailable.
6. App shell sidebar: `fixed inset-y-0 left-0 -translate-x-full lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0`, with `min-h-0 flex-1 overflow-y-auto` on the `nav` and `shrink-0` on the footer. Do not use `lg:static`: inside a `min-h-screen flex` row it grows to the page height and the footer leaves the screen. `-translate-x-full` hides visually only; add `inert` while the drawer is closed on small screens. Use `aria-pressed:` (v3.2+/v4) variants for filter chips and `aria-[current=page]:` for the active link.

```html
<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
  <label class="flex min-w-0 items-center gap-3 rounded-lg border border-slate-400 p-4 focus-within:ring-2 focus-within:ring-harbor">
    <input type="radio" name="time" value="10:00" class="accent-harbor">
    <span>10:00 morning session</span>
  </label>
  <label class="flex min-w-0 items-center gap-3 rounded-lg border border-slate-400 p-4 focus-within:ring-2 focus-within:ring-harbor">
    <input type="radio" name="time" value="14:00" class="accent-harbor">
    <span>14:00 afternoon session</span>
  </label>
</div>
```

Place the group inside a `fieldset` with a `legend`. If the project changes the dark theme with an attribute or class, use that exact selector everywhere. In v3.4.1+ a config can use `darkMode: ['selector', '[data-theme="dark"]']` (older v3 projects often use `'class'`). In v4 a CSS rule such as `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` (or `.dark`) replaces the default media preference. **Never mix selectors:** if `<html>` sets `data-theme="dark"` without adding a `.dark` class, custom CSS rules must also use `[data-theme="dark"]`, never `.dark .my-component`. Do not change an existing app's theme trigger just for one view.

## D. Make classes visible to the compiler

Tailwind scans text. It does not run PHP or JS. This can fail: `` `bg-${tone}-600` ``. Keep complete strings in a file the build scans:

```js
const styles = {
  available: 'bg-emerald-100 text-emerald-900',
  full: 'bg-slate-100 text-slate-900',
};
const classes = Object.hasOwn(styles, state) ? styles[state] : styles.full;
```

If the list cannot live in scanned code, use a small v3 `safelist` or, in v4.1+, a narrow `@source inline("...")` rule. Do not generate every possible color. For a true runtime value, validate the input and use a CSS variable with a fixed class such as `bg-[var(--swatch)]`. Never insert untrusted text into a raw style block.

## E. Verify

Run the actual production build. Open the built page without a dev server. Check an inactive state that appears only after a click. In DevTools, find the generated rule and the winning value. Test one width below and above the actual breakpoint. If the rule is missing, see [29 Debugging](29-framework-debugging.md).

The Tailwind browser CDN is for development, not the production build. Do not add it to fix missing compiled CSS. For exact version details, see [v3 setup](https://v3.tailwindcss.com/docs/installation), [v4 Vite](https://tailwindcss.com/docs/installation/using-vite), [source detection](https://tailwindcss.com/docs/detecting-classes-in-source-files), and the [upgrade guide](https://tailwindcss.com/docs/upgrade-guide).
