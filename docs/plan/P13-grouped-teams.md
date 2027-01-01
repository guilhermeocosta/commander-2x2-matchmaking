# P13 · Teams shown together

## Goal

Make it obvious who is on whose team. At the December event a table played the wrong pairs: in a turn-order list (A1, B1, A2, B2) the names next to each other are opponents.

## Depends on

P09.

## Read first

- "Table layout" in [docs/rules.md](../rules.md).

## Scope

### In

- Each team in its own box on the projector, the print page, the player's card and the admin's draft review; "Dupla A / B" on the admin's result cards.
- Turn order written as a separate line where players read it.

### Out

- Changing a table's teams after publishing ([P14](P14-change-teams.md)).

## Deliverables

- `src/components/team-seats.tsx` and its use on those screens.

## Acceptance checks

- `pnpm check` green.
- Screens checked with sample players: phone at 375 px; projector at 1920×1080 with 2, 4 and 10 tables and in overtime; print to A4.

## Notes

- The projector sizes its table cards from the space left for them (container query units), so the overtime banner no longer pushes cards off screen.

## Log

- 2027-01-01: Built on `step/P13-grouped-teams`. Acceptance screenshots taken with sample data, not a live event. On the projector with only two tables, a name of about 26 characters is cut with an ellipsis.
