// Orders as the barista sees them, and the rules for the barista's queue.
//
// For now the orders are sample data kept in React state. To switch to the
// database later, only the "Data" section below needs to change.

import { useState } from "react"
import { getSampleOrders } from "@/lib/sampleOrders"

export type Stage = "new" | "making" | "ready" | "collected"

export type BaristaOrder = {
  id: string
  staffName: string
  /** Drink slug from lib/menu.ts, e.g. "latte". */
  slug: string
  milk?: string
  sugar: string
  scoops?: string
  shots?: string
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

  function setStage(id: string, stage: Stage) {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, stage } : order))
    )
  }

  return { orders, setStage }
}

// ---------- Queue rules ----------

/** The moment an order joins the queue: when placed, or 10 minutes before its scheduled time. */
export function queuedAt(order: BaristaOrder) {
  if (!order.scheduledFor) return Date.parse(order.placedAt)
  return Date.parse(order.scheduledFor) - SCHEDULE_LEAD_MINUTES * 60_000
}

export function nextStage(stage: Stage): Stage {
  if (stage === "new") return "making"
  if (stage === "making") return "ready"
  return "collected"
}

/** Splits orders into what the barista screen shows. `now` is a timestamp in milliseconds. */
export function buildQueue(orders: BaristaOrder[], now: number) {
  const byQueueTime = (a: BaristaOrder, b: BaristaOrder) => queuedAt(a) - queuedAt(b)
  const notCollected = orders.filter((order) => order.stage !== "collected")

  // Scheduled orders that haven't joined the queue yet, soonest first.
  const comingUp = notCollected
    .filter((order) => order.stage === "new" && queuedAt(order) > now)
    .sort(byQueueTime)

  // Everything in the queue (new, making, ready), oldest first.
  const active = notCollected.filter((order) => !comingUp.includes(order)).sort(byQueueTime)

  // Work on an order already being made first; otherwise the oldest new one.
  const nextUp =
    active.find((order) => order.stage === "making") ??
    active.find((order) => order.stage === "new") ??
    null

  // Everything else, oldest first, with ready orders at the bottom.
  const rest = active.filter((order) => order !== nextUp)
  const then = [
    ...rest.filter((order) => order.stage !== "ready"),
    ...rest.filter((order) => order.stage === "ready"),
  ]

  return { comingUp, nextUp, then, activeCount: active.length }
}
