import { Trophy, Calendar, Equal } from "lucide-react";
import Image from "next/image";

import commonImg from "@/assets/common.png";
import mythicImg from "@/assets/mythic.png";
import rareImg from "@/assets/rare.png";
import uncommonImg from "@/assets/uncommon.png";
import type { RankedPlayer } from "@/core/leaderboard";

interface LeaderboardPodiumProps {
  players: RankedPlayer[];
}

// Indexed by rank - 1.
const rankStyles = [
  {
    bg: "bg-gradient-to-br from-orange-200 to-orange-100",
    border: "border-orange-500",
    badge: "bg-orange-500 text-white",
    label: "Mythic",
    image: mythicImg,
  },
  {
    bg: "bg-gradient-to-br from-yellow-200 to-yellow-100",
    border: "border-yellow-500",
    badge: "bg-yellow-500 text-black",
    label: "Rare",
    image: rareImg,
  },
  {
    bg: "bg-gradient-to-br from-slate-300 to-slate-200",
    border: "border-slate-400",
    badge: "bg-slate-400 text-white",
    label: "Uncommon",
    image: uncommonImg,
  },
  {
    bg: "bg-gradient-to-br from-neutral-200 to-neutral-100",
    border: "border-neutral-300",
    badge: "bg-neutral-800 text-white",
    label: "Common",
    image: commonImg,
  },
];

const statRows = [
  { key: "eventsAttended", icon: Calendar, one: "evento", many: "eventos" },
  { key: "wins", icon: Trophy, one: "vitória", many: "vitórias" },
  { key: "draws", icon: Equal, one: "empate", many: "empates" },
] as const;

export function LeaderboardPodium({ players }: LeaderboardPodiumProps) {
  return (
    <div className="not-prose">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {players.map((player) => {
          const style = rankStyles[player.rank - 1];
          return (
            <div
              key={player.id}
              className={[
                `card border-2 shadow-xl transition-transform hover:scale-105`,
                style.bg,
                style.border,
              ].join(" ")}
            >
              <div className="card-body p-4">
                <div className="flex items-center justify-between mb-2">
                  <Image src={style.image} alt={style.label} className="size-6 object-contain" />
                  <div className={[`badge badge-lg font-bold`, style.badge].join(" ")}>
                    {player.rank}º
                  </div>
                </div>

                <h3 className="card-title text-base text-base-content line-clamp-1">
                  {player.name}
                </h3>

                <div className="divider my-1" />

                <div className="text-sm flex md:flex-col gap-2 justify-around">
                  {statRows.map((stat) => {
                    const count = player.stats[stat.key];
                    return (
                      <div key={stat.key} className="flex items-center gap-2">
                        <stat.icon size={14} />
                        <span>
                          {count} {count === 1 ? stat.one : stat.many}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 pt-3 border-t border-base-300">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-base-content/70 leading-none">
                      Total
                    </span>
                    <span className="text-xl sm:text-2xl font-bold text-primary leading-none">
                      {player.score} pts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center mt-8 hidden md:block">
        <div className="badge badge-outline badge-primary">
          <Trophy size={16} />
          Classificados para a final do Hall da Fama
        </div>
      </div>
    </div>
  );
}
