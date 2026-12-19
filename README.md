# Praxis

Praxis is a personal local-first life-management PWA. It has a dated dashboard, a five-schedule habit wizard and basic To-do, Events, Medicine, Groceries and Notes sections. See the [source map and feature status](docs/PROJECT-STATUS.md).

Open the [live app](https://salimek.github.io/Daywell/) in Safari and use Share → Add to Home Screen. App updates arrive over HTTPS. Close and reopen the installed app; do not reinstall or clear website data to fix layout issues.

## Data and backups

Records stay in browser storage on the origin that serves the app. There is no automatic sync. Server operators see routine HTTP request metadata, not app records under the app's current design. Backup JSON contains private information in readable form. Keep a copy somewhere private and a second copy separate from the phone if you want recovery after losing it. Only use backups you created and trust. Don't put backups or personal records in GitHub. Asset caching, persistent-storage requests and Home Screen installation do not substitute for backups.

## Change and release

Run `node --check app.js`, `node --check sw.js`, and `for f in tests/*.cjs; do node "$f"; done`. See the [regression checklist](docs/REGRESSION-CHECKLIST.md) for WebKit and native iPhone tests, fixture data, offline upgrades, and live deployment verification. The Pages workflow runs the repeatable Node tests and packages only the static runtime assets.

The Praxis name does not change the existing GitHub Pages address or app identity. The original repository slug, browser storage identifiers and JSON backup marker are retained for compatibility.

The self-hosted Praxis wordmark font is a renamed subset of Lora, bundled under the [SIL Open Font License](assets/Lora-OFL.txt).
