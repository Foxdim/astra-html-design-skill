# 31. Automatic device theme and single adaptive toggle

**Default for a new interface:** Support light and dark palettes. On the first visit, automatically follow the device's `prefers-color-scheme` without showing a "System" label or asking the user to pick first. Provide **one** visible, keyboard-friendly theme toggle control that flips between `light` and `dark`, swaps its icon/state and colors on click, and adapts its shape and style to the design of the page.

Keep an existing app's theme owner, storage key, and privacy rules. If the user explicitly asks for a single-theme design, follow that request. Only build a 3-way (`System / Light / Dark`) selector if the user explicitly asks for a visible System option or in a dedicated preferences screen. Do not add global theme controls to an isolated widget, a faithful screenshot match, or an unrelated bug fix.

## 1. Automatic device baseline + manual override

Keep saved override state separate from the active resolved theme:

- **Saved override** in `localStorage`: `'light'`, `'dark'`, or **absent** (`null`).
- **Resolved theme** on `<html>`: always `'light'` or `'dark'`. This drives CSS colors, icons, and native controls.

| Saved override | Device now | Active `data-theme` | When device changes live | When user clicks the toggle |
|---|---|---|---|---|
| None / invalid (first visit) | Light | `light` | Switches automatically to `dark` | Switches to `dark` and saves `'dark'` |
| None / invalid (first visit) | Dark | `dark` | Switches automatically to `light` | Switches to `light` and saves `'light'` |
| `'light'` | Light or Dark | `light` | Stays `light` | Switches to `dark` and saves `'dark'` |
| `'dark'` | Light or Dark | `dark` | Stays `dark` | Switches to `light` and saves `'light'` |

**Never write the auto-detected device theme into `localStorage` on page load.** Keeping storage empty until the user actually clicks the toggle ensures first-time and automatic visitors follow live day/night OS changes seamlessly without needing a third "System" button.

## 2. Resolve before first paint (Zero FOUC)

1. Check for an existing head script, theme provider, server cookie, or settings store first. Do not create two competing theme scripts.
2. Put `<meta name="color-scheme" content="light dark">` early in `<head>`.
3. Run a small synchronous script in `<head>` **before** stylesheets and `<body>` so the first frame paints with the right palette. Never wait for `DOMContentLoaded` or a delayed bundle to set the initial theme.
4. Set **both** `root.dataset.theme = resolved` **and** `root.style.colorScheme = resolved` (plus `root.dataset.bsTheme = resolved` on Bootstrap 5.3+, or `root.classList.toggle('dark', resolved === 'dark')` if the project uses `.dark`). Setting `style.colorScheme` keeps native scrollbars, inputs, and date pickers aligned after manual toggles.
5. Listen to `matchMedia('(prefers-color-scheme: dark)')` `change` events and re-apply whenever no manual override is saved. Listen to `window` `storage` events so open tabs stay synchronized.

```html
<!-- Place in <head> before CSS -->
<meta name="color-scheme" content="light dark">
<script>
(() => {
  const KEY = 'app-theme';
  const root = document.documentElement;
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');

  function getSaved() {
    try {
      const value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function resolveTheme(saved) {
    return saved || (media?.matches ? 'dark' : 'light');
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (root.hasAttribute('data-bootstrap')) root.dataset.bsTheme = theme;
  }

  applyTheme(resolveTheme(getSaved()));

  media?.addEventListener?.('change', () => {
    if (!getSaved()) applyTheme(resolveTheme(null));
  });

  window.__theme = {
    key: KEY,
    current: () => root.dataset.theme === 'dark' ? 'dark' : 'light',
    toggle() {
      const next = this.current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch {}
      applyTheme(next);
      return next;
    }
  };
})();
</script>
```

Keep all identifiers, storage keys, attributes, and functions in English (`KEY`, `app-theme`, `data-theme-toggle`, `syncThemeToggle`). Only translate human-facing `aria-label` or visible tooltip/label text when the UI language requires it.

## 3. Style the single toggle to match the interface (Do not clone one button)

