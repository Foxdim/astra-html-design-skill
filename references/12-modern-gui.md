# 12. Build a modern app interface

**Start with the work, not the frame.** A GUI is a screen a person uses to do something. A modern one makes the current task, current state, and next step clear. A sidebar, a dark theme, or rounded cards do not do that by themselves.

## Step 1. Decide what stays on screen

Write the three most common actions. Circle the one people repeat. Then choose a structure:

| If people need to... | Start with... | Do not start with... |
|---|---|---|
| Switch between a few work areas | Short navigation with the current area marked | A second sidebar with the same links |
| Move through many related tools | Grouped side navigation with icons, clear names, and a top-right collapse-to-icon-rail toggle | Unlabeled mystery icons with no expanded mode or tooltip, or a static desktop sidebar that cannot collapse |
| Review many records one at a time | A list beside details for the selected item | A new modal for every row |
| Edit one complex object | A large work area with tools near the object | A marketing banner above the editor |
| Complete one short task | A clear title, fields, and a finish action | A permanent navigation shell with no purpose |
| Monitor a changing system | Current state, time of update, exceptions, and a route to details | Several large totals with no next step |

If the project already has a shell, keep it unless the task is to change it. Do not add navigation just to fill a gap. Every visible control needs a real action.

## Step 2. Separate three kinds of controls

1. **App controls** change where you are. Example: switch workspaces. Put them in the app header or main navigation.
2. **View controls** change which records you see. Example: filter by status. Keep them near the list. Show active choices and a way to clear them.
3. **Item controls** change one record. Example: approve a proof. Keep them near the record name. Name the target if a mistake would be costly.

Test the grouping: cover the labels of nearby records. Can you still tell which record the action affects? If not, move the action into the record or repeat the selected name near it.

## Step 3. Sketch two widths

Example: a print operator checks the next proof. There are no other work areas, so there is no sidebar.

```text
Wide
Brand / Print room                             Sample data
Print queue
Status filter                                  Search jobs
Job, due time, status                  | Selected job name
Selected row                           | Artwork and paper size
Other rows                             | Job status and action

Narrow
Brand / Print room
Print queue
Search and status choices
Job name, due time, status
More jobs
Selected job details and action
Back to jobs
```

On a small screen, choosing a job should take the user to its details. Provide a way back to the chosen row. Keep filters and the selected record if possible. Do not move focus just because the window changed size. A separate detail route may be better if people need a shareable URL.

## Step 4. Set density from use

Try comfortable spacing first. Use a compact layout when people must compare many rows. Use more room for reading, first use, or decisions with a high cost. In a dense view, reduce the space between related facts before reducing text size. Keep a generous area for touch. A 16 px icon is not a 16 px button.

Keep navigation quiet. Give the work area the most space. Use a surface change for a real boundary, such as the selected item or a floating panel. Use a line or a gap for simple groups. If a sidebar takes more space than the task, remove a level or move rare actions into a named menu.

## Step 4B. Collapsible sidebar and icon-rail mode (Admin & Workspace shells)

When an admin panel, dashboard, or multi-tool workspace uses a desktop sidebar (`<aside>`), let operators collapse it into a compact **icon mode (icon rail)** to reclaim horizontal room for wide tables and charts:

1. **Icons + labels on every nav item:** Every sidebar link or view button must include a crisp `20×20` (`h-5 w-5 shrink-0`) icon and a text `<span class="nav-label truncate">`. Text-only sidebars cannot collapse into an icon rail.
2. **Collapse toggle at the top-right of the sidebar:** Place a dedicated toggle button (`id="sidebar-toggle"`, `type="button"`, `aria-expanded="true"`, `aria-label="Collapse sidebar"`) in the top-right corner of the sidebar header beside the brand mark. Use a recognizable sidebar-rail or double-chevron icon that flips/swaps when collapsed.
3. **Zero dead-gutter layout:** Never hardcode static `lg:pl-64` on `<header>` and `<main>` if `<aside>` shrinks to `w-16` (`64–72px`)—that leaves a giant empty gap! Instead:
   - Use a **flex or CSS grid shell** where `<aside>` (`w-64` expanded, `w-[4.25rem]` collapsed) sits next to `<div class="min-w-0 flex-1">`, **or**
   - Bind both the fixed sidebar width and content offset to one CSS custom property (`--sidebar-w: 16rem;` → `html[data-sidebar="collapsed"] { --sidebar-w: 4.25rem; }`).
