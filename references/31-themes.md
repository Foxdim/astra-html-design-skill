# 31. Follow the device and let the user choose

**Default for a new interface:** Support light and dark colors. Start in **System** mode. Add one visible group of theme buttons. Use the product's language. For a Turkish interface the labels are **Sistem, Açık, Koyu**. Do not ask the user to choose before they can use the page.

Keep the existing app's theme owner, saved values, and privacy rules. If the user explicitly asks for one theme, follow the request. Do not add global controls to a small component, a faithful screenshot copy, or an unrelated fix.

## 1. Keep two values separate

- **Preference** is what the user chose: `system`, `light`, or `dark`. This controls the selected button.
- **Resolved theme** is what the page displays: `light` or `dark`. This controls colors and native fields.

| Saved choice | Device now | Selected button | Visible theme | When the device changes |
|---|---|---|---|---|
| Missing, invalid, or System | Light | System | Light | Follow it |
| Missing, invalid, or System | Dark | System | Dark | Follow it |
| Light | Dark | Light | Light | Stay light |
| Dark | Light | Dark | Dark | Stay dark |

**Never save the detected color as a manual choice.** A visitor who first opens the page at night may want light colors in the morning. When the user chooses System again, remove only the theme override or use the project's explicit System value. Recompute the current color immediately. Do not wait for another system change.

## 2. Apply the result early

1. Look for an existing script in the layout head, a theme provider, a server cookie, a settings store, and consent rules. Do not create two sources of truth.
2. Put `<meta name="color-scheme" content="light dark">` early in the head. It helps the browser choose its own colors. It does not style your page or read saved choices.
3. Resolve the preference before the page draws its content. Use server-rendered values if the server knows the user's choice. Otherwise use a small trusted script in the head before the styles and body. Do not wait for `DOMContentLoaded`, a framework effect, or a delayed API call to set the initial theme.
4. Read `matchMedia('(prefers-color-scheme: dark)')`. If the query is unavailable, use light as the fallback unless the product defines another default. Do not guess from location, device model, or clock time.
5. Put the resolved value on the root element. Set the matching CSS `color-scheme` for the browser's form fields and scrollbars. When the preference is System, listen for a media query `change` and apply the new color without a reload.

The [working theme script](../examples/frameworks/appearance.js) runs once in the head. It sets the color first. It connects the buttons when the HTML exists. The [shared CSS](../examples/frameworks/appearance.css) covers the colors and the switch. Use a short approved inline script with a nonce or hash if the project needs it. An external blocking file can delay the first render. Do not disable a content security policy just to insert a script.

## 3. Build the buttons

Use a native radio group styled as three adjacent buttons. It represents one choice out of three. A **monitor**, **sun**, and **moon** can help, but keep visible text. The selected marker must not rely on hue alone. Use a clear shape or border, a checked state, and a separate focus outline. A hover effect is not a selected state.

```html
<fieldset class="theme-picker">
  <legend>Theme</legend>
  <label><input type="radio" name="appearance" value="system" checked><span>System</span></label>
  <label><input type="radio" name="appearance" value="light"><span>Light</span></label>
  <label><input type="radio" name="appearance" value="dark"><span>Dark</span></label>
</fieldset>
```

Place the group in the header, account menu, or appearance settings. Keep it outside unrelated forms. Tab reaches the current choice. Arrow keys change it. Space selects the focused radio. Do not set `display:none` on the radios or add custom button roles to them. If you visually hide the radio circle, use `input:focus-visible + span` and `input:checked + span`. See the working CSS. Keep touch targets around 44 CSS pixels high. Wrap labels or stack choices when text gets large.

If space is tight, a labeled native `select` with the three choices is a good alternative. If the product requires a single quick light/dark button, label it with the **next action**, such as “Switch to dark mode”. Provide a clear way back to System in the same menu or settings. Use `type="button"` for commands inside forms. Avoid an unlabeled icon that cycles through three unknown states.

## 4. Choose one framework adapter

| Setup | Connect the resolved color | Avoid |
|---|---|---|
| Plain CSS | Use `html[data-theme="dark"]` or an existing class. Define colors by role. | A broad dark media query that also overrides manual Light. |
| Tailwind 3.4.1+ | Use `darkMode: ['selector', '[data-theme="dark"]']` if using that root attribute. Older v3 projects may use `.dark` and `darkMode: 'class'`. | Leaving `dark:` tied to the device while the switch changes a different selector. |
| Tailwind 4 | Use `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` for the same attribute. For `.dark` projects keep their existing selector. | Replacing the whole entry file or adding a v3 plugin just for themes. |
| Bootstrap 5.3+ | Set `data-bs-theme="light"` or `"dark"` on `html`. Use theme-aware surfaces and local `--bs-*` variables. | `data-bs-theme="system"`, fixed `.bg-white`, or assuming `.btn-primary` follows every CSS variable change. |
| Bootstrap 5.0 to 5.2 | Use scoped application colors and component rules for both themes. | Assuming a 5.3 attribute updates older CSS. |

