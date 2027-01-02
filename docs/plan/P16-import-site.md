# P16 · Import the site's data

## Goal

Bring the site's data, rules, schemas and images into this repo, with their git history. First step of the move to one codebase: see the [unification plan](https://github.com/guilhermeocosta/commander-2x2/blob/main/docs/unification-plan.md) and its ADR 0005.

## Depends on

Nothing. Steps P16 to P22 live on the `unify` branch and reach `main` after the 2027-01-16 event.

## Scope

### In

- `src/data/`, `src/content/`, `src/assets/`, `public/`, with history.
- The schemas and their logic, moved to `src/core/`: `banlist.ts`, `calendar.ts` (the site's events), `champions.ts`, `deck.ts`, `leaderboard.ts`, and the shared `site-schema.ts`.

### Out

- Pages (P18 onwards) and the copy of the ranking schema in `export.ts` (P17).

## Acceptance checks

- `pnpm check` green; a broken value in any JSON file fails a test.
- `git log -- src/data/banlist.json` shows the changes made in the site repo.

## Notes

- **Until the domain switches, the site repo stays the only place to edit content.** To refresh the copy here:

  ```bash
  git fetch git@github.com:guilhermeocosta/commander-2x2.git main
  git checkout FETCH_HEAD -- src/data/{banlist,champions,decks,events,leaderboard}.json src/content
  ```

- The history came in as the site's own commits to `src/data/` and `src/content/`, replayed here with their authors and dates. A plain merge of the two repos would add a second root commit, which the secret scan in CI can't handle. Numbers like "(#63)" in those messages refer to PRs in the site repo.
- To keep those commits on `main`, `unify` has to be merged without squashing. After a squash they can still be read in the archived site repo.

## Log

- 2027-01-02: Built on `step/P16-site-data`. Imported at site commit `c4fa232`.
