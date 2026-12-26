# Praxis

Praxis is a personal local-first life-management PWA. It includes a dated dashboard, Habits, To-do, Events, Medicine, Shopping, Notes and Becoming, with seven growth pillars, reflection, goals and a progress dashboard. See the [source map and feature status](docs/PROJECT-STATUS.md).

Open the [live app](https://salimek.github.io/Praxis/) in Safari and use Share → Add to Home Screen. App updates arrive over HTTPS. Build 95 adds an in-app update notice and a Check for updates control in Settings. For the first transition from an older build, close and reopen while online if needed. Never reinstall or clear website data to fix layout issues.

## Data and backups

Records stay in browser storage on the origin that serves the app. There is no automatic sync. Server operators see routine HTTP request metadata, not app records under the app's current design. Backup JSON contains private information in readable form. Keep a copy somewhere private and a second copy separate from the phone if you want recovery after losing it. Only use backups you created and trust. Don't put backups or personal records in GitHub. Asset caching, persistent-storage requests and Home Screen installation do not substitute for backups.

## Change and release

Run `node --check app.js`, `node --check sw.js`, and `for f in tests/*.cjs; do node "$f"; done`. See the [regression checklist](docs/REGRESSION-CHECKLIST.md) for WebKit and native iPhone tests, fixture data, offline upgrades, and live deployment verification. The Pages workflow runs the repeatable Node tests and packages only the static runtime assets.

The repository was renamed from Daywell to Praxis on 23 December 2026. The current Pages URL is /Praxis/. The original browser storage identifiers and JSON backup marker are retained for compatibility. Export and verify a personal backup before moving to another installed app or origin.

The self-hosted Praxis wordmark font is a renamed subset of Lora, bundled under the [SIL Open Font License](assets/Lora-OFL.txt).

## Proprietary software and notices

Copyright © 2026 Salim El Khoury. All Rights Reserved for proprietary material, subject to applicable law and third-party rights. This is publicly viewable source, not an open-source grant. GitHub platform permissions and statutory exceptions remain applicable. See the [EULA](legal/EULA.md), [Privacy Policy](legal/PRIVACY.md), [IP and brand usage notice](legal/IP-BRAND.md), [third-party notices](legal/THIRD-PARTY.md), and [legal-review notes](legal/LEGAL-REVIEW.md). The app is personal organisation and wellbeing software, not medical or professional advice.

## In-app updates

Settings displays a discreet build number and Check for updates. Praxis checks on online launch and return to foreground (throttled). A new service worker prepares and verifies its entire offline cache before showing Update available on Home or Settings. Tapping Update activates only when no other Praxis windows are open and no unsaved editor, session, timer, storage warning or demo is active. Only the requesting window reloads. When all app windows close, the standard waiting-worker lifecycle can activate the new release naturally. The app updates only static shell assets, never personal records or calendar export data. When offline, the current installed version continues to work; update checks happen during use, not while the app is closed.

Build 96 adds Becoming progress rings for active days, measurable goal completion, each growth pillar and weekly reflection. A pillar with active targets shows average capped target completion; without targets it shows days with logged activity. Archived, future, ended, and disconnected targets are excluded from the overall active progress figure. Daily and historical metrics remain available in expandable details. No storage schema changes.

Build 97 opens the legal PDF inside Praxis as an offline reader with page navigation, zoom and a close button returning to the original legal screen. The unchanged PDF is available via native file sharing or browser download. Recovery export appears at acceptance only where a recognized existing records key is present; no record content is read to determine visibility. Legal text version and fingerprint are unchanged. After replacing the original legal PDF, regenerate its preview with scripts/bundle-legal-preview.py (PyMuPDF and Pillow).

Build 98 replaces acceptance-receipt downloads with a read-only history of dates and license versions. Legal package 1.1 changes only the receipt-related wording and requests renewed acceptance, preserving prior records; the full legal PDF remains downloadable. Previous legal version 1.0 remains recoverable from Git history.

Shared legal UI standard: branded header and separate readable notice cards; full downloadable legal PDF with an in-app return path; explicit first-use acceptance and renewed consent for changed terms; local-only, read-only version/date history without a receipt download; safe recovery for existing records when relevant. Legal disclosures and protections remain specific to each application.

Build 99 applies the approved ivory, burgundy and gold theme to Becoming, its growth sections, Reflection and Progress Dashboard. The organiser Home, records and legal package remain unchanged.

Build 100 adds Wisdom & Learning and Reading & Reflection inside Self-Development, including original micro-lessons, recall reviews, the complete historical English texts of Meditations and Moral Letters to Lucilius in offline daily reading schedules, and paperback completion controls. No existing records or legal acceptance are changed.

Build 101 introduces the unified Becoming Journal, existing weekly reviews, daily/weekly/monthly/yearly navigation, quick mood and virtue ratings, automatically linked growth records and period-specific Progress Dashboard charts. Existing reading library, tracking sections and records are retained. Richer Pipe Curator signature Burgundy & Gold styling is limited to Becoming.

Build 102 opens Becoming directly to today’s meaningful metrics, with compact cards for all eight pillars and optional weekly workout-plan schedules. Data is computed from existing records and personal targets; no invented targets or duplicate entries.
