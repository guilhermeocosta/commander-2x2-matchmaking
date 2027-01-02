import { Calendar, User } from "lucide-react";

import type { Deck } from "@/core/deck";
import { formatDate } from "@/core/format-date";

type CardDeckProps = Deck;

const colorsMap = {
  W: "🟡",
  U: "🔵",
  B: "⚫",
  R: "🔴",
  G: "🟢",
  C: "⚪",
};

export function CardDeck({ player, commanders, url, record, date, colors }: CardDeckProps) {
  return (
    <div className="card bg-base-100 shadow-xl h-full">
      <div className="card-body flex flex-col">
        <div className="flex gap-1 justify-between">
          <div className="flex gap-1">
            {colors.map((color) => (
              <span key={color} className="text-sm">
                {colorsMap[color]}
              </span>
            ))}
          </div>
          <div className="badge badge-neutral">
            <span className="text-sm whitespace-nowrap">{record}</span>
          </div>
        </div>

        <h4 className="sm:my-0">{commanders.join(" / ")}</h4>

        <div>
          <span className="flex items-center gap-2">
            <User size={16} /> {player}
          </span>
          <span className="flex items-center gap-2">
            <Calendar size={16} /> {formatDate(date)}
          </span>
        </div>

        <div className="card-actions mt-auto pt-4">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm w-full no-underline"
          >
            Ver Decklist
          </a>
        </div>
      </div>
    </div>
  );
}