4. **Icon-rail usability:** When `data-sidebar="collapsed"` is active:
   - Hide `.nav-label`, section group headings, and multi-line sidebar footer notes; keep the brand logomark and the top-right expand button reachable and centered.
   - Center nav icons cleanly (`justify-center px-0`) and **keep every link and button named in rail mode.** `hidden` / `display:none` on the label span removes the accessible name, leaving an unnamed link. Either switch the label to `sr-only` in rail mode, or give every nav link a static `aria-label="Keywords"` (same text as the label). Always add `title="Keywords"` (or a focus-visible tooltip) so pointer users can identify each icon. Count badges may hide; do not let them become the only name.
   - Save `'collapsed'` / `'expanded'` in `localStorage` (guarded with `try/catch`) and restore it early on `<html>` so desktop reloads do not jump.
5. **Keep the desktop sidebar in view:** In a page-scrolling shell, make the desktop sidebar `lg:sticky lg:top-0 lg:h-dvh` (or `position: fixed` with a matching content offset), let the `<nav>` scroll on its own (`min-h-0 flex-1 overflow-y-auto`), and keep the footer block (theme toggle, account, help) `shrink-0`. **Never use `lg:static`** on a sidebar inside a `min-h-screen flex` shell: it stretches to the full page height, scrolls away with the content, and pushes footer controls thousands of pixels below the first screen.
6. **Mobile navigation is mandatory:** Below the desktop breakpoint (`< md` or `< lg`), never leave `<aside class="hidden md:flex">` without a mobile menu button! Provide a topbar menu button (`aria-controls`, `aria-expanded`) that opens a full-label `<dialog>` or off-canvas drawer, closes on link click / `Escape` / backdrop click, and returns focus to that menu button. Every nav `#hash` or route must point to a real existing section or view.
7. **An off-canvas drawer is a modal on phones.** A drawer moved off screen with `-translate-x-full` is still in the Tab order. While it is closed below the breakpoint, set `sidebar.inert = true` (or `visibility: hidden`). While it is open, remove `inert` from the drawer, set `inert` on the rest of the page (topbar + main), and move focus to the first link. On close, reverse both and call `menuButton.focus()`. When the width crosses into desktop, close the drawer without moving focus and clear every `inert`. A native `<dialog>` opened with `showModal()` gives you the same behavior for free.

```html
<div class="flex min-h-dvh">
  <aside id="sidebar" class="fixed inset-y-0 left-0 z-40 flex w-[var(--sidebar-w)] -translate-x-full flex-col lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0">
    <nav class="min-h-0 flex-1 overflow-y-auto" aria-label="Sections">
      <a href="#keywords" aria-label="Keywords" title="Keywords">
        <svg class="h-5 w-5 shrink-0" aria-hidden="true">…</svg>
        <span class="nav-label truncate">Keywords</span>
      </a>
    </nav>
    <div class="shrink-0"><!-- theme toggle, account --></div>
  </aside>
  <div id="workspace" class="min-w-0 flex-1">…</div>
</div>
```

```js
const desktop = matchMedia('(min-width: 1024px)');
const sidebar = document.getElementById('sidebar');
const workspace = document.getElementById('workspace');
const menuButton = document.getElementById('menu-button');
let drawerOpen = false;

function setDrawer(open, { restoreFocus = true } = {}) {
  drawerOpen = open && !desktop.matches;
  sidebar.classList.toggle('-translate-x-full', !drawerOpen);
  sidebar.inert = !desktop.matches && !drawerOpen;
  workspace.inert = drawerOpen;
  menuButton.setAttribute('aria-expanded', String(drawerOpen));
  if (drawerOpen) sidebar.querySelector('a, button')?.focus();
  else if (restoreFocus) menuButton.focus();
}
desktop.addEventListener('change', () => setDrawer(false, { restoreFocus: false }));
setDrawer(false, { restoreFocus: false });
```

## Step 5. Complete each state

| State | What the user must know |
|---|---|
| First visit | What belongs here and where to start |
| Loading | Which region is waiting and what is still usable |
| Ready | What is selected and what the action will affect |
| No match | Which filters are on and how to reset them |
| Saving | Whether another action would be safe |
| Saved | What changed and whether it can be undone |
| Failed | What stayed unchanged, what was kept, and how to recover |
| Read only | What is unavailable and why, without exposing private details |

Do not build fake states. A local example can mark a job ready in memory. It cannot claim to have sent a file to a printer.

## Pass check

Open the app in the middle of a task. Name the current view, selected item, next action, and way back. Try the same path with Tab and Enter. Change the width while details are open. With a sidebar: scroll to the bottom on desktop and confirm the theme toggle is still visible; collapse to the rail and read each link's accessible name; at 390 px press Tab from the top with the drawer closed (focus must not land on hidden links), open it, Tab past the last link (focus must stay inside), press Escape (focus must return to the menu button). If you lose the selection, hide a control, or create two active views, fix that before styling the header. For a data-heavy view, continue with [17 Dashboards](17-dashboard-design.md).
