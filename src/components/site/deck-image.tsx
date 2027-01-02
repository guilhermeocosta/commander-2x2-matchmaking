"use client";

import Image from "next/image";
import { useState } from "react";

const FILTERS = {
  loading: { filter: "blur(10px)", transform: "scale(1.025)" },
  loaded: { filter: "blur(0px)", transform: "scale(1)" },
  failed: { filter: "blur(2px)", transform: "scale(1.05)" },
};

/** A card image that sharpens once it has loaded. */
export function DeckImage({
  src,
  alt,
  eager,
  className,
}: {
  src: string;
  alt: string;
  eager: boolean;
  className: string;
}) {
  const [status, setStatus] = useState<keyof typeof FILTERS>("loading");
  return (
    <Image
      src={src}
      alt={alt}
      width={206}
      height={288}
      loading={eager ? "eager" : "lazy"}
      style={FILTERS[status]}
      onLoad={() => setStatus("loaded")}
      onError={() => setStatus("failed")}
      className={`h-72 rounded-lg transition-all duration-700 ease-out object-cover ${className}`}
    />
  );
}
