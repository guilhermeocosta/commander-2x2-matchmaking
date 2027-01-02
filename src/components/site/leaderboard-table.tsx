import type { RankedPlayer } from "@/core/leaderboard";

interface LeaderboardTableProps {
  players: RankedPlayer[];
}

export function LeaderboardTable({ players }: LeaderboardTableProps) {
  return (
    <div className="not-prose overflow-x-auto">
      <table className="table table-zebra w-full">
        <thead>
          <tr className="bg-base-200">
            <th className="text-center w-16">#</th>
            <th>Jogador</th>
            <th className="text-center">Eventos</th>
            <th className="text-center">Vitórias</th>
            <th className="text-center">Empates</th>
            <th className="text-center">Pontos</th>
          </tr>
        </thead>
        <tbody>
          {players.map((player) => (
            <tr key={player.id} className="hover">
              <td className="text-center font-medium">{player.rank}º</td>
              <td className="font-medium">{player.name}</td>
              <td className="text-center">{player.stats.eventsAttended}</td>
              <td className="text-center text-success">{player.stats.wins}</td>
              <td className="text-center text-info">{player.stats.draws}</td>
              <td className="text-center font-bold text-primary">{player.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
