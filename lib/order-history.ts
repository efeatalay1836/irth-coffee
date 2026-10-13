// Order history and "The usual".
//
// For now orders are kept in the browser's localStorage. Everything that
// reads or writes them lives in this file, so switching to a database later
// only means changing the "Storage" section below.

import { useMemo, useSyncExternalStore } from "react"
import { EXTRA_SUGAR, getDrink, type Choices, type Drink } from "@/lib/menu"

export type Order = {
  slug: string
  milk?: string
  sugar: string
  scoops?: string
  shots?: string
  /** When the order was placed (ISO date string). */
  placedAt: string
  /** "HH:MM" (Dubai time) if scheduled for later today; missing if ordered for now. */
  scheduledFor?: string
}

// How many times the exact same order must be placed to become "The usual".
export const USUAL_MIN_ORDERS = 2

// ---------- Storage (swap this section for the database later) ----------

const STORAGE_KEY = "irth-orders"
const CHANGE_EVENT = "irth-orders-change"

function readRaw() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function parse(raw: string | null): Order[] {
  if (!raw) return []
  try {
    const orders = JSON.parse(raw)
    return Array.isArray(orders) ? orders : []
  } catch {
    return []
  }
}

export function saveOrder(order: Order) {
  const orders = [...parse(readRaw()), order]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch {
    // Storage can be blocked (e.g. some private browsing modes); just carry on.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

/** All past orders, oldest first. Empty while rendering on the server. */
export function useOrderHistory(): Order[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null)
  return useMemo(() => parse(raw), [raw])
}

// ---------- Building orders ----------

/** Turns the choices made on a drink page into an order, keeping only what applies to that drink. */
export function createOrder(drink: Drink, choices: Choices, scheduledFor?: string): Order {
  return {
    slug: drink.slug,
    milk: drink.milk ? choices.milk : undefined,
    sugar: choices.sugar ?? "",
    scoops: choices.sugar === EXTRA_SUGAR ? choices.scoops : undefined,
    shots: drink.shots ? choices.shots : undefined,
    placedAt: new Date().toISOString(),
    scheduledFor,
  }
}

type OrderOptions = Pick<Order, "milk" | "sugar" | "scoops" | "shots">

/** e.g. ["Oat", "Extra sugar (3 scoops)", "2 shots"] — only the options that apply. */
export function orderOptions(order: OrderOptions) {
  const sugar = order.sugar === EXTRA_SUGAR ? `${EXTRA_SUGAR} (${order.scoops})` : order.sugar
  return [order.milk, sugar, order.shots].filter((option): option is string => !!option)
}

/** e.g. "Oat · Extra sugar (3 scoops) · 2 shots" */
export function describeOrder(order: OrderOptions) {
  return orderOptions(order).join(" · ")
}

// ---------- The usual ----------

// Two orders are "the same" when drink, milk, sugar, scoops and shots all match.
function sameOrderKey(order: Order) {
  return [order.slug, order.milk, order.sugar, order.scoops, order.shots]
    .map((part) => part ?? "")
    .join("|")
}

/**
 * The order placed most often, if it has been placed at least USUAL_MIN_ORDERS times.
 * Ties go to the one ordered most recently. Returns null if nothing qualifies yet.
 */
export function findUsual(orders: Order[]) {
  const counts = new Map<string, { order: Order; count: number; lastIndex: number }>()
  orders.forEach((order, index) => {
    if (!getDrink(order.slug)) return // drink no longer on the menu
    const key = sameOrderKey(order)
    const entry = counts.get(key)
    counts.set(key, { order, count: (entry?.count ?? 0) + 1, lastIndex: index })
  })

  let best: { order: Order; count: number; lastIndex: number } | null = null
  for (const entry of counts.values()) {
    if (entry.count < USUAL_MIN_ORDERS) continue
    if (
      !best ||
      entry.count > best.count ||
      (entry.count === best.count && entry.lastIndex > best.lastIndex)
    ) {
      best = entry
    }
  }
  return best?.order ?? null
}

export function useUsualOrder() {
  const orders = useOrderHistory()
  return useMemo(() => findUsual(orders), [orders])
}
