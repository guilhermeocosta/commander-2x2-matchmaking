import { Info } from "lucide-react";

import { PageShell } from "@/components/site/page-shell";
import { formatDate } from "@/core/format-date";
import { banlistData } from "@/data";
import { pageMetadata, type PageInfo } from "@/lib/site";

const info: PageInfo = {
  path: "/banlist",
  title: "Lista de banimentos",
  description: "Lista de cartas banidas e em observação no formato Commander 2x2",
};

export const metadata = pageMetadata(info);

const { entries, watchlist, sources, updatedAt } = banlistData;

export default function BanlistPage() {
  return (
    <PageShell info={info} className="container mx-auto px-4 py-16">
      <div className="prose prose-base lg:prose-lg mx-auto">
        <h1>Lista de banimentos</h1>

        <div className="alert alert-neutral mb-4">
          <Info className="shrink-0 size-6" aria-hidden="true" />
          <span>Última atualização em {formatDate(updatedAt)}</span>
        </div>

        <section className="mb-12 prose">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Descrição</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((source) => (
                  <tr key={source.name}>
                    <td>
                      <a
                        href={source.url}
                        target={source.url.startsWith("#") ? "_self" : "_blank"}
                        rel="noopener noreferrer"
                        className="link"
                      >
                        {source.name}
                      </a>
                    </td>
                    <td>{source.note || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-12 prose" id="2x2-banlist">
          <h2>Lista própria de banimentos</h2>
          <p>
            Como o formato é bem diferente de variantes tradicionais (mesmo de multiplayer), algumas
            cartas acabam por deturpar o metagame ao redor delas, portanto alguns banimentos
            específicos se fazem necessários.
          </p>
          <p>As seguintes cartas são banidas:</p>

          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>Card</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.card}>
                    <td className="font-semibold">
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link"
                      >
                        {entry.card}
                      </a>
                    </td>
                    <td>
                      {entry.status === "banned-as-commander" ? (
                        <span className="badge badge-warning">Banida como Comandante</span>
                      ) : (
                        <span className="badge badge-error">Banida</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-12 prose" id="watchlist">
          <h2>Watchlist</h2>
          <p>
            A <em>watchlist</em> serve para indicar cartas que estão no nosso radar para um possível
            banimento futuro, mas que ainda não demonstraram impacto suficiente para prejudicar a
            saúde do formato. Sempre que possível cartas que forem cotadas para serem banidas serão
            inicialmente inseridas aqui, evitando grandes mudanças repentinas no formato.
          </p>

          <p>
            As seguintes cartas integram a <em>watchlist</em> atualmente:
          </p>

          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>Card</th>
                  <th>Racional</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((card) => (
                  <tr key={card.card}>
                    <td className="font-semibold">
                      <a href={card.url} target="_blank" rel="noopener noreferrer" className="link">
                        {card.card}
                      </a>
                    </td>
                    <td className="text-sm">{card.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
