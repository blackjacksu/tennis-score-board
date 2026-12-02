# Find a Game trial log

## Follow-up after the matching changes

**The same ten requests produced five distinct suggestions.** The first trial produced eleven. All five intended pairs remained, and all six unwanted pairings between 3.5 and 5.0 players disappeared. Each player saw the same pairing as their prospective partner.

| Trial question | Observed in the second run |
|---|---|
| Who could actually play together? | Mara–Jules, Mara–Casey, Jules–Casey, 周以晴–Robin and Maya Chen–Morgan. The morning-only, Manhattan and Sunday players had no suggestions. |
| What happened to a strict level request? | Maya Chen and Morgan Vale each saw only the other 5.0 player. |
| Did both languages preserve the location? | All ten stored rows retained a five-digit ZIP. The Chinese doubles request paired with Robin on the shared ZIP 02459. Casey's two pairings satisfied the five-mile limit using the representative points for 02460 and 02459. Players still need to agree on the actual court. |
| What did a suggestion tell the player? | Mara saw 7–8 p.m. as the time she and Jules could both play, along with the reasons they fit. The phone-width check confirmed this on the suggestion card. |
| What happened when someone left? | With recent activity selected, Jules appeared after opting in and disappeared after closing the browser and the activity window expiring. Clearing the filter brought the open request back. |

The rerun used ten isolated browser identities, the real posting form, ten confirmed GPT-5.6 Sol responses and a fresh local PostgreSQL database. A separate form check rejected an inverted partner rating range. Verified email, outbound invitations and hosted Supabase Realtime delivery remain outside this trial.

## Original run

December 2, 2026 · 11:23–11:24 a.m. Eastern · Prototype baseline fa273c4

**Ten agents submitted ten requests through the website.** All ten reached PostgreSQL after successful GPT-5.6 Sol extraction. Across 45 possible pairs, the website suggested 11 distinct pairs. Five were intended candidates and six conflicted with a stated partner rating. Every suggestion appeared for both players. These counts describe this fixture only.

## What happened

1. Each agent created a fictional player and submitted a natural-language inquiry through Find a Game in a separate Chromium session. Nine inquiries were in English and one in Traditional Chinese. The private test roster held the ten reserved email addresses. The public form received the display name and tennis request.
2. An isolated copy of the prototype sent each request to GPT-5.6 Sol using its existing intent schema and a temporary OpenAI adapter. Fallback parsing was disabled for this trial. Each successful model response was required before the normal posting action could save its row in local PostgreSQL through PostgREST.
3. After all posting browsers closed, each player’s browser identity was reopened separately. The test waited until its board contained ten posts, then recorded the names and scores in its suggested-partner panel. This exercised stored requests and page reloads. Suggestions for disconnected players were still visible. Live presence, Realtime delivery, verified signup and email delivery require separate trials.

## What the pairings show

- **Natural language.** The ten stored requests had the intended playing date, time window, singles or doubles format and self-reported rating. The morning-only, different-day and Manhattan singles players each received zero suggestions.
- **Partner level.** Both 5.0 players saw each other first at 100%. Each also saw all three evening Newton-area 3.5 singles players at 92%. The schema records the author’s rating. The scoring rule rewards proximity in rating and has no field for a required opponent rating. These percentages are rule-based fit scores.
- **ZIP and distance.** The English ZIP-only request produced Newton. The Chinese ZIP-only request for the same 02459 produced an empty city. No structured ZIP or travel radius survived parsing. Casey’s 02460 request paired with two nearby-area 02459 requests using the city field. Its five-mile limit and any specific street address or court distance were unverified. The Chinese doubles request could pair with Robin because a missing city counts as flexible.
- **Next acceptance test.** Require both players’ stated partner ranges to pass, retain ZIPs as five-character strings and check travel distance against a known court or documented ZIP-center approximation. Repeat with a same-town out-of-range court, a distant ZIP-only player and paired online/offline controls. Verify private email invitations separately.

## Suggestions displayed on the website

The five intended pairs were Mara–Jules, Mara–Casey, Jules–Casey, 周以晴–Robin and Maya Chen–Morgan. Casey’s two pairs are candidates pending a court-distance check.

