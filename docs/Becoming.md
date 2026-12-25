# Becoming — Praxis personal growth

Becoming is a modular second dashboard inside Praxis, accessible through the Becoming footer below Notes on Home (the progress capsule remains a shortcut). The six organiser modules and their layout are unchanged. The ivory, burgundy and gold growth dashboard fits all eight destinations with compact shortcuts for Dashboard, Reflection and Personalise; the Goals & Journeys tile opens the full journey list.

## Pillars
- Meditation & Mindfulness: original ten-lesson introduction, rotating daily practices, theory readings, short everyday moments, spoken and written guidance with an introduction at the start of each practice, foreground timer with optional chimes, manual/completed session journal.
- Fitness: 76 offline exercises with muscle/equipment filters, seven templates, custom plans with repetitions and rest time, explicit set logging, individual exercise history, training volume and estimated one-rep maximum, strength sets, cardio and mobility, rest records, foreground rest timer, performance history.
- Nutrition: dated food and water diary, 51 offline USDA reference foods (SR Legacy), per-meal totals and recent-entry reuse, local food and recipes, personal targets, remaining calories/macros where known, hydration progress and observed nutrient trends. Values are estimates, unknown values are not treated as zero.
- Health & Wellbeing: daily sleep, mood, energy and stress check-in, chosen measurements, history and descriptive comparisons.
- Self-Development: books, skills, practice sessions, milestones, wisdom notes, Stoic virtue reflections.
- Relationships & Meaning: meaningful activities, gratitude, purpose and reflection, not scores about other people.
- Cognitive Fitness: generated reasoning, memory, attention and agility practice, adaptive difficulty, spaced recall, foreground focus/recovery timer, practice results and fatigue/energy tracking. Results are not IQ, diagnosis or proof of general cognitive benefit.
- Goals & Journeys: one or more targets, 7/30/90-day or custom duration, progress from completed habit days, To-do completions, module records or personal milestones. Progress Dashboard with 7/30/90/365-day filters, separate charts for each pillar, goal progress and weekly reflection. Missing measurements are not treated as zero.

Design references (independent implementation, no copied proprietary content): [Waking Up](https://www.wakingup.com/inside-the-app/begin), [MyFitnessPal](https://support.myfitnesspal.com/hc/en-us/articles/39985611667341-Your-Today-tab), and [JEFIT](https://www.jefit.com/use-case/workout-planner).

## Architecture and storage
The independent source modules are in `becoming/`. Run `node scripts/bundle-becoming.cjs` to update the generated block at the start of `app.js`; use `--check` to verify. This keeps the current Pages publishing workflow and offline shell intact without extra remote dependencies.

Data remains in optional `HS.becoming` in the same `daywell_v4` local store, and the same JSON backup. Legacy imports lacking the Becoming section preserve existing growth history; explicit current backups replace it after confirmation. Typed module validators reject damaged records. Demo records remain isolated and no data is transmitted. Ordinary backups are unencrypted; store privately.

Users can hide a pillar without deleting records. Users can explicitly link new qualifying sessions to a compatible one-time-per-day habit. A linked session credits at most one check-off per habit/date, never overwrites a skip or manual completion, and only removes a check-off it created when its final linked session is deleted. Manual habit changes override automatic credits. Goal links use stable record IDs and indicate disconnected/paused items. Target counts are computed rather than duplicated.

Libraries such as custom foods, recipes, books, plans and exercise records are real editable records, not arbitrary dropdown values. Their historical snapshots are retained when the catalog changes. Fixed dropdown choices are protected. New arbitrary custom dropdown lists must use Settings → Edit custom lists.

Meditation audio is bundled with the offline application as original prerecorded narration. Spoken guidance can be disabled separately from bells. Foreground timers pause when the app is hidden and do not promise lock-screen alarms. No background network, Apple Health sync, medical recommendations or AI-generated data external to the device.
