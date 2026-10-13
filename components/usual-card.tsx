"use client"

import { useState } from "react"
import { useNotificationQuestion } from "@/components/notification-question"
import { OrderConfirmation } from "@/components/order-confirmation"
import { describeChoices, getDrink } from "@/lib/menu"
import { useOpeningStatus } from "@/lib/opening-hours"
import { orderErrorMessage, placeOrder, useUsual, type OrderDetails } from "@/lib/orders"
import { useUserName } from "@/lib/user-name"

// "The usual" card plus the heading above the drink grid.
// The card only appears once the database says the person has a usual
// (the same exact order placed at least twice). Tapping "Order" places it straight away.
export function UsualSection() {
  const name = useUserName()
  const usual = useUsual(name)
  const opening = useOpeningStatus()
  // iPhone Safari: asks about notifications before the first order.
  const notificationQuestion = useNotificationQuestion()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [placedId, setPlacedId] = useState<string | null>(null)

  const drink = usual && getDrink(usual.slug)

  async function orderUsual(order: OrderDetails) {
    if (!drink || !name) return
    setSending(true)
    setError(null)
    try {
      setPlacedId(await placeOrder({ staffName: name, drink, choices: order }))
    } catch (failure) {
      setError(orderErrorMessage(failure))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {usual && drink && (
        <section className="mt-6 rounded-lg bg-primary p-5 text-white">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.2em]">THE USUAL</p>
              <p className="mt-1 font-heading text-xl font-semibold">{drink.name}</p>
              <p className="mt-0.5 text-sm font-medium">{describeChoices(usual)}</p>
            </div>
            <button
              type="button"
              // "The usual" is ordered for now, so only while the coffee bar is open.
              disabled={sending || opening !== "open"}
              onClick={() => notificationQuestion.beforeOrdering(() => orderUsual(usual))}
              className="shrink-0 rounded-full bg-white px-5 py-2 text-sm font-semibold text-mocha active:scale-95 disabled:opacity-70"
            >
              {sending ? "Sending…" : opening === "open" || opening === null ? "Order" : "Closed"}
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-white px-3 py-2 text-sm text-espresso">
              {error}
            </p>
          )}
        </section>
      )}

      <h2 className="mt-10 text-2xl font-semibold">
        {usual ? "Or, switch it up!" : "Choose your drink"}
      </h2>

      {notificationQuestion.popup}

      {placedId && usual && (
        <OrderConfirmation orderId={placedId} order={usual} onBack={() => setPlacedId(null)} />
      )}
    </>
  )
}
