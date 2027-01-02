"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import {
  applyEventToLeaderboard,
  decklistsToCollect,
  eventResults,
  formatLeaderboard,
  NoSeasonError,
  type NewPlayer,
  type TargetSeason,
} from "@/core/export";
// The file as written, not the parsed `leaderboardData`: parsing reorders the fields, and the export
// must only change what the event changed. applyEventToLeaderboard() validates it.
import leaderboardFile from "@/data/leaderboard.json";
import { getEventByCode, getRoundRecords, listEventPlayers } from "@/db/queries";
import { isAdmin, LOGIN_PATH } from "@/lib/auth";
import { GENERIC_ERROR } from "@/lib/players";

export interface ExportDecklist {
  name: string;
  wins: number;
  draws: number;
  losses: number;
}

export interface ExportData {
  /** The new `leaderboard.json`, formatted like the site's Prettier. */
  json: string;
  /** `updatedAt` of the ranking this starts from, as YYYY-MM-DD. */
  sourceUpdatedAt: string;
  season: TargetSeason;
  updatedCount: number;
  newPlayers: NewPlayer[];
  decklists: ExportDecklist[];
}

/** State of the export form; `error` is pt-BR copy. */
export interface ExportState {
  error?: string;
  data?: ExportData;
}

const codeSchema = z.object({ code: z.string().max(10) });

const NOT_FINISHED = "A exportação fica disponível quando o evento for encerrado.";
const NO_SEASON =
  "A data deste evento precisa cair em exatamente uma temporada do leaderboard.json. Confira as datas das temporadas. Nada foi gerado.";

/** Builds the updated season file from the finished event. Reads only; writes nothing. */
export async function exportLeaderboardAction(
  _prev: ExportState,
  formData: FormData
): Promise<ExportState> {
  if (!(await isAdmin())) redirect(LOGIN_PATH);
  const parsed = codeSchema.safeParse({ code: formData.get("code") });
  if (!parsed.success) return { error: "Evento não encontrado." };
  const event = await getEventByCode(parsed.data.code);
  if (!event) return { error: "Evento não encontrado." };
  if (event.status !== "finished") return { error: NOT_FINISHED };

  const [players, rounds] = await Promise.all([
    listEventPlayers(event.id),
    getRoundRecords(event.id),
  ]);
  const results = eventResults(players, rounds, event.rounds);

  let exported: ReturnType<typeof applyEventToLeaderboard>;
  try {
    exported = applyEventToLeaderboard(leaderboardFile, results, event.date);
  } catch (error) {
    if (error instanceof NoSeasonError) return { error: NO_SEASON };
    return { error: GENERIC_ERROR };
  }

  return {
    data: {
      json: formatLeaderboard(exported.leaderboard),
      sourceUpdatedAt: leaderboardFile.updatedAt,
      season: exported.season,
      updatedCount: results.length - exported.newPlayers.length,
      newPlayers: exported.newPlayers,
      decklists: decklistsToCollect(results).map(({ name, wins, draws, losses }) => ({
        name,
        wins,
        draws,
        losses,
      })),
    },
  };
}
