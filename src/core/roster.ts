/**
 * The season roster: every player listed in the site's `leaderboard.json`, in any season. Only
 * `id` and `name` are read. The file is external data, so every entry is validated and bad ones
 * are dropped.
 */
import { z } from "zod";

export interface RosterEntry {
  /** Season player id, kebab-case (e.g. `guilherme-costa`). Stored as `event_players.roster_id`. */
  id: string;
  name: string;
}

export const rosterIdSchema = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const entrySchema = z.object({
  id: rosterIdSchema,
  name: z.string().trim().min(1).max(60),
});

/** Most names listed, over all seasons: the list is sent to the public join page. */
const MAX_ENTRIES = 2000;

// Not capped here: rejecting a long list would drop a whole season. `parseRoster` stops at
// MAX_ENTRIES, and the download is capped in bytes.
const playersSchema = z.array(z.unknown());
const yearlyFileSchema = z.object({ players: playersSchema });
const seasonalFileSchema = z.object({ seasons: z.array(z.unknown()).max(200) });
const seasonSchema = z.object({ startDate: z.iso.date(), players: playersSchema });

/** The file's raw player entries; with seasons, the newest season's first. */
function rawPlayers(json: unknown): unknown[] {
  const seasonal = seasonalFileSchema.safeParse(json);
  if (!seasonal.success) {
    const yearly = yearlyFileSchema.safeParse(json);
    return yearly.success ? yearly.data.players : [];
  }
  return seasonal.data.seasons
    .flatMap((raw) => {
      const season = seasonSchema.safeParse(raw);
      return season.success ? [season.data] : [];
    })
    .toSorted((a, b) => b.startDate.localeCompare(a.startDate))
    .flatMap((season) => season.players);
}

/**
 * Parses a `leaderboard.json` body into roster entries, sorted by name (pt-BR). A player in more
 * than one season is listed once, with the latest name. Invalid entries are skipped; anything
 * that isn't a leaderboard at all yields an empty roster.
 */
export function parseRoster(json: unknown): RosterEntry[] {
  const seen = new Set<string>();
  const entries: RosterEntry[] = [];
  for (const raw of rawPlayers(json)) {
    const entry = entrySchema.safeParse(raw);
    if (!entry.success || seen.has(entry.data.id)) continue;
    seen.add(entry.data.id);
    entries.push({ id: entry.data.id, name: entry.data.name });
    if (entries.length === MAX_ENTRIES) break;
  }
  return entries.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

/** Lowercase, accents removed, spaces collapsed: "  Cláudio  " → "claudio". For search only. */
export function searchKey(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Entries whose name contains every word of the query (accent- and case-insensitive). */
export function filterRoster<T extends RosterEntry>(entries: T[], query: string): T[] {
  const words = searchKey(query).split(" ").filter(Boolean);
  if (words.length === 0) return entries;
  return entries.filter((entry) => {
    const key = searchKey(entry.name);
    return words.every((word) => key.includes(word));
  });
}