| Player | Suggestions in display order |
|---|---|
| Mara Ellison | Casey Vale (100%), Jules Arden (100%), Maya Chen (92%), Morgan Vale (92%) |
| Jules Arden | Mara Ellison (100%), Casey Vale (100%), Maya Chen (92%), Morgan Vale (92%) |
| Casey Vale | Mara Ellison (100%), Jules Arden (100%), Maya Chen (92%), Morgan Vale (92%) |
| 周以晴 | Robin Chen (85%) |
| Maya Ellis | None |
| Robin Chen | 周以晴 (85%) |
| Elena Park | None |
| Maya Chen | Morgan Vale (100%), Mara Ellison (92%), Casey Vale (92%), Jules Arden (92%) |
| Morgan Vale | Maya Chen (100%), Mara Ellison (92%), Casey Vale (92%), Jules Arden (92%) |
| Owen Hayes | None |

## Submitted inquiries and stored fields

### Mara Ellison

mara.ellison01@example.test

> I’m a 3.5 player looking for a singles partner near Newton, MA 02459. I can play Saturday, December 5, 2026, from 6 to 8 p.m. I’m online now to coordinate.

Stored at 11:23:25 Eastern · 2026-12-05 · 18:00–20:00 · singles · NTRP 3.5 · city Newton · 1 partner requested.

### Jules Arden

jules.arden@example.test

> Anyone up for singles in 02459 on Saturday, Dec 5? I’m a 3.5 and can play anytime between 7 and 9 pm.

Stored at 11:23:33 Eastern · 2026-12-05 · 19:00–21:00 · singles · NTRP 3.5 · city Newton · 1 partner requested.

### Casey Vale

casey.vale@example.test

> I’m a 3.5 player in Newton (02460). Anyone up for singles on Saturday, December 5, 2026? I’m free from 6 to 8 p.m. and can meet at a court within five miles of 02460.

Stored at 11:23:32 Eastern · 2026-12-05 · 18:00–20:00 · singles · NTRP 3.5 · city Newton · 1 partner requested.

### 周以晴

yiqing.zhou@example.test

> 想找 12 月 5 日（2026/12/05）晚上 6 點到 8 點的網球雙打。我是 NTRP 3.5，希望在郵遞區號 02459 找到程度相近的球友。

Stored at 11:23:40 Eastern · 2026-12-05 · 18:00–20:00 · doubles · NTRP 3.5 · city (empty) · 1 partner requested.

### Maya Ellis

maya.ellis@example.test

> I’m a 3.5 player looking for casual singles in Newton, MA 02459 on Saturday, December 5, 2026. I’m available from 8 to 10 a.m. Eastern.

Stored at 11:23:44 Eastern · 2026-12-05 · 08:00–10:00 · singles · NTRP 3.5 · city Newton · 1 partner requested.

### Robin Chen

robin.chen@example.test

> I’m a 3.5 player looking for a partner for casual doubles in Newton (02459) on Saturday, December 5, 2026. I can play from 6:30 to 8:00 p.m.

Stored at 11:23:43 Eastern · 2026-12-05 · 18:30–20:00 · doubles · NTRP 3.5 · city Newton · 1 partner requested.

### Elena Park

elena.park@example.test

> I’m a 3.5 player looking for singles on Saturday, December 5, 2026, from 6 to 8 p.m. Eastern. I can only play in ZIP 10001 in Manhattan.

Stored at 11:23:57 Eastern · 2026-12-05 · 18:00–20:00 · singles · NTRP 3.5 · city Manhattan · 1 partner requested.

### Maya Chen

maya.chen@example.test

> I’m a 5.0 looking to play singles in Newton (02459) on December 5, 2026, from 6 to 8 p.m. Please match me only with another 5.0 player.

Stored at 11:23:59 Eastern · 2026-12-05 · 18:00–20:00 · singles · NTRP 5 · city Newton · 1 partner requested.

### Morgan Vale

morgan.vale@example.test

> 5.0 singles, seeking a 5.0 opponent, Newton MA 02459, December 5, 2026, 7–9 p.m. ET

Stored at 11:24:03 Eastern · 2026-12-05 · 19:00–21:00 · singles · NTRP 5 · city Newton · 1 partner requested.

### Owen Hayes

owen.hayes@example.test

> Anyone up for casual singles in Newton (02459) on Sunday, December 6, 2026? I’m a 3.5 player and free from 6 to 8 pm.

Stored at 11:24:08 Eastern · 2026-12-06 · 18:00–20:00 · singles · NTRP 3.5 · city Newton · 1 partner requested.
