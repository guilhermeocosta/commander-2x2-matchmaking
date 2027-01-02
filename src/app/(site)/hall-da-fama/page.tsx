import { Info } from "lucide-react";
import Link from "next/link";

import { AccordionFAQ } from "@/components/site/accordion-faq";
import { EventCard } from "@/components/site/event-card";
import { LeaderboardPodium } from "@/components/site/leaderboard-podium";
import { LeaderboardTable } from "@/components/site/leaderboard-table";
import { PageShell } from "@/components/site/page-shell";
import { PrizePool } from "@/components/site/prize-pool";
import { ScoringExplanation } from "@/components/site/scoring-explanation";
import { findSeasonFinal, splitEvents } from "@/core/calendar";
import { formatCurrency } from "@/core/format-currency";
import { formatDate } from "@/core/format-date";
import {
  calculatePot,
  countEntries,
  getPastSeasons,
  POT_SHARES,
  rankPlayers,
} from "@/core/leaderboard";
import { currentSeason, eventsData, leaderboardData } from "@/data";
import { pageMetadata, type PageInfo } from "@/lib/site";
import { getToday } from "@/lib/today";

const info: PageInfo = {
  path: "/hall-da-fama",
  title: "Hall da Fama",
  description:
    "Ranking semestral dos jogadores de Commander 2x2. Acompanhe a pontuação, o pote e quem está classificado para a final do Hall da Fama.",
  keywords:
    "Commander 2x2, ranking, hall da fama, leaderboard, pontuação, torneio, Magic: the Gathering",
};

export const metadata = pageMetadata(info);

const seasonFinal = findSeasonFinal(eventsData.events, currentSeason);
const pot = calculatePot(currentSeason);

// The top 4 qualify for the season final and get the podium.
const rankedPlayers = rankPlayers(currentSeason.players);
const podium = rankedPlayers.slice(0, 4);
const rest = rankedPlayers.slice(4);
// An unresolved tie for the 4th spot means the last qualifier isn't decided yet.
const tiedAtCutoff = rest.length > 0 && podium[3].rank === rest[0].rank;

const hallFaqItems = [
  {
    question: "Como funciona a pontuação do Hall da Fama?",
    answer:
      "Cada evento soma pontos no ranking da temporada: +1 por participar, +3 por vitória, +1 por empate e 0 por derrota. Vitórias, empates e derrotas contam por rodada, não por evento: um dia com 2 vitórias e 1 derrota vale 1 + 6 = 7 pontos.",
  },
  {
    question: "Quais eventos contam para o Hall da Fama?",
    answer:
      "Todos os eventos de Commander 2x2 da temporada contam, inclusive os de Pre-Cons. Evento é evento: um Pre-Cons vale o mesmo que um Regular.",
  },
  {
    question: "Como funcionam as temporadas?",
    answer:
      "A partir de 2027, cada semestre é uma temporada independente: o 1º semestre vai de janeiro a junho e o 2º de julho a dezembro, com 6 eventos cada. O ranking começa do zero em cada semestre, e cada um tem sua própria final, seus campeões, seu pote e sua meta. Não existe título anual.",
  },
  {
    question: "Como funciona o desempate no ranking?",
    answer:
      "Quem tem mais pontos fica na frente. Se empatar, fica na frente quem foi a mais eventos. Se ainda empatar, vale o aproveitamento (vitórias divididas por partidas jogadas).",
  },
  {
    question: "Quando e como é a final?",
    answer:
      "A final acontece no último evento do semestre (em junho e em dezembro), logo depois das 3 rodadas, que pontuam normalmente. Os 4 primeiros do ranking jogam 3 partidas que cobrem todas as combinações de duplas, então cada finalista joga uma vez ao lado de cada um dos outros.",
  },
  {
    question: "Quem é o campeão?",
    answer:
      "Os campeões são os dois finalistas com mais vitórias na final, não quem termina em 1º no ranking: o ranking só define quem se classifica. Empates em vitórias na final são decididos pela posição no ranking.",
  },
  {
    question: "E se um classificado faltar à final?",
    answer:
      "Só joga a final quem estiver no Top 4 e presente ao fim das rodadas do dia. A vaga de quem faltar passa para o próximo jogador presente no ranking.",
  },
  // Pot, goal and raffle questions only apply to seasons that have those rules (from 2027).
  ...(currentSeason.potPerEntry !== undefined && currentSeason.goalEvents !== undefined
    ? [
        {
          question: "Como funciona o pote?",
          answer: `A loja separa ${formatCurrency(currentSeason.potPerEntry)} de cada inscrição nos eventos do semestre para o pote. O valor acumulado aparece nesta página e vira premiação no dia da final, em crédito na loja ou em produtos comprados como prêmio.`,
        },
        {
          question: "Como o pote é dividido?",
          answer: `${POT_SHARES.champion}% para cada um dos dois campeões, ${POT_SHARES.finalist}% para cada um dos outros dois finalistas e ${POT_SHARES.prizes}% para os brindes da meta e o sorteio.`,
        },
        {
          question: "O que é a meta de participação?",
          answer: `Quem participar de pelo menos ${currentSeason.goalEvents} dos 6 eventos do semestre ganha um brinde garantido, independentemente dos resultados. Vale também para os finalistas. Os brindes são pagos pelos ${POT_SHARES.prizes}% do pote.`,
        },
        {
          question: "Como funciona o sorteio?",
          answer: `No dia da final, quem não bateu a meta e não está no Top 4 concorre a um sorteio com 1 bilhete por evento de que participou no semestre. Vitórias e empates não dão bilhetes extras. O prêmio é o que sobrar dos ${POT_SHARES.prizes}% depois dos brindes da meta. Só leva quem estiver presente; se o sorteado não estiver, sorteia-se de novo.`,
        },
      ]
    : []),
  {
    question: "Onde vejo os campeões das temporadas passadas?",
    answer:
      "Na página Campeões, que guarda os campeões, os outros finalistas, quem bateu a meta e os comandantes usados na final de cada temporada. O ranking final de cada temporada também continua no site.",
  },
];

