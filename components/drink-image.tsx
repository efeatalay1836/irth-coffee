"use client"

import Image from "next/image"
import { useState } from "react"
import { cn } from "@/lib/utils"

// Shows the drink's photo. If the drink has no photo yet (or it fails to load),
// a simple placeholder cup is shown instead.
export function DrinkImage({
  src,
  alt,
  sizes,
  preload,
  className,
}: {
  src?: string
  alt: string
  sizes: string
  preload?: boolean
  className?: string
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "missing">(
    src ? "loading" : "missing"
  )

  return (
    <div
      // With no photo, the placeholder still needs the drink name for screen readers
      // (unless alt is empty because the name is already shown next to it).
      role={src || !alt ? undefined : "img"}
      aria-label={src || !alt ? undefined : alt}
      className={cn(
        "relative aspect-square w-full overflow-hidden rounded-lg bg-cappuccino",
        className
      )}
    >
      {status !== "loaded" && <PlaceholderCup />}
      {src && status !== "missing" && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          className={cn(
            "object-cover transition-opacity duration-300",
            status === "loaded" ? "opacity-100" : "opacity-0"
          )}
          // The image may finish (or fail) before the page becomes interactive,
          // so also check its state as soon as it's attached.
          ref={(img) => {
            if (img?.complete) setStatus(img.naturalWidth > 0 ? "loaded" : "missing")
          }}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("missing")}
        />
      )}
    </div>
  )
}

function PlaceholderCup() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="absolute inset-0 m-auto h-1/2 w-1/2 text-caramel"
    >
      {/* steam */}
      <path d="M24 10c-2 3 2 5 0 8M32 8c-2 3 2 5 0 8M40 10c-2 3 2 5 0 8" />
      {/* cup */}
      <path d="M14 26h32v12a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14V26Z" />
      {/* handle */}
      <path d="M46 30h3a6 6 0 0 1 0 12h-4" />
      {/* saucer */}
      <path d="M10 57h40" />
    </svg>
  )
}
