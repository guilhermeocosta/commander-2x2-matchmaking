import { describe, expect, it } from "vitest";

import { filterRoster, parseRoster, searchKey } from "./roster";

describe("parseRoster", () => {
  it("keeps id and name, sorted by name", () => {
    const json = {
      year: 2026,
      players: [
        { id: "zeca", name: "Zeca", stats: { wins: 1 } },
        { id: "claudio-bonfim", name: "Cláudio Bonfim", avatar: null },
        { id: "arthur", name: " Arthur Castro " },
      ],
    };
    expect(parseRoster(json)).toEqual([
      { id: "arthur", name: "Arthur Castro" },
      { id: "claudio-bonfim", name: "Cláudio Bonfim" },
      { id: "zeca", name: "Zeca" },
    ]);
  });

  it("skips invalid entries and duplicate ids", () => {
    const json = {
      players: [
        { id: "ok", name: "Ok" },
        { id: "Not Kebab", name: "Bad id" },
        { id: "no-name", name: "" },
        { id: "too-long", name: "x".repeat(61) },
        { id: "ok", name: "Duplicate" },
        null,
        "string",
      ],
    };
    expect(parseRoster(json)).toEqual([{ id: "ok", name: "Ok" }]);
  });

  it("returns an empty roster for anything that isn't a leaderboard", () => {
    expect(parseRoster(null)).toEqual([]);
    expect(parseRoster("<html>")).toEqual([]);
    expect(parseRoster({ players: "nope" })).toEqual([]);
    expect(parseRoster([])).toEqual([]);
  });
});

describe("parseRoster with seasons", () => {
  const json = {
    currentSeason: "2027-1",
    seasons: [
      {
        startDate: "2026-01-01",
        players: [
          { id: "arthur", name: "Arthur" },
          { id: "zeca", name: "Zeca" },
        ],
      },
      { startDate: "2027-01-01", players: [{ id: "arthur", name: "Arthur Castro" }] },
    ],
  };

  it("lists the players of every season once, with the latest name", () => {
    expect(parseRoster(json)).toEqual([
      { id: "arthur", name: "Arthur Castro" },
      { id: "zeca", name: "Zeca" },
    ]);
  });

  it("keeps past players when the current season is still empty", () => {
    const empty = { seasons: [{ startDate: "2027-07-01", players: [] }, ...json.seasons] };
    expect(parseRoster(empty).map((p) => p.id)).toEqual(["arthur", "zeca"]);
  });

  it("caps the list across seasons", () => {
    const season = (year: number) => ({
      startDate: `${year}-01-01`,
      players: Array.from({ length: 1500 }, (_, i) => ({ id: `p-${year}-${i}`, name: "P" })),
    });
    expect(parseRoster({ seasons: [season(2027), season(2028)] })).toHaveLength(2000);
  });

  it("cuts a season that is longer than the cap instead of dropping it", () => {
    const players = Array.from({ length: 2001 }, (_, i) => ({ id: `p-${i}`, name: "P" }));
    expect(parseRoster({ seasons: [{ startDate: "2027-01-01", players }] })).toHaveLength(2000);
    expect(parseRoster({ players })).toHaveLength(2000);
  });

  it("skips invalid seasons", () => {
    const bad = { seasons: [null, { players: "nope" }, ...json.seasons] };
    expect(parseRoster(bad)).toEqual(parseRoster(json));
    expect(parseRoster({ seasons: "nope" })).toEqual([]);
  });
});

describe("search", () => {
  const roster = [
    { id: "claudio-bonfim", name: "Cláudio Bonfim" },
    { id: "guilherme-costa", name: "Guilherme Costa" },
    { id: "raphael-souza", name: "Raphael Souza" },
  ];

  it("normalizes accents, case and spaces", () => {
    expect(searchKey("  CLÁUDIO   Bonfim ")).toBe("claudio bonfim");
  });

  it("matches every word, in any order", () => {
    expect(filterRoster(roster, "claudio")).toEqual([roster[0]]);
    expect(filterRoster(roster, "costa gui")).toEqual([roster[1]]);
    expect(filterRoster(roster, "s")).toEqual([roster[1], roster[2]]);
    expect(filterRoster(roster, "")).toEqual(roster);
    expect(filterRoster(roster, "ninguém")).toEqual([]);
  });
});
