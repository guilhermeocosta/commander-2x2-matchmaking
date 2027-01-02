# P22 · Sitemap, analytics and docs

## Goal

Everything around the public pages that visitors don't see, and the site's documentation.

## Depends on

P21.

## Scope

### In

- `/sitemap.xml`, with a test that fails when a public page is missing from it, and `robots.txt`.
- PostHog and Speed Insights, off until `SITE_IS_LIVE` is `true`.
- `scripts/compare-site.mjs`, which compares each page with the Astro site.
- The site's runbook, glossary and decision records, and a [checklist for the domain switch](../domain-switch.md).

### Out

- The switch itself (phase 3 of the unification).

## Acceptance checks

- `pnpm check` green, `pnpm security` reports nothing.
- `/sitemap.xml` lists the same addresses and dates as the Astro site's.
- With `SITE_IS_LIVE` on, analytics start on public pages and never on `/`, `/admin` or `/e`.
- `scripts/compare-site.mjs` shows ✓ for every page.

## Notes

- PostHog is now a package with a fixed version, instead of a script that always loads the newest code from their server. It also may not load extra scripts, because it will share a domain with the admin's session. That turns off session recording and surveys, if the PostHog project uses them.
- `robots.txt` now also keeps crawlers out of `/admin`, `/api/` and `/e/`.
- New packages: `posthog-js` and `@vercel/speed-insights`. The install script of `core-js`, which comes with the first, stays blocked; it only prints a message.

## Log

- 2027-01-02: Built on `step/P22-seo-analytics-docs`.