The examples share `data-theme` for the palette. Only the Bootstrap page also mirrors the resolved color to `data-bs-theme`. Both attributes come from one decision. In Tailwind, prefer a shared token when the same color role changes throughout the app. Use a `dark:` utility for a real exception. Keep all utility names complete so the compiler can see them.

If the site needs **only automatic mode**, CSS can follow the device without JS. A simple approach for older browsers is a light default, a dark media query for roots with no manual value, and a separate dark override. For modern browsers the following is a compact option:

```css
:root { color-scheme: light dark; }
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
body {
  background: light-dark(#f4f2ed, #101827);
  color: light-dark(#142842, #edf3fc);
}
```

Check `light-dark()` support against the target browsers. The examples use `light-dark()` with explicit fallback colors for older browsers. Without JavaScript the picker stays hidden. Modern browsers follow the device through CSS. Older browsers without both JavaScript and `light-dark()` use the light fallback. The browser's `prefers-color-scheme` still describes the device after a manual change. Do not leave responsive pictures, charts, or code highlights on a second, conflicting theme rule.

## 5. Remember choices safely

- Reuse an existing account setting or approved storage key. For a standalone local demo, save only `light` or `dark` in a namespaced key. Remove that key for System. Do not use `localStorage.clear()`.
- Validate stored values. Wrap reads, writes, and removal in `try/catch`. If storage is blocked or full, keep the current preference in memory. Do not claim it will survive reload. If writes fail, a previous saved value may still be present next time.
- Honor the product's consent policy. A storage exception handler is not permission to store a value. Do not silently replace blocked storage with a tracking cookie.
- Listen for `storage` changes from other tabs of the same origin. The tab that made the change must update itself; it will not receive its own event. Do not write the same setting back from the listener. Use `pageshow` when restoring a cached page. For a local file URL, storage behavior depends on the browser. Test persistence and cross-tab behavior on one HTTP origin.
- Apply one setting to the whole page. Do not reset the theme on every route change. In React or Vue, match the server and first client render, connect one listener, and remove it when its owner unmounts. In Blade or Livewire, keep the initial script in the shared layout. Do not start another listener on every partial update.

## 6. Design both palettes

Compare the [light phone view](../examples/frameworks/narrow.png) with the [dark phone view](../examples/frameworks/narrow-dark.png). System stays selected. The artwork stays the same. The text on the main button changes from white to dark blue because the button itself becomes lighter.

Pick colors for page, surface, text, secondary text, border, selection, focus, main action, text on the action, warning, and error. Never use a whole-page `filter: invert()`. Preserve real product photos and print colors. Check the brand mark, chart lines, code blocks, placeholders, native inputs, disabled options, error text, and open dialogs. Keep focus visible on both surfaces. Use system colors in forced-colors mode where needed.

Do not animate the first load. For a manual change, immediate feedback is enough. If a transition helps, make it short, limit it to color properties, and respect reduced motion. Avoid `transition: all` on the page. A theme change must not reset form values, move focus, submit a form, or change the layout.

## 7. Test before reporting success

1. Open a clean page with the browser set to dark. Check the root before the body loads. Confirm dark colors and **System** selected. Repeat with light.
2. While System is selected, switch the device preference. Confirm the surface and native controls change but the selected button stays System.
3. Choose Light on a dark device. Reload. Change device colors twice. Light must stay selected. Repeat for Dark on a light device.
4. Choose System. Verify that the manual value is gone. Check the current system color immediately and after reload. Open a second tab on the same origin. Change the preference in either tab.
5. Test keyboard selection, visible focus, 320px width, large text, no JavaScript, invalid stored data, and blocked storage. Compare a real control and actual colors, not only the root attribute.
6. Verify the initial drawing under slow loading with a browser filmstrip or recording if available. An early DOM check can prove the script ran before the body. A final screenshot alone cannot prove there was no flash.

**If a test click times out:** Find the actual input. In the workshop the radio covers the text so the whole option is clickable. A test that targets the inner `span` can report an intercepted click. Use `page.getByRole('radio', { name: 'Dark' }).click()` and check the result. Do not force the click or remove the larger target to make the test pass.

See [30 Examples](30-framework-examples.md) and [the browser test](../scripts/test-themes.cjs). Report which conditions you ran. A browser's emulated device preference is not a test on a physical device.
