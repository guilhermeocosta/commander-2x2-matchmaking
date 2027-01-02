# P21 · Hall da Fama and champions

## Goal

Move the ranking, the past seasons and the champions, looking as they did on the Astro site.

## Depends on

P20.

## Scope

### In

- `/hall-da-fama`, `/hall-da-fama/<season>` and `/campeoes`, from the JSON files.

### Out

- Reading the ranking from the database (phase 4 of the unification).

## Acceptance checks

- `pnpm check` green.
- Same text, links, heading ids and metadata as the Astro pages, and the same look at 1280 px and 390 px.

## Notes

- A season that doesn't exist shows the 404 page with `noindex`, but with HTTP status 200: Cache Components streams the page, so Next has already sent the status by then. Next documents it, and search engines drop such pages.

## Log

- 2027-01-02: Built on `step/P21-hall-da-fama`.
