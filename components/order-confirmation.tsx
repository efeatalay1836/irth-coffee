"use client"

import { getDrink } from "@/lib/menu"
import { describeOrder, type Order } from "@/lib/order-history"
import { useUserName } from "@/lib/user-name"

// Full-screen "Thanks!" screen shown after an order is placed.
export function OrderConfirmation({ order, onBack }: { order: Order; onBack: () => void }) {
  const name = useUserName()
  const drinkName = getDrink(order.slug)?.name ?? "drink"

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-background px-6 py-12 text-center">
      <div className="flex size-24 items-center justify-center rounded-full bg-cappuccino">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-12 text-mocha"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>

      <h1 className="mt-6 text-4xl leading-tight font-semibold">
        {name ? `Thanks, ${name}!` : "Thank you!"}
      </h1>
      <p className="mt-2 max-w-xs text-lg text-muted-foreground">
        {order.scheduledFor
          ? `Your ${drinkName} is scheduled for ${formatTime(order.scheduledFor)}.`
          : `Your ${drinkName} is on its way.`}
      </p>

      <div className="mt-6 w-full max-w-xs rounded-lg border bg-card px-5 py-4">
        <p className="font-heading text-lg font-semibold">{drinkName}</p>
        <p className="mt-1 text-sm text-muted-foreground">{describeOrder(order)}</p>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="mt-8 flex h-14 w-full max-w-xs items-center justify-center rounded-full bg-primary text-lg font-semibold text-white active:bg-espresso"
      >
        Back to menu
      </button>
    </div>
  )
}

// "14:30" -> "2:30 pm"
export function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  const suffix = hours < 12 ? "am" : "pm"
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`
}
