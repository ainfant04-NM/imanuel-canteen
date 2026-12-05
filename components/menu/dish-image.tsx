"use client";

import Image from "next/image";
import { useState } from "react";

export function DishImage({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden
        className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,#f3eee1,#edf0ec)] text-2xl"
      >
        🍛
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}
