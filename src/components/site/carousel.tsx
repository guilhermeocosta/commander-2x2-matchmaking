"use client";

import { useEffect, useRef } from "react";

/** An endless strip that pauses while something in it has focus or the pointer is over it. */
export function Carousel({ children }: { children: React.ReactNode }) {
  const strip = useRef<HTMLDivElement>(null);

  // A tapped card keeps focus, and with it the pause, until something else takes it. Let go of it
  // when the visitor taps elsewhere.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const focused = document.activeElement;
      if (
        focused instanceof HTMLElement &&
        strip.current?.contains(focused) &&
        !strip.current.contains(event.target as Node)
      ) {
        focused.blur();
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div className="overflow-hidden pt-2 w-full">
      <div ref={strip} className="flex gap-2 px-4 animated-carousel">
        {children}
      </div>
    </div>
  );
}
