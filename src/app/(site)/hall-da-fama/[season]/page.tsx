import { Crown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LeaderboardPodium } from "@/components/site/leaderboard-podium";
import { LeaderboardTable } from "@/components/site/leaderboard-table";
import { PageShell } from "@/components/site/page-shell";
import { formatDate } from "@/core/format-date";
import { getPastSeasons, rankPlayers, type Season } from "@/core/leaderboard";
import { championsData, leaderboardData } from "@/data";
import { pageMetadata, type PageInfo } from "@/lib/site";

// The final ranking of a past season, kept as history (e.g. /hall-da-fama/2026).

type Props = PageProps<"/hall-da-fama/[season]">;

const pastSeasons = getPastSeasons(leaderboardData);

export function generateStaticParams() {
  return pastSeasons.map((season) => ({ season: season.id }));
}

async function findSeason(params: Props["params"]): Promise<Season> {
  const { season: id } = await params;
  return pastSeasons.find((season) => season.id === id) ?? notFound();
}

const seasonInfo = (season: Season): PageInfo => ({
  path: `/hall-da-fama/${season.id}`,
  title: `Hall da Fama ${season.name}`,
  description: `Ranking final da temporada ${season.name} do Hall da Fama de Commander 2x2.`,
  keywords: "Commander 2x2, ranking, hall da fama, histórico, temporada, Magic: the Gathering",
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(seasonInfo(await findSeason(params)));
}

export default async function SeasonPage({ params }: Props) {
  const season = await findSeason(params);
  const edition = championsData.editions.find((entry) => entry.season === season.id);
  const rankedPlayers = rankPlayers(season.players);
  const podium = rankedPlayers.slice(0, 4);
  const rest = rankedPlayers.slice(4);

  return (
    <PageShell info={seasonInfo(season)} className="container mx-auto px-4 py-16">
      <div className="prose prose-base lg:prose-lg mx-auto">
        <div className="text-center mb-8">
          <h1 style={{ marginBottom: 0 }}>Hall da Fama {season.name}</h1>
          <p className="text-sm text-base-content/60">
            Temporada encerrada, de {formatDate(season.startDate)} a {formatDate(season.endDate)}
          </p>
          <p>
            <Link href="/hall-da-fama">Ver a temporada atual</Link>
          </p>
        </div>

        {edition && (
          <div className="alert not-prose mb-12">
            <Crown className="shrink-0 size-6 text-primary" aria-hidden="true" />
            <span>
              <strong>Campeões:</strong>{" "}
              {edition.champions.map((champion) => champion.name).join(" e ")}.{" "}
              <Link href="/campeoes" className="link">
                Ver a final
              </Link>
            </span>
          </div>
        )}

        <section className="mb-12">
          <h2>Top 4 do ranking</h2>
          <LeaderboardPodium players={podium} />
        </section>

        {rest.length > 0 && (
          <section>
            <h2>Ranking Completo</h2>
            <LeaderboardTable players={rest} />
          </section>
        )}
      </div>
    </PageShell>
  );
}
