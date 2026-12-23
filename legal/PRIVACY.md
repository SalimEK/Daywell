# Praxis — Privacy Notice

Version 1.1 • Effective 23 December 2026

Praxis (formerly Daywell), including Becoming, is provided by Salim El Khoury. Its current design keeps personal app records locally on the device rather than in a Praxis cloud account. This notice explains both that design and its limitations.

## 1. Information you enter

Praxis lets you record habits, tasks, appointments, shopping lists, notes, medicine schedules and logs, goals, meditation, fitness, nutrition, wellbeing measurements, mood, personal reflections, learning, relationships, cognitive practice and other information you choose. Some of these entries may be highly sensitive health or personal data. Enter only data you have a lawful right to use; do not keep confidential or identifiable third-party, employer or client information unless authorised.

Data is used within your browser to display, plan, calculate schedules, show trends, record chosen activities, and enable local backups and restoration. Praxis does not need your name, email address, payment details, or government ID to perform these functions.

## 2. Where information is stored

The app uses browser storage, principally localStorage, to keep data, preferences, backup status and the accepted licence version, document fingerprint and time on the website origin. A service worker and Cache Storage keep app files for offline loading; a local cache may temporarily hold calendar export files until expiry. A browser may allow or deny a persistent-storage request. These are not server accounts, and browser persistence is not guaranteed.

The current design has no Praxis application server database, account system, automatic cross-device synchronization, app analytics or advertising trackers. Personal records entered in the ordinary app are not sent by the app to a Praxis server, OpenAI or any AI service for inference or training. Nutrition reference data and recorded meditation guidance are bundled for local use; no external AI model or food lookup is required for those ordinary functions.

Website storage is scoped by the browser's web origin, not simply by the URL path. Other apps or scripts hosted on the same origin may have access under web platform rules. Praxis is not an encrypted vault: hiding content, hiding Medicine or choosing private launch helps with on-screen privacy but does not prevent a person or script with access to the browser profile/device from accessing storage. Device access, a compromised browser, malicious scripts, extensions, or other security failures remain risks.

## 3. Website hosting and updates

The application is hosted on GitHub Pages at https://salimek.github.io/Praxis/. Visiting online, retrieving app files or obtaining updates sends ordinary network requests to the hosting service. GitHub states Pages logs visitor IP addresses for security; it and relevant infrastructure providers may also receive network/request metadata under their own policies. This is separate from the application records kept locally, and means using Praxis online is not anonymous or entirely offline.

See [About GitHub Pages and Data Collection](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and the [GitHub General Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). GitHub may process hosting data internationally. Praxis does not control GitHub's logging, access, security, retention or privacy choices.

## 4. Exports, native calendars and external services

Your exported JSON backups, reports (such as CSV or PDF), and calendar files may contain personal information in readable form. You choose when and where to export, save or share them. Files manually saved to a cloud drive or synced by device software become subject to that provider's security and privacy arrangements. Praxis does not automatically copy every backup to iCloud or another provider, and cannot verify the contents of every external copy.

A Calendar handoff creates a user-requested local calendar export that may contain event titles, times, reminder or recurrence details and other information necessary for the selected action. If you choose to add or share it with Apple Calendar or another external calendar, that calendar or its account may retain and synchronize the details. Praxis cannot verify the external calendar's additions, cancellations, changes or synchronization. Review your calendar account's settings and delete external copies independently when appropriate.

Opening an outside link (including a reference to a food database or supporting information) visits the other service and may reveal ordinary network metadata to it. External services are subject to their own terms and privacy notices. Deliberately sending a support message, screenshot, backup or other file to a third party, including ChatGPT, is a separate user-selected disclosure under the recipient's privacy practices. Do not share sensitive information unnecessarily.

## 5. Demonstration mode and local acceptance

Demonstration mode is intended to use fictional, isolated example records. Demo changes should not be treated as personal data or a recoverable backup. Reloading or exiting demo may reset them. Do not enter genuine sensitive information in demo mode. The acceptance record for the current licence version, document fingerprint and date/time is held locally rather than uploaded or tied to a verified identity. You can review the local acceptance history, including each version and date/time, on this device. It is not tamper-proof evidence, identity verification or a certified digital signature. It may need to be recreated after storage is cleared, a different browser is used, or terms materially change.

## 6. Security, retention, access and deletion

Local information normally remains until you edit or delete it, clear the relevant browser/site data, uninstall/remove the relevant browser storage, or it is lost through device or software storage events. The app may retain safety snapshots or local recovery data to help avoid accidental loss. Browser and operating-system behaviour can vary. The proprietor cannot remotely inspect or erase your local records under the current design.

You can use the available app controls to review, correct, remove and export your own entries and backups. If you intend to erase all records, first export and safely retain what you wish to keep; clearing website data may also remove settings, acceptance and offline assets and may affect other apps on that origin. If you decline the licence, app records are left untouched; an explicit recovery-copy action can attempt to read and download existing local data without launching the ordinary app. Recovery copies may be private, unvalidated and incomplete and cannot recover inaccessible or lost storage. Delete separately stored backups, exports, copies in cloud services and native calendar entries independently if you no longer want them. Uninstalling a Home Screen shortcut alone need not remove all browser data.

Use device passcode protection, secure backups and a trusted browser. Do not expose backups in GitHub, public issues, shared folders or untrusted messaging services. No storing method can guarantee indefinite persistence or complete security.

## 7. Applicable privacy rights

Local processing and the absence of a Praxis account do not eliminate privacy obligations under applicable law. You may exercise any nonwaivable access, correction, deletion, objection, complaint or other rights as applicable. Most personal entries are directly under your control on the device; for information you send to the proprietor in communications, the proprietor will handle reasonable lawful requests, subject to necessary identity checks and retention obligations. Hosting-service privacy requests may need to be sent to the provider itself. No waiver of statutory privacy rights is intended.

## 8. Children and updates

Praxis is intended for adults aged 18 or older with legal capacity. We do not knowingly seek children's personal information. If future features introduce remote processing, accounts, synchronization, tracking, advertising or materially different uses, this notice should be updated and consent or other lawful requirements addressed before such processing is enabled. The current local-only architecture is not a guarantee about future products.

## 9. Contact

Salim El Khoury is the proprietor. For privacy-related questions, use the maintainer contact route via the [official repository](https://github.com/SalimEK/Praxis), without posting personal details, records, health files or backup copies publicly. Request a private channel for sensitive matters.
