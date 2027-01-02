# P23 · Ready for the switch

## Goal

Merging `unify` into `main` is all the code needs for this app to become commander2x2.org.

## Depends on

P22.

## Scope

### In

- The public home page at `/`, with a link to the event on event days. The event code page moves to `/jogar`, and `matchmaking.commander2x2.org/` redirects there.
- A "Jogar" button in the site's header. It leads to `matchmaking.commander2x2.org` until the January 16 event is over, because players are recognized by a cookie that belongs to one address.
- The player list and the season export read `src/data/leaderboard.json` instead of downloading it from the old repo.
- The pages are open to search engines, and analytics run on them in production.

### Out

- The domain itself, and everything after it: [domain-switch.md](../domain-switch.md).

## Acceptance checks

- `pnpm check` green.
- `scripts/compare-site.mjs` shows ✓ for every page against the live site.
- `/jogar` opens an event by its code, and says so when the code doesn't exist.
- On `matchmaking.commander2x2.org`, `/` leads to `/jogar`; on any other address it is the public home page.
- The export changes only the lines of the event's season and the date.

## Notes

- The export reads the raw JSON file, not the parsed data: parsing reorders the fields, which would rewrite the whole file.
- A new ranking reaches the player list and the next export only after a deploy. Before, it came from GitHub within the hour.
- `SITE_IS_LIVE` is gone: nothing needs to be switched on by hand.

## Log

- 2027-01-02: Built on `step/P23-switch-ready`.
