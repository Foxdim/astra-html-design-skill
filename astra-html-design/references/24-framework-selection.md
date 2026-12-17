# 24. Choose the CSS tool for this page

**First rule:** Use the tools the page already uses. A framework gives you building blocks. It does not decide what the screen should look like.

## 1. Find the real setup

1. Open the route or page you will change. Find its layout, template, and nearest similar component. In a large project, the public site and the admin area may use different styles.
2. Read the package file and the lock file for that part of the project. A version like `^4.0.0` is a range, not the installed version. With npm, run the read-only check below from the correct package folder. If the project uses another package manager, use its own list command.
3. Follow the stylesheet from the page to its source. Check HTML links, `@vite`, JavaScript imports, CSS imports, the Vite or PostCSS config, and any site theme. A package in the lock file may belong to a tool and never reach this page.
4. If a browser is available, open Network and Styles. Pick a button. Which file provides its padding? Which rule wins? Check the actual version of any CDN asset. Do not rely on a class like `container`: both frameworks use that name.

```sh
npm ls tailwindcss @tailwindcss/vite @tailwindcss/postcss @tailwindcss/cli bootstrap --depth=0
```

This command does not install anything. No match, a missing install, or the wrong workspace can give an empty list or an error. Check the other evidence before choosing.

| Clue | Likely setup | Confirm with |
|---|---|---|
| `@tailwind base;` and `content` in a JS config | Tailwind 3 | Installed major version and active CSS input |
| `@import "tailwindcss";` and `@theme` or `@source` | Tailwind 4 | Vite plugin, PostCSS plugin, or CLI actually used |
| `.row`, `.col-md-6`, `.btn`, `data-bs-*` | Bootstrap 5 | Loaded Bootstrap CSS and any plugin JS version |
| Local selectors, CSS modules, or Sass only | Possibly no CSS framework | Imported files and existing component library |
| Two frameworks in dependencies | Separate layouts or a migration | Which bundles reach the target route and in what order |

Keep a short record: `page | CSS entry | framework and version | JS owner | build command | evidence`. Do not invent a version if it is unknown.

## 2. Make a choice

| Situation | Default choice | Why |
|---|---|---|
| The user names a framework | Use that framework if compatible | Do not silently replace it. Explain a real version conflict first. |
| The page already has a design system | Use its components and tokens | This preserves behavior, accessibility work, and theme support. |
| One standalone screen, no build tools allowed | Plain CSS | It runs directly and needs no compiler. |
| New custom screens with repeated spacing and colors, a build step is welcome | Consider Tailwind | Utilities and theme values can keep the views consistent. |
| New forms and dialogs, team wants a component library | Consider Bootstrap | Its grid, forms, and JS plugins cover common tasks. Check the exact minor version. |
| A single component needs a custom shape or special layout | Add small, scoped CSS to the existing stack | A new framework would affect more than this component. |

If the user asks for a migration, name what will change: global resets, breakpoints, behavior, themes, and bundle size. Move one small view first. Keep the old route working until the new one passes. Do not start a migration when the request is a visual fix.

## 3. Decide the design before naming classes

Example: “A visitor chooses one of three workshop times. The selected time must stay visible. On a phone, put the image above the choices. At 768 CSS pixels, if the text fits, show the image beside them.” Now translate that into the framework. Do not pick three cards just because the documentation shows three cards.

Tailwind's `md:` and Bootstrap's `md` both start around 768 CSS pixels in the standard setups at a 16px browser default. Other names differ. Both can be customized. Look at the **generated media query** before you assume an exact boundary.

## 4. When both frameworks already exist

Do not add another import. Look for collisions in `.container`, `.collapse`, `.table`, `.border`, and `.rounded`. Also check global resets: Tailwind Preflight and Bootstrap Reboot can change the same bare elements. A prefix separates utility names, not global element rules. A wrapper alone does not contain an imported global reset.

Prefer separate entry files on separate routes. If they must share a page, use the project's existing isolation rules. Test a view owned by each framework. Do not remove a reset or add global `!important` without checking all affected pages. See [29 Debugging](29-framework-debugging.md).

**Exit:** Pick [Tailwind](25-tailwind-css.md), [Bootstrap](26-bootstrap.md), or [plain CSS](04-layout.md). For a matched comparison, use [30 Examples](30-framework-examples.md).
