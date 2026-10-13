// Staff orders, stored in Supabase.
//
// Staff never log in and can't read the orders table directly. Everything goes
// through three database functions: place_order, get_my_orders and get_usual.

import { useEffect, useState } from "react"
import { getDeviceId } from "@/lib/device-id"
import { createClient } from "@/lib/supabase/client"
import type { Choices, Drink, Milk, Sugar } from "@/lib/menu"

export type OrderStatus = "new" | "ready"

/** What was ordered: a drink plus the choices that apply to it. */
export type OrderDetails = Choices & { slug: string }

/** One of this device's orders, as returned by get_my_orders. */
export type MyOrder = OrderDetails & {
  id: string
  status: OrderStatus
  /** ISO timestamps */
  createdAt: string
  scheduledFor?: string
  readyAt?: string
  /** Set when the barista tapped "Delay". */
  delayedAt?: string
}

// How often to check for status changes.
export const STATUS_CHECK_MS = 5_000

// Ready orders stop being shown this long after they were marked ready.
// Orders that are still "new" are always shown.
export const READY_SHOWN_MINUTES = 20

/** False once a ready order has been ready for more than 20 minutes. */
export function isStillShown(order: MyOrder, now: number) {
  if (order.status !== "ready" || !order.readyAt) return true
  return now - Date.parse(order.readyAt) < READY_SHOWN_MINUTES * 60_000
}

// ---------- Talking to the database ----------

type OrderRow = {
  drink: string
  milk: string | null
  sugar: string
  sugar_scoops: number | null
  shots: number | null
}

function fromRow(row: OrderRow): OrderDetails {
  return {
    slug: row.drink,
    milk: (row.milk as Milk | null) ?? undefined,
    sugar: row.sugar as Sugar,
    scoops: row.sugar_scoops ?? undefined,
    shots: row.shots ?? undefined,
  }
}

/** Places an order and returns its id. Only the choices that apply to the drink are sent. */
export async function placeOrder({
  staffName,
  drink,
  choices,
  scheduledFor,
}: {
  staffName: string
  drink: Drink
  choices: Choices
  /** ISO timestamp, or leave out for "now". */
  scheduledFor?: string
}) {
  const { data, error } = await createClient().rpc("place_order", {
    p_device_id: getDeviceId(),
    p_staff_name: staffName,
    p_drink: drink.slug,
    p_milk: drink.milk ? (choices.milk ?? null) : null,
    p_sugar: choices.sugar,
    p_sugar_scoops: choices.sugar === "extra" ? (choices.scoops ?? null) : null,
    p_shots: drink.shots ? (choices.shots ?? null) : null,
    p_scheduled_for: scheduledFor ?? null,
  })
  if (error) throw error
  return data as string
}

/** A friendly message for a failed order (the database explains closed hours and bad times). */
export function orderErrorMessage(error: unknown) {
  const message = (error as { message?: string } | null)?.message ?? ""
  if (message.startsWith("CLOSED:")) {
    return "Sorry, the coffee bar is closed right now. It's open 9am to 6pm."
  }
  if (message.startsWith("BAD_TIME:")) {
    return "That time isn't available any more. Please pick a time later today between 9am and 6pm."
  }
  return "Sorry, we couldn't send your order. Please check your connection and try again."
}

/** This device's orders from the last day, newest first. */
export async function getMyOrders(): Promise<MyOrder[]> {
  const { data, error } = await createClient().rpc("get_my_orders", {
    p_device_id: getDeviceId(),
  })
  if (error) throw error
  type Row = OrderRow & {
    id: string
    status: OrderStatus
    created_at: string
    scheduled_for: string | null
    ready_at: string | null
    delayed_at: string | null
  }
  return (data as Row[])
    .map((row) => ({
      ...fromRow(row),
      id: row.id,
      status: row.status,
      createdAt: row.created_at,
      scheduledFor: row.scheduled_for ?? undefined,
      readyAt: row.ready_at ?? undefined,
      delayedAt: row.delayed_at ?? undefined,
    }))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

/** The person's most-ordered exact order (if ordered at least twice), or null. */
export async function getUsual(staffName: string): Promise<OrderDetails | null> {
  const { data, error } = await createClient().rpc("get_usual", { p_staff_name: staffName })
  if (error) throw error
  const row = (data as OrderRow[])[0]
  return row ? fromRow(row) : null
}

// ---------- React hooks ----------

/**
 * This device's orders, checked again every 5 seconds. `null` until the first answer arrives.
 * Ready orders drop out 20 minutes after they were marked ready.
 */
export function useMyOrders() {
  const [orders, setOrders] = useState<MyOrder[] | null>(null)

  useEffect(() => {
    let cancelled = false
    async function check() {
      try {
        const latest = await getMyOrders()
        const now = Date.now()
        if (!cancelled) setOrders(latest.filter((order) => isStillShown(order, now)))
      } catch {
        // Keep showing what we had; the next check will try again.
      }
    }
    check()
    const timer = setInterval(check, STATUS_CHECK_MS)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  return orders
}

/** The person's usual order. `undefined` while loading, `null` if they don't have one yet. */
export function useUsual(staffName: string | null | undefined) {
  const [usual, setUsual] = useState<{ name: string; order: OrderDetails | null } | null>(null)

  useEffect(() => {
    if (!staffName) return
    let cancelled = false
    getUsual(staffName)
      .then((order) => !cancelled && setUsual({ name: staffName, order }))
      .catch(() => !cancelled && setUsual({ name: staffName, order: null }))
    return () => {
      cancelled = true
    }
  }, [staffName])

  // Ignore an answer that belongs to a previous name.
  return usual && usual.name === staffName ? usual.order : undefined
}

// ---------- Dubai time ----------

const DUBAI = "Asia/Dubai"

/** "2026-10-13" — today's date in Dubai. */
function dubaiDate(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: DUBAI }).format(date)
}

export function isTodayInDubai(iso: string) {
  return dubaiDate(new Date(iso)) === dubaiDate(new Date())
}

/** "14:30" picked for today in Dubai -> a proper timestamp. Dubai is always UTC+4 (no daylight saving). */
export function dubaiTimeToday(time: string) {
  return new Date(`${dubaiDate(new Date())}T${time}:00+04:00`).toISOString()
}

/** ISO timestamp -> "2:30 pm" in Dubai time. */
export function formatDubaiTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DUBAI,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .toLowerCase()
}
