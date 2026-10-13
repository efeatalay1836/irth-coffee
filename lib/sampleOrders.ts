// Sample orders for the barista screen, until real orders come from the database.
// Times are relative to when the screen is opened, so the sample always looks "live".

import type { BaristaOrder } from "@/lib/barista-orders"

export function getSampleOrders(now: number): BaristaOrder[] {
  const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000).toISOString()
  const minutesFromNow = (minutes: number) => new Date(now + minutes * 60_000).toISOString()

  return [
    {
      id: "1",
      staffName: "Sara",
      slug: "latte",
      milk: "oat",
      sugar: "none",
      shots: 2,
      placedAt: minutesAgo(7),
      stage: "new",
    },
    {
      id: "2",
      staffName: "Omar",
      slug: "turkish-tea",
      sugar: "extra",
      scoops: 3,
      placedAt: minutesAgo(5),
      stage: "new",
    },
    {
      id: "3",
      staffName: "Lina",
      slug: "cappuccino",
      milk: "lactose-free",
      sugar: "regular",
      shots: 1,
      placedAt: minutesAgo(2),
      stage: "new",
    },
    {
      id: "4",
      staffName: "Yusuf",
      slug: "espresso",
      sugar: "none",
      shots: 2,
      placedAt: minutesAgo(11),
      stage: "ready", // already done, so it isn't shown
    },
    {
      id: "5",
      staffName: "Maya",
      slug: "iced-latte",
      milk: "full-fat",
      sugar: "extra",
      scoops: 2,
      shots: 1,
      placedAt: minutesAgo(1),
      stage: "new",
    },
    {
      id: "6",
      staffName: "Karim",
      slug: "green-tea",
      sugar: "none",
      placedAt: minutesAgo(45),
      scheduledFor: minutesFromNow(40),
      stage: "new",
    },
  ]
}
