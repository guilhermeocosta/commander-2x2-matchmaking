/**
 * Season export: applies one finished event to the site's `leaderboard.json` (see "Season export"
 * in docs/rules.md). Pure: the caller fetches the file and the event's rounds.
 */
import { z } from "zod";

import { playerResults } from "./results.ts";
import { record } from "./standings.ts";
import type { PlayerId, RoundRecord } from "./types.ts";

// --- Copy of the site's schema (guilhermeocosta/commander-2x2, src/schemas/leaderboard.ts) ---
// Kept strict on purpose: if the site adds or renames a field, the export fails loudly instead
// of silently dropping data. Update this copy when the site's schema changes.
//
// Two shapes are accepted while the site moves from one yearly ranking (`year` + `players`) to
// one season per semester (`seasons`), so the site and this app don't have to ship together.

const IsoDate = z.iso.date();
const HttpsUrl = z.url({ protocol: /^https$/ });

export const playerStatsSchema = z.strictObject({
  eventsAttended: z.number().int().min(0),
  wins: z.number().int().min(0),
  draws: z.number().int().min(0),
  losses: z.number().int().min(0),
});

export const leaderboardPlayerSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  avatar: HttpsUrl.nullable(),
  stats: playerStatsSchema,
  tiebreakRoll: z.number().int().min(1).optional(),
});

function uniqueIds(items: readonly { id: string }[], ctx: z.RefinementCtx) {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    if (seen.has(item.id)) {
      ctx.addIssue({ code: "custom", message: `Duplicate id: ${item.id}`, path: [index, "id"] });
    }
    seen.add(item.id);
  });
}

const playersSchema = z.array(leaderboardPlayerSchema).superRefine(uniqueIds);

export const yearlyLeaderboardSchema = z.strictObject({
  updatedAt: IsoDate,
  year: z.number().int(),
  players: playersSchema,
});

export const seasonSchema = z
  .strictObject({
    id: z.string().regex(/^\d{4}(-[12])?$/, "Expected YYYY or YYYY-1 / YYYY-2"),
    name: z.string(),
    startDate: IsoDate,
    endDate: IsoDate,
    goalPoints: z.number().int().positive().optional(),
    potPerEntry: z.number().int().positive().optional(),
    players: playersSchema,
  })
  .refine((season) => season.startDate <= season.endDate, {
    message: "startDate must be on or before endDate",
    path: ["endDate"],
  });

export const seasonalLeaderboardSchema = z
  .strictObject({
    updatedAt: IsoDate,
    currentSeason: z.string(),
    seasons: z.array(seasonSchema).superRefine(uniqueIds),
  })
  .refine((data) => data.seasons.some((season) => season.id === data.currentSeason), {
    message: "currentSeason must be the id of one of the seasons",
    path: ["currentSeason"],
  });

export type LeaderboardPlayer = z.infer<typeof leaderboardPlayerSchema>;
export type YearlyLeaderboard = z.infer<typeof yearlyLeaderboardSchema>;
export type Season = z.infer<typeof seasonSchema>;
export type SeasonalLeaderboard = z.infer<typeof seasonalLeaderboardSchema>;
export type Leaderboard = YearlyLeaderboard | SeasonalLeaderboard;

// --- Event results ---

/** One attending player's line for the export. */
export interface EventResult {
  /** Season id (`event_players.roster_id`), or null for a player not matched to the roster. */
  rosterId: string | null;
  name: string;
  /** Byes counted as wins. */
  wins: number;
  draws: number;
  losses: number;
}

export interface ExportPlayer {
  id: PlayerId;
  displayName: string;
  rosterId: string | null;
  joinedRound: number;
  droppedAfterRound: number | null;
}

/**
 * The export lines of an event: every player due to play at least one of its `roundCount`
 * rounds (late joiners and dropped players included), with W/D/L from the rounds they actually
 * played. A player who left before their first round, or joined after the last, did not attend.
 */
