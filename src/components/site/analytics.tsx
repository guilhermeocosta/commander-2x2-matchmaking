"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";
import { useEffect } from "react";

/**
 * Visit statistics for the public site. Keep it out of `/admin` and `/e`: it records what people
 * click, and those pages hold the admin's session and the players' names.
 */
export function Analytics() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key) return;
    void import("posthog-js").then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: "https://us.i.posthog.com",
        // Count each page, also when it opens without a full reload.
        capture_pageview: "history_change",
        // Run only the pinned package: no scripts from PostHog's servers on the admin's domain.
        disable_external_dependency_loading: true,
      });
    });
  }, []);

  return <SpeedInsights />;
}
