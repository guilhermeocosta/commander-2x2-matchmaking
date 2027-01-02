import { describe, expect, it } from "vitest";

import { findSeasonFinal, splitEvents, todayInSaoPaulo } from "./calendar.ts";

const events = [
  { date: "2027-02-13" },
  { date: "2026-12-05", hallFinal: true },
  { date: "2027-01-16" },
];

describe("splitEvents", () => {
  it("keeps the event day as upcoming, soonest first", () => {
    const { upcoming, past } = splitEvents(events, "2027-01-16");
    expect(upcoming.map((e) => e.date)).toEqual(["2027-01-16", "2027-02-13"]);
    expect(past.map((e) => e.date)).toEqual(["2026-12-05"]);
  });

  it("lists past events most recent first", () => {
    const { past } = splitEvents(events, "2027-03-01");
    expect(past.map((e) => e.date)).toEqual(["2027-02-13", "2027-01-16", "2026-12-05"]);
  });
});

describe("todayInSaoPaulo", () => {
  it("changes at midnight in São Paulo, not in UTC", () => {
    expect(todayInSaoPaulo(new Date("2027-01-17T02:59:00Z"))).toBe("2027-01-16");
    expect(todayInSaoPaulo(new Date("2027-01-17T03:00:00Z"))).toBe("2027-01-17");
  });
});

describe("findSeasonFinal", () => {
  it("finds the final inside the season only", () => {
    const year = { startDate: "2026-01-01", endDate: "2026-12-31" };
    expect(findSeasonFinal(events, year)?.date).toBe("2026-12-05");
    expect(
      findSeasonFinal(events, { startDate: "2027-01-01", endDate: "2027-06-30" })
    ).toBeUndefined();
  });
});
