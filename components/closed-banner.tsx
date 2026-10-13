"use client"

import { useOpeningStatus } from "@/lib/opening-hours"

// Shown at the top of the front page outside opening hours (9am–6pm Dubai time).
// The menu can still be browsed.
export function ClosedBanner() {
  const opening = useOpeningStatus()
  if (opening !== "before" && opening !== "after") return null

  return (
    <div role="status" className="mb-5 rounded-2xl bg-cappuccino px-4 py-3">
      <p className="font-semibold">The coffee bar is closed. Open 9am–6pm.</p>
      <p className="mt-0.5 text-sm">
        {opening === "before"
          ? "You can still schedule an order for later today."
          : "Back tomorrow at 9am."}
      </p>
    </div>
  )
}
