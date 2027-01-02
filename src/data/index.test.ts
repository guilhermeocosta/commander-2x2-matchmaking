import { describe, expect, it } from "vitest";

import { banlistData, championsData, currentSeason, decksData, eventsData } from "./index";

// Importing the module parses every file, so broken data fails here before it fails the build.
describe("site data", () => {
  it("is valid and not empty", () => {
    expect(banlistData.entries.length).toBeGreaterThan(0);
    expect(championsData.editions.length).toBeGreaterThan(0);
    expect(decksData.decks.length).toBeGreaterThan(0);
    expect(eventsData.events.length).toBeGreaterThan(0);
    expect(currentSeason.id).toBeTruthy();
  });

  it("lists decks newest first, the order /decks shows them in", () => {
    const dates = decksData.decks.map((deck) => deck.date);
    expect(dates).toEqual(dates.toSorted().reverse());
  });
});
