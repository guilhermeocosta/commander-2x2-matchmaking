/**
 * Compares the public pages with the Astro site they were ported from: text, links, image
 * descriptions, heading ids and metadata. Used while porting (steps P18 to P22); delete it after
 * the domain switch.
 *
 *   pnpm build && pnpm start
 *   node scripts/compare-site.mjs https://www.commander2x2.org http://localhost:3000
 */
const [oldSite, newSite, ...only] = process.argv.slice(2);
if (!oldSite || !newSite) {
  console.error("Usage: node scripts/compare-site.mjs <old site> <new site> [path…]");
  process.exit(2);
}

// Old path → new path, where they differ until the switch.
const MOVED = { "/": "/inicio" };
const PATHS = [
  "/",
  "/regras",
  "/faq",
  "/banlist",
  "/eventos",
  "/decks",
  "/hall-da-fama",
  "/hall-da-fama/2026",
  "/campeoes",
];
const INLINE = "a|abbr|b|code|em|i|small|span|strong|sub|sup|u";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rarr: "→" };
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(\w+);/g, (all, name) => ENTITIES[name] ?? all);
// Astro made apostrophes and quotes typographic; the port keeps them as written.
const clean = (s) =>
  decode(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

const attribute = (tag, name) => {
  const match = tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? clean(match[1] ?? match[2] ?? match[3]) : undefined;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];

function read(html) {
  const jsonLd = html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i)?.[1];
  const body = html
    .slice(html.search(/<body/i))
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, "");
  const text = body
    .replace(new RegExp(`</?(?:${INLINE})(?:\\s[^>]*)?>`, "gi"), "")
    .replace(/<[^>]+>/g, "\n")
    .split("\n\n")
    .join("\n");
  const meta = tags(html, "meta")
    .map((tag) => [attribute(tag, "name") ?? attribute(tag, "property"), attribute(tag, "content")])
    // Both are new on purpose: see src/lib/site.ts.
    .filter(
      ([name]) => name && !["robots", "theme-color", "color-scheme", "viewport"].includes(name)
    )
    .filter(([name]) => name !== "next-size-adjust")
    .map(([name, content]) => `${name} = ${content}`);
  const canonical = tags(html, "link").find((tag) => attribute(tag, "rel") === "canonical");
  return {
    text: blocks(text),
    links: tags(body, "a").map((tag) => attribute(tag, "href")),
    images: tags(body, "img").map((tag) => attribute(tag, "alt") ?? ""),
    ids: [...body.matchAll(/<(h[1-6]|section)\b[^>]*\sid="([^"]*)"/gi)].map((m) => clean(m[2])),
    metadata: [
      `title = ${clean(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "")}`,
      `canonical = ${canonical && attribute(canonical, "href")}`,
      ...meta,
    ].sort(),
    structuredData: [jsonLd ? JSON.stringify(JSON.parse(jsonLd)) : "(none)"],
  };
}

/** One entry per block of text; line breaks inside the source don't count. */
function blocks(text) {
  return text.split("\n").map(clean).filter(Boolean);
}

async function load(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return read(await res.text());
}

let failed = false;
for (const path of only.length > 0 ? only : PATHS) {
  const [before, after] = await Promise.all([
    load(oldSite + path),
    load(newSite + (MOVED[path] ?? path)),
  ]);
  const problems = [];
  for (const part of Object.keys(before)) {
    // The home page's address and its link in the header change at the switch.
    const norm = (v) => (part === "links" && v === "/inicio" ? "/" : v);
    // Text is compared as one string, so a missing space shows but a moved line break doesn't.
    const joined = part === "text";
    const a = joined ? words(before[part]) : before[part];
    const b = joined ? words(after[part]) : after[part].map(norm);
    const at = a.findIndex((value, i) => value !== b[i]);
    if (at === -1 && a.length === b.length) continue;
    const i = at === -1 ? a.length : at;
    const show = (list) => JSON.stringify(list.slice(Math.max(0, i - 4), i + 6));
    problems.push(`  ${part} (at ${i})\n    old: ${show(a)}\n    new: ${show(b)}`);
  }
  failed ||= problems.length > 0;
  console.log(`${problems.length ? "✗" : "✓"} ${path}`);
  if (problems.length) console.log(problems.join("\n"));
}
process.exit(failed ? 1 : 0);

function words(list) {
  return list.join(" ").split(" ").filter(Boolean);
}
