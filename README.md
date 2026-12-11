<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/header-dark.svg">
  <img alt="Check-in Tracker. Daily check-ins between counseling sessions, organized for the counselor's review." src="docs/readme/header-light.svg" width="100%">
</picture>

<p align="center">
  <a href="https://zacharyrife.com/checkin-tracker/"><b>Open the live demo</b></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://zacharyrife.com/research/checkin-tracker/">Read the write-up</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="checkin-poc/README.md">Run it locally</a>
</p>

> [!IMPORTANT]
> This is a proof of concept with fictional data only. Do not enter real client information. Everything runs in your browser; nothing is sent anywhere.

## The gap between sessions

A week is a long time to remember. By the next appointment, the client is reconstructing how the past days went from memory, usually shaped by the last day or two, and the counselor is working from that summary.

|  | Without daily data | With the check-in tracker |
| :-- | :-- | :-- |
| **Client** | Has to recall a week of mood, sleep, and worry on the spot. Hard days and good days blur together. | Spends a couple of minutes a day on six short screens. Can add a note in their own words. Sees their own history, with no scores or judgments shown back to them. |
| **Counselor** | Starts the session rebuilding the week from a summary. Symptom frequency ("nearly every day"? "for two weeks"?) is an estimate. | Opens a dashboard before the session: who checked in, what was rated, and how many days each symptom was rated Mild or higher, beside the related DSM-5-TR criteria. |
| **Practice** | No structured between-session record. | One record per client, one-time access keys, flagged entries surfaced first, a printable report for the chart. |

## How it works

1. **The counselor issues a key.** The portal generates a one-time, 16-character access key for a new record. No names, emails, or birthdates are ever stored; a record shows only as "Record ••••" and the last four characters of its ID.
2. **The client checks in daily.** They link their phone with the key, set a PIN, and answer six short screens, one per symptom area, rated 0 (None) to 4 (Severe), plus an optional note.
3. **The counselor reviews before the session.** Counts, charts, and every note word for word, ready before the client walks in.

## For the counselor

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/provider-overview-dark.png">
  <img alt="Provider dashboard overview: headline counts, check-ins per day, flagged entries, records with a 30-day strip of check-in days, and recent activity." src="docs/readme/provider-overview-light.png" width="100%">
</picture>

**The overview** shows the whole caseload at a glance: active records, who checked in today, completion over the last week, flagged entries, and keys waiting to be redeemed. Records with flagged entries are listed first.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/provider-dsm-table-dark.png">
  <img alt="A record's summary: days with a check-in, and a table of each item beside its related DSM-5-TR criteria with average and days rated Mild or higher." src="docs/readme/provider-dsm-table-light.png" width="100%">
</picture>

**Each record's summary** lays every item beside its related DSM-5-TR criteria (for example, depressed mood beside MDD A1) with the average and the number of days rated Mild or higher, over the selected range and over the last 14 days. That maps directly onto the "nearly every day" and "at least two weeks" language of DSM-5-TR criteria (American Psychiatric Association, 2022), so the data can support a clinician-led evaluation.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/provider-charts-dark.png">
  <img alt="Daily charts grouped by symptom area, with session markers as vertical lines and gaps for missed days." src="docs/readme/provider-charts-light.png" width="100%">
</picture>

**Charts are grouped by symptom area.** Missed days stay as gaps rather than being filled in, and sessions or other dated events appear as vertical markers. A record also has a month-over-month view, a journal of every note in the client's exact words (flagged entries pinned at the top), and a print-ready report.

## For the client

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/client-home-dark.png">
    <img alt="Client home: today's check-in status and a month calendar of check-in days." src="docs/readme/client-home-light.png" width="30%">
  </picture>
  &nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/client-step-dark.png">
    <img alt="A check-in screen: two mood items rated 0 None to 4 Severe." src="docs/readme/client-step-light.png" width="30%">
  </picture>
  &nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/client-done-dark.png">
    <img alt="After checking in: confirmation and the month calendar with today filled." src="docs/readme/client-done-light.png" width="30%">
  </picture>
