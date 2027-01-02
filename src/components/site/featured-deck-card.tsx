import { Calendar, User } from "lucide-react";

import type { Deck } from "@/core/deck";
import { formatDate } from "@/core/format-date";

import { DeckImage } from "./deck-image";

interface FeaturedDeckCardProps extends Deck {
  /** Load images eagerly (the first cards above the fold). */
  eager?: boolean;
  /**
   * Visual-only copy used to make the carousel loop seamlessly. Hidden from
   * assistive tech and removed from the tab order so each deck is announced
   * and focused once; mouse hover still works.
   */
  decorative?: boolean;
}

export function FeaturedDeckCard({
  url,
  image_url = [],
  commanders,
  date,
  player,
  eager = false,
  decorative = false,
}: FeaturedDeckCardProps) {
  const commander = commanders.join(" / ");

  return (
    <div
      className="group relative shrink-0 rounded-t-lg focus:outline-none focus:ring-4 focus:ring-primary focus:ring-offset-2"
      role="group"
      aria-label={decorative ? undefined : `Deck de ${commander}, por ${player}`}
      aria-hidden={decorative ? "true" : undefined}
      tabIndex={decorative ? undefined : 0}
    >
      <div className="relative rounded-lg overflow-hidden translate-y-16 transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus:translate-y-0">
        <div className="relative h-72">
          {image_url.slice(0, 2).map((src, index) => (
            <DeckImage
              key={src}
              src={src}
              alt={`Deck de ${commander}`}
              eager={eager}
              className={
                index === 0
                  ? "-z-10"
                  : "absolute top-0 left-0 translate-y-8 group-hover:translate-y-20 group-focus:translate-y-20"
              }
            />
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3 pt-6 opacity-0 translate-y-2 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus:opacity-100 group-focus:translate-y-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/90 to-transparent"></div>
          <div className="relative pointer-events-auto">
            <ul className="space-y-1 mb-2">
              <li className="text-white text-xs flex items-center gap-2">
                <Calendar size={16} aria-hidden="true" />
                {formatDate(date)}
              </li>
              <li className="text-white text-sm flex items-center gap-2">
                <User size={16} aria-hidden="true" />
                {player}
              </li>
            </ul>

            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={decorative ? -1 : undefined}
              className="btn btn-primary btn-sm w-full"
            >
              Ver deck
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
