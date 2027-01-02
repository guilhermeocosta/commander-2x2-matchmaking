import Link from "next/link";

import { BannerDiscord } from "@/components/site/banner-discord";
import { Carousel } from "@/components/site/carousel";
import { FeaturedDeckCard } from "@/components/site/featured-deck-card";
import { PageShell } from "@/components/site/page-shell";
import { decksData, eventsData } from "@/data";
import { pageMetadata, PLAY_URL, type PageInfo } from "@/lib/site";
import { getToday } from "@/lib/today";

const info: PageInfo = {
  path: "/",
  title: "Commander 2x2 - Formato competitivo em duplas",
  description:
    "Um novo formato de Commander competitivo em duplas acessível e com uma comunidade crescente de jogadores.",
};

export const metadata = pageMetadata(info);

const decks = decksData.decks
  .filter((deck) => deck.image_url?.length)
  .sort((a, b) => b.date.localeCompare(a.date));

const FEATURED_DECKS_COUNT = 6;

export default async function HomePage() {
  const today = await getToday();
  const todaysEvents = eventsData.events.filter((event) => event.date === today);

  return (
    <PageShell info={info}>
      {todaysEvents.map((event) => (
        <div
          key={event.title}
          className="bg-primary text-primary-content px-4 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-center"
        >
          <p className="font-semibold">
            Hoje tem evento: {event.title}, às {event.time}
          </p>
          <a href={PLAY_URL} className="btn btn-neutral btn-sm">
            Entrar no evento
          </a>
        </div>
      ))}

      <div className="hero bg-base-200">
        <div className="hero-content text-center px-4 py-32">
          <div className="max-w-md">
            <h1 className="text-3xl md:text-4xl font-bold text-primary">
              Faça parte do Commander 2x2
            </h1>
            <p className="py-6 text-base md:text-lg">
              Um novo formato de Commander competitivo em duplas acessível e com uma comunidade
              crescente de jogadores.
            </p>
            <Link href="/regras" className="btn btn-primary btn-lg w-full md:w-auto">
              Conheça as Regras
            </Link>
          </div>
        </div>
      </div>

      <div className="pt-8">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-4">Decks em destaque</h2>

          <p>
            Inspire-se nos decks que melhor performaram em eventos anteriores. Participe e veja seus
            decks aqui!
          </p>
        </div>

        {decks.length > 0 ? (
          <Carousel>
            {decks.map((deck, index) => (
              <FeaturedDeckCard key={deck.id} {...deck} eager={index < FEATURED_DECKS_COUNT} />
            ))}

            {/* Second copy makes the CSS scroll loop seamless; hidden from AT. */}
            {decks.map((deck) => (
              <FeaturedDeckCard key={`${deck.id}-copy`} {...deck} decorative />
            ))}
          </Carousel>
        ) : (
          <div className="container mx-auto text-center py-8">
            <p className="text-base-content/70">Nenhum deck com imagem disponível no momento.</p>
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-primary">Formato Único</h2>
              <p>Experiência competitiva de Commander em duplas com regras balanceadas.</p>
            </div>
          </div>

          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-primary">Acessível</h2>
              <p>Estratégias diversas são capazes de fazer ótimos resultados.</p>
            </div>
          </div>

          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-primary">Comunidade</h2>
              <p>Eventos mensais e ambiente acolhedor para jogadores de todos os níveis.</p>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <Link href="/eventos" className="btn btn-primary">
            Veja os próximos eventos
          </Link>
        </div>

        <BannerDiscord className="mt-8" />
      </div>
    </PageShell>
  );
}