Modern interfaces use a **single toggle control** whose icon, color, and micro-state shift when pressed. **Do not stamp the exact same button onto every project.** Choose the form that fits the page's visual language and header/sidebar density:

| Interface character | Recommended toggle form | Visual behavior on click |
|---|---|---|
| Dense admin topbar, developer tool, or collapsed sidebar | **Morphing icon button** (square `rounded-lg`, soft `rounded-xl`, or circular `rounded-full` button) | Swaps or rotates sun ↔ moon icon; shifts button surface, border, and icon tint (e.g., warm amber tint in light, cool indigo/cyan tint in dark). |
| SaaS dashboard, workspace header, or sidebar footer | **Sliding switch track** (`role="switch"`, oval pill `rounded-full` or crisp rectangular `rounded-md` track) | Thumb slides left ↔ right; track and thumb change surface color; sun and moon glyphs swap prominence inside the track or thumb. |
| Editorial, luxury, brutalist, or brand-heavy shell | **Tactile mode chip** (pill or sharp-edged rectangular button matching the theme's border/radius rules) | Updates dynamic icon + accent indicator dot or short mode cue, shifting surface contrast to echo the active palette. |

### Example A: Single morphing icon button (compact topbar or toolbar)

```html
<button
  type="button"
  id="theme-toggle"
  data-theme-toggle
  aria-label="Switch to dark theme"
  class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-amber-600 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
>
  <!-- Shown when light theme is active -->
  <svg data-theme-icon="light" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <circle cx="12" cy="12" r="4"/>
    <path stroke-linecap="round" d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/>
  </svg>
  <!-- Shown when dark theme is active -->
  <svg data-theme-icon="dark" class="hidden h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path stroke-linecap="round" stroke-linejoin="round" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>
  </svg>
</button>
```

### Example B: Oval or rectangular sliding switch (`role="switch"`)

Use `rounded-full` for an oval pill switch, or `rounded-lg` on both track and thumb for a crisp rectangular switch:

```html
<button
  type="button"
  id="theme-switch"
  data-theme-toggle
  role="switch"
  aria-checked="false"
  aria-label="Dark theme"
  class="group relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full border border-slate-300 bg-amber-50/80 p-1 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-800"
>
  <span class="pointer-events-none flex w-full items-center justify-between px-1.5 text-amber-500 dark:text-slate-500" aria-hidden="true">
    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/></svg>
    <svg class="h-3.5 w-3.5 text-slate-400 dark:text-sky-300" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
  </span>
  <span
    data-theme-thumb
    class="pointer-events-none absolute left-1 h-7 w-7 rounded-full bg-white shadow-xs ring-1 ring-slate-900/5 transition-transform duration-200 dark:translate-x-7 dark:bg-slate-950 dark:ring-white/10"
    aria-hidden="true"
  ></span>
</button>
```

### Wiring any `[data-theme-toggle]` control

```js
function syncThemeControls() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
    if (btn.getAttribute('role') === 'switch') {
      btn.setAttribute('aria-checked', String(isDark));
    } else {
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    btn.querySelector('[data-theme-icon="light"]')?.classList.toggle('hidden', isDark);
    btn.querySelector('[data-theme-icon="dark"]')?.classList.toggle('hidden', !isDark);
  }
}

document.addEventListener('click', event => {
  const btn = event.target.closest('[data-theme-toggle]');
  if (!btn) return;
  window.__theme.toggle();
  syncThemeControls();
});

window.addEventListener('storage', event => {
  if (event.key === window.__theme.key || event.key === null) {
    const saved = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
    const next = saved || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    syncThemeControls();
  }
});

window.matchMedia?.('(prefers-color-scheme: dark)')?.addEventListener?.('change', syncThemeControls);
syncThemeControls();
```

Keep the hit area comfortable (at least 36–44 CSS pixels), use `type="button"` so it never submits a surrounding form, and make `:focus-visible` unmistakable in both palettes.

## 4. Choose one consistent framework selector (Avoid mixed-selector bugs)

| Setup | Connect the resolved theme | Critical trap to avoid |
|---|---|---|
| Plain CSS | Use `html[data-theme="dark"]` (or `light-dark()` with `color-scheme` on `html[data-theme]`). | Writing `@media (prefers-color-scheme: dark)` rules that override manual `light` mode. |
| Tailwind 4 | `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` | **Never mix `[data-theme="dark"]` in `@custom-variant` with `.dark .my-class` in custom CSS!** If `<html>` uses `data-theme="dark"`, custom CSS rules must also target `[data-theme="dark"]`, not `.dark`. |
| Tailwind 3.4.1+ | `darkMode: ['selector', '[data-theme="dark"]']` (or `darkMode: 'class'` if the project toggles `.dark` on `<html>`). | Toggling `data-theme` in JS while Tailwind `dark:` watches `.dark` (or vice versa). |
| Bootstrap 5.3+ | Mirror the resolved `'light'` or `'dark'` value to `data-bs-theme` on `<html>`. | Setting `data-bs-theme="system"` (unsupported), hardcoding `.bg-white`, or forgetting custom button variables. |

### Inline SVG charts and graphics must follow `data-theme`, not OS media queries

**Never embed theme-dependent charts or diagrams as `<img src="chart.svg">` with `@media (prefers-color-scheme: dark)` inside the SVG file.** External `<img>` documents are isolated from `html[data-theme]`—when a visitor toggles Light/Dark on the page, an `<img src="chart.svg">` stays stuck in the OS theme and clashes with the card surface!

- Use **inline `<svg>`** with `currentColor`, Tailwind `stroke-*` / `fill-*` / `dark:*` classes, or CSS custom properties (`var(--chart-line)`, `var(--chart-grid)`) so every chart line, axis label, and grid updates immediately when the toggle is clicked.
- Preserve real product photos and artwork colors; never apply `filter: invert()` to the page or media.

## 5. Design both palettes intentionally

Pick colors by semantic role: page canvas, primary surface, elevated surface, primary text, muted text, border, selection, focus ring, primary action, text on action, success, warning, and danger.

- Check contrast on both surfaces (4.5:1 for normal text, 3:1 for large text and essential control/chart boundaries). An accent color that works as a light-mode button fill often fails as dark-mode text; define separate light and dark shades.
- Do not animate initial page load. On manual toggle, instant color switching or a short (120–180 ms) color/transform transition on the toggle thumb/icon (respecting `prefers-reduced-motion`) is crisp and responsive. Avoid `transition: all` on broad layout containers. A theme toggle must never reset form inputs, lose selection, or shift layout geometry.

## 6. When a 3-way selector is still appropriate

Only use a 3-option (`System / Light / Dark`) radio group or `<select>` when:
1. The user's prompt or existing product design explicitly asks for a visible System option, or
2. You are building a dedicated Account / Appearance Settings screen where resetting to OS sync is a distinct requirement.

(Note: The static offline benchmark pages in `examples/frameworks/` use `appearance.js` and a `.theme-picker` radio group solely as an automated multi-framework regression fixture for `scripts/test-themes.cjs`. Do **not** copy that 3-button fieldset into new pages.)

## 7. Test before reporting success

1. **First visit (empty storage):** Open with emulated dark OS preference (`localStorage` empty). Confirm dark palette before body paint, `localStorage.getItem(KEY) === null`, and toggle icon/state showing dark mode active. Switch emulated OS preference to light live; confirm the page switches to light automatically.
2. **Single toggle click:** Click the toggle once. Confirm the palette, `color-scheme`, toggle icon/thumb, and inline SVG charts all switch immediately, and `localStorage` now stores `'dark'` or `'light'`.
3. **Persistence & OS immunity:** Reload the page. Change the emulated OS preference twice. Confirm the user's manual choice remains active without flashing.
4. **Cross-tab & blocked storage:** Test toggling in a second tab on the same HTTP origin. Test with `localStorage` blocked (the toggle must still switch themes cleanly in memory without throwing uncaught errors) and with an invalid stored string (must fall back to the device theme).
5. **Keyboard & contrast:** Reach the toggle via `Tab`, activate with `Enter` or `Space`, verify a clear `:focus-visible` ring in both themes, and verify text/chart contrast in both light and dark views.
