# P12 · Season format

## Goal

Work with the site's semester seasons, so the first 2027 event (2027-01-16) exports into the right ranking.

## Depends on

P10.

## Read first

- "Season export" in [docs/rules.md](../rules.md).
- Site repo: [PR 62](https://github.com/guilhermeocosta/commander-2x2/pull/62) (`src/schemas/leaderboard.ts` and `src/data/leaderboard.json`).

## Scope

### In

- Read both shapes of `leaderboard.json`: one yearly ranking, and a list of seasons.
- Player name list from all seasons.
- Export into the season that covers the event date; refuse when none does.

### Out

- The Top-4 final, and moving the ranking into this app.

## Deliverables

- `src/core/export.ts`, `src/core/roster.ts` and their tests; the season name on the export screen.

## Acceptance checks

- `pnpm check` green.
- An event dated 2027-01-16 exports into `2027-1` with the PR 62 file, and is refused with the 2026 file.

## Notes

- Follow-up: drop the yearly shape once PR 62 is merged.
- The site schema is copied in `src/core/export.ts`. If PR 62 changes `leaderboard.json` again before merging, update the copy.

## Log

- 2027-01-01: Built on `step/P12-season-format`. Organizer approved the "Season export" wording in rules.md. A returning player keeps id, name and avatar in a new season; the dice roll does not carry over.
