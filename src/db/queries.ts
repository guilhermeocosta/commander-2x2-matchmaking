import "server-only";

import { randomInt, randomUUID } from "node:crypto";

import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gt,
  inArray,
  isNull,
  ne,
  sql,
  type SQL,
} from "drizzle-orm";
import { z } from "zod";

import { generateEventCode } from "../core/event-code.ts";
import type { StoredLiveRound } from "../core/event-state.ts";
import { OPEN_ROUND_STATUSES, type StoredResult } from "../core/report.ts";
import type { TimerFields } from "../core/timer.ts";
import type { RoundRecord, TableRecord } from "../core/types.ts";
import { getDb } from "./index.ts";
import { toRoundRecords, toSeatRows, toTableRecord } from "./mappers.ts";
import {
  auditLog,
  eventPlayers,
  events,
  rounds,
  seats,
  tables,
  type EventPlayerRow,
  type EventRow,
  type RoundRow,
  type TableRow,
} from "./schema.ts";

/** A positive 31-bit seed, the range `createRng` and Postgres `integer` both accept. */
export function newSeed(): number {
  return randomInt(1, 2 ** 31 - 1);
}

// ---------------------------------------------------------------------------------------------
// Input schemas. Later steps parse browser input with these (or stricter ones) before calling.

export const eventCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{4}$/);

export const newEventSchema = z.object({
  code: eventCodeSchema,
  name: z.string().trim().min(1).max(100),
  date: z.iso.date(),
  rounds: z.int().min(1).max(10).default(3),
  roundDurationSec: z
    .int()
    .min(60)
    .max(4 * 60 * 60)
    .default(50 * 60),
});
export type NewEventInput = z.input<typeof newEventSchema>;

/** SHA-256 (hex) of a device token. */
export const deviceTokenHashSchema = z.string().regex(/^[0-9a-f]{64}$/);

export const newEventPlayerSchema = z.object({
  eventId: z.uuid(),
  displayName: z.string().trim().min(1).max(60),
  rosterId: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .max(80)
    .nullish(),
  deviceTokenHash: deviceTokenHashSchema.nullish(),
  joinedRound: z.int().min(1).default(1),
});
export type NewEventPlayerInput = z.input<typeof newEventPlayerSchema>;

export const auditEntrySchema = z.object({
  eventId: z.uuid().nullable(),
  actor: z.string().min(1).max(80),
  action: z.string().min(1).max(80),
  payload: z.record(z.string(), z.unknown()).default({}),
});
export type AuditEntryInput = z.input<typeof auditEntrySchema>;

// ---------------------------------------------------------------------------------------------
// Events

export async function getEventByCode(code: string): Promise<EventRow | undefined> {
  const parsed = eventCodeSchema.safeParse(code);
  if (!parsed.success) return undefined;
  const [row] = await getDb().select().from(events).where(eq(events.code, parsed.data)).limit(1);
  return row;
}

/** Newest first. */
export async function listEvents(): Promise<EventRow[]> {
  return getDb().select().from(events).orderBy(desc(events.date), desc(events.createdAt));
}

/** Creates an event with a fresh tiebreak seed. Rejects (unique violation) if the code exists. */
export async function createEvent(input: NewEventInput): Promise<EventRow> {
  const values = newEventSchema.parse(input);
  const [row] = await getDb()
    .insert(events)
    .values({ ...values, seed: newSeed() })
    .returning();
  return row;
}

/** True for a Postgres unique violation (SQLSTATE 23505), possibly wrapped by Drizzle. */
export function isUniqueViolation(error: unknown): boolean {
  for (let e: unknown = error, i = 0; e && i < 3; e = (e as { cause?: unknown }).cause, i++) {
    if ((e as { code?: unknown }).code === "23505") return true;
  }
  return false;
}

const CODE_ATTEMPTS = 10;

/**
 * Creates an event with a fresh random code (see src/core/event-code.ts), retrying on the rare
 * collision with an existing code.
 */