const pastSeasons = getPastSeasons(leaderboardData);

export default async function HallPage() {
  const nextEvent = splitEvents(eventsData.events, await getToday()).upcoming[0];

  return (
    <PageShell info={info} className="container mx-auto px-4 py-16">
      <div className="prose prose-base lg:prose-lg mx-auto">
        <div className="text-center mb-8">
          <h1 style={{ marginBottom: 0 }}>Hall da Fama {currentSeason.name}</h1>
          <p className="text-sm text-base-content/60">
            Temporada de {formatDate(currentSeason.startDate)} a {formatDate(currentSeason.endDate)}
            {" · "}Última atualização em {formatDate(leaderboardData.updatedAt)}
          </p>

          <p className="text-lg text-base-content/80">
            O ranking define quem se classifica: os <strong>Top 4</strong> jogam a final no último
            evento da temporada, e os campeões são os dois que mais vencem na final. Veja as{" "}
            <a href="#perguntas-frequentes">perguntas frequentes</a>.
          </p>

          <p className="badge badge-lg badge-primary badge-outline border-primary text-base-content not-prose">
            {seasonFinal
              ? `Final: ${formatDate(seasonFinal.date)}, depois das 3 rodadas`
              : "Final: data a definir"}
          </p>
        </div>

        {podium.length > 0 ? (
          <section className="mb-12">
            <h2>Classificados</h2>
            <LeaderboardPodium players={podium} />
            {tiedAtCutoff && (
              <div role="alert" className="alert alert-warning not-prose mt-6">
                A 4ª vaga está empatada em pontos, eventos e aproveitamento.
              </div>
            )}
          </section>
        ) : (
          <div role="status" className="alert alert-info not-prose mb-12">
            <Info className="shrink-0 size-6" aria-hidden="true" />
            <span>
              O ranking começa do zero a cada temporada. Os pontos aparecem aqui depois do primeiro
              evento.
            </span>
          </div>
        )}

        {rest.length > 0 && (
          <section className="mb-12">
            <h2>Ranking Completo</h2>
            <LeaderboardTable players={rest} />
          </section>
        )}

        {nextEvent && (
          <section className="mb-12">
            <h2>Próximo Evento</h2>
            <p>Participe do próximo evento para acumular pontos e subir no ranking!</p>

            <EventCard {...nextEvent} />

            <div className="mt-4 text-center">
              <Link href="/eventos" className="btn btn-primary no-underline">
                Ver Todos os Eventos
              </Link>
            </div>
          </section>
        )}

        <section>
          <h2>Sistema de Pontuação</h2>
          <ScoringExplanation goalEvents={currentSeason.goalEvents} />
        </section>

        {pot !== undefined && currentSeason.potPerEntry !== undefined && (
          <section className="mt-12">
            <h2>Pote e Premiação</h2>
            <PrizePool
              pot={pot}
              entries={countEntries(currentSeason.players)}
              potPerEntry={currentSeason.potPerEntry}
            />
          </section>
        )}

        {pastSeasons.length > 0 && (
          <section className="mt-12">
            <h2>Temporadas anteriores</h2>
            <ul>
              {pastSeasons.map((season) => (
                <li key={season.id}>
                  <Link href={`/hall-da-fama/${season.id}`}>Ranking final de {season.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="perguntas-frequentes" className="mt-12">
          <h2>Perguntas Frequentes</h2>
          <AccordionFAQ name="hall-da-fama" items={hallFaqItems} />
        </section>

        <section className="mt-12">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body text-center">
              <h3 className="card-title text-primary justify-center">Quer entrar no ranking?</h3>
              <p>
                Participe dos nossos eventos mensais e comece a acumular pontos! Cada participação
                conta, e cada vitória te aproxima do Top 4.
              </p>
              <div className="card-actions justify-center mt-4">
                <Link href="/eventos" className="btn btn-primary no-underline">
                  Participar de um Evento
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
