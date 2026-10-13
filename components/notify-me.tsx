"use client"

import { useState } from "react"
import { InstallSteps } from "@/components/install-steps"
import { dismissInstallTip, enablePush, usePushStatus } from "@/lib/push"

// On the confirmation screen: offer to send a notification when the order is ready.
export function NotifyMe() {
  const [status, setStatus] = usePushStatus()
  const [asking, setAsking] = useState(false)
  const [showSteps, setShowSteps] = useState(false)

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

  if (status === "ios-install") {
    // iPhone/iPad Safari can only notify once the app is on the home screen.
    // A small link, with the steps in a popup.
    return (
      <>
        <button
          type="button"
          onClick={() => setShowSteps(true)}
          className="mt-3 text-sm text-muted-foreground underline underline-offset-4"
        >
          Want a notification? Add IRTH Coffee to your home screen.
        </button>
        {showSteps && (
          <InstallSteps
            buttonLabel="Not now"
            onClose={() => setShowSteps(false)}
            // "Not now" hides this tip on this device for good.
            // (The "🔔 Get notifications" link on the front page stays available.)
            onButton={() => {
              dismissInstallTip()
              setStatus("unavailable")
            }}
          />
        )}
      </>
    )
  }

  // Still checking, unsupported or blocked: show nothing.
  return null
}
