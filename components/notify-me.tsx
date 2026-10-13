"use client"

import { useState } from "react"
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
            onClose={() => setShowSteps(false)}
            onNotNow={() => {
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

function InstallSteps({ onClose, onNotNow }: { onClose: () => void; onNotNow: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-espresso/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-steps-title"
        className="w-full max-w-md rounded-3xl bg-card p-6 text-left"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="install-steps-title" className="text-2xl leading-tight font-semibold">
          Get notified when it&apos;s ready
        </h2>
        <ol className="mt-4 flex flex-col gap-3 text-base">
          <Step number={1}>
            Tap <strong>Share</strong> (the square with an arrow)
          </Step>
          <Step number={2}>
            Choose <strong>Add to Home Screen</strong>
          </Step>
          <Step number={3}>
            Open <strong>IRTH Coffee</strong> from the new icon
          </Step>
        </ol>
        <button
          type="button"
          autoFocus
          onClick={onNotNow}
          className="mt-6 h-14 w-full rounded-full bg-primary text-lg font-semibold text-white active:bg-espresso"
        >
          Not now
        </button>
      </div>
    </div>
  )
}

function Step({ number, children }: { number: number; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cappuccino text-sm font-semibold">
        {number}
      </span>
      <span>{children}</span>
    </li>
  )
}
