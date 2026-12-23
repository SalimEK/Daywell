# Praxis source map and product status

## Architecture

Praxis is a static, local-first PWA. GitHub Pages serves the shell and assets. No Praxis backend, account or cloud sync is defined by this repo. The shell is `index.html`; `styles.css` controls phone layout; `app.js` contains renderers, habit scheduling and activity logic, list CRUD, wizard state, backups and version compatibility; `manifest.webmanifest` controls install metadata; `sw.js` handles offline assets. The primary browser key is `daywell_v4`, scoped to the app's web origin and browser/install storage. Some older builds wrote versioned keys and exported earlier formats. Offline assets can be reset without intentionally changing localStorage, but neither is a backup.

## Original baseline and early planned work (historical)

The table below records the early development baseline, not the current feature inventory. Subsequent releases expanded all six organising sections, added custom lists, calendar handoffs and dose history, structured Notes, and the Becoming modules documented in [Becoming.md](Becoming.md). See the current README, Git history and regression tests for the latest state.

| Area | Existing baseline | Work not yet complete |
|---|---|---|
| Home | Date strip, daily progress, dashboard cards, Medicine Show/Hide | Keep rows, completion and selected-date counts consistent; validate approved visuals on installed iPhone |
| Habits | Five schedule types, three-step editor, search, categories, activity marks, pause/archive | Full reports/history, scheduling edge cases, approved visual comparison |
| To-do | Dated task list, details, completion | Separate detailed design review before expanding |
| Events | Date/time and basic list editing | No complete attended/cancelled status workflow; correct handling of untimed events |
| Medicine | Name, optional time, dose/frequency text and manual toggle | Per-day or per-dose completion/history; no guaranteed iPhone reminder delivery |
| Groceries | Items, quantity, bought toggle | Check approved card scrolling and overflow |
| Notes | Plain title/body notes | Checklists; reusable, user-defined record templates and history |
| Backup | JSON export/import and browser storage persistence control | Reliable legacy migration and recovery checks; verified manual on-device/iCloud copies; 7/14-day reminders; no automatic sync promise |

## Reference precedence

Use the [user-supplied reference images](https://github.com/SalimEK/Daywell-Claude-Design/tree/382685894eded156dcdbe1a6829263fd473e63823523cba96f31964d772dc6a4) for Home, Habits and Wizard Step 1. Apply later approved revisions first: four complete Home rows initially; privacy-first collapsed Medicine; generous separation for date fields and iOS status bar; Back on Wizard Step 1; four time choices in one row; consistent left borders and clear selected colors. Do not invent missing section designs or accidentally import the prototype's storage layer.

## Release order

1. Inventory and reproduce before changes using synthetic records. Preserve existing behavior not covered by approved changes.
2. Harden and test backup, migration and offline release safety before relying on the app for irreplaceable records.
3. Land agreed UI corrections and nondestructive scheduling fixes with tests. Expand schema-dependent features only with fixture coverage and an upgrade path.
4. Confirm workflow and live deployment, then do the native iPhone checks described in the [release checklist](REGRESSION-CHECKLIST.md).
