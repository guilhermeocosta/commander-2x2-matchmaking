# CONTEXT.md: ubiquitous language

The shared vocabulary of Commander 2x2: the words players use, the pt-BR words in the UI, and the names in the code. When you name something in code, use the **In code** column. When you write UI copy, use the **UI (pt-BR)** column.

The format's source of truth is [`src/content/regras/index.md`](src/content/regras/index.md), shown on `/regras`. The rules this app enforces are in [docs/rules.md](docs/rules.md).

## Watch out: "partner" means two things

- **Partner (the keyword)** is a Magic ability. It has nothing to do with pairing.
- **Your teammate** is your **dupla**. Never call a teammate a "partner" in code or copy: use `teammate` / `team` in English identifiers and _dupla_ in pt-BR.

## The format

| UI (pt-BR)                 | English           | In code                         | Meaning                                                                               |
| -------------------------- | ----------------- | ------------------------------- | ------------------------------------------------------------------------------------- |
| Dupla                      | Team              | `team: "A" \| "B"`              | Two players on the same side for one round. Teams are re-drawn every round.           |
| Aliado                     | Teammate          | `teammate`                      | Your teammate this round.                                                             |
| Oponente                   | Opponent          | `opponent`                      | Each player on the other team.                                                        |
| Mesa                       | Table             | `Table`                         | Four players, two teams, teammates in opposite corners. Turn order A1 – B1 – A2 – B2. |
| Assento                    | Seat              | `Seat` (`team`, `position`)     | A player's place at a table: A1, A2, B1 or B2.                                        |
| Mesa 1x1                   | 1v1 table         | `kind: "1v1"`                   | Used when the player count leaves 2 or 3 extra players. Best of 3, 20 life.           |
| Bye                        | Bye               | `kind: "bye"`                   | A player who sits out a round. Scores as a win.                                       |
| Rodada                     | Round             | `Round`                         | One game per table, 50 minutes plus extra turns.                                      |
| Turnos extras              | Extra turns       | `overtime`                      | After time: current turn + 3 (2v2) or + 5 (1v1).                                      |
| Vitória / Empate / Derrota | Win / Draw / Loss | `outcome: "A" \| "B" \| "draw"` | A table's result, per team. Each player gets their team's result.                     |

## Events

| UI (pt-BR)          | English      | In code             | Meaning                                                                                   |
| ------------------- | ------------ | ------------------- | ----------------------------------------------------------------------------------------- |
| Evento              | Event        | `Event`             | One tournament day: 3 rounds by default.                                                  |
| Código do evento    | Event code   | `code`              | Short code players type or scan to join (4 characters).                                   |
| Jogador (no evento) | Event player | `EventPlayer`       | A person at one event, identified by a device token. No account needed.                   |
| Desistência         | Drop         | `droppedAfterRound` | The player leaves the event and is not paired again.                                      |
| Entrada atrasada    | Late join    | `joinedRound`       | A player who joins after round 1 enters the next round that hasn't been paired yet.       |
| Classificação       | Standings    | `standings`         | Event ranking: points, then opponents' match-win %, then a seeded random draw.            |
| Admin               | Admin        | `isAdmin()`         | The organizer. Creates events, publishes pairings, controls the timer, overrides results. |
| Telão               | Display      | `/e/[code]/display` | The projector page with pairings and timer.                                               |

## Decks

Decks come from `src/data/decks.json` and are validated by `DeckSchema` in [`src/core/deck.ts`](src/core/deck.ts).

| Term (pt-BR)      | English        | In code                | Meaning                                                                                                                     |
| ----------------- | -------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Deck / decklist   | Deck           | `Deck`                 | A list that did well at an event. **Only decks with at least two wins are published.**                                      |
| Comandante        | Commander      | `commanders: string[]` | The card name(s) in the command zone. An array because of pairs (Partner with, Background, etc.).                           |
| Identidade de cor | Color identity | `colors: Colors[]`     | `W` white, `U` blue, `B` black, `R` red, `G` green, `C` colorless.                                                          |
| Campanha          | Record         | `record`               | `"wins-losses-draws"`, e.g. `"2-1-0"`. Events have 3 rounds, so `"3-0-0"` is undefeated.                                    |
| Plataforma        | Platform       | `platform`             | Where the list is hosted. Currently always `archidekt`.                                                                     |
| Evento (do deck)  | Event label    | `event`                | `"YYYY-MM-DD — <Venue>"`, e.g. `"2026-08-15 — medieval"`.                                                                   |
| —                 | Deck id        | `id`                   | Unique kebab-case: `evt-YYYY-MM-DD-<player>-<deck>`.                                                                        |
| Imagem            | Card image     | `image_url?: string[]` | Scryfall image URL(s) (`cards.scryfall.io/normal/...`). Decks with an image appear in the home page showcase, newest first. |

## Banlist

Banlist data lives in `src/data/banlist.json` and is rendered by `src/app/(site)/banlist/page.tsx`.

