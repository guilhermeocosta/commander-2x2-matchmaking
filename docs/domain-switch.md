# Domain switch checklist

What has to happen for this app to replace the Astro site on `www.commander2x2.org`. Do it between two events, never on an event day. Why and how this was decided: [ADR 0005](adr/0005-one-nextjs-codebase.md).

## Code, in one PR

- [ ] Stop editing content in the old repo, then copy it one last time with the command in [P16](plan/P16-import-site.md#notes). Check that the old repo's `src/schemas/` hasn't changed since site commit `c4fa232`; if it has, port the change to `src/core/`.
- [ ] Move the event code page from `/` to `/jogar`, and `src/app/(site)/inicio/` to `/`. Update the `inicio` special case in `src/app/sitemap.test.ts`.
- [ ] Set `SITE_IS_LIVE` to `true` in `src/lib/site.ts`. This shows the pages to search engines and turns on analytics.
- [ ] Add the "Jogar" button to the header. Links between the public site and the event app must be plain `<a>` tags, in both directions. With `<Link>`, Next keeps the previous page in the document, so the light theme's page background and the analytics would follow the visitor into the event app.
- [ ] Read the player list and the export's starting file from `src/data` instead of downloading them from the old repo (`src/lib/roster.ts` and the export).
- [ ] Redirect `matchmaking.commander2x2.org` to the same path on `www.commander2x2.org`.
- [ ] Update the addresses in [runbook.md](runbook.md), and remove the "until the domain switches" notes in `CONTEXT.md`, `AGENTS.md` and [data-updates.md](data-updates.md).

## On Vercel

- [ ] Set `NEXT_PUBLIC_POSTHOG_KEY` for production only, with the value the Astro project uses in `PUBLIC_POSTHOG_API_KEY`.
- [ ] Turn on Speed Insights for this project.
- [ ] On the preview, check that the card images load on `/` and that every page looks right.

## Right before and after

- [ ] Compare the preview, or a local `pnpm build && pnpm start`, with the live site. Every page must show ✓:

  ```bash
  node scripts/compare-site.mjs https://www.commander2x2.org <new address>
  ```

- [ ] Point the domain at this project, then run a full rehearsal on it.
- [ ] Rename the repos and archive the old one. Mark ADR 0001 as superseded by 0005.

**Rollback:** point the domain back at the Astro project, which stays deployed until an event has gone well on the new one.

Afterwards, delete `scripts/compare-site.mjs` and this file.
