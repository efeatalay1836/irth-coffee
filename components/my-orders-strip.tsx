"use client"

import { cn } from "@/lib/utils"
import { getDrink } from "@/lib/menu"
import { formatDubaiTime, isTodayInDubai, useMyOrders, type MyOrder } from "@/lib/orders"
import { useReadyAlert } from "@/lib/ready-alert"

// Today's orders from this phone, with their status. Checked every 5 seconds.
// Hidden when there are none.
export function MyOrdersStrip() {
  const orders = useMyOrders()?.filter((order) => isTodayInDubai(order.createdAt))
  // Chime, vibrate and change the tab title when one turns ready.
  useReadyAlert(orders?.map((order) => ({ id: order.id, ready: order.status === "ready" })) ?? null)
  if (!orders?.length) return null

  return (
    <section className="mt-6">
      <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-muted-foreground">
        YOUR ORDERS
      </h2>
      <ul className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1">
        {orders.map((order) => (
          <OrderChip key={order.id} order={order} />
        ))}
      </ul>
    </section>
  )
}

function OrderChip({ order }: { order: MyOrder }) {
  const ready = order.status === "ready"
  // The barista tapped "Delay"; once it's ready, "Ready for pickup" takes over.
  const delayed = !ready && !!order.delayedAt
  return (
    <li className="shrink-0 rounded-2xl border bg-card py-2.5 pr-3 pl-4">
      <div className="flex items-center gap-3">
        <span className="font-semibold">{getDrink(order.slug)?.name ?? order.slug}</span>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold",
            ready ? "bg-[#DDF0E1] text-[#2E6B3E]" : "bg-cappuccino text-espresso"
          )}
        >
          {ready
            ? "Ready for pickup"
            : delayed
              ? "Short delay"
              : order.scheduledFor
                ? `For ${formatDubaiTime(order.scheduledFor)}`
                : "Ordered"}
        </span>
      </div>
      {delayed && (
        <p className="mt-1 text-xs text-muted-foreground">
          Sorry, there&apos;s a short delay with your order
        </p>
      )}
    </li>
  )
}
