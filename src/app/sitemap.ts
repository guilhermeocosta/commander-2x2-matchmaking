import type { MetadataRoute } from "next";

import { getPastSeasons } from "@/core/leaderboard";
import { banlistData, championsData, decksData, eventsData, leaderboardData } from "@/data";
import { SITE_URL } from "@/lib/site";

// Past seasons show the ranking and the champions: the later of the two dates.
const pastSeasonsUpdatedAt = [leaderboardData.updatedAt, championsData.updatedAt].sort().at(-1);

/** Every public page, with the date its data last changed. */
const pages: { path: string; updatedAt?: string }[] = [
  { path: "/" },
  { path: "/banlist", updatedAt: banlistData.updatedAt },
  { path: "/campeoes", updatedAt: championsData.updatedAt },
  { path: "/decks", updatedAt: decksData.updatedAt },
  { path: "/eventos", updatedAt: eventsData.updatedAt },
  { path: "/faq" },
  { path: "/hall-da-fama", updatedAt: leaderboardData.updatedAt },
  ...getPastSeasons(leaderboardData).map((season) => ({
    path: `/hall-da-fama/${season.id}`,
    updatedAt: pastSeasonsUpdatedAt,
  })),
  { path: "/regras" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, updatedAt }) => ({
    url: new URL(path, SITE_URL).href,
    lastModified: updatedAt,
  }));
}
