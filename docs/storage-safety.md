# Daywell data safety checks

This implementation retains the active `daywell_v4` key and the existing v4 backup-envelope format. It reads historical v3 and v2 data without removing the old keys. V2 completion flags were undated, so they remain in the legacy archive rather than appearing on a made-up date. V2 schedules whose details were not recorded are imported paused for review. Existing V3 logs with dates and explicit monthly-interval day choices are mapped to the current format; original settings/history and fields without faithful mappings remain in the legacy archive. Old website or file origins cannot be accessed directly; use a verified exported backup from the old origin.

Restore parses and validates records before asking to replace anything. Daywell saves a rollback copy under `daywell_v4_pre_restore` before replacing a primary value, and refuses replacement when that snapshot cannot be written. It is not an external backup. A corrupt primary shows recovery mode, which can download raw data and restore a valid backup without deleting the raw contents. Unexpected concurrent revision changes are refused before the next write (not an atomic cross-tab locking protocol). Daywell records a backup confirmation only after the user says they verified the export in Files; it cannot check iCloud Drive or sync to it. After 7 and 14 days, the reminder strengthens for databases with records.

## Regression checks

Run `node tests/storage-safety.test.cjs` from the repository root.

Physical iPhone release checks remain necessary:
1. In a clean test installation with dummy records only, create a habit and one record per section; close/reopen and verify they persist.
2. Export JSON using the installed app. Verify a private iCloud Drive or local Files copy, then confirm manually in Daywell. Test selectors without opening a real backup.
3. In the test installation only, import that fixture; check summaries, lists, completion history, and local rollback copy. Cancel one restore, then try an invalid fixture and verify existing records remain.
4. Try the same tests with old v2/v3 fixtures and verify raw source keys are untouched. Confirm legacy incomplete schedules remain paused.
5. After deployment verify the live page + asset versions (including cached/offline app shell). Confirm an existing test installation can load the update without clearing browser data.
6. Never clear Safari data, reinstall, or import a test fixture into the user's real copy as part of these checks.
