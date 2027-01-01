/**
 * Fixing a 2v2 table's teams after its round was published (P14): the same four players, split
 * differently. Pure: the caller loads and stores the data.
 */
import type { PlayerId, Seat } from "./types";

const seatOrder = (a: Seat, b: Seat) => a.team.localeCompare(b.team) || a.position - b.position;

/**
 * Re-seats a 2v2 table so `x` and `y` are a team. The player in A1 stays there, so their team is
 * always team A, and each of the three possible splits has exactly one seating. Returns seats
 * sorted A1, A2, B1, B2; any other field on a seat (a name) moves with its player. Throws unless
 * the table has four seats and `x` and `y` are two different players at it.
 */
export function pairAsTeam<S extends Seat>(seats: readonly S[], x: PlayerId, y: PlayerId): S[] {
  const ordered = [...seats].sort(seatOrder);
  const chosen = ordered.filter((s) => s.playerId === x || s.playerId === y);
  if (ordered.length !== 4 || x === y || chosen.length !== 2) {
    throw new Error("pick two different players of a 2v2 table");
  }
  const rest = ordered.filter((s) => !chosen.includes(s));
  const [a, b] = chosen.includes(ordered[0]) ? [chosen, rest] : [rest, chosen];
  return [
    { ...a[0], team: "A", position: 1 },
    { ...a[1], team: "A", position: 2 },
    { ...b[0], team: "B", position: 1 },
    { ...b[1], team: "B", position: 2 },
  ];
}

/** The two splits of a 2v2 table's players other than the teams it has now. */
export function otherPairings<S extends Seat>(seats: readonly S[]): S[][] {
  const [first, , ...opponents] = [...seats].sort(seatOrder);
  return opponents.map((s) => pairAsTeam(seats, first.playerId, s.playerId));
}

/**
 * Identifies the teams a screen is showing, by who is on team A (ids or names). A result form
 * sends it back, so "Dupla A venceu" tapped on a screen with old teams is refused.
 */
export function lineupKey<S extends Pick<Seat, "team">>(
  seats: readonly S[],
  who: (seat: S) => string
): string {
  return JSON.stringify(
    seats
      .filter((s) => s.team === "A")
      .map(who)
      .sort()
  );
}
