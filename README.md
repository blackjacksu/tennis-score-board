# TAA Tennis

Tennis resources for Greater Boston: a directory of courts you can reserve, partner matching, and a chat assistant (off until you add a Claude API key), alongside the TAA tournament score tracker described below.

- **Book a Court** (`/`, `/#book`): listings live in `lib/courtResources.ts`. Update `CHECKED_ON` when you recheck them, and set `confirmed: true` only for facts read on the operator's own page.
- **Tennis assistant**: to switch it on, run `supabase/assistant.sql`, then set `ANTHROPIC_API_KEY`. Design, scope and limits are in [docs/assistant-architecture.md](docs/assistant-architecture.md).

## Tournament score tracker

Live-score website for a 3-team doubles tournament (Team A / B / C, 8 doubles lines per team, round-robin ties). Spectators scan a QR code and watch scores update in real time; tournament staff unlock admin mode with a PIN to report scores.

- **Viewer mode** (`/#scores`) — live match scores + team standings, updates in real time, no login
- **Admin mode** (`/admin`) — PIN-protected score reporting
- **QR codes** (`/qr`) — print-ready QR codes for both modes
- Bilingual UI: 繁體中文 / English

**Stack:** Next.js 15 (App Router) + Tailwind CSS, hosted on Vercel. Supabase (Postgres + Realtime) for data and live updates. Free tier comfortably handles ~100 concurrent viewers.

## 1. Set up Supabase (one time, ~5 minutes)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the dashboard, open **SQL Editor → New query**:
   - paste and run `supabase/schema.sql`
   - then paste and run `supabase/seed.sql` (3 teams, 8 lines, 24 matches — edit names/labels to taste)
   - and, for the extra tabs: `supabase/matchmaking.sql` (**Find a Game**) and
     `supabase/gallery.sql` (**Gallery**) — both described below
3. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key

## 2. Run locally

```bash
npm install
cp .env.local.example .env.local   # then fill in the Supabase values + choose an ADMIN_PIN
npm run dev
```

Open http://localhost:3000 (viewer) and http://localhost:3000/admin (admin, enter your PIN).

## 3. Deploy to Vercel

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com), **Add New → Project**, import the repo (defaults are fine).
3. Under **Environment Variables**, add the values from `.env.local.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`,
   and optionally `OPENAI_API_KEY` for the Find a Game tab
4. Deploy. Your site is live at `https://<project>.vercel.app`.
5. Visit `/qr` on the deployed site and print the page — one QR for spectators, one for staff.

## How it works

- The browser reads scores with the public `anon` key; Row Level Security makes that key **read-only**.
- Score updates go through a Next.js server action that checks the admin cookie (set after PIN login) and writes with the secret `service_role` key.
- Viewers hold a Supabase Realtime (WebSocket) subscription on the `matches` table, so every phone updates the moment a score is saved — no refresh needed.

## Find a Game (matchmaking tab)

Players describe a game in English or Traditional Chinese and can set a playing ZIP, travel radius and partner rating limits in the form.

- Apply `supabase/matchmaking.sql` and then `supabase/partner_preferences.sql`. Existing installations need only the latter migration.
- Set the server-only `OPENAI_API_KEY` to enable structured extraction with `gpt-5.6-sol`. Override the model using `OPENAI_MATCH_MODEL`. Installations with only an Anthropic key keep their existing parser. The keyword fallback and demo mode also support explicit limits from the form.
- Both players' rating limits must pass. A specified ZIP requires a known partner ZIP. Different ZIPs require a stated travel allowance and a distance within each specified limit. The calculation uses the representative points in the [US Census 2024 ZCTA Gazetteer](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip). Players confirm the court themselves.
- Players may opt into recent activity after creating a request. Visible tabs refresh a signed browser session every 30 seconds. The board polls every 15 seconds for sessions seen within 90 seconds. Open requests remain available when players leave. Private verified email invitations are planned.

- **Handing off to Messenger / Instagram / WhatsApp / SMS:** the app opens the
  right thread in the player's own app with the introduction written, and they
  press send. It does **not** send on their behalf — Meta and the carriers all
  prohibit business-initiated messages to people who haven't opted in, which
  would need Business verification and App Review. WhatsApp and SMS accept
  prefilled text; Instagram and Messenger only accept a destination, so those
  get a copy button. `lib/relay.ts` is the seam where a server-side send would
  slot in if you ever get those approvals.
- Contact handles posted here are **public on the board** — the composer says so.

## Gallery

A fifth tab showing photos from the event. **Read-only for everyone.** Staff
add and remove photos from the admin board at `/admin/photos`, reached from the
score-reporting page.

- **Setup:** run `supabase/gallery.sql`. It creates the public `event-photos`
  Storage bucket *and* the `event_photos` metadata table — no extra env vars.
- **Staff-only writes**, gated on the same admin PIN session as score
  reporting. Enforced in two places that both have to hold: the `/admin/photos`
  route redirects to the PIN form, and every server action in
  `app/gallery/actions.ts` re-checks `isAdmin()` before doing anything. The
  route guard is the convenience; the action check is the control.
- **Uploads bypass the app server.** A Next.js server action body is capped far
  below a phone photo, so the server mints a single-use signed upload URL and
  the browser PUTs the file straight to Storage, then records the row. The anon
  key never needs write access to the bucket, and the signed token is scoped to
  one object — a leaked ticket can write that path and nothing else.
