import { PiggyBank } from "lucide-react";

import { formatCurrency } from "@/core/format-currency";
import { POT_SHARES } from "@/core/leaderboard";

interface PrizePoolProps {
  pot: number;
  entries: number;
  potPerEntry: number;
}

const split = [
  { label: "Cada campeão (2)", share: POT_SHARES.champion },
  { label: "Cada outro finalista (2)", share: POT_SHARES.finalist },
  { label: "Brindes da meta e sorteio", share: POT_SHARES.prizes },
];

export function PrizePool({ pot, entries, potPerEntry }: PrizePoolProps) {
  return (
    <div className="not-prose">
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body">
          <h3 className="card-title text-base-content gap-2">
            <PiggyBank size={24} className="text-primary" />
            Pote do semestre
          </h3>

          <p className="text-base-content/80">
            A loja separa {formatCurrency(potPerEntry)} de cada inscrição para o pote, que vira
            premiação no dia da final: crédito na loja ou produtos comprados como prêmio.
          </p>

          <div className="stats bg-base-100 shadow my-4">
            <div className="stat place-items-center">
              <div className="stat-title">Acumulado até agora</div>
              <div className="stat-value">{formatCurrency(pot)}</div>
              <div className="stat-desc">
                {`${entries} ${entries === 1 ? "inscrição" : "inscrições"} no semestre`}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table bg-base-100 rounded-lg">
              <thead>
                <tr>
                  <th>Quem</th>
                  <th className="text-center">Parte do pote</th>
                  <th className="text-right">Valor hoje</th>
                </tr>
              </thead>
              <tbody>
                {split.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td className="text-center">{row.share}%</td>
                    <td className="text-right font-medium">
                      {formatCurrency((pot * row.share) / 100)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
