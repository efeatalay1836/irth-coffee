"use client"

import { useState } from "react"
import { OrderConfirmation } from "@/components/order-confirmation"
import { getDrink } from "@/lib/menu"
import { describeOrder, saveOrder, useUsualOrder, type Order } from "@/lib/order-history"

// "The usual" — only shown once the same exact order has been placed enough times.
// Tapping "Order" places that order straight away.
export function UsualCard() {
  const usual = useUsualOrder()
  const [placed, setPlaced] = useState<Order | null>(null)

  if (placed) {
    return <OrderConfirmation order={placed} onBack={() => setPlaced(null)} />
  }

  const drink = usual && getDrink(usual.slug)
  if (!usual || !drink) return null

  function orderUsual() {
    if (!usual) return
    const order: Order = { ...usual, placedAt: new Date().toISOString(), scheduledFor: undefined }
    saveOrder(order)
    setPlaced(order)
  }

  return (
    <section className="mt-6 flex items-center justify-between gap-4 rounded-lg bg-primary p-5 text-white">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.2em]">THE USUAL</p>
        <p className="mt-1 font-heading text-xl font-semibold">{drink.name}</p>
        <p className="mt-0.5 text-sm font-medium">{describeOrder(usual)}</p>
      </div>
      <button
        type="button"
        onClick={orderUsual}
        className="shrink-0 rounded-full bg-white px-5 py-2 text-sm font-semibold text-poppy active:scale-95"
      >
        Order
      </button>
    </section>
  )
}
