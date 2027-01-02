# Architecture

A single Next.js app on Vercel with a Postgres database on Neon. It holds two areas: the public site, commander2x2.org, and the event app. The site came from its own Astro repo ([ADR 0005](adr/0005-one-nextjs-codebase.md)); [domain-switch.md](domain-switch.md) has what is left of that move. There is no separate API server: the event app's pages are Server Components, mutations are Server Actions, and live views poll one JSON endpoint.

Sections marked **(planned)** describe what later steps build. Update them when a step changes the design.

## Stack

| Layer      | Choice                                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Server Actions), React 19, TypeScript                                                                                   |
| Styling    | Tailwind v4 + daisyUI 5, `c2x2-dark` for the event app, `c2x2-light` for the public site                                                        |
| Database   | Neon Postgres via `@neondatabase/serverless`, Drizzle ORM + drizzle-kit                                                                         |
| Validation | Zod (data-access inputs from P04; every Server Action from P05)                                                                                 |
| Analytics  | PostHog and Vercel Speed Insights, public site only                                                                                             |
| Tests      | Vitest, for `src/core/`                                                                                                                         |
| Hosting    | Vercel Hobby; preview deploy per PR                                                                                                             |
| Domain     | `matchmaking.commander2x2.org` (Cloudflare DNS, CNAME to Vercel, DNS only)                                                                      |
| Tooling    | pnpm, ESLint, Prettier, markdownlint, GitHub Actions CI, Renovate                                                                               |
| Security   | gitleaks, `pnpm audit`, osv-scanner (vulnerabilities + malware) in CI and weekly; pnpm supply-chain settings; see [SECURITY.md](../SECURITY.md) |

## Environment variables

| Name                      | Used by | Notes                                                   |
| ------------------------- | ------- | ------------------------------------------------------- |
| `DATABASE_URL`            | P01+    | Injected by the Neon integration on Vercel              |
| `ADMIN_PASSWORD`          | P05+    | The organizer's password for `/admin`                   |
| `SESSION_SECRET`          | P05+    | Random 32+ chars; signs admin and player cookies (HMAC) |
| `NEXT_PUBLIC_POSTHOG_KEY` | P22+    | Public. Production only                                 |

## Folder layout

```text
src/
  core/        pure domain logic + tests (no Next/React/DB imports)
    rng.ts         seeded PRNG
    results.ts     table outcome, 1v1 MTR result, bye
    standings.ts   points, opponents' match-win %, tiebreak
    pairing.ts     layout, bye/1v1, seating search, warnings
    export.ts      leaderboard.json export
    leaderboard.ts, deck.ts, banlist.ts, …   schema and logic of each site data file
  data/        the public site's JSON files; index.ts validates and exports them
  content/     the rules, in Markdown
  components/site/   the public site's components
  db/          Drizzle schema, client, queries, migrations, seed script
  lib/         auth (admin cookie), player device token, roster fetch
  app/         routes (below); the public site is in (site)/
```

## Routes

### Event app

| Route                           | Who     | What                                                                       |
| ------------------------------- | ------- | -------------------------------------------------------------------------- |
| `/jogar`                        | anyone  | Enter an event code. On `matchmaking.commander2x2.org`, `/` redirects here |
| `/e/[code]`                     | player  | Join, then: my seat, timer, report result, standings                       |
| `/e/[code]/entrar`              | player  | Claim a link the admin reissued (token in the URL fragment)                |
| `/e/[code]/display`             | anyone  | Projector: pairings in large type + timer; standings between rounds        |
| `/api/e/[code]/state`           | clients | JSON snapshot for polling (`no-store`, includes server `now`)              |
| `/api/e/[code]/standings`       | clients | JSON standings after the last closed round (`no-store`)                    |
| `/admin/login`                  | admin   | Password login                                                             |
| `/admin`                        | admin   | Event list, create event                                                   |
| `/admin/e/[code]`               | admin   | Control panel: players, rounds, timer, results, standings, export          |
| `/admin/e/[code]/print/[round]` | admin   | Printable pairings for one round                                           |

### Public site

All prerendered, with no database. The JSON files are parsed once in `src/data/index.ts`, so invalid data fails the build. How to edit them: [data-updates.md](data-updates.md).

| Route                    | Source                                                                         |
| ------------------------ | ------------------------------------------------------------------------------ |
| `/`                      | Home page, `decks.json`; on event days, a link to the event from `events.json` |
| `/regras`                | `src/content/regras/index.md`                                                  |
| `/banlist`               | `banlist.json`                                                                 |
| `/faq`                   | The page file                                                                  |
| `/eventos`               | `events.json`; refreshed hourly, so past events move by themselves             |
| `/decks`                 | `decks.json`                                                                   |
| `/hall-da-fama`          | `leaderboard.json` and `events.json`; refreshed hourly                         |
| `/hall-da-fama/[season]` | `leaderboard.json` and `champions.json`                                        |
| `/campeoes`              | `champions.json`                                                               |
| `/sitemap.xml`           | `src/app/sitemap.ts`                                                           |