export async function createEventWithNewCode(
  input: Omit<NewEventInput, "code">
): Promise<EventRow> {
  for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
    const code = generateEventCode(randomInt);
    try {
      return await createEvent({ ...input, code });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new Error("Could not find a free event code");
}

// ---------------------------------------------------------------------------------------------
// Players

/** In join order. */
export async function listEventPlayers(eventId: string): Promise<EventPlayerRow[]> {
  return getDb()
    .select()
    .from(eventPlayers)
    .where(eq(eventPlayers.eventId, eventId))
    .orderBy(asc(eventPlayers.createdAt), asc(eventPlayers.id));
}

/** Every player of an event, dropped ones included. */
export async function countEventPlayers(eventId: string): Promise<number> {
  const [row] = await getDb()
    .select({ n: count() })
    .from(eventPlayers)
    .where(eq(eventPlayers.eventId, eventId));
  return row?.n ?? 0;
}

export async function addEventPlayer(input: NewEventPlayerInput): Promise<EventPlayerRow> {
  const values = newEventPlayerSchema.parse(input);
  const [row] = await getDb().insert(eventPlayers).values(values).returning();
  return row;
}

/** Looks a player up by the SHA-256 of their device token (never by the token itself). */
export async function getEventPlayerByTokenHash(
  eventId: string,
  deviceTokenHash: string
): Promise<EventPlayerRow | undefined> {
  const [row] = await getDb()
    .select()
    .from(eventPlayers)
    .where(
      and(eq(eventPlayers.eventId, eventId), eq(eventPlayers.deviceTokenHash, deviceTokenHash))
    )
    .limit(1);
  return row;
}

export async function getEventPlayer(
  eventId: string,
  id: string
): Promise<EventPlayerRow | undefined> {
  if (!z.uuid().safeParse(id).success) return undefined;
  const [row] = await getDb()
    .select()
    .from(eventPlayers)
    .where(and(eq(eventPlayers.eventId, eventId), eq(eventPlayers.id, id)))
    .limit(1);
  return row;
}

export const eventPlayerPatchSchema = z
  .object({
    displayName: newEventPlayerSchema.shape.displayName,
    rosterId: newEventPlayerSchema.shape.rosterId,
    deviceTokenHash: newEventPlayerSchema.shape.deviceTokenHash,
    droppedAfterRound: z.int().min(0).nullable(),
  })
  .partial();
export type EventPlayerPatch = z.input<typeof eventPlayerPatchSchema>;

/**
 * Updates one player of an event. Returns undefined when the player isn't in that event.
 * Rejects (unique violation) when the new roster id is already taken in the event.
 */
export async function updateEventPlayer(
  eventId: string,
  id: string,
  patch: EventPlayerPatch
): Promise<EventPlayerRow | undefined> {
  const values = eventPlayerPatchSchema.parse(patch);
  const [row] = await getDb()
    .update(eventPlayers)
    .set(values)
    .where(and(eq(eventPlayers.eventId, eventId), eq(eventPlayers.id, id)))
    .returning();
  return row;
}

/**
 * Replaces a device-token hash with a new one in a single statement, so a token can be used
 * only once (reissue links). Returns the player, or undefined if `oldHash` matches nobody.
 */
export async function swapDeviceTokenHash(
  eventId: string,
  oldHash: string,
  newHash: string
): Promise<EventPlayerRow | undefined> {
  const hash = deviceTokenHashSchema;
  const [row] = await getDb()
    .update(eventPlayers)
    .set({ deviceTokenHash: hash.parse(newHash) })
    .where(
      and(eq(eventPlayers.eventId, eventId), eq(eventPlayers.deviceTokenHash, hash.parse(oldHash)))
    )
    .returning();
  return row;
}

// ---------------------------------------------------------------------------------------------
// Rounds

/** A table as stored, plus its `TableRecord` view for src/core. */
export interface RoundTable {
  row: TableRow;
  record: TableRecord;
}

export interface RoundState {
  round: RoundRow;
  tables: RoundTable[];
}

/** One round with its tables (by number) and seats, or undefined if it doesn't exist. */
export async function getRoundState(
  eventId: string,
  number: number
): Promise<RoundState | undefined> {
  const db = getDb();
  const [round] = await db
    .select()
    .from(rounds)
    .where(and(eq(rounds.eventId, eventId), eq(rounds.number, number)))
    .limit(1);
  if (!round) return undefined;
  const [tableRows, seatRows] = await db.batch([
    db.select().from(tables).where(eq(tables.roundId, round.id)).orderBy(asc(tables.number)),
    db.select().from(seats).where(eq(seats.roundId, round.id)),
  ]);
  return {
    round,
    tables: tableRows.map((row) => ({
      row,
      record: toTableRecord(
        row,
        seatRows.filter((s) => s.tableId === row.id)
      ),
    })),
  };
}

/** The number of the latest generated (paired) round, or 0 before round 1 exists. */
export async function getLatestRoundNumber(eventId: string): Promise<number> {
  const [row] = await getDb()
    .select({ number: rounds.number })
    .from(rounds)
    .where(eq(rounds.eventId, eventId))
    .orderBy(desc(rounds.number))
    .limit(1);
  return row?.number ?? 0;
}

/**
 * The number of the latest round that is past `draft` (published or later), or 0. Drops and late
 * joins count from this round: a draft isn't final, so a player who drops while round N is a
 * draft leaves before round N, and one who joins then can play round N (after a re-roll).
 */
export async function getLatestPairedRoundNumber(eventId: string): Promise<number> {
  const [row] = await getDb()
    .select({ number: rounds.number })
    .from(rounds)
    .where(and(eq(rounds.eventId, eventId), ne(rounds.status, "draft")))
    .orderBy(desc(rounds.number))
    .limit(1);
  return row?.number ?? 0;
}

/** The latest round of an event, or undefined before round 1 is generated. */
export async function getLatestRound(eventId: string): Promise<RoundRow | undefined> {
  const [row] = await getDb()
    .select()
    .from(rounds)
    .where(eq(rounds.eventId, eventId))
    .orderBy(desc(rounds.number))
    .limit(1);
  return row;
}

/**
 * Every round of an event as `RoundRecord`s, for `standings` and `pairingHistory`. Pass
 * `throughRound` to stop after that round (e.g. the rounds before the one being paired).
 */
export async function getRoundRecords(
  eventId: string,
  throughRound?: number
): Promise<RoundRecord[]> {
  const db = getDb();
  const [roundRows, tableRows, seatRows] = await db.batch([
    db
      .select({ id: rounds.id, number: rounds.number })
      .from(rounds)
      .where(eq(rounds.eventId, eventId)),
    db
      .select({
        id: tables.id,
        roundId: tables.roundId,
        number: tables.number,
        kind: tables.kind,
        outcome: tables.outcome,
        gamesA: tables.gamesA,
        gamesB: tables.gamesB,
      })
      .from(tables)
      .innerJoin(rounds, eq(tables.roundId, rounds.id))
      .where(eq(rounds.eventId, eventId)),
    db
      .select({
        tableId: seats.tableId,
        eventPlayerId: seats.eventPlayerId,
        team: seats.team,
        position: seats.position,
      })
      .from(seats)
      .innerJoin(rounds, eq(seats.roundId, rounds.id))
      .where(eq(rounds.eventId, eventId)),
  ]);
  const included =
    throughRound === undefined ? roundRows : roundRows.filter((r) => r.number <= throughRound);
  return toRoundRecords(included, tableRows, seatRows);
}

/** Table and seat rows for a round's tables, numbered in the order given. */
function tableAndSeatRows(roundId: string, records: readonly TableRecord[]) {
  const tableRows = records.map((record, i) => ({
    id: randomUUID(),
    roundId,
    number: i + 1,
    kind: record.kind,
  }));
  const seatRows = records.flatMap((record, i) => toSeatRows(tableRows[i].id, roundId, record));
  return { tableRows, seatRows };
}

/**
 * Stores a new round as `draft` with its tables (in display order) and seats, in one
 * transaction. Rejects (unique violation) when the event already has a round with that number.
 */
export async function insertDraftRound(input: {
  eventId: string;
  number: number;
  seed: number;
  durationSec: number;
  tables: readonly TableRecord[];
}): Promise<string> {
  const db = getDb();
  const roundId = randomUUID();
  const { tableRows, seatRows } = tableAndSeatRows(roundId, input.tables);
  await db.batch([
    db.insert(rounds).values({
      id: roundId,
      eventId: input.eventId,
      number: input.number,
      status: "draft",
      seed: input.seed,
      durationSec: input.durationSec,
    }),
    db.insert(tables).values(tableRows),
    db.insert(seats).values(seatRows),
  ]);
  return roundId;
}

/**
 * Replaces every table and seat of a draft round in one transaction (re-roll or swap), and
 * stores the new seed when given. If the round is no longer a draft, nothing is deleted, the
 * insert hits the unique table number and the whole batch rolls back.
 */
export async function replaceDraftTables(
  roundId: string,
  records: readonly TableRecord[],
  seed?: number
): Promise<void> {
  const db = getDb();
  const draft = and(eq(rounds.id, roundId), eq(rounds.status, "draft"));
  const { tableRows, seatRows } = tableAndSeatRows(roundId, records);
  await db.batch([
    // Seats go with their tables (cascade).
    db
      .delete(tables)
      .where(
        and(
          eq(tables.roundId, roundId),
          inArray(tables.roundId, db.select({ id: rounds.id }).from(rounds).where(draft))
        )
      ),
    db.insert(tables).values(tableRows),
    db.insert(seats).values(seatRows),
    ...(seed === undefined ? [] : [db.update(rounds).set({ seed }).where(draft)]),
  ]);
}

/**
 * Publishes a draft round, and moves the event from `open` to `running` (round 1), in one
 * transaction. Returns false when the round wasn't a draft any more.
 */
export async function publishRound(eventId: string, roundId: string): Promise<boolean> {
  const db = getDb();
  const [published] = await db.batch([
    db
      .update(rounds)
      .set({ status: "published" })
      .where(and(eq(rounds.id, roundId), eq(rounds.eventId, eventId), eq(rounds.status, "draft")))
      .returning({ id: rounds.id }),
    db
      .update(events)
      .set({ status: "running" })
      .where(
        and(
          eq(events.id, eventId),
          eq(events.status, "open"),
          exists(
            db
              .select({ id: rounds.id })
              .from(rounds)
              .where(and(eq(rounds.eventId, eventId), ne(rounds.status, "draft")))
          )
        )
      ),
  ]);
  return published.length > 0;
}

/** `running` → `finished`. Returns false when the event wasn't running. */
export async function finishEvent(eventId: string): Promise<boolean> {
  const rows = await getDb()
    .update(events)
    .set({ status: "finished" })
    .where(and(eq(events.id, eventId), eq(events.status, "running")))
    .returning({ id: events.id });
  return rows.length > 0;
}

// ---------------------------------------------------------------------------------------------
// Live round and timer

/** The latest round past `draft` with its tables and seated names, for the live views. */
export async function getLiveRound(
  eventId: string
): Promise<(StoredLiveRound & { id: string }) | undefined> {
  const db = getDb();
  const [round] = await db
    .select()
    .from(rounds)
    .where(and(eq(rounds.eventId, eventId), ne(rounds.status, "draft")))
    .orderBy(desc(rounds.number))
    .limit(1);
  if (!round) return undefined;
  const [tableRows, seatRows] = await db.batch([
    db
      .select({
        id: tables.id,
        number: tables.number,
        kind: tables.kind,
        outcome: tables.outcome,
        gamesA: tables.gamesA,
        gamesB: tables.gamesB,
        reportedBy: tables.reportedBy,
        overridden: tables.overridden,
      })
      .from(tables)
      .where(eq(tables.roundId, round.id))
      .orderBy(asc(tables.number)),
    db
      .select({
        tableId: seats.tableId,
        playerId: seats.eventPlayerId,
        name: eventPlayers.displayName,
        team: seats.team,
        position: seats.position,
      })
      .from(seats)
      .innerJoin(eventPlayers, eq(seats.eventPlayerId, eventPlayers.id))
      .where(eq(seats.roundId, round.id)),
  ]);
  return {
    id: round.id,
    number: round.number,
    ...toTimerFields(round),
    tables: tableRows.map((t) => ({
      id: t.id,
      number: t.number,
      kind: t.kind,
      outcome: t.outcome,
      gamesA: t.gamesA,
      gamesB: t.gamesB,
      reportedBy: t.reportedBy,
      overridden: t.overridden,
      seats: seatRows
        .filter((s) => s.tableId === t.id)
        .map((s) => ({
          playerId: s.playerId,
          name: s.name,
          team: s.team,
          position: s.position === 2 ? 2 : 1,
        })),
    })),
  };
}

/** A round row's timer fields, with timestamps as epoch milliseconds. */
export function toTimerFields(round: RoundRow): TimerFields {
  return {
    status: round.status,
    startedAt: round.startedAt?.getTime() ?? null,
    pausedAt: round.pausedAt?.getTime() ?? null,
    elapsedBeforePauseSec: round.elapsedBeforePauseSec,
    durationSec: round.durationSec,
  };
}

function timestampIs(
  column: typeof rounds.startedAt | typeof rounds.pausedAt,
  ms: number | null
): SQL {
  return ms === null ? isNull(column) : eq(column, new Date(ms));
}

/**
 * Writes new timer fields if the round's clock still matches `prev` (status aside: a `running`
 * round may have been marked `overtime` meanwhile). Returns false when another click got there
 * first; the caller reloads and tries again or reports a stale page.
 */
export async function updateRoundTimer(
  roundId: string,
  prev: TimerFields,
  next: TimerFields
): Promise<boolean> {
  const rows = await getDb()
    .update(rounds)
    .set({
      status: next.status,
      startedAt: next.startedAt === null ? null : new Date(next.startedAt),
      pausedAt: next.pausedAt === null ? null : new Date(next.pausedAt),
      elapsedBeforePauseSec: next.elapsedBeforePauseSec,
      durationSec: next.durationSec,
    })
    .where(
      and(
        eq(rounds.id, roundId),
        inArray(
          rounds.status,
          prev.status === "published" ? ["published"] : ["running", "paused", "overtime"]
        ),
        timestampIs(rounds.startedAt, prev.startedAt),
        timestampIs(rounds.pausedAt, prev.pausedAt),
        eq(rounds.elapsedBeforePauseSec, prev.elapsedBeforePauseSec),
        eq(rounds.durationSec, prev.durationSec)
      )
    )
    .returning({ id: rounds.id });
  return rows.length > 0;
}

/**
 * Stores `running` → `overtime` once the time is up, if the clock is still the one read. The
 * clients already show overtime from the timestamps; this keeps the stored status in step.
 * Returns true only for the call that made the change.
 */
export async function markRoundOvertime(roundId: string, prev: TimerFields): Promise<boolean> {
  const rows = await getDb()
    .update(rounds)
    .set({ status: "overtime" })
    .where(
      and(
        eq(rounds.id, roundId),
        eq(rounds.status, "running"),
        timestampIs(rounds.startedAt, prev.startedAt),
        isNull(rounds.pausedAt),
        eq(rounds.durationSec, prev.durationSec)
      )
    )
    .returning({ id: rounds.id });
  return rows.length > 0;
}

// ---------------------------------------------------------------------------------------------
// Results and closing

/** A round of `eventId` whose status is one of `statuses`, as a subquery on its id. */
function roundIdsWithStatus(
  eventId: string,
  roundId: string,
  statuses: readonly RoundRow["status"][]
) {
  return getDb()
    .select({ id: rounds.id })
    .from(rounds)
    .where(
      and(
        eq(rounds.id, roundId),
        eq(rounds.eventId, eventId),
        inArray(rounds.status, [...statuses])
      )
    );
}

/**
 * A player's report for table `tableId` of round `roundId`. Lands only while the round is open,
 * the admin hasn't set the result and the table's teams haven't changed, in the same statement,
 * so a report racing any of those changes nothing. The caller checks the player sits there.
 */
export async function reportTableResult(input: {
  eventId: string;
  roundId: string;
  tableId: string;
  playerId: string;
  result: StoredResult;
}): Promise<boolean> {
  const { eventId, roundId, tableId, playerId, result } = input;
  const rows = await getDb()
    .update(tables)
    .set({ ...result, reportedBy: playerId, reportedAt: new Date() })
    .where(
      and(
        eq(tables.roundId, roundId),
        eq(tables.id, tableId),
        ne(tables.kind, "bye"),
        eq(tables.overridden, false),
        inArray(tables.roundId, roundIdsWithStatus(eventId, roundId, OPEN_ROUND_STATUSES))
      )
    )
    .returning({ id: tables.id });
  return rows.length > 0;
}

/**
 * The admin sets a table's result, on any round past `draft` (closed ones included). Marks it
 * overridden, so players can no longer change it, and clears the reporter.
 */
export async function overrideTableResult(input: {
  eventId: string;
  roundId: string;
  tableId: string;
  result: StoredResult;
}): Promise<boolean> {
  const { eventId, roundId, tableId, result } = input;
  const rows = await getDb()
    .update(tables)
    .set({ ...result, reportedBy: null, reportedAt: new Date(), overridden: true })
    .where(
      and(
        eq(tables.roundId, roundId),
        eq(tables.id, tableId),
        ne(tables.kind, "bye"),
        inArray(
          tables.roundId,
          roundIdsWithStatus(eventId, roundId, [...OPEN_ROUND_STATUSES, "closed"])
        )
      )
    )
    .returning({ id: tables.id });
  return rows.length > 0;
}

/**
 * Gives one table of a round past `draft` new seats and no result, in one transaction. The table
 * row is replaced, so it gets a new id: a result written for the old teams (a stale screen, or a
 * report racing this) matches nothing. Players can report again while the round is open. For any
 * other round nothing is deleted, the insert hits the taken table number and all rolls back.
 */
export async function replaceTable(input: {
  eventId: string;
  roundId: string;
  tableId: string;
  number: number;
  record: TableRecord;
}): Promise<void> {
  const { eventId, roundId, tableId, number, record } = input;
  const db = getDb();
  const published = roundIdsWithStatus(eventId, roundId, [...OPEN_ROUND_STATUSES, "closed"]);
  const id = randomUUID();
  await db.batch([
    // Seats go with their table (cascade).
    db.delete(tables).where(and(eq(tables.id, tableId), inArray(tables.roundId, published))),
    db.insert(tables).values({ id, roundId, number, kind: record.kind }),
    db.insert(seats).values(toSeatRows(id, roundId, record)),
  ]);
}

/** Open → `closed`. Returns false when the round wasn't open (already closed, or a draft). */
export async function closeRound(eventId: string, roundId: string): Promise<boolean> {
  const rows = await getDb()
    .update(rounds)
    .set({ status: "closed" })
    .where(
      and(
        eq(rounds.id, roundId),
        eq(rounds.eventId, eventId),
        inArray(rounds.status, [...OPEN_ROUND_STATUSES])
      )
    )
    .returning({ id: rounds.id });
  return rows.length > 0;
}

/** The number of the latest closed round, or 0. Rounds close in order, so all before it are. */
export async function getLastClosedRoundNumber(eventId: string): Promise<number> {
  const [row] = await getDb()
    .select({ number: rounds.number })
    .from(rounds)
    .where(and(eq(rounds.eventId, eventId), eq(rounds.status, "closed")))
    .orderBy(desc(rounds.number))
    .limit(1);
  return row?.number ?? 0;
}

// ---------------------------------------------------------------------------------------------
// Audit log

/** Appends an audit entry. Callers must not put secrets, tokens or personal data in `payload`. */
export async function writeAudit(entry: AuditEntryInput): Promise<void> {
  const values = auditEntrySchema.parse(entry);
  await getDb().insert(auditLog).values(values);
}

/** Logins one client may try within `LOGIN_WINDOW_MIN` minutes, right or wrong. */
export const MAX_LOGIN_ATTEMPTS = 10;
export const LOGIN_WINDOW_MIN = 15;

/**
 * Records a login attempt and returns whether it may go ahead. Call it before checking the
 * password. `client` is a `clientKey()`, never an address.
 *
 * The attempt is written first and counted after, so a burst of parallel requests can't slip
 * past the limit. A refused client isn't recorded again, so retrying doesn't extend the wait.
 */
export async function allowLoginAttempt(client: string): Promise<boolean> {
  const db = getDb();
  const recent = and(
    isNull(auditLog.eventId),
    eq(auditLog.action, "login_attempt"),
    gt(auditLog.at, sql`now() - make_interval(mins => ${LOGIN_WINDOW_MIN}::int)`),
    eq(sql`${auditLog.payload}->>'client'`, client)
  );
  if ((await db.$count(auditLog, recent)) >= MAX_LOGIN_ATTEMPTS) return false;
  await writeAudit({
    eventId: null,
    actor: "anonymous",
    action: "login_attempt",
    payload: { client },
  });
  return (await db.$count(auditLog, recent)) <= MAX_LOGIN_ATTEMPTS;
}
