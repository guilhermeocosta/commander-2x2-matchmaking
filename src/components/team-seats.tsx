import type { Seat, TableKind, Team } from "@/core/types";
import { seatLabel, teamsOf, turnOrder } from "@/lib/round-copy";

const labelColor = { A: "text-primary", B: "text-info" } as const;
const boxColor = {
  A: "border-primary bg-primary/10",
  // A lighter tint than A: it keeps the small blue labels above 4.5:1 contrast.
  B: "border-info bg-info/7",
} as const;

/**
 * The seats of one table. At a 2v2 table each team gets its own box, because in a plain
 * turn-order list (A1, B1, A2, B2) the names next to each other are opponents. A 1v1 and a bye
 * are a plain list. Sizes are in `em`, so the caller's font size applies.
 */
export function TeamSeats<S extends Pick<Seat, "team" | "position">>({
  kind,
  seats,
  tone = "color",
  compact = false,
  children,
}: {
  kind: TableKind;
  seats: readonly S[];
  /** `print` drops the team colors: black on white. */
  tone?: "color" | "print";
  /** Writes "Dupla A" sideways, leaving more width for names (the projector). */
  compact?: boolean;
  /** What follows the seat label, usually the name. */
  children: (seat: S) => React.ReactNode;
}) {
  const color = tone === "color";
  const row = (seat: S) => (
    <li key={seatLabel(seat)} className="flex items-baseline gap-[0.5em]">
      {kind !== "bye" && (
        <span
          className={`w-[1.7em] shrink-0 font-mono font-bold ${color ? labelColor[seat.team] : ""}`}
        >
          {seatLabel(seat)}
        </span>
      )}
      {children(seat)}
    </li>
  );

  if (kind !== "2v2") return <ul>{turnOrder(seats).map(row)}</ul>;

  const label = (team: Team) =>
    compact ? (
      <span className="flex shrink-0 rotate-180 items-center justify-center text-[0.55em] leading-none font-bold uppercase [writing-mode:vertical-rl]">
        Dupla {team}
      </span>
    ) : (
      <span className="flex w-[3em] shrink-0 flex-col items-center justify-center leading-none font-bold">
        <span className="text-[0.7em] uppercase">Dupla</span>
        <span className="text-[1.3em]">{team}</span>
      </span>
    );

  return (
    <div className="flex flex-col gap-[0.4em]">
      {teamsOf(seats).map(({ team, seats: members }) => (
        <div
          key={team}
          className={`flex items-stretch gap-[0.5em] rounded-field border-l-4 py-[0.15em] pr-[0.5em] pl-[0.35em] ${
            color ? boxColor[team] : "border border-l-4 border-black"
          }`}
        >
          {label(team)}
          <ul className="min-w-0 flex-1">{members.map(row)}</ul>
        </div>
      ))}
    </div>
  );
}
