import { Info } from "lucide-react";

import { EventCard } from "@/components/site/event-card";
import { PageShell } from "@/components/site/page-shell";
import { splitEvents } from "@/core/calendar";
import { eventsData } from "@/data";
import { pageMetadata, type PageInfo } from "@/lib/site";
import { getToday } from "@/lib/today";

const info: PageInfo = {
  path: "/eventos",
  title: "Eventos",
  description:
    "Calendário de torneios e eventos de Commander 2x2. Participe dos torneios competitivos em duplas e conheça a comunidade.",
  keywords: "Commander 2x2, eventos, torneios, competitivo, duplas, Magic: the Gathering, EDH",
};

export const metadata = pageMetadata(info);

export default async function CalendarPage() {
  const { upcoming: upcomingEvents, past: pastEvents } = splitEvents(
    eventsData.events,
    await getToday()
  );

  return (
    <PageShell info={info} className="container mx-auto px-4 py-16">
      <div className="prose prose-base lg:prose-lg mx-auto">
        <h1>Eventos</h1>

        <p>
          Participe dos torneios de Commander 2x2! Realizamos eventos mensais para testar o formato
          e conhecer novos jogadores.
        </p>

        <section className="mb-12">
          <h2>Próximos Eventos</h2>

          {upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingEvents.map((event) => (
                <EventCard key={`${event.date} ${event.title}`} {...event} />
              ))}
            </div>
          ) : (
            <div className="alert alert-info">
              <Info className="shrink-0 size-6" aria-hidden="true" />
              <span>Nenhum evento agendado no momento. Fique de olho para novidades!</span>
            </div>
          )}
        </section>

        {pastEvents.length > 0 && (
          <section>
            <h2>Eventos Anteriores</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pastEvents.map((event) => (
                <EventCard key={`${event.date} ${event.title}`} {...event} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-16">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body text-center">
              <h2 className="card-title text-primary justify-center">Quer organizar um evento?</h2>
              <p>
                Entre em contato conosco para trazer um torneio de Commander 2x2 para sua cidade!
              </p>

              <div className="card-actions justify-center mt-4">
                <a href="mailto:admin@commander2x2.org" className="btn btn-primary no-underline">
                  Propor Evento
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