## Data model

Defined in `src/db/schema.ts`; migrations in `src/db/migrations/`. Every id is a `uuid` (except `audit_log.id`, an identity), every timestamp is `timestamptz`, and enums are Postgres enums whose values match `src/core/types.ts`.

| Table           | Columns                                                                                                                                                                                                         |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `events`        | `id`, `code` (unique, 4 × `A-Z0-9`), `name`, `date`, `status` (`open` \| `running` \| `finished`), `rounds`, `round_duration_sec` (default 3000), `seed`, `created_at`                                          |
| `event_players` | `id`, `event_id`, `display_name`, `roster_id?`, `device_token_hash?` (unique), `joined_round` (default 1), `dropped_after_round?`, `created_at`                                                                 |
| `rounds`        | `id`, `event_id`, `number`, `status` (`draft` \| `published` \| `running` \| `paused` \| `overtime` \| `closed`), `seed`, `started_at?`, `paused_at?`, `elapsed_before_pause_sec`, `duration_sec`, `created_at` |
| `tables`        | `id`, `round_id`, `number`, `kind` (`2v2` \| `1v1` \| `bye`), `outcome?` (`A` \| `B` \| `draw`), `games_a?`, `games_b?`, `reported_by?`, `reported_at?`, `overridden`                                           |
| `seats`         | `table_id`, `round_id`, `event_player_id`, `team` (`A` \| `B`), `position` (1 \| 2)                                                                                                                             |
| `audit_log`     | `id`, `event_id?`, `actor`, `action`, `payload` (jsonb), `at`                                                                                                                                                   |

Constraints worth knowing:

- Unique: `events.code`; `(event_id, number)` for rounds; `(round_id, number)` for tables; `(event_id, roster_id)` for players (a season player joins an event once).
- `seats` has primary key `(table_id, team, position)` and carries the table's `round_id` through a composite foreign key to `tables (id, round_id)`, so `(round_id, event_player_id)` is unique: a player sits at most once per round.
- Deleting an event cascades to its players, rounds, tables, seats and audit entries. A player who has sat at a table can't be deleted on their own (`seats.event_player_id` has no cascade). Deleting a reporting player sets `tables.reported_by` to null.
- Checks: positive round and table numbers, positions 1 or 2, non-negative games, and games only on a `1v1` table.
- Device tokens are stored only as a SHA-256 hash (`device_token_hash`); the token itself lives only in the player's cookie.

### Data access

- `src/db/index.ts`: `getDb()`, the Drizzle client on the Neon HTTP driver, built on `getSql()` from `src/lib/db.ts`. Neon HTTP has no interactive transactions: use `db.batch([...])` for writes that must land together.
- `src/db/queries.ts`: small typed functions (`getEventByCode`, `listEvents`, `createEvent`, `listEventPlayers`, `addEventPlayer`, `getEventPlayerByTokenHash`, `getRoundState`, `getLatestRound`, `getRoundRecords`, `writeAudit`) and the Zod schemas for their inputs. `getRoundRecords` returns `RoundRecord[]` for `standings` and `pairingHistory`.
- `src/db/mappers.ts`: pure row → `src/core` mapping, unit-tested.
- All DB modules except `schema.ts` and `mappers.ts` import `server-only`.

### Migrations and seed

- `pnpm db:generate` writes a migration from the schema (no database needed). Commit it with the schema change.
- `pnpm db:migrate` applies pending migrations in one transaction (WebSocket driver); applied ones are skipped.
- `pnpm db:seed` creates the `TEST` event with 13 players, adding only what is missing.
- Both scripts run with Node's TypeScript support, load `.env.local` without printing it, and refuse to run with `VERCEL_ENV=production`. Point `.env.local` at a Neon **development branch**, never production.
- Each Vercel preview gets its own copy of the database, a Neon branch named `preview/<git branch>`. Neon's free plan allows 10 branches, and at the limit every preview fails before it builds, with "Branch limit reached". After merging PRs, delete their `preview/…` branches in the Neon console. Never delete `main` (production) or `dev` (local work).
- Deploys: Phase 0 runs migrations by hand. Before merging a PR that adds a migration, the organizer runs `pnpm db:migrate` against production with its connection string (write migrations so the deployed version keeps working until the new one is live). Vercel builds don't migrate.

## Live updates and the timer

