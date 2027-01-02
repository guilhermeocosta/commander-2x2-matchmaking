# P20 · Events, decks and home

## Goal

Move the calendar, the decklists and the home page, looking as they did on the Astro site.

## Depends on

P18, P19.

## Scope

### In

- `/eventos`, `/decks` and the home page, which stays at `/inicio` until the domain switch.
- `src/lib/today.ts`: an event moves to "Eventos Anteriores" the day after it, without a deploy. On the Astro site it only moved on the next deploy.

### Out

- The matchmaker's own start page, which keeps `/` until the switch.

## Acceptance checks

- `pnpm check` green.
- Same text, links and metadata as the Astro pages, and the same look at 1280 px and 390 px.
- On the home page, the strip of decks pauses while a card has focus, and a tap outside it starts it again.

## Notes

- Scryfall answers 400 to Node's default `User-Agent`, which the local image optimizer sends. `pnpm dev` therefore loads card images directly, and they don't show under a local `pnpm start`. Vercel has its own image service: the Astro site uses it for the same images without trouble. Check the cards on the first Vercel preview that builds.

## Log

- 2027-01-02: Built on `step/P20-events-decks-home`.
