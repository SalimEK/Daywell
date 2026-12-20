# Praxis release checklist

Use disposable profiles and synthetic data only. Never put exported records, personal screenshots, or secrets in GitHub, workflow logs, or test fixtures. Keep installed iPhone data and older localStorage keys in place.

## 1. Data safety first

- [ ] Clean browser starts with no sample personal records. Existing current-version habits, categories, logs, lists, and completion states survive reload and release updates.
- [ ] Test migration from each supported legacy format using a fixture derived from the actual historical producer. Read both historical date keys and recurrence settings correctly. Preserve unknown legacy data and originals; never silently treat an unreadable store as a new empty account.
- [ ] Export a synthetic backup, inspect metadata without exposing records, and restore into a second clean profile. Compare every section, completion log, and settings. Use airplane mode for the offline cases.
- [ ] Bad file, unsupported version, incomplete or invalid records, cancelled restore, storage quota/error, and concurrent stale tab leave the last saved state intact. Recovery must remain possible when the primary cannot be read. Never claim a restore or data write succeeded until it did.
- [ ] Confirm a backup on a physical iPhone only after saving and opening it in Files. Test both the on-device copy and a separate iCloud Drive copy and restore from a second disposable install/profile. The app records only user-confirmed backup dates; it cannot verify iCloud sync automatically. Check the 7/14-day reminders when implemented.
- [ ] Recheck uninstall and Clear Website Data guidance. Neither offline assets nor the installed icon is a backup. Do not use real user data to test clearing, reinstalling, or opening on a new origin.

- [ ] The Praxis rebrand opens at the original install URL, reads existing local data, and can import historical Daywell backups. The manifest name may change; its start URL and scope must not.

## 2. Interactions and layout

- [ ] Check that the approved Home mark loads and does not overlap the progress capsule or settings. Validate the linked iPhone icon and manifest icons at the live URL. Check the actual installed icon on iPhone separately; preserve the old install until a backup is verified.

- [ ] Home: changing days and returning to Today updates counts and rows; deleting the last item clears it from Home. Today/Choose date work. Middle cards share a size, show four full rows, clip the fifth until scroll, and show a separate arrow only for overflow. Event name left, time right; no invented time for an untimed event. Medicine starts hidden, Hide works, and expansion does not expose more than four initial rows. Notes and Grocery scroll affordances are conditional.
- [ ] Habits: create, edit, pause/resume, archive, delete, search, category filter, Today list order, upcoming dates, and date-aware complete/undo/skip. Exercise all five schedules (weekday restrictions, weekly target, last week of short month, 31st clamping, 24+ month interval, daylight-saving boundary), and edits after logging. Do not lose existing logs.
- [ ] Wizard: back and edit from review retain a draft; selection survives step changes. All controls fit at 320, 375 and 430 CSS pixels. Four time slots on one line; specific time and start/end date fields stay in the card; both Duration layouts have spacing. Compare actual approved references, allowing the user's later corrections to override earlier images.
- [ ] To-do, Events, Medicine, Groceries, Notes: add, edit, cancel, delete, empty states, sorting/filtering, date selection and appropriate completion. Switching sections must not carry an unfinished edit into another section. Do not mark product features passed if they are not yet implemented.
- [ ] Compare Home, Habits main and Wizard Step 1 to the user-supplied reference folder, then review later written requirements for Steps 2–3. Check labels, contrast, keyboard focus and touch targets. Verify titles and controls in the installed iPhone app are below the system blur.

## 3. Build, publish and verify

- [ ] Run the JavaScript syntax/unit checks and WebKit smoke from a fresh checkout (see commands below). Use the exact candidate commit; keep the checklist with tests.
- [ ] Build and deploy jobs both pass for that SHA. Fetch the live HTTPS HTML and referenced JS/CSS and check they are the same release, then run the smoke against the live URL. HTTP 200 for HTML alone is not enough.
- [ ] Ensure only runtime assets are in the Pages artifact; confirm no test fixtures, exports or build credentials are published.
- [ ] Test a cold online visit, a warm offline reopen and an A→B upgrade while retaining disposable fixture data. A missing subresource must not receive an HTML page. Test native installed iPhone launch and the Safari date picker separately from emulation.
- [ ] Record exact commit, workflow run, browsers/device sizes, and any failures or deferred tests. If a release breaks boot or restore, roll the code back independently of local records.

