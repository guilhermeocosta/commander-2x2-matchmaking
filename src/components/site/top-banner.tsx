"use client";

import { Circle, X } from "lucide-react";
import { useEffect, useState } from "react";

const DISMISSED_KEY = "bannerDismissed";

/** Support banner, hidden for the rest of the browser session once closed. */
export function TopBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISSED_KEY) === "true") return;
    } catch {
      // Storage can be blocked: show the banner.
    }
    // A moment after the page loads, so the banner slides in.
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISSED_KEY, "true");
    } catch {
      // It just comes back on the next page load.
    }
  };

  return (
    <div
      inert={!visible}
      className={`flex items-center justify-between gap-x-4 bg-indigo-600 px-4 transition-all duration-300 ease-out sm:px-3.5 overflow-hidden ${
        visible ? "max-h-12 opacity-100 py-2" : "max-h-0 opacity-0 py-0"
      }`}
    >
      <div className="flex flex-1 items-center justify-between md:justify-center gap-x-4">
        <p className="text-sm/6 text-white">
          <strong className="font-semibold">Apoie o Commander 2x2!</strong>
          <Circle className="mx-2 size-1 fill-current hidden md:inline" aria-hidden="true" />
          <span className="text-xs text-white block md:inline">Contribua e receba recompensas</span>
        </p>
        <a
          href="https://apoia.se/commander2x2"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-none rounded-full bg-white/20 px-3.5 py-1 text-sm font-semibold text-white hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Apoie <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="-m-1.5 p-1.5 text-white/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span className="sr-only">Fechar</span>
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
