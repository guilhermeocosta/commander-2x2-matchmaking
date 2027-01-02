import { Calendar, MapPin, Trophy, CircleDollarSign } from "lucide-react";

import type { Event } from "@/core/calendar";
import { formatDate } from "@/core/format-date";

type EventCardProps = Event;

export function EventCard({
  title,
  date,
  time,
  location,
  format,
  entryFee,
  description,
}: EventCardProps) {
  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h4 className="card-title sm:my-0">{title}</h4>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Calendar size={16} />
            <span className="text-sm">
              {formatDate(date)} às {time}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={16} />
            <span className="text-sm">{location}</span>
          </div>

          <div className="flex items-center gap-2">
            <Trophy size={16} />
            <span className="text-sm">{format}</span>
          </div>

          <div className="flex items-center gap-2">
            <CircleDollarSign size={16} />
            <span className="text-sm font-semibold">{entryFee}</span>
          </div>
        </div>

        {description && <p className="text-sm text-base-content/70 sm:mb-0">{description}</p>}
      </div>
    </div>
  );
}