</p>

The client app is deliberately simple: one button to start, one screen per symptom area with every option labeled, and a calendar that fills in as they go. Before the first check-in, the app explains that it is a tracking tool, not therapy; that entries are not read as they are submitted; and how to reach 911 and the 988 Suicide and Crisis Lifeline. Those numbers stay on every screen.

## What it will not do

These are design rules, enforced in code and covered by tests:

- **It never interprets.** No sentiment analysis, no "improving" or "worsening" labels, no diagnosis, no advice to the client. The only math is counts, averages, and a 7-day rolling average.
- **It never rewrites a client's words.** Notes are shown word for word, never summarized or shortened.
- **It never marks a criterion as met.** DSM-5-TR references point the clinician to related criteria; the judgment stays with the clinician.
- **It does not ask about suicidal thoughts directly.** Entries are not reviewed the moment they are submitted, so the app does not ask a question nobody is there to answer. If a note contains a phrase from a configurable list, the entry is saved, flagged for the counselor, and the client sees crisis resources immediately.
- **It does not claim to be a validated measure.** Several item prompts are adapted from two free-to-use screening instruments. "Feeling nervous, anxious, or on edge" is GAD-7 item 1 word for word, and irritability closely follows GAD-7 item 6 (Spitzer et al., 2006). Loss of interest, depressed mood, sleep problems, and low energy closely follow PHQ-9 items 1 to 4, and concentration opens like PHQ-9 item 7 (Kroenke et al., 2001). Worry and appetite cover the same symptoms as GAD-7 item 2 and PHQ-9 item 5 in different words; the other items were written for this demo. The 0 to 4 labels (None to Severe) follow the DSM-5-TR Level 1 Cross-Cutting Symptom Measure (American Psychiatric Association, 2022). The item set as a whole is none of these measures and has not been validated. Items are rated daily from 0 to 4, while the PHQ-9 and GAD-7 cover two weeks on a 0 to 3 scale. The app computes no total score, and PHQ-9 or GAD-7 cutoffs do not apply to its numbers.

## Under the hood

| | |
| :-- | :-- |
| **App** | Vite, React, TypeScript, Recharts. Lexend for text; Atkinson Hyperlegible Mono for keys, where 0 and O must not be confused. |
| **Data** | Browser storage behind a single `DataStore` interface, so a real API can replace it without touching the screens. |
| **Configuration** | Items, DSM-5-TR references, the 0 to 4 anchors, the counting rule, crisis phrases, and pricing all live in one file: [`checkin-poc/src/config.ts`](checkin-poc/src/config.ts). |
| **Tests** | 40 Vitest tests: one-time keys, revoke and reissue, lockout after failed attempts, billing counts, crisis flagging, completion math, DSM item configuration, and chart data shaping. |
| **Deploy** | GitHub Actions runs the tests, builds, and publishes to GitHub Pages. |

```sh
cd checkin-poc
npm install
npm run dev     # local demo
npm test        # tests
```

A production version would need real authentication, encrypted server-side storage, audit logs, signed agreements (including a BAA), a clinically reviewed crisis protocol, and psychometric validation of the items. The full list is in [`checkin-poc/README.md`](checkin-poc/README.md).

## References

American Psychiatric Association. (2022). *Diagnostic and statistical manual of mental disorders* (5th ed., text rev.). https://doi.org/10.1176/appi.books.9780890425787

Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. *Journal of General Internal Medicine, 16*(9), 606–613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x

Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. *Archives of Internal Medicine, 166*(10), 1092–1097. https://doi.org/10.1001/archinte.166.10.1092

---

<sub>Built by <a href="https://zacharyrife.com">Zachary D. Rife</a>. Screenshots are generated from the demo with <code>npm run readme:images</code>; all data shown is fictional.</sub>
