# P17 · One ranking schema

## Goal

Keep a single definition of `leaderboard.json`. Until now `src/core/export.ts` held a copy of the site's schema, and every new field needed a PR in both repos.

## Depends on

P16.

## Scope

### In

- `export.ts` uses `src/core/leaderboard.ts`. That schema is now strict, as the copy was: an unknown field fails instead of being dropped.
- The yearly file format (`year` + `players`) is no longer read. It was the P12 follow-up; the site has used seasons since its PR 62.
- Tests for the ranking, its tie-breakers, the prize pool and the event calendar, which had none.

### Out

- Reading the local file instead of downloading it from the site repo. Until the domain switches, the site's copy is the official one.

## Acceptance checks

- `pnpm check` green; the export tests keep covering the same cases on a seasons file.

## Log

- 2027-01-02: Built on `step/P17-one-ranking-schema`.
