import { Crown, Gift, Info } from "lucide-react";
import Link from "next/link";

import { PageShell } from "@/components/site/page-shell";
import { formatDate } from "@/core/format-date";
import { getPastSeasons } from "@/core/leaderboard";
import { championsData, leaderboardData } from "@/data";
import { pageMetadata, type PageInfo } from "@/lib/site";

const info: PageInfo = {
  path: "/campeoes",
  title: "Campeões",
  description:
    "Hall permanente do Commander 2x2: os campeões, o Top 4, os comandantes da final e quem bateu a meta em cada temporada do Hall da Fama.",
  keywords: "Commander 2x2, campeões, hall da fama, final, histórico, Magic: the Gathering",
};

export const metadata = pageMetadata(info);

// Newest season first.
const editions = championsData.editions.toSorted((a, b) => b.finalDate.localeCompare(a.finalDate));
// Seasons that have a final ranking page.
const pastSeasonIds = new Set(getPastSeasons(leaderboardData).map((season) => season.id));

export default function ChampionsPage() {
  return (
    <PageShell info={info} className="container mx-auto px-4 py-16">
      <div className="prose prose-base lg:prose-lg mx-auto">
        <div className="text-center mb-8">
          <h1>Campeões</h1>
          <p className="text-lg text-base-content/80">
            O Hall permanente guarda o resultado de cada temporada do{" "}
            <Link href="/hall-da-fama">Hall da Fama</Link>: os dois campeões, os outros finalistas,
            os comandantes usados na final e quem bateu a meta de participação.
          </p>
        </div>

        {editions.length === 0 ? (
          <div role="status" className="alert alert-info not-prose">
            <Info className="shrink-0 size-6" aria-hidden="true" />
            <span>
              Nenhuma temporada encerrada ainda. A primeira edição, o Hall da Fama 2026, entra aqui
              depois da final.
            </span>
          </div>
        ) : (
          editions.map((edition) => (
            <section key={edition.season} className="mb-12">
              <h2>Hall da Fama {edition.name}</h2>
              <p className="text-sm text-base-content/60">
                Final em {formatDate(edition.finalDate)}
                {pastSeasonIds.has(edition.season) && (
                  <>
                    {" · "}
                    <Link href={`/hall-da-fama/${edition.season}`}>Ranking da temporada</Link>
                  </>
                )}
              </p>

              <div className="not-prose grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {edition.champions.map((champion) => (
                  <div
                    key={champion.name}
                    className="card bg-gradient-to-br from-orange-200 to-orange-100 border-2 border-orange-500 shadow-xl"
                  >
                    <div className="card-body p-4">
                      <div className="flex items-center gap-2 text-orange-800">
                        <Crown size={20} aria-hidden="true" />
                        <span className="text-sm font-semibold">Campeão</span>
                      </div>
                      <h3 className="card-title text-base-content">{champion.name}</h3>
                      <p className="text-sm text-base-content/70">
                        {champion.commanders.join(" + ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {edition.otherFinalists.length > 0 && (
                <>
                  <h3>Também na final</h3>
                  <div className="not-prose overflow-x-auto">
                    <table className="table table-zebra w-full">
                      <thead>
                        <tr className="bg-base-200">
                          <th>Finalista</th>
                          <th>Comandante na final</th>
                        </tr>
                      </thead>
                      <tbody>
                        {edition.otherFinalists.map((finalist) => (
                          <tr key={finalist.name}>
                            <td className="font-medium">{finalist.name}</td>
                            <td>{finalist.commanders.join(" + ")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {edition.goalReached.length > 0 && (
                <p className="flex items-center gap-2">
                  <Gift size={18} className="text-warning shrink-0" aria-hidden="true" />
                  <span>
                    <strong>Bateram a meta:</strong> {edition.goalReached.join(", ")}
                  </span>
                </p>
              )}
            </section>
          ))
        )}
      </div>
    </PageShell>
  );
}
