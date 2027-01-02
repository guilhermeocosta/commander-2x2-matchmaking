# P18 · Public layout

## Goal

Everything the public pages share, looking as it did on the Astro site, with the rules as the first page.

## Depends on

P16.

## Scope

### In

- `src/app/(site)/layout.tsx`: support banner, header with the mobile menu, footer, light theme.
- `src/lib/site.ts`: titles, canonical URLs, sharing cards and structured data.
- `/regras`, rendered from the Markdown file.

### Out

- The other pages (P19 to P21), the sitemap and analytics (P22).
- Any redesign.

## Acceptance checks

- `pnpm check` green, `pnpm security` reports nothing.
- `/regras` has the same text, links, heading ids and metadata as on the Astro site, and looks the same on a phone and a desktop.
- The mobile menu opens from the keyboard, takes focus, and closes with Escape and when a link is followed.

## Notes

- One root layout, with each area's theme on a wrapper. Two root layouts would need Next's experimental `global-not-found` for the 404 page.
- `SITE_IS_LIVE` in `src/lib/site.ts` stays `false` until the domain switch. Until then these pages are hidden from search engines, and the home page lives at `/inicio`.
- New packages: `lucide-react` (same icons as `@lucide/astro`), `marked` (Markdown, no dependencies) and `@tailwindcss/typography` (long texts). The last one pulls in a vulnerable `postcss-selector-parser`, fixed with an override in `pnpm-workspace.yaml`.

## Log

- 2027-01-02: Built on `step/P18-public-layout`. The closed banner can no longer be reached with the keyboard; on the Astro site it could.