## Repeatable smoke test

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install webkit
python tests/browser-smoke.py
python tests/offline-upgrade.py
# For the name change, pass a checkout of the last Daywell release:
python tests/praxis-rebrand.py /path/to/legacy-checkout
python tests/layout-regression.py
python tests/praxis-settings.py
python tests/habit-navigation.py
python tests/wizard-first-screen.py
python tests/wizard-review.py
python tests/habits-colors.py
python tests/wide-layout.py
python tests/section-palettes.py
python tests/section-completion.py
python tests/medicine-schedule.py
python tests/browser-smoke.py --url https://salimek.github.io/Daywell/
```

The browser smoke writes only **synthetic data in its new, disposable profiles**. It covers startup, daily navigation, five habit wizard choices, list operations, JSON transfer between two new profiles, and local warm offline boot. The upgrade test additionally checks two local releases and missing-asset behavior. It does not certify physical iPhone behavior, real user records, iCloud sync, or every legacy migration.

- Home palette, in screen order: blue Habits, lilac To-do, peach Events, rose Medicine, mint Groceries, pale yellow Notes. Only the two wide cards use gradient backgrounds. Standalone section themes, install metadata, and existing data must remain unchanged.

- Check soft sky-blue date selection and calendar controls. The chrome cog and progress capsule align with the logo center. Etched dividers stay in the gutters, split at the grid center, never intercept taps, and add no height; only the gap under the calendar increases.

- Responsive Home: keep four rows and existing spacing on tall phones. Shorter viewports tighten gaps, then show three complete rows at 870px or less; lists and arrows still reach the remaining items. At 310px wide or less, stack cards with page scrolling. Check resizing without reload and allow page scrolling on very short screens.

- Settings sample items: nothing is seeded on launch. Explicitly adding samples populates all six sections on this device without changing existing records or duplicating matching entries. Confirm Medicine starts hidden, sample events are dated today, and reloading preserves the saved state.

- Simpler Home cards: remove row and grocery-pill outlines only on Home. Keep names and event times navy, calendar actions slate, and all click targets, visible row counts, scroll affordances, and Medicine privacy intact.

- Section headers: Home is a 44px accessible button at top right on all six sections and Settings. The progress bubble is below it. Test correct per-section counts after a toggle or date change; Notes shows a count only. Home and Settings leave stored records unchanged unless explicitly edited.

- Habits, To-do, Events, Medicine, Groceries, and Notes use the same navy section title. The date-based sections (Habits, To-do, Events, Medicine) share Home’s seven-day strip, day navigation, Today and Choose date, and selected-date styling. Undated sections do not gain a date filter.

- Becoming: the Home progress bubble opens the weekly review without changing its layout. Check past weeks, explicit reflection saves, actual dated statistics, To-do handoff and prefilled habit creation. Reviews must survive reload and JSON backup/restore. An old backup with no review section keeps existing reviews with notice; a backup containing reviews replaces them after confirmation.

- Interior row edges follow their fill when it changes by state (blue due habits, sage completed, peach upcoming). Other rows and form accents keep their section color. Add buttons use softer Home-color tints and retain readable dark labels. Wizard selection remains distinct and action buttons keep a 44px minimum height.

- Match the 2px Home stripe thickness on colored section and wizard borders without changing their hue.

- Wizard panel and field accents match the blue edge on due Habits rows. Heading labels have no separate colored line; selected frequency keeps its blush fill and checkmark.

- To-do, Events, Medicine, Groceries, and Notes open dedicated Add and Edit screens. Lists and calendars are absent while editing. Back discards unsaved input, Save returns to the section, and dated sections keep the selected day. Verify field values, blank-name validation, and desktop resizing without losing a draft.

- Checked items inside To-do, Medicine, Groceries, and Notes reuse the green Habits check-in-circle. Home To-do and Medicine use the same compact tick as Home Habits. Unchecked states, Events clocks, and the hiding of purchased Grocery chips on Home stay unchanged.

- Main section lists show open items before Completed, with a green check and Undo for manual lists. To-do future tasks are separate from items due by the selected day; inactive medicine is excluded from completion counts. Events auto-group and turn green at their local start time (end of the date for untimed events); cancelled events remain separate, undated events never auto-complete, and clock changes must not write stored data or erase an editor draft.

- Medicine foundation: match Home name typography and use the same secondary font as Events. Verify Saturday-only and multiple daily doses (named times and exact time), start/end, explicit separate check/Undo per date and dose, future check disabled, and preservation of past logs when editing. The calendar and section/Home counts use doses due on the selected date. Legacy records keep their existing check and text until explicitly scheduled. Export/restore retains schedules and logs; private Medicine still starts collapsed. Scheduled times do not send notifications. Reference: Apple Health medication scheduling and Medisafe specific weekdays.

- Add Medicine starts with four schedule cards, not a frequency dropdown or date/time inputs. Verify Every day, Once a week (one weekday and dose), Specific weekdays, and Once a month (one fixed calendar date and dose). A monthly date that doesn't exist is not rescheduled; past monthly logs survive backup/restore. Back retains inputs. Habits and legacy unscheduled Medicine remain unchanged.

- Medicine Step 3 mirrors Habits: review name, dose, schedule, timings and duration; Edit jumps to the correct step, and Back keeps fields. Test all four schedules and legacy editing. Verify that only saving from Review writes any data.

- Home Medicine shows a booked time or named time of day on the right; leave it blank when unset. Dose amounts remain on the section rows and review; preserve the Home hide default and separate dose check-offs.

- Home Habits and Medicine use one row per item. Check the first unchecked time and additional count (+2, then +1, then no count), completed and untimed cases, and unclipped labels on narrow phones. Medicine stays private by default, Home counts still count individual doses, and explicit per-dose Undo is available inside Medicine.

- Home launch privacy: Standard remains the default. Private and the eye hide all six Home previews and progress without adding a row, and section links are disabled until Reveal. The eye never opens Medicine; its own Show is required. Demo starts from Privacy settings, renders only sample data in a temporary store, and never changes personal backups or records. Exit demo returns with personal details hidden.

- In installed iPhone layout, scroll to the end of Home, Settings, Becoming, each section, and each wizard step. The lower safe area should continue the same pale background with no solid blue strip. Keep both safe-area insets and the existing top clearance; verify installed behavior separately from an ordinary browser tab.
