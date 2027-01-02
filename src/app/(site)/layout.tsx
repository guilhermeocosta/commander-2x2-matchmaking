import type { Viewport } from "next";

import { Analytics } from "@/components/site/analytics";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { TopBanner } from "@/components/site/top-banner";
import { SITE_IS_LIVE } from "@/lib/site";

export const viewport: Viewport = { colorScheme: "light", themeColor: "#f3f4f6" };

/** The public site. Its theme sits on this wrapper because the root layout belongs to both. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div
      data-theme="c2x2-light"
      className="min-h-screen bg-base-100 text-base-content subpixel-antialiased"
    >
      <TopBanner />
      <Header />
      {children}
      <Footer />
      {SITE_IS_LIVE && <Analytics />}
    </div>
  );
}
