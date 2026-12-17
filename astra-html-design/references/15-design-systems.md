# 15. Keep screens consistent

A design system is a set of shared decisions. A token is a name for a value. A component is a reusable part with a job, rules, and states. You do not need to build a library to fix one button.

## Step 1. Inspect before adding

Find two real screens with the same task. Compare one button, field, row, message, and panel where available. Check the source and the final styles in the browser. Write down the role, current value, and the reason for any difference. A compact table and a touch-first checkout may need different row heights. Do not merge them just because they share a color.

If a suitable token or component exists, use it. If one page needs a special rule, keep the rule on that page. If the same decision keeps returning and the project permits a shared change, name the role once.

## Step 2. Name values by their job

Use simple names such as `--ink`, `--surface`, `--action`, and `--focus`. A name like `--blue-button-2` stops making sense when the theme turns green. Keep raw color names only in a palette layer if the project has one.

```css
.tool {
  --surface: #ffffff;
  --ink: #17242c;
  --action: #15553d;
  --on-action: #ffffff;
  --focus: #8d3600;
  --gap-small: .5rem;
  --gap-group: 1.5rem;
  --control-size: 2.75rem;
  background: var(--surface);
  color: var(--ink);
}
.tool[data-theme="dark"] {
  color-scheme: dark;
  --surface: #16231f;
  --ink: #f4f9f7;
  --action: #ace7c9;
  --on-action: #102d21;
  --focus: #ffc783;
}
.tool .primary {
  min-block-size: var(--control-size);
  padding: var(--gap-small) 1rem;
  color: var(--on-action);
  background: var(--action);
  border: 1px solid transparent;
  border-radius: .5rem;
  font: inherit;
}
.tool :focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
```

This is a small component example, not a complete theme. The app should own the theme. Inherit its values or use the app's root selector instead of adding a switch to each component. For a new page, follow [31 Themes and buttons](31-themes.md). Check each foreground against its own background, including focus against the surrounding area. A token name is not a contrast test.

## Step 3. Write a component rule

Example for an action that changes a record:

| Question | Answer for this example |
|---|---|
| What is it? | A native button that marks the selected proof ready |
| Which values does it need? | Job ID, current status, permission, and action label |
| When can it run? | Only for a proof waiting for review, with no request running |
| How does it show progress? | The action says “Saving”. A second click does not start another save. |
| What happens on success? | Status and counts update together. A short message names the job. |
| What happens on error? | Previous state stays visible. A retry makes sense only if it is safe. |
| Where does focus go? | Stay on the control if it remains useful. Otherwise choose the next clear target. |
| What is the hardest example? | Two-line name, narrow panel, large text, missing preview |

Keep the same name for the same action. A destructive command should not share the normal success style without a clear warning. If a component accepts many flags that conflict, define a few valid states instead. For example, `phase: 'saving'` is clearer than `isSaved: true` and `isSaving: true` at the same time.

## Step 4. Verify a shared change

1. List the screens using the shared rule. Include an unusual one such as a dialog or embedded panel.
2. Compare default, hover, keyboard focus, pressed, selected, disabled, pending, and error states where they apply. Do not invent a selected state for every button.
3. Check a long label, a translated label, zoom, narrow width, and supported themes. Test the smallest and largest real use.
4. Confirm that labels, keyboard actions, and form values did not change by accident. If only one screen should change, move the override back to that screen.

**Stop:** A small change should not require a new build system, framework, or theme engine. Reuse what works. Leave a clear example if the user asked for a reusable system.
