import { describe, expect, it } from "vitest";

import {
  calculatePot,
  calculateScore,
  countEntries,
  getCurrentSeason,
  getPastSeasons,
  LeaderboardDataSchema,
  POT_SHARES,
  rankPlayers,
  type LeaderboardData,
  type Player,
  type Season,
} from "./leaderboard.ts";

const player = (
  id: string,
  [eventsAttended, wins, draws, losses]: [number, number, number, number],
  tiebreakRoll?: number
): Player => ({
  id,
  name: id,
  avatar: null,
  stats: { eventsAttended, wins, draws, losses },
  ...(tiebreakRoll === undefined ? {} : { tiebreakRoll }),
});

const season = (id: string, startDate: string, endDate: string, extra: Partial<Season> = {}) => ({
  id,
  name: id,
  startDate,
  endDate,
  players: [],
  ...extra,
});

const ranks = (players: Player[]) => rankPlayers(players).map((p) => [p.id, p.rank, p.tied]);

describe("calculateScore", () => {
  it("gives 1 per event, 3 per win, 1 per draw and nothing for a loss", () => {
    expect(calculateScore({ eventsAttended: 1, wins: 2, draws: 0, losses: 1 })).toBe(7);
    expect(calculateScore({ eventsAttended: 2, wins: 0, draws: 3, losses: 3 })).toBe(5);
  });
});

describe("rankPlayers", () => {
  it("ranks by score first", () => {
    expect(ranks([player("low", [1, 0, 0, 3]), player("high", [1, 3, 0, 0])])).toEqual([
      ["high", 1, false],
      ["low", 2, false],
    ]);
  });

  it("breaks a score tie by events attended", () => {
    // Both have 10 points.
    expect(ranks([player("one", [1, 3, 0, 0]), player("four", [4, 2, 0, 10])])).toEqual([
      ["four", 1, false],
      ["one", 2, false],
    ]);
  });

  it("then by win rate", () => {
    expect(ranks([player("half", [2, 2, 0, 2]), player("better", [2, 2, 0, 1])])).toEqual([
      ["better", 1, false],
      ["half", 2, false],
    ]);
  });

  it("then by the dice roll, and a player without one ranks below", () => {
    const stats: [number, number, number, number] = [1, 1, 0, 2];
    const players = [player("none", stats), player("three", stats, 3), player("six", stats, 6)];
    expect(ranks(players)).toEqual([
      ["six", 1, false],
      ["three", 2, false],
      ["none", 3, false],
    ]);
  });

  it("shares the rank of players still tied and skips the next one", () => {
    const players = [
      player("zeca", [1, 1, 0, 2]),
      player("ana", [1, 1, 0, 2]),
      player("first", [1, 3, 0, 0]),
      player("last", [1, 0, 0, 3]),
    ];
    expect(ranks(players)).toEqual([
      ["first", 1, false],
      ["ana", 2, true],
      ["zeca", 2, true],
      ["last", 4, false],
    ]);
  });

  it("handles players without matches and doesn't change its input", () => {
    const players = [player("a", [0, 0, 0, 0]), player("b", [1, 0, 0, 0])];
    expect(ranks(players).map(([id]) => id)).toEqual(["b", "a"]);
    expect(players.map((p) => p.id)).toEqual(["a", "b"]);
  });
});

describe("prize pool", () => {
  it("is the number of entries times the amount per entry", () => {
    const players = [player("a", [2, 0, 0, 0]), player("b", [1, 0, 0, 0])];
    expect(countEntries(players)).toBe(3);
    const withPot = season("2027-1", "2027-01-01", "2027-06-30", { players, potPerEntry: 5 });
    expect(calculatePot(withPot)).toBe(15);
  });

  it("is undefined for a season without one, and zero before the first event", () => {
    expect(calculatePot(season("2026", "2026-01-01", "2026-12-31"))).toBeUndefined();
    const empty = season("2027-1", "2027-01-01", "2027-06-30", { potPerEntry: 5 });
    expect(calculatePot(empty)).toBe(0);
  });

  it("is split in full between two champions, two finalists and the prizes", () => {
    expect(2 * POT_SHARES.champion + 2 * POT_SHARES.finalist + POT_SHARES.prizes).toBe(100);
  });
});

describe("seasons", () => {
  const data: LeaderboardData = {
    updatedAt: "2027-07-10",
    currentSeason: "2027-2",
    seasons: [
      season("2026", "2026-01-01", "2026-12-31"),
      season("2027-2", "2027-07-01", "2027-12-31"),
      season("2027-1", "2027-01-01", "2027-06-30"),
      season("2028-1", "2028-01-01", "2028-06-30"),
    ],
  };

  it("finds the current one, and the past ones newest first", () => {
    expect(getCurrentSeason(data).id).toBe("2027-2");
    expect(getPastSeasons(data).map((s) => s.id)).toEqual(["2027-1", "2026"]);
  });

  it("rejects unknown fields, duplicate seasons and an unknown current season", () => {
    const valid = (file: unknown) => LeaderboardDataSchema.safeParse(file).success;
    expect(valid(data)).toBe(true);
    expect(valid({ ...data, year: 2027 })).toBe(false);
    expect(valid({ ...data, seasons: [...data.seasons, data.seasons[0]] })).toBe(false);
    expect(valid({ ...data, currentSeason: "2030" })).toBe(false);
  });
});
