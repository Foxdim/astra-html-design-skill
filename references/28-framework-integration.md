# 28. Connect styles to Laravel, Livewire, Vue, React, and Vite

**Use only the section for the project you found.** These are integration examples, not a complete application. Do not install all the tools on this page. Check actual versions, entry files, and project conventions first.

## A. Follow the entry file in Vite

1. Read the package scripts and lock file. Find the Vite config, any PostCSS config, and the files imported by the layout or JS entry.
2. Decide which file owns the styles. If `app.js` already imports `app.css`, do not load the same CSS again from the layout. If the project uses separate CSS and JS entries, keep that pattern.
3. Keep existing plugins. For Tailwind v4 with the Vite plugin, the import is `import tailwindcss from '@tailwindcss/vite'` and the plugin list contains `tailwindcss()`. This is not the Tailwind v3 PostCSS plugin. Do not compile the same input twice.
4. For a Bootstrap-only Vite entry, a JS import can load `bootstrap/dist/css/bootstrap.min.css` before the project's overrides. If the project uses Sass to build Bootstrap, use that entry instead. Import JS only for features that need it.
5. Run the real build script. A successful dev server does not prove the production manifest has the right entry. Check the final page with the dev server disconnected in a safe test environment. Look for missing CSS, wrong base paths, and repeated imports.

## B. Laravel Blade

Find the layout the route actually extends. Follow `@extends`, components, slots, and stacks. A store and an admin panel may use different entries. Do not edit `storage/framework/views`, `public/build`, or a vendor template as the permanent fix.

```blade
{{-- Only when both files are declared as separate Laravel Vite inputs. --}}
@vite(['resources/css/app.css', 'resources/js/app.js'])
```

If the layout already calls `@vite`, do not add it again inside a component. Keep form routes, HTTP methods, `@csrf`, `@method`, input names, `old()`, validation errors, and permission checks. Use escaped `{{ }}` output for text. Do not turn a submit button into a plain button just to style it.

Tailwind must see complete class names. Example for Blade with Tailwind:

```blade
<span @class([
    'rounded-md px-2 py-1 text-sm',
    'bg-emerald-100 text-emerald-900' => $available,
    'bg-slate-100 text-slate-900' => ! $available,
])>
    {{ $available ? __('Available') : __('Full') }}
</span>
```

Do not write `bg-{{ $color }}-100`. In v3, include the actual Blade paths in `content`. In v4, check detection. If `resources/css/app.css` needs an explicit source for `resources/views`, use `@source "../views";`. The relative path changes if the CSS file moves. Only include vendor view folders that the app actually renders. Test a fresh build without relying on cached compiled views.

## C. Livewire

Keep the version's existing binding style. Do not switch `wire:model` timing or change server actions as part of a visual edit. For a list, use a stable key such as `wire:key="job-{{ $job->id }}"`. Do not use the row index when the order can change.

```blade
<button type="button" wire:click="save" wire:target="save" wire:loading.attr="disabled">
    <span wire:loading.remove wire:target="save">Save changes</span>
    <span wire:loading wire:target="save">Saving</span>
</button>
```

This example assumes a real `save` action. Do not also bind a JS click handler that submits the same request. Test loading, server validation, a second request, and the next render. A utility that forces `display` can fight Livewire visibility. Put the layout class on a child if needed.

For a third-party widget, decide which system owns the DOM. Use `wire:ignore` only around a widget that must manage its own contents. It also prevents normal updates there. Plan how to pass changed data and dispose of the widget. If using `wire:navigate`, test leaving and returning twice. Do not add another copy of Alpine or Bootstrap on every visit.

## D. Vue

Keep the component's props, emitted events, `v-model`, and `:key`. Use `:class` with full strings. Do not build a utility from parts. With scoped CSS, inspect the generated selectors. Avoid broad `:deep()` rules that change unrelated children.

```vue
<button type="button" :aria-pressed="selected" @click="$emit('select', job.id)"
        :class="selected ? 'bg-blue-900 text-white' : 'bg-white text-blue-900'">
  {{ job.title }}
</button>
```

This example assumes `selected` is a boolean and `job` is a prop. A parent owns the selection. If using a Bootstrap plugin, create its instance after mount and dispose of it before unmount. Do not use both `v-if` and a plugin to independently decide whether the same panel is open. If you use Tailwind v4 `@apply` in an independently processed style block, check whether it needs `@reference` to the project's actual theme CSS.

## E. React

Use `className`, `htmlFor`, stable `key` values, and the project's state pattern. Derive classes and ARIA state from the same value. Do not store selection in both DOM classes and React state.

```jsx
function JobChoice({ job, selected, onSelect }) {
  const tone = selected ? 'bg-blue-900 text-white' : 'bg-white text-blue-900';
  return (
    <button type="button" className={`rounded-lg px-4 py-2 ${tone}`}
            aria-pressed={selected} onClick={() => onSelect(job.id)}>
      {job.title}
    </button>
  );
}
```

Both possible class strings are complete. The scanner can find them if the source path is included. Keep client-only APIs out of server rendering. If a plugin is required, use a ref, create the instance in an effect, and return cleanup. Check development remounts. A wrapper library may already manage the plugin; do not initialize it again.

## F. Bootstrap JS with a component lifecycle

If you choose manual control, give one system ownership. This small helper assumes the matching Bootstrap 5 package is installed. Use a real dialog element structure from the project's Bootstrap version. Do not also add a data trigger that opens it twice.

```js
import Modal from 'bootstrap/js/dist/modal';

export function connectModal(element, trigger) {
  const modal = Modal.getOrCreateInstance(element);
  const open = () => modal.show(trigger);
  const restore = () => { if (trigger.isConnected) trigger.focus(); };
  trigger.addEventListener('click', open);
  element.addEventListener('hidden.bs.modal', restore);
  return () => {
    trigger.removeEventListener('click', open);
    element.removeEventListener('hidden.bs.modal', restore);
    modal.dispose();
  };
}
```

Run cleanup after the modal is hidden. If navigation can remove an open modal, close it first and wait for `hidden.bs.modal` before destroying its DOM. Verify scroll and focus after closing. If the trigger no longer exists, move focus to a safe replacement.

**Pass:** Test a direct load, navigation, a form error, a second render, and a production build. If you only examined code, label the result as a code review. The static examples in this package do not test these application runtimes.
