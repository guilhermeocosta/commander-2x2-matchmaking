# P14 · Change a table's teams

## Goal

Let the admin fix a table that played with the wrong teams. At the December event one did, and the app had no way to record who really played together.

## Depends on

P09.

## Read first

- "Results" in [docs/rules.md](../rules.md).

## Scope

### In

- "Alterar duplas" on each 2v2 table of the admin's results grid, current and earlier rounds, once published.
- The table's result is cleared; standings and the season export follow the new teams.
- A result sent from a screen that still shows the old teams is refused.

### Out

- Moving players between tables.
- Draft rounds, which already have "Trocar jogadores".
- Re-rolling the next round automatically. The winner has to be recorded again first, so the admin is told to re-roll instead.

## Deliverables

- `src/core/teams.ts` and its tests.
- `changeTeamsAction` and `replaceTable`; no schema change.
- The rule in `docs/rules.md` (approved by the organizer, 2027-01-01).

## Acceptance checks

- `pnpm check` green.
- On a closed round with a result: change the teams, see the result cleared, record it again, and see the standings credit the new teams.
- A draft round is refused.
- A phone still showing the old teams can't report; after it refreshes it can.

## Log

- 2027-01-01: Built on `step/P14-change-teams`. The queries and admin and player actions were run once against an in-memory Postgres (PGlite, with a transaction standing in for `db.batch`), covering the acceptance checks; that harness is not committed. Not yet tried on the deployed app.
- 2027-01-01: Review found that a name-based check of the old teams could race the change and missed two players with the same name. A team change now replaces the table row, and results are written by table id.
