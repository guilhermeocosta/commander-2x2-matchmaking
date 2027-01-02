import "server-only";

import { cacheLife } from "next/cache";

import { todayInSaoPaulo } from "@/core/calendar";

/**
 * Today in São Paulo (`YYYY-MM-DD`), checked again every hour. Public pages use it to tell
 * upcoming events from past ones: they stay prerendered, and an event moves to the past the day
 * after it, without a deploy.
 */
export async function getToday(): Promise<string> {
  "use cache";
  cacheLife({ stale: 5 * 60, revalidate: 60 * 60, expire: 24 * 60 * 60 });
  return todayInSaoPaulo();
}
