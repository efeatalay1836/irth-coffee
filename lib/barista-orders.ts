// Orders as the barista sees them, and the rules for the barista's queue.
//
// For now the orders are sample data kept in React state. To switch to the
// database later, only the "Data" section below needs to change.

import { useState } from "react"
import type { Milk, Sugar } from "@/lib/menu"
import { getSampleOrders } from "@/lib/sampleOrders"

export type Stage = "new" | "ready"

export type BaristaOrder = {
  id: string
  staffName: string
  /** Drink slug from lib/menu.ts, e.g. "latte". */
  slug: string
  milk?: Milk
  sugar: Sugar
  scoops?: number
  shots?: number
  /** When the order was placed (ISO date string). */
  placedAt: string
  /** When the order should be ready (ISO date string); missing if ordered for now. */
  scheduledFor?: string
  stage: Stage
}

// A scheduled order joins the queue as "new" this long before its scheduled time.
export const SCHEDULE_LEAD_MINUTES = 10

// ---------- Data (swap this section for the database later) ----------

export function useBaristaOrders(startTime: number) {
  const [orders, setOrders] = useState(() => getSampleOrders(startTime))

  // Later, this is when the staff member's "your drink is ready" notification is sent.
  function markReady(id: string) {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, stage: "ready" } : order))
    )
  }

  return { orders, markReady }
}

// ---------- Queue rules ----------

/** The moment an order joins the queue: when placed, or 10 minutes before its scheduled time. */
export function queuedAt(order: BaristaOrder) {
  if (!order.scheduledFor) return Date.parse(order.placedAt)
  return Date.parse(order.scheduledFor) - SCHEDULE_LEAD_MINUTES * 60_000
}

/** Splits orders into what the barista screen shows. `now` is a timestamp in milliseconds. */
export function buildQueue(orders: BaristaOrder[], now: number) {
  const byQueueTime = (a: BaristaOrder, b: BaristaOrder) => queuedAt(a) - queuedAt(b)
  // Ready orders are done and leave the screen.
  const newOrders = orders.filter((order) => order.stage === "new").sort(byQueueTime)

  // Scheduled orders that haven't joined the queue yet, soonest first.
  const comingUp = newOrders.filter((order) => queuedAt(order) > now)

  // The queue, oldest first: the first is next up, the rest follow.
  const [nextUp = null, ...then] = newOrders.filter((order) => queuedAt(order) <= now)

  return { comingUp, nextUp, then, activeCount: then.length + (nextUp ? 1 : 0) }
}
