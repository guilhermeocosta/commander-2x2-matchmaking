import Link from "next/link";

import { CardDeck } from "@/components/site/card-deck";
import { PageShell } from "@/components/site/page-shell";
import { decksData } from "@/data";
import { pageMetadata, type PageInfo } from "@/lib/site";

const info: PageInfo = {
  path: "/decks",
  title: "Decks",
  description: "Decks de referência e listagens vencedoras dos torneios de Commander 2x2",
};

export const metadata = pageMetadata(info);

export default function DecksPage() {
  return (
    <PageShell info={info} className="container mx-auto px-4 py-16">
      <div className="prose prose-base lg:prose-lg mx-auto">
        <h1>Decks de Referência</h1>
        <p>
          Decks que se destacaram em campeonatos com pelo menos duas vitórias. Compartilhamos
          estratégias que já provaram sua eficácia no formato.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {decksData.decks.map((deck) => (
            <CardDeck key={deck.id} {...deck} />
          ))}
        </div>

        <section className="mt-16">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body text-center">
              <h2 className="card-title text-primary justify-center">Quer ver seu deck aqui?</h2>
              <p>
                Participe dos nossos eventos e conquiste pelo menos duas vitórias para ter seu deck
                listado na seção de referência!
              </p>
              <div className="card-actions justify-center mt-4">
                <Link href="/eventos" className="btn btn-primary no-underline">
                  Ver Próximos Eventos
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
