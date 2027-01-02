import type { Metadata } from "next";

/** The public address, whatever host the app is running on. */
export const SITE_URL = "https://www.commander2x2.org";

/**
 * Where the public site sends players. A phone is recognized by a cookie that belongs to one
 * address, so the whole event has to stay on the one in the QR code. Becomes `/jogar` once
 * matchmaking.commander2x2.org redirects to the public address.
 */
export const PLAY_URL = "https://matchmaking.commander2x2.org/jogar";

const SITE_NAME = "Commander 2x2";
const AUTHOR = "Guilherme de Oliveira Costa";
const DEFAULT_KEYWORDS = "Magic: the Gathering, Commander, 2x2, formato competitivo, duplas, EDH";

export interface PageInfo {
  /** The page's path on the public site, e.g. `/regras`. */
  path: string;
  /** Short title; "| Commander 2x2" is added unless it already names the site. */
  title: string;
  description: string;
  keywords?: string;
}

function fullTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}

/** The `metadata` of a public page: title, canonical URL and the cards shown when it's shared. */
export function pageMetadata({ path, title, description, keywords }: PageInfo): Metadata {
  const url = new URL(path, SITE_URL).href;
  const image = { url: new URL("/og-image.png", SITE_URL).href, alt: title };
  return {
    title: fullTitle(title),
    description,
    keywords: keywords ?? DEFAULT_KEYWORDS,
    authors: [{ name: AUTHOR }],
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle(title),
      description,
      url,
      siteName: SITE_NAME,
      locale: "pt_BR",
      type: "website",
      images: [{ ...image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle(title),
      description,
      site: "@commander2x2",
      images: [image],
    },
  };
}

/** The page's structured data, safe to write inside a `<script>` tag. */
export function structuredData({ path, title, description }: PageInfo): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: fullTitle(title),
    description,
    url: new URL(path, SITE_URL).href,
    image: new URL("/og-image.png", SITE_URL).href,
    author: { "@type": "Organization", name: AUTHOR },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: new URL("/favicon.svg", SITE_URL).href },
    },
  };
  // "<" could close the tag early; \u003c reads back as "<" in JSON.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
