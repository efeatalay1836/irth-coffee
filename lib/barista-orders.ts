// Orders as the barista sees them, and the rules for the barista's queue.
//
// The barista is logged in, so (unlike staff) they can read and update the
// public.orders table directly. New orders arrive live through Supabase Realtime.

import { useCallback, useEffect, useState } from "react"
import type { Milk, Sugar } from "@/lib/menu"
import { createClient } from "@/lib/supabase/client"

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
  createdAt: string
  /** When the order should be ready (ISO date string); missing if ordered for now. */
  scheduledFor?: string
  /** Set when the barista tapped "Delay" (ISO date string). */
  delayedAt?: string
  stage: Stage
}

// A scheduled order joins the queue this long before its scheduled time.
export const SCHEDULE_LEAD_MINUTES = 10

// ---------- Data ----------

type OrderRow = {
  id: string
  staff_name: string
  drink: string
  milk: string | null
  sugar: string
  sugar_scoops: number | null
  shots: number | null
  scheduled_for: string | null
  status: Stage
  created_at: string
  delayed_at: string | null
}

const COLUMNS =
  "id, staff_name, drink, milk, sugar, sugar_scoops, shots, scheduled_for, status, created_at, delayed_at"

function fromRow(row: OrderRow): BaristaOrder {
  return {
    id: row.id,
    staffName: row.staff_name,
    slug: row.drink,
    milk: (row.milk as Milk | null) ?? undefined,
    sugar: row.sugar as Sugar,
    scoops: row.sugar_scoops ?? undefined,
    shots: row.shots ?? undefined,
    createdAt: row.created_at,
    scheduledFor: row.scheduled_for ?? undefined,
    delayedAt: row.delayed_at ?? undefined,
    stage: row.status,
  }
}

/**
 * All orders that aren't ready yet, kept up to date live.
 * `orders` is null until the first load finishes.
 */
export function useBaristaOrders() {
  const [orders, setOrders] = useState<BaristaOrder[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [live, setLive] = useState(true)
  const [supabase] = useState(createClient)

  const loadAll = useCallback(async () => {
    const { data, error } = await supabase.from("orders").select(COLUMNS).eq("status", "new")
    if (error) {
      setLoadFailed(true)
      return
    }
    setLoadFailed(false)
    setOrders((data as OrderRow[]).map(fromRow))
  }, [supabase])

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null
    let cancelled = false

    async function start() {
      // Make sure live updates use the barista's login, so the security rules let them through.
      await supabase.realtime.setAuth()
      if (cancelled) return

      channel = supabase
        .channel("barista-orders")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (change) =>
          applyChange(change.new as OrderRow)
        )
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, (change) =>
          applyChange(change.new as OrderRow)
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            setLive(true)
            // (Re)connected: load everything, in case anything changed while we weren't listening.
            loadAll()
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
            setLive(false)
          }
        })
    }

    // A new or changed order: keep it if it's still "new", otherwise remove it.
    function applyChange(row: OrderRow) {
      setOrders((current) => {
        if (!current) return current
        const others = current.filter((order) => order.id !== row.id)
        return row.status === "new" ? [...others, fromRow(row)] : others
      })
    }

    start()
    return () => {
      cancelled = true
      if (channel) supabase.removeChannel(channel)
    }
  }, [supabase, loadAll])

  /** Marks the order ready. Returns false if it couldn't be saved. */
  async function markReady(id: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status: "ready", ready_at: new Date().toISOString() })
      .eq("id", id)
    if (error) return false
    setOrders((current) => current?.filter((order) => order.id !== id) ?? current)
    // Tell the staff member's phone. A failed notification never undoes "ready".
    notify(id, "ready")
    return true
  }

  /** Marks the order delayed (it stays in the queue). Returns false if it couldn't be saved. */
  async function markDelayed(id: string) {
    const delayedAt = new Date().toISOString()
    const { error } = await supabase.from("orders").update({ delayed_at: delayedAt }).eq("id", id)
    if (error) return false
    setOrders(
      (current) =>
        current?.map((order) => (order.id === id ? { ...order, delayedAt } : order)) ?? current
    )
    notify(id, "delay")
    return true
  }

  return { orders, loadFailed, live, markReady, markDelayed, retry: loadAll }
}

// Sends the staff member a push notification. Never throws: a failed
// notification must not affect the order itself.
function notify(orderId: string, kind: "ready" | "delay") {
  fetch("/api/notify-ready", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId, kind }),
  }).catch(() => {})
}

// ---------- Queue rules ----------

/** Queue order: the scheduled time for scheduled orders, otherwise when it was placed. */
function sortTime(order: BaristaOrder) {
  return Date.parse(order.scheduledFor ?? order.createdAt)
}

/** True if a scheduled order is still more than 10 minutes away. */
function isComingUp(order: BaristaOrder, now: number) {
  return (
    !!order.scheduledFor &&
    Date.parse(order.scheduledFor) - SCHEDULE_LEAD_MINUTES * 60_000 > now
  )
}

/** Splits orders into what the barista screen shows. `now` is a timestamp in milliseconds. */
export function buildQueue(orders: BaristaOrder[], now: number) {
  const newOrders = orders
    .filter((order) => order.stage === "new")
    .sort((a, b) => sortTime(a) - sortTime(b))

  // Scheduled orders that haven't joined the queue yet, soonest first.
  const comingUp = newOrders.filter((order) => isComingUp(order, now))

  // The queue, oldest first: the first is next up, the rest follow.
  const [nextUp = null, ...then] = newOrders.filter((order) => !isComingUp(order, now))

  return { comingUp, nextUp, then, activeCount: then.length + (nextUp ? 1 : 0) }
}
