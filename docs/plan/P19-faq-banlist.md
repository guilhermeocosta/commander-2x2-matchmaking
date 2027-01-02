# P19 · FAQ and banlist

## Goal

Move the two text pages that only read data, looking as they did on the Astro site.

## Depends on

P18.

## Scope

### In

- `/faq`, with its questions in the page file as before.
- `/banlist`, from `src/data/banlist.json`.

### Out

- Any change to the texts or the design.

## Acceptance checks

- `pnpm check` green.
- Same text, links, heading ids and metadata as the Astro pages, and the same look at 1280 px and 390 px.

## Log

- 2027-01-02: Built on `step/P19-faq-banlist`.