- `GET /api/e/[code]/state` returns a JSON snapshot (`src/core/event-state.ts`): the server's `now`, the event, the latest round past `draft` with its timer fields and tables (display names only, no player ids; each table's id changes when its teams do), and the caller's own seat when their device cookie matches a player. `Cache-Control: no-store`. Drafts are never included.
- `useEventState(code)` (`src/lib/use-event-state.ts`) polls it every 5 seconds while the page is visible, refetches on focus and after mutations, keeps the last good snapshot when a poll fails and shows "sem conexão". The player page (`/e/[code]`), the projector (`/e/[code]/display`, no login) and the admin clock use it.
- The timer is computed on each client by `src/core/timer.ts` from `started_at` (start of the current running stretch), `paused_at` (set while paused), `elapsed_before_pause_sec` (whole seconds run before that stretch) and `duration_sec`. Clients correct their clock with an offset from the round trip with the shortest latency among the last few polls.
- Admin controls: Iniciar (`published` → `running`), Pausar, Retomar, +5 min. +5 min in overtime gives 5 minutes from now. A write only lands if the clock is still the one the admin saw.
- Each table in the snapshot carries its result (`status` none / reported / overridden, outcome, 1v1 games, the reporter's display name), so players and the admin grid see reports within one poll.
- Standings are not in the snapshot: they change only when a round closes. `GET /api/e/[code]/standings` returns them (`src/core/event-standings.ts`, from the closed rounds), and `useStandings` (`src/lib/use-standings.ts`) refetches when the round number or closed state changes, on focus, and every 30 s on the display between rounds.
- At 0:00 the round shows overtime: "turno atual + 3" at 2v2 tables, "turno atual + 5" at the 1v1 table. The first snapshot after that moves the stored status from `running` to `overtime` (a conditional update, audited as `system`).

## Identity and security

- **Admin:** one password from `ADMIN_PASSWORD`; on login, an httpOnly cookie signed with `SESSION_SECRET`. All admin checks go through `isAdmin()`. A client gets 10 login attempts per 15 minutes (`allowLoginAttempt`), counted from `login_attempt` entries in `audit_log`. The client is a keyed hash of its IP address (`src/lib/client-key.ts`), never the address itself. Someone on the same Wi-Fi can use up the attempts, so the runbook says to log in from mobile data then.
- **Players:** no accounts. Joining sets an httpOnly, Secure, SameSite=Lax cookie `c2x2_p_<CODE>` (one per event) holding 32 random bytes; the database stores only its SHA-256 (`device_token_hash`). `getCurrentPlayer()` in `src/lib/player-session.ts` is the only way to learn who a player is, so players act only on their own seat. A device that already joined an event can't join it again; a roster id joins an event once. An event takes at most 40 players (`MAX_PLAYERS_PER_EVENT`), which stops the public join page from being flooded.
- **Reissued links:** when a phone dies, the admin generates `/e/CODE/entrar#<token>`, shown as a QR code and a URL. The old device stops working at once. The token sits in the URL fragment, which browsers never send in a request, and the page posts it to a Server Action only when the player taps "Entrar neste aparelho". Claiming swaps it for a fresh token in one statement, so each link works once.
- **Roster:** every player in `src/data/leaderboard.json`, in any season (`src/lib/roster.ts`). It changes with a deploy. Anyone not on it joins by typing a name.
- **Audit:** every player change is written to `audit_log` with ids only (no names or tokens): `player_joined`, `player_added`, `player_renamed`, `player_roster_linked`/`_unlinked`, `player_dropped`, `player_drop_undone`, `player_link_reissued`, `player_link_claimed`. Round changes too: `round_generated`, `round_rerolled` (with the new and previous seed), `round_players_swapped`, `round_published`, `table_teams_changed` (with the new and previous teams, result and reporter), `event_finished`. Timer changes: `round_timer_started`, `round_timer_paused`, `round_timer_resumed`, `round_time_added` (admin) and `round_overtime_started` (system), each with the round's status, elapsed and duration. Results: `result_reported` (player), `result_overridden` and `result_player_left` (admin; with the previous outcome and reporter), `round_closed` (with the tables left without a result).
- **Results:** only a player seated at a table can report it (`reportPermission` in `src/core/report.ts`, the player from the device cookie), while the round is open and until the admin sets it. The write repeats those conditions in its `WHERE`, so a report racing "Encerrar rodada" or an override changes nothing. A 1v1 stores the games and the outcome from `oneVsOneOutcome`. The admin can set any table of any non-draft round, closed ones included; that marks it `overridden` and clears `reported_by`. Closing a round is manual (players can fix a report until then) and unlocks the next round or, after the last, "Encerrar evento".
- **Changing teams:** on any non-draft round, the admin can re-split a 2v2 table's four players (`src/core/teams.ts`). The table row and its seats are replaced in one `db.batch`, with no result; standings and the export are derived from the seats, so they follow. Because the table gets a new id, and every report, override and team change names the id its screen showed and writes only to that row, one made for the old teams changes nothing.
- **Rounds:** generating, re-rolling, swapping and publishing each write in one `db.batch` (a transaction on Neon HTTP), so a round is never half written. A round stays `draft` until the admin publishes it; drops and late joins count from the latest non-draft round, and a draft whose players no longer match the active list must be re-rolled before it can be published.
