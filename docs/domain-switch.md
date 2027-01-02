# Domain switch checklist

What has to happen for this app to replace the Astro site on `www.commander2x2.org`. Do it between two events, never on an event day, and in this order. Why and how this was decided: [ADR 0005](adr/0005-one-nextjs-codebase.md).

## 1. Final copy of the content

- [ ] Stop editing content in the old repo. Copy the data and the rules one last time with the command in [P16](plan/P16-import-site.md#notes).
- [ ] In the old repo, run `git diff c4fa232 origin/main -- src public`. Port by hand whatever changed outside the files just copied, such as FAQ answers, which live in the page files, or `src/schemas/`.
- [ ] Compare this app, before any change below, with the live site. Every page must show ✓:

  ```bash
  pnpm build && pnpm start
  node scripts/compare-site.mjs https://www.commander2x2.org http://localhost:3000
  ```

## 2. Settings on Vercel

They only take effect on the next deploy, so set them before merging the code.

- [ ] Set `NEXT_PUBLIC_POSTHOG_KEY` for production only, with the value the Astro project uses in `PUBLIC_POSTHOG_API_KEY`.
- [ ] Turn on Speed Insights for this project.

## 3. Code, in one PR

- [ ] Move the event code page from `/` to `/jogar`, and `src/app/(site)/inicio/` to `/`. Update the `inicio` special case in `src/app/sitemap.test.ts`.
- [ ] Set `SITE_IS_LIVE` to `true` in `src/lib/site.ts`. This shows the pages to search engines and turns on analytics.
- [ ] Add the "Jogar" button to the header.
- [ ] Make every link between the public site and the event app a plain `<a>`, in both directions. With `<Link>` the page doesn't reload, so analytics and the light background would follow the visitor into the event app. Today's links to check: "← Início" in `src/app/e/[code]/page.tsx`, which should now lead to `/jogar`, and the one in `src/app/not-found.tsx`.
- [ ] Read the player list and the export's starting file from `src/data` instead of downloading them from the old repo (`src/lib/roster.ts` and the export).
- [ ] Update the addresses in [runbook.md](runbook.md), and remove the "until the domain switches" notes in `CONTEXT.md`, `AGENTS.md` and [data-updates.md](data-updates.md).
- [ ] On the preview, check that the card images load on `/` and that every page looks right.

## 4. Domain

- [ ] Point `www.commander2x2.org` at this project, and keep `matchmaking.commander2x2.org` working as it is.
- [ ] Run a full rehearsal on `www`.
- [ ] Only then, redirect `matchmaking.commander2x2.org` to `www`: `/` to `/jogar`, and every other path to the same path.

**Rollback:** remove the redirect first, if it is on, or the event app becomes unreachable. Then point `www` back at the Astro project, which stays deployed until an event has gone well on the new address.

## 5. Afterwards

- [ ] Rename the repos and archive the old one. Mark ADR 0001 as superseded by 0005.
- [ ] Delete `scripts/compare-site.mjs` and this file.
