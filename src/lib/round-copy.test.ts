import { describe, expect, it } from "vitest";

import { teamsOf } from "./round-copy";

describe("teamsOf", () => {
  it("groups a turn-order table into teams, A first, in seat order", () => {
    const seats = [
      { team: "B" as const, position: 2 as const },
      { team: "A" as const, position: 2 as const },
      { team: "B" as const, position: 1 as const },
      { team: "A" as const, position: 1 as const },
    ];
    expect(teamsOf(seats).map((t) => t.seats.map((s) => `${s.team}${s.position}`))).toEqual([
      ["A1", "A2"],
      ["B1", "B2"],
    ]);
  });
});
