import { describe, expect, it } from "vitest";

import { lineupKey, otherPairings, pairAsTeam } from "./teams";
import type { Seat } from "./types";

/** a and b are team A, c and d team B. */
const seats: Seat[] = [
  { playerId: "a", team: "A", position: 1 },
  { playerId: "b", team: "A", position: 2 },
  { playerId: "c", team: "B", position: 1 },
  { playerId: "d", team: "B", position: 2 },
];

const layout = (s: readonly Seat[]) => s.map((x) => `${x.team}${x.position}:${x.playerId}`);

describe("pairAsTeam", () => {
  it("makes the two players a team and keeps A1 in place", () => {
    expect(layout(pairAsTeam(seats, "a", "c"))).toEqual(["A1:a", "A2:c", "B1:b", "B2:d"]);
    expect(layout(pairAsTeam(seats, "d", "a"))).toEqual(["A1:a", "A2:d", "B1:b", "B2:c"]);
  });

  it("gives the same seating whichever of the two teams is asked for", () => {
    expect(pairAsTeam(seats, "b", "d")).toEqual(pairAsTeam(seats, "a", "c"));
  });

  it("goes back to the original seating", () => {
    expect(layout(pairAsTeam(pairAsTeam(seats, "a", "c"), "a", "b"))).toEqual(layout(seats));
  });

  it("moves other fields with their player", () => {
    const named = seats.map((s) => ({ ...s, name: s.playerId.toUpperCase() }));
    expect(pairAsTeam(named, "a", "c").map((s) => s.name)).toEqual(["A", "C", "B", "D"]);
  });

  it("rejects a player from elsewhere, the same player twice and other table sizes", () => {
    expect(() => pairAsTeam(seats, "a", "z")).toThrow();
    expect(() => pairAsTeam(seats, "a", "a")).toThrow();
    expect(() => pairAsTeam(seats.slice(0, 2), "a", "b")).toThrow();
  });
});

describe("otherPairings", () => {
  it("lists the two other ways to split the table", () => {
    expect(otherPairings(seats).map(layout)).toEqual([
      ["A1:a", "A2:c", "B1:b", "B2:d"],
      ["A1:a", "A2:d", "B1:b", "B2:c"],
    ]);
  });
});

describe("lineupKey", () => {
  const key = (s: readonly Seat[]) => lineupKey(s, (x) => x.playerId);

  it("depends on who is on team A, not on seat order", () => {
    expect(key([...seats].reverse())).toBe(key(seats));
    for (const other of otherPairings(seats)) expect(key(other)).not.toBe(key(seats));
  });
});
