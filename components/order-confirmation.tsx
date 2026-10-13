"use client"

import { useEffect } from "react"
import { NotifyMe } from "@/components/notify-me"
import { cn } from "@/lib/utils"
import { describeChoices, getDrink } from "@/lib/menu"
import { formatDubaiTime, useMyOrders, type OrderDetails } from "@/lib/orders"
import { useReadyAlert } from "@/lib/ready-alert"
import { useUserName } from "@/lib/user-name"

// Full-screen "Thanks!" screen shown after an order is placed. While it's open it
// checks the order's status every 5 seconds, so it changes when the barista marks it ready.
// 20 minutes after it's ready the order is no longer shown, so the screen closes itself.
export function OrderConfirmation({
  orderId,
  order,
  scheduledFor,
  onBack,
}: {
  orderId: string
  order: OrderDetails
  /** ISO timestamp if the order was scheduled for later. */
  scheduledFor?: string
  onBack: () => void
}) {
  const name = useUserName()
  const drinkName = getDrink(order.slug)?.name ?? "drink"
  const myOrders = useMyOrders()
  const mine = myOrders?.find((candidate) => candidate.id === orderId)
  const isReady = mine?.status === "ready"
  // The barista tapped "Delay". Once it's ready, the ready message takes over.
  const isDelayed = !isReady && !!mine?.delayedAt
  // The latest check no longer includes this order: it was picked up a while ago.
  const expired = myOrders !== null && !mine
  // Chime, vibrate and change the tab title when it turns ready.
  useReadyAlert(mine ? [{ id: mine.id, ready: isReady }] : null)

  useEffect(() => {
    if (expired) onBack()
  }, [expired, onBack])

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-background px-6 py-12 text-center">
      <div
        className={cn(
          "flex size-24 items-center justify-center rounded-full",
          isReady ? "bg-[#DDF0E1]" : "bg-cappuccino"
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={cn("size-12", isReady ? "text-[#2E6B3E]" : "text-mocha")}
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>

      <h1 className="mt-6 text-4xl leading-tight font-semibold">
        {name ? `Thanks, ${name}!` : "Thank you!"}
      </h1>

      {/* Read out by screen readers when the status changes */}
      <p role="status" className="mt-2 max-w-xs text-xl font-semibold">
        {isReady ? "Your order is ready for pickup!" : "We've got your order"}
      </p>
      {isDelayed && (
        <p className="mt-3 max-w-xs rounded-2xl bg-cappuccino px-4 py-2.5 text-base">
          Sorry, there&apos;s a short delay with your order
        </p>
      )}
      {!isReady && !isDelayed && (
        <p className="mt-1 max-w-xs text-base text-muted-foreground">
          {scheduledFor
            ? `It'll be ready around ${formatDubaiTime(scheduledFor)}.`
            : "We'll update this page when it's ready."}
        </p>
      )}
      {!isReady && <NotifyMe />}

      <div className="mt-6 w-full max-w-xs rounded-lg border bg-card px-5 py-4">
        <p className="font-heading text-lg font-semibold">{drinkName}</p>
        <p className="mt-1 text-sm text-muted-foreground">{describeChoices(order)}</p>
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
