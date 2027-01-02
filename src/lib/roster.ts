import "server-only";

import { parseRoster, type RosterEntry } from "@/core/roster";
import { leaderboardData } from "@/data";

const roster = parseRoster(leaderboardData);

/** Every player in the season ranking, for the join form and the admin. */
export function getRoster(): RosterEntry[] {
  return roster;
}
