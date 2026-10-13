"use client"

import { useState } from "react"
import { InstallSteps } from "@/components/install-steps"
import { useNeedsHomeScreenApp } from "@/lib/push"

// Front page, iPhone/iPad Safari only: a way to set up notifications at any time,
// even after tapping "Not now" on the order confirmation tip.
// Hidden in the home-screen app, on Android and on computers.
export function GetNotificationsLink() {
  const needsHomeScreenApp = useNeedsHomeScreenApp()
  const [open, setOpen] = useState(false)
  if (!needsHomeScreenApp) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
      >
        🔔 Get notifications
      </button>
      {open && (
        <InstallSteps
          buttonLabel="Got it"
          onButton={() => setOpen(false)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
