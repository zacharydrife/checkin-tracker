# Check-in Tracker: proof of concept

> **Demo. Fictional data only. Do not enter real client information.**

A browser-only demo of a daily check-in tool used between counseling sessions. A counselor (LPC) issues an access key; the client links a device with it, sets a PIN, and records a short daily check-in. The counselor sees charts and a dated, word-for-word narrative log in a portal before the next appointment.

The software never interprets what clients enter. There is no sentiment analysis, no "improving/worsening" labels, and no advice. Charts show entered values; the only math is counts, averages, and a 7-day rolling average. Narratives are displayed exactly as typed.

## Run it

Requires Node 20+.

```sh
cd checkin-poc
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest unit tests
npm run build      # type-check + production build into dist/
```

Use the switcher at the top to move between **Client app** (phone width) and **Provider portal** (desktop width). Both read and write the same browser storage. **Reset demo data** restores the seeded demo.

### Demo walkthrough

1. **Client app**: accept the disclosure.
2. **Provider portal → Access keys**: note the provider code (bottom of the sidebar) and the `unredeemed` key.
3. **Client app**: enter both to link, set a PIN, then **Start check-in** and answer the six questions.
4. **Provider portal**: the **Overview** shows practice-wide counts, check-ins per day, flagged entries, and recent activity. Open a record for its summary and charts, month-over-month overlay, journal (the narrative log), event markers, and **Print report**.

Try a wrong code five times to see the 60-second lock. Include a phrase such as "no reason to live" in a narrative to see the crisis screen; the entry still saves and appears flagged in the portal.

## Where things live

| Path | What |
|---|---|
| `src/config.ts` | Item wording and ranges, scale version, crisis phrases and message, per-key price, banner and disclosure text |
| `src/data/dataStore.ts` | The data-access interface. The UI talks only to this |
| `src/data/localStorageStore.ts` | The demo implementation (browser localStorage) |
| `src/data/seed.ts` | Seeded fictional practice: three records plus one unredeemed key |
| `src/lib/` | Pure logic: keys, crisis phrase matching, completion and rolling averages, month overlay, billing |
| `src/components/client/` | Disclosure, link, PIN, home, stepped check-in, history, settings, crisis screen |
| `src/components/provider/` | Dashboard shell, overview, records, flagged entries, record view (tabs), charts, overlay, markers, journal, keys, billing, print report |
| `tests/` | Vitest suites |

To swap storage for a real API, write another `DataStore` implementation and change the one line in `src/data/index.ts`.

## What is simulated

- **No server.** All data, including both "sides", lives in one browser's localStorage. "This device" is the same browser.
- **Authentication.** The access key and the 4-digit PIN are demo gates only. The PIN is stored in plain text in localStorage, and access keys are visible to anyone with the portal open.
- **Lockout.** The 5-attempt, 60-second limit is kept in the browser and can be cleared by resetting storage.
- **Reminders.** The time is saved, but no notification is ever sent.
- **Billing.** The per-key price is a placeholder (`PRICE_PER_ACTIVE_KEY`). No payment exists.
- **Crisis path.** Plain, case-insensitive phrase matching against a configurable list. It does not notify anyone. Phrase lists miss things and match things out of context; this is a demonstration of the script, not a safety system.
- **Data.** Seeded with a fixed random seed, so the demo is identical after every reset. All values and narratives are fictional.

## What a production version would need

- Real authentication for counselors (MFA) and a hardened device-linking and session model for clients, with server-side rate limiting
- Encrypted server-side storage (in transit and at rest), key management, backups, and data retention and deletion policies
- Audit logs of every access to and change of client data
- Signed agreements: a Business Associate Agreement with any hosting vendor, practice terms, and a client consent and disclosure process reviewed by counsel
- HIPAA security risk assessment, applicable state privacy and telehealth rules, and the ACA Code of Ethics standards on technology and records
- A clinically reviewed crisis protocol, including what the practice commits to and does not commit to, and when entries are reviewed
- Accessibility audit (WCAG 2.2 AA), localization, and real push notifications
- Monitoring, incident response, and breach notification procedures
