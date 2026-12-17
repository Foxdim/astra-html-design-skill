# 12. Build a modern app interface

**Start with the work, not the frame.** A GUI is a screen a person uses to do something. A modern one makes the current task, current state, and next step clear. A sidebar, a dark theme, or rounded cards do not do that by themselves.

## Step 1. Decide what stays on screen

Write the three most common actions. Circle the one people repeat. Then choose a structure:

| If people need to... | Start with... | Do not start with... |
|---|---|---|
| Switch between a few work areas | Short navigation with the current area marked | A second sidebar with the same links |
| Move through many related tools | Grouped side navigation with real names | A narrow rail of unfamiliar icons |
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

Open the app in the middle of a task. Name the current view, selected item, next action, and way back. Try the same path with Tab and Enter. Change the width while details are open. If you lose the selection, hide a control, or create two active views, fix that before styling the header. For a data-heavy view, continue with [17 Dashboards](17-dashboard-design.md).
