"use client"

import { useState } from "react"
import { InstallSteps } from "@/components/install-steps"
import { declineNotificationSetup, useShouldAskAboutNotifications } from "@/lib/push"

// iPhone/iPad Safari only (not the home-screen app): before an order is sent, ask
// "Want a notification when your coffee is ready?"
// - "Yes, set it up": the order is NOT sent; show the home-screen steps instead.
// - "No, just order": send the order now, and never ask again on this device.
//
// Usage: const ask = useNotificationQuestion()
//        onClick={() => ask.beforeOrdering(sendOrder)}   and render {ask.popup}
export function useNotificationQuestion() {
  const shouldAsk = useShouldAskAboutNotifications()
  const [pending, setPending] = useState<(() => void) | null>(null)
  const [showSteps, setShowSteps] = useState(false)

  function beforeOrdering(sendOrder: () => void) {
    if (shouldAsk) setPending(() => sendOrder)
    else sendOrder()
  }

  const close = () => {
    setPending(null)
    setShowSteps(false)
  }

  let popup = null
  if (pending && showSteps) {
    popup = <InstallSteps buttonLabel="Got it" onButton={close} onClose={close} />
  } else if (pending) {
    popup = (
      <Question
        onYes={() => setShowSteps(true)}
        onNo={() => {
          declineNotificationSetup()
          const sendOrder = pending
          close()
          sendOrder()
        }}
        onClose={close}
      />
    )
  }

  return { beforeOrdering, popup }
}

function Question({
  onYes,
  onNo,
  onClose,
}: {
  onYes: () => void
  onNo: () => void
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-espresso/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-question-title"
        className="w-full max-w-md rounded-3xl bg-card p-6 text-center text-espresso"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="text-4xl" aria-hidden>
          🔔
        </p>
        <h2 id="notification-question-title" className="mt-2 text-2xl leading-tight font-semibold">
          Want a notification when your coffee is ready?
        </h2>
        <button
          type="button"
          autoFocus
          onClick={onYes}
          className="mt-6 h-14 w-full rounded-full bg-primary text-lg font-semibold text-white active:bg-espresso"
        >
          Yes, set it up
        </button>
        <button
          type="button"
          onClick={onNo}
          className="mt-2 h-14 w-full rounded-full text-lg font-semibold text-mocha active:bg-cappuccino"
        >
          No, just order
        </button>
      </div>
    </div>
  )
}
