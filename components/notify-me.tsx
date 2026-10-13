"use client"

import { useState } from "react"
import { enablePush, usePushStatus } from "@/lib/push"

// On the confirmation screen: offer to send a notification when the order is ready.
export function NotifyMe() {
  const [status, setStatus] = usePushStatus()
  const [asking, setAsking] = useState(false)

  if (status === "enabled") {
    return (
      <p className="mt-4 rounded-full bg-cappuccino px-4 py-2 text-sm font-medium">
        We&apos;ll notify you when it&apos;s ready
      </p>
    )
  }

  if (status === "available") {
    return (
      <button
        type="button"
        disabled={asking}
        onClick={async () => {
          setAsking(true)
          setStatus(await enablePush())
          setAsking(false)
        }}
        className="mt-4 h-12 rounded-full border-2 border-mocha px-6 text-base font-semibold text-mocha active:bg-cappuccino disabled:opacity-60"
      >
        Notify me when it&apos;s ready
      </button>
    )
  }

  // iPhone/iPad Safari ("ios-install") is asked before ordering instead
  // (see components/notification-question.tsx), so nothing is shown here.
  // Still checking, unsupported or blocked: show nothing.
  return null
}