- **Photos are downscaled in the browser** to 1600px on the long edge before
  they're sent — a 5.5 MB phone photo lands at roughly 25 KB, which is the
  difference between an upload that finishes on venue wifi and one that
  doesn't. Going through a canvas also strips EXIF, including GPS.
- The bucket is **public**: any photo URL works for anyone who has it. That's
  what makes thumbnails load without signing every one, and it's the tradeoff
  to know about before pointing a QR code at this tab.

## Tournament structure

- 3 teams, ~16 players each → 8 doubles pairs ("lines") per team, e.g. two lines per NTRP level (3.0 / 3.5 / 4.0 / 4.5)
- Round-robin ties: A vs B, A vs C, B vs C → each line plays its counterpart → **24 matches**
- Each match is a single 6-game set (won 6-0…6-4, 7-5, or 7-6); the admin rejects any other score
- Lines live in the `lines` table — relabel them in Supabase anytime without touching code

## Printable materials

`scripts/print/` generates print-ready PDFs straight from `lib/demoData.ts` — the
same roster the Teams view reads. Whenever the roster changes, re-run the
generators and the PDFs update to match; nothing is hand-edited.

```bash
npm run gen:signin  # signin-sheet.pdf   — one page per team, check-in + signature
npm run gen:poster  # schedule-poster.pdf — 18×24in portrait wall poster: team format + full schedule
npm run gen:print   # both
```

Both scripts need a Unicode/CJK font on the machine to render Chinese names
(they auto-detect common macOS/Linux fonts; set `FONT_PATH=/path/to/font.ttf`
if none are found). Output files are gitignored — regenerate them locally or
in CI rather than committing the PDFs.

## Database seed

`supabase/seed.sql` and `supabase/players_import.sql` are **generated** from the
same `lib/demoData.ts` roster — never hand-edit them:

```bash
npm run gen:seed    # rewrites both files from lib/demoData.ts
```

Change the roster in `demoData.ts`, run `gen:seed`, then paste the two files into
the Supabase SQL Editor (after `schema.sql`). This keeps the live database, the
Teams view, and the printed materials all reading from one source, so a change
like moving a player can't land in one place but not another.

## Customizing

| What | Where |
|---|---|
| Team names / colors | `teams` table (Supabase → Table Editor) |
| Line labels / NTRP levels | `lines` table |
| Pair (player) names shown on match cards | `matches.pair_a` / `matches.pair_b` |
| Admin PIN | `ADMIN_PIN` env var |
| UI text / translations | `lib/i18n.tsx` |

## Further plans for verified profiles and invitations

A visitor can join Find a Game with a display name, self-reported tennis level and verified email. Joining is optional. “Available for a partner” makes the player discoverable while using the site. A separate “Email me match invitations” preference controls delivery. Players can pause discovery, close a request, unsubscribe or delete their profile.

1. **Register the player.** Use Supabase Auth email links or one-time codes. Keep the verified address in Auth and store the user ID, display name, level and notification preference in a private player profile. Scope reads and writes to the owner with row-level security. The existing public board returns full request rows and uses browser IDs. Keep email out of that table and introduce authenticated ownership for new partner requests. Legacy posts can expire normally without being enrolled.
2. **Understand the request.** Accept English or Traditional Chinese, for example “Looking for one 3.5 doubles player in Newton tonight after six.” Use the server-side OpenAI Responses API with Structured Outputs to extract the venue or town, local date and time, format, requested partner level and open spots. Keep the author's own rating separate from their desired partner rating. Omit identifying fields and remove contact details from submitted text before the API call. Show editable fields for confirmation and offer manual entry when parsing fails.
3. **Find available players.** Keep a short-lived authenticated presence session per browser tab across the site. As prototype defaults, refresh every 30 seconds while visible and expire after 90 seconds without a refresh. A player is online while any eligible session is fresh. Match on request creation, availability changes and reconnection. Search open, unexpired requests from other opted-in online players. Require compatible location, time and format, apply explicit skill ranges, then reuse the existing scoring rules to rank candidates. Show the reason for each suggestion. If nobody qualifies, leave the request open until it expires or its owner closes it.
4. **Contact and confirm.** Show a private in-app invitation and enqueue an email for each participant who enabled alerts. Link to a signed-in accept or decline screen. Exchange contact details only after both accept sharing. Store one invitation per request pair and one notification per invitation, recipient and event. Recheck consent, request status and capacity before delivery or acceptance. Reserve remaining spots transactionally so concurrent acceptances cannot overfill a game.
5. **Roll out on the prototype.** Start with private Postgres tables for profiles, partner requests, expiring sessions, invitations and the notification queue. Attach requests and sessions to the authenticated player. Restrict invitations to their participants and the queue to server workers. Add the bilingual form, OpenAI parser and matching flow, then connect a transactional mail sender. Test two independent accounts, multiple tabs, disconnects, duplicate sends, private email visibility, declined invitations and the last available doubles spot.

The prototype implements request interpretation, ZIP and rating constraints, and opt-in browser activity. Verified profiles, mutual acceptance and transactional email delivery are future work.

Provider references: [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [Supabase email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless), [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security), [Supabase Realtime Presence](https://supabase.com/docs/guides/realtime/presence), [Resend delivery retries](https://resend.com/docs/dashboard/emails/idempotency-keys).