export function eventResults(
  players: readonly ExportPlayer[],
  rounds: readonly RoundRecord[],
  roundCount: number
): EventResult[] {
  const byPlayer = playerResults(rounds);
  return players
    .filter((p) => p.joinedRound <= Math.min(p.droppedAfterRound ?? roundCount, roundCount))
    .map((p) => {
      const { wins, draws, losses } = record(byPlayer[p.id] ?? []);
      return { rosterId: p.rosterId, name: p.displayName, wins, draws, losses };
    });
}

/** Players with 2 or more wins (byes included) must publish their decklist; most wins first. */
export function decklistsToCollect(results: readonly EventResult[]): EventResult[] {
  return results
    .filter((r) => r.wins >= 2)
    .sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name, "pt-BR"));
}

// --- Applying the event ---

const MAX_ID_LENGTH = 80;

/** "José  da Silva!" → "jose-da-silva". Falls back to "jogador" when nothing is left. */
export function kebabId(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_ID_LENGTH)
    .replace(/-+$/, "");
  return slug || "jogador";
}

/** `base`, or `base-2`, `base-3`… the first one not in `taken`. */
function uniqueId(base: string, taken: ReadonlySet<string>): string {
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) {
    const id = `${base}-${n}`;
    if (!taken.has(id)) return id;
  }
}

export interface NewPlayer {
  id: string;
  name: string;
  /** Why it's new: no roster match, or a roster id that is no longer in the file. */
  reason: "unmatched" | "missing-roster-id";
}

/** The season the event was written into; only for files with `seasons`. */
export interface TargetSeason {
  name: string;
  /**
   * True when the site still shows an earlier season (`currentSeason`). False too for a past
   * event, where the site must keep showing the newer one.
   */
  aheadOfSite: boolean;
}

export interface ExportResult {
  leaderboard: Leaderboard;
  season: TargetSeason | null;
  /** Players never ranked before, to review before committing the file. */
  newPlayers: NewPlayer[];
}

/** Not exactly one season covers the event date, so there is nowhere to write the results. */
export class NoSeasonError extends Error {
  constructor(eventDate: string) {
    super(`Not exactly one season covers ${eventDate}`);
    this.name = "NoSeasonError";
  }
}

const isSeasonal = (file: unknown) =>
  typeof file === "object" && file !== null && "seasons" in file;

/** Where the event goes: the players it adds to, everyone ranked before, and how to write back. */
interface Target {
  players: LeaderboardPlayer[];
  /** Latest entry of every player id in the file, in any season. */
  known: Map<string, LeaderboardPlayer>;
  season: TargetSeason | null;
  write: (players: LeaderboardPlayer[]) => Leaderboard;
}

const byId = (players: readonly LeaderboardPlayer[]) => new Map(players.map((p) => [p.id, p]));

// Both functions validate but keep the caller's objects: Zod rebuilds them in schema key order,
// and untouched players must serialize exactly as they came in. The schemas are strict and have
// no transforms, so a value that parses already has the parsed type.

function yearlyTarget(file: unknown, eventDate: string): Target {
  yearlyLeaderboardSchema.parse(file);
  const input = file as YearlyLeaderboard;
  if (!eventDate.startsWith(`${input.year}-`)) throw new NoSeasonError(eventDate);
  return {
    players: input.players,
    known: byId(input.players),
    season: null,
    write: (players) => ({ ...input, updatedAt: eventDate, players }),
  };
}

