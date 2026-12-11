# Check-in Tracker: proof of concept

> **Demo. Fictional data only. Do not enter real client information.**

A browser-only demo of a daily check-in tool used between counseling sessions. A counselor (LPC) issues an access key; the client links a device with it, sets a PIN, and records a short daily check-in. The counselor sees charts and a dated, word-for-word narrative log in a portal before the next appointment.

The software never interprets what clients enter. There is no sentiment analysis, no "improving/worsening" labels, no diagnosis, and no advice. Charts show entered values; the only math is counts, averages, and a 7-day rolling average. Narratives are displayed exactly as typed.

## The check-in and DSM-5-TR

The daily check-in asks about symptoms grouped by DSM-5-TR domain (American Psychiatric Association, 2022), so a clinician can line the data up against the criteria during an evaluation:

| Domain | Items (0 None, 1 Slight, 2 Mild, 3 Moderate, 4 Severe) | Related criteria |
|---|---|---|
| Mood | Depressed mood; loss of interest or pleasure | MDD A1, A2; PDD A |
| Anxiety and irritability | Nervous or on edge; hard-to-control worry; irritability | GAD A, B, C4; manic/hypomanic episode A |
| Energy, appetite, and focus | Low energy; elevated energy; appetite change; concentration | MDD A3, A6, A8; GAD C2, C3; manic/hypomanic episode A, B |
| Sleep | Sleep problems (0 to 4); hours slept | MDD A4; GAD C6; insomnia disorder A; manic episode B2 |
| Yes/no | Alcohol or drug use; coping skill used | Substance-related disorders; (treatment data) |

In the provider portal, each record's **Summary** shows a table of every item with its related criteria, the average, and the number of days rated **Mild (2) or higher**, both over the selected range and over the last 14 days. These line up with the "nearly every day" and "two weeks" wording common in DSM-5-TR criteria (American Psychiatric Association, 2022).

What this is and is not:

- **Counts, not conclusions.** The software never marks a criterion as met and never suggests a diagnosis. The threshold (`REFERENCE_THRESHOLD`) and window (`REFERENCE_WINDOW_DAYS`) are disclosed counting rules in `src/config.ts`, not clinical cutoffs.
- **Not a validated instrument.** Several prompts are adapted from the PHQ-9 (Kroenke et al., 2001) and the GAD-7 (Spitzer et al., 2006), both free to use without permission:

  | Item (`id`) | Prompt | Closest standard item | Relation |
  |---|---|---|---|
  | `anxious` | Feeling nervous, anxious, or on edge | GAD-7 item 1 | Word for word |
  | `irritable` | Feeling irritable or easily angered | GAD-7 item 6 | Close paraphrase |
  | `anhedonia` | Little interest or pleasure in things | PHQ-9 item 1 | Close paraphrase |
  | `depressedMood` | Feeling down, sad, or hopeless | PHQ-9 item 2 | Close paraphrase |
  | `sleepProblems` | Trouble falling asleep, staying asleep, or sleeping too much | PHQ-9 item 3 | Close paraphrase |
  | `lowEnergy` | Tired or low on energy | PHQ-9 item 4 | Close paraphrase |
  | `concentration` | Trouble concentrating or making decisions | PHQ-9 item 7 | Close paraphrase of the opening words |
  | `worry` | Worry that was hard to control | GAD-7 item 2 | Same symptom, different wording |
  | `appetite` | Eating much more or much less than usual | PHQ-9 item 5 | Same symptom, different wording |

  The other items (elevated energy, hours slept, alcohol or drug use, coping skill, and the daily note) were written for this demo. The 0 to 4 anchor labels follow the DSM-5-TR Level 1 Cross-Cutting Symptom Measure (American Psychiatric Association, 2022). The item set as a whole is none of these measures, and its reliability and validity are unknown. Criteria are given as short references (for example "MDD A1"); DSM-5-TR text is not reproduced.
- **No PHQ-9 or GAD-7 scores.** Those instruments rate how often each symptom occurred over two weeks on a 0 to 3 scale and are scored as totals with published cutoffs. Here items are rated daily from 0 to 4 for severity, some are reworded, and only a subset is used. The app computes no total score, and PHQ-9 or GAD-7 cutoffs do not apply to its counts or averages.
- **No suicidal-ideation item, on purpose.** Entries are not read as they are submitted, so asking about suicidal thoughts every day without same-day review would ask a question nobody is there to answer. The phrase-matching crisis screen stays. Adding such an item would need a written clinical response protocol first.
- **Scale version.** Items carry `SCALE_VERSION` (now 2). Changing wording or ranges should bump it so old and new entries are never mixed unknowingly.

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
3. **Client app**: enter both to link, set a PIN, then **Start check-in** and work through the six screens.
4. **Provider portal**: the **Overview** shows practice-wide counts, check-ins per day, flagged entries, and recent activity. Open a record for its summary (the DSM-5-TR reference table and charts by domain), month-over-month overlay, journal (the narrative log), event markers, and **Print report**.

Try a wrong code five times to see the 60-second lock. Include a phrase such as "no reason to live" in a narrative to see the crisis screen; the entry still saves and appears flagged in the portal.

## Where things live

| Path | What |
|---|---|
| `src/config.ts` | Items, DSM-5-TR domains and references, 0 to 4 anchors, reference threshold and window, scale version, crisis phrases and message, per-key price, banner and disclosure text |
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
- **Theme.** Follows the device's light or dark setting until the viewer picks Light or Dark in the top bar; that choice is remembered in the browser.
- **Data.** Seeded with a fixed random seed, so the demo is identical after every reset. All values and narratives are fictional.

## What a production version would need

- Real authentication for counselors (MFA) and a hardened device-linking and session model for clients, with server-side rate limiting
- Encrypted server-side storage (in transit and at rest), key management, backups, and data retention and deletion policies
- Audit logs of every access to and change of client data
- Signed agreements: a Business Associate Agreement with any hosting vendor, practice terms, and a client consent and disclosure process reviewed by counsel
- HIPAA (Health Insurance Portability and Accountability Act of 1996) security risk assessment, applicable state privacy and telehealth rules, and the *ACA Code of Ethics* standards on technology and records (American Counseling Association, 2014)
- A clinically reviewed crisis protocol, including what the practice commits to and does not commit to, and when entries are reviewed
- Psychometric work before any rating is relied on: validated instruments (with licensing where needed) or a validation study of these items
- Accessibility audit (WCAG 2.2 AA; World Wide Web Consortium, 2024), localization, and real push notifications
- Monitoring, incident response, and breach notification procedures

## References

American Counseling Association. (2014). *ACA code of ethics*. https://www.counseling.org/docs/default-source/default-document-library/ethics/2014-aca-code-of-ethics.pdf

American Psychiatric Association. (2022). *Diagnostic and statistical manual of mental disorders* (5th ed., text rev.). https://doi.org/10.1176/appi.books.9780890425787

Health Insurance Portability and Accountability Act of 1996, Pub. L. No. 104-191, 110 Stat. 1936 (1996). https://www.congress.gov/104/plaws/publ191/PLAW-104publ191.pdf

Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. *Journal of General Internal Medicine, 16*(9), 606–613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x

Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. *Archives of Internal Medicine, 166*(10), 1092–1097. https://doi.org/10.1001/archinte.166.10.1092

World Wide Web Consortium. (2024). *Web content accessibility guidelines (WCAG) 2.2* (A. Campbell, C. Adams, R. Bradley Montgomery, M. Cooper, & A. Kirkpatrick, Eds.). https://www.w3.org/TR/WCAG22/
