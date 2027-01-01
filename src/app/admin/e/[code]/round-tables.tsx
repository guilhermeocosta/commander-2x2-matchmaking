import { TeamSeats } from "@/components/team-seats";
import type { Seat, TableKind } from "@/core/types";
import { pointsLabel, tableTitle } from "@/lib/round-copy";

/** One table as shown to the admin, with display names already resolved. */
export interface TableView {
  number: number;
  kind: TableKind;
  seats: (Seat & { name: string; points: number })[];
}

/** The tables of a round, as cards, with each team in its own box. */
export function RoundTables({ tables }: { tables: readonly TableView[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {tables.map((table) => (
        <li key={table.number} className="rounded-box bg-base-100 p-3">
          <h3 className="mb-2 font-bold">{tableTitle(table.kind, table.number)}</h3>
          <TeamSeats kind={table.kind} seats={table.seats}>
            {(seat) => (
              <>
                <span className="min-w-0 flex-1 truncate">{seat.name}</span>
                <span className="text-sm whitespace-nowrap text-base-content/60">
                  {pointsLabel(seat.points)}
                </span>
              </>
            )}
          </TeamSeats>
        </li>
      ))}
    </ol>
  );
}