function seasonalTarget(file: unknown, eventDate: string): Target {
  seasonalLeaderboardSchema.parse(file);
  const input = file as SeasonalLeaderboard;
  // ISO dates compare correctly as strings. Overlapping seasons are ambiguous: refuse.
  const covering = input.seasons.filter((s) => s.startDate <= eventDate && eventDate <= s.endDate);
  if (covering.length !== 1) throw new NoSeasonError(eventDate);
  const [target] = covering;
  // The schema guarantees that `currentSeason` is one of the seasons.
  const current = input.seasons.find((s) => s.id === input.currentSeason)!;
  const oldestFirst = input.seasons.toSorted((a, b) => a.startDate.localeCompare(b.startDate));
  return {
    players: target.players,
    known: byId(oldestFirst.flatMap((s) => s.players)),
    season: { name: target.name, aheadOfSite: target.startDate > current.startDate },
    write: (players) => ({
      ...input,
      updatedAt: eventDate,
      seasons: input.seasons.map((s) => (s === target ? { ...s, players } : s)),
    }),
  };
}

/**
 * The leaderboard after the event, written into the season that covers `eventDate`. Each
 * attending player gets +1 `eventsAttended` and their W/D/L added. Players matched by `rosterId`
 * are updated in place; one ranked only in another season is appended with the same id, name and
 * avatar; the rest are appended with a kebab-case id unique across all seasons. Order,
 * `tiebreakRoll`, untouched players and other seasons are kept as they are; `updatedAt` becomes
 * `eventDate`.
 *
 * Throws a NoSeasonError when none or more than one season covers the date, a ZodError when the input or the output
 * doesn't match the site's schema, and an Error when two results share a roster id.
 */
export function applyEventToLeaderboard(
  leaderboard: unknown,
  results: readonly EventResult[],
  eventDate: string
): ExportResult {
  IsoDate.parse(eventDate);
  const target = isSeasonal(leaderboard)
    ? seasonalTarget(leaderboard, eventDate)
    : yearlyTarget(leaderboard, eventDate);

  const byRosterId = new Map<string, EventResult>();
  const unmatched: EventResult[] = [];
  for (const r of results) {
    if (r.rosterId !== null && target.known.has(r.rosterId)) {
      if (byRosterId.has(r.rosterId)) throw new Error(`Two players share roster id ${r.rosterId}`);
      byRosterId.set(r.rosterId, r);
    } else {
      unmatched.push(r);
    }
  }

  const inSeason = new Set<string>();
  const players: LeaderboardPlayer[] = target.players.map((player) => {
    inSeason.add(player.id);
    const r = byRosterId.get(player.id);
    if (!r) return player;
    const { stats } = player;
    return {
      ...player,
      stats: {
        ...stats,
        eventsAttended: stats.eventsAttended + 1,
        wins: stats.wins + r.wins,
        draws: stats.draws + r.draws,
        losses: stats.losses + r.losses,
      },
    };
  });

  const firstEvent = (id: string, name: string, avatar: string | null, r: EventResult) => ({
    id,
    name,
    avatar,
    stats: { eventsAttended: 1, wins: r.wins, draws: r.draws, losses: r.losses },
  });

  // Ranked in another season, first event of this one.
  for (const [id, r] of byRosterId) {
    if (inSeason.has(id)) continue;
    const { name, avatar } = target.known.get(id)!;
    players.push(firstEvent(id, name, avatar, r));
  }

  const taken = new Set(target.known.keys());
  const newPlayers: NewPlayer[] = [];
  for (const r of unmatched) {
    // A roster id that left the file keeps its id when free, so the player stays the same person.
    const id = uniqueId(r.rosterId ?? kebabId(r.name), taken);
    taken.add(id);
    newPlayers.push({ id, name: r.name, reason: r.rosterId ? "missing-roster-id" : "unmatched" });
    players.push(firstEvent(id, r.name, null, r));
  }

  const output = target.write(players);
  (isSeasonal(output) ? seasonalLeaderboardSchema : yearlyLeaderboardSchema).parse(output);
  return { leaderboard: output, season: target.season, newPlayers };
}

/** The file as the site's Prettier writes it: 2-space indent and a trailing newline. */
export function formatLeaderboard(leaderboard: Leaderboard): string {
  return `${JSON.stringify(leaderboard, null, 2)}\n`;
}