| Term (pt-BR)           | English             | In code                         | Meaning                                                                                                                                                        |
| ---------------------- | ------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fontes                 | Sources             | `sources[]`                     | The lists the format inherits: the official Commander banlist, the Reserved List, Game Changers, generic Partner, plus the format's own list (`#2x2-banlist`). |
| Game Changers          | Game Changers       | —                               | Wizards of the Coast's official list of high-impact Commander cards. All of them are banned here.                                                              |
| Reserved List          | Reserved List       | —                               | Wizards' no-reprint list. Banned here to keep the format accessible.                                                                                           |
| Partner genérico       | Generic Partner     | —                               | Plain "Partner" is banned from the command zone. "Partner with", "Friends forever", "Doctor's companion" and "Choose a Background" are allowed.                |
| Lista própria          | Format banlist      | `entries[]`                     | Cards banned specifically by Commander 2x2.                                                                                                                    |
| Banido                 | Banned              | `status: "banned"`              | The card can't be in the deck at all.                                                                                                                          |
| Banido como comandante | Banned as commander | `status: "banned-as-commander"` | The card can be in the 99 but not in the command zone.                                                                                                         |
| Watchlist              | Watchlist           | `watchlist[]` (with `reason`)   | Cards being monitored for a possible future ban.                                                                                                               |
| Data de vigência       | Effective date      | `effectiveDate`                 | When a ban or watchlist entry took effect.                                                                                                                     |

## Ranking (Hall da Fama)

Ranking data lives in `src/data/leaderboard.json`, one entry per season. The event app reads it for the list of players (`rosterId` is the player's `id`) and exports an updated copy after the event; until the domain switches, both use the copy in the old site repo. The logic is in [`src/core/leaderboard.ts`](src/core/leaderboard.ts). Why seasons are stored this way: [ADR 0004](docs/adr/0004-semester-seasons-for-the-hall-da-fama.md).

| Term (pt-BR)               | English            | In code                                       | Meaning                                                                                                                                                                                                                                                                 |
| -------------------------- | ------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hall da Fama               | Hall of Fame       | `/hall-da-fama`, `LeaderboardData`            | The ranking of the current season.                                                                                                                                                                                                                                      |
| Temporada                  | Season             | `seasons[]` (`Season`), `currentSeason`       | From 2027, a semester: January to June (`2027-1`) or July to December (`2027-2`), 6 events each. 2026 was one annual season (`2026`). The ranking starts from zero each season. There is no annual title.                                                               |
| Semestre                   | Semester           | `Season.id` ending in `-1` / `-2`             | A season from 2027 on.                                                                                                                                                                                                                                                  |
| Jogador                    | Player             | `Player` (`id`, `name`, `avatar`)             | `id` is kebab-case (`guilherme-costa`), unique within a season. `avatar` is a URL or `null`.                                                                                                                                                                            |
| Participação               | Attendance         | `stats.eventsAttended`                        | **+1 point** per event attended.                                                                                                                                                                                                                                        |
| Vitória / Empate / Derrota | Win / Draw / Loss  | `stats.wins` / `draws` / `losses`             | Counted **per round actually played**, not per event. Rounds missed by joining late are not losses. **+3** per win, **+1** per draw, 0 per loss.                                                                                                                        |
| Pontuação                  | Score              | `calculateScore()`                            | `eventsAttended × 1 + wins × 3 + draws × 1`.                                                                                                                                                                                                                            |
| Desempate                  | Tie-breakers       | `rankPlayers()`, `tiebreakRoll`               | Score, then events attended, then win rate (wins ÷ matches), then a dice roll stored in `tiebreakRoll` (all descending). The site only publishes the first three. Players still tied share the same rank.                                                               |
| Classificados / Top 4      | Qualified players  | first 4 of `rankPlayers()`                    | The ranking only decides who qualifies for the season final. A qualifier who is absent is replaced by the next player present in the ranking.                                                                                                                           |
| Final                      | Final              | event with `hallFinal: true` in `events.json` | At the last event of the season (June and December), right after its 3 rounds, which still score. 3 matches covering every team pairing of the Top 4.                                                                                                                   |
| Campeões                   | Champions          | `champions` in `champions.json`               | The two players with most wins in the final; ties in wins go by ranking. The final has no 1st to 4th placing. Not the ranking leader.                                                                                                                                   |
| Pote                       | Prize pool         | `potPerEntry`, `calculatePot()`, `POT_SHARES` | R$ 5 of each entry fee, turned into prizes at the final: store credit or items bought as prizes. Derived: entries (sum of `eventsAttended`) × `potPerEntry`. Split 25% to each champion, 10% to each of the other two finalists, 30% to the goal prizes and the raffle. |
| Meta                       | Participation goal | `goalEvents`                                  | Attending **4 of the 6 events** in the semester earns a guaranteed prize, whatever the results, paid from the 30%. Finalists get it too.                                                                                                                                |
| Sorteio                    | Raffle             | —                                             | At the final, players outside the Top 4 who didn't reach the goal get 1 ticket per event attended (the attendance point); wins and draws add none. The prize is what's left of the 30%. Only players present can win; otherwise it's drawn again.                       |
| Hall permanente            | Champions record   | `/campeoes`, `champions.json` (`Edition`)     | Per closed season: the champions, the other finalists, everyone's commanders, and who reached the goal.                                                                                                                                                                 |
| Pódio                      | Podium             | `LeaderboardPodium`                           | Ranks 1–4, shown with Magic rarity icons: Mythic, Rare, Uncommon, Common.                                                                                                                                                                                               |

## Site content

| Term (pt-BR)         | English | In code                                                                                               | Meaning                                                                                         |
| -------------------- | ------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Regras               | Rules   | `src/content/regras/index.md`                                                                         | The full format rules, rendered on `/regras`.                                                   |
| Perguntas frequentes | FAQ     | `faqItems` in `src/app/(site)/faq/page.tsx`, `hallFaqItems` in `src/app/(site)/hall-da-fama/page.tsx` | Question and answer pairs, hardcoded in the page. Hall da Fama questions live on the Hall page. |

The public routes are listed in [docs/architecture.md](docs/architecture.md#routes), and the menu in [`src/components/site/navigation.tsx`](src/components/site/navigation.tsx).
