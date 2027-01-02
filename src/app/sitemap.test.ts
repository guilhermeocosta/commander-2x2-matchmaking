import { readdirSync } from "node:fs";

import { expect, test } from "vitest";

import { SITE_URL } from "@/lib/site";

import sitemap from "./sitemap";

test("lists every public page", () => {
  const folders = readdirSync("src/app/(site)", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    // The home page lives at /inicio until the domain switch.
    .map((entry) => (entry.name === "inicio" ? "/" : `/${entry.name}`));
  const paths = sitemap().map((page) => page.url.slice(SITE_URL.length));

  expect(paths).toEqual(expect.arrayContaining(folders));
  expect(paths).toContain("/hall-da-fama/2026");
});
