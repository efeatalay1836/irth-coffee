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
      milk: "Oat",
      sugar: "No sugar",
      shots: "2 shots",
      placedAt: minutesAgo(7),
      stage: "new",
    },
    {
      id: "2",
      staffName: "Omar",
      slug: "turkish-tea",
      sugar: "Extra sugar",
      scoops: "3 scoops",
      placedAt: minutesAgo(5),
      stage: "new",
    },
    {
      id: "3",
      staffName: "Lina",
      slug: "cappuccino",
      milk: "Lactose-free",
      sugar: "Regular",
      shots: "1 shot",
      placedAt: minutesAgo(2),
      stage: "new",
    },
    {
      id: "4",
      staffName: "Yusuf",
      slug: "espresso",
      sugar: "No sugar",
      shots: "2 shots",
      placedAt: minutesAgo(11),
      stage: "ready", // already done, so it isn't shown
    },
    {
      id: "5",
      staffName: "Maya",
      slug: "iced-latte",
      milk: "Full fat",
      sugar: "Extra sugar",
      scoops: "2 scoops",
      shots: "1 shot",
      placedAt: minutesAgo(1),
      stage: "new",
    },
    {
      id: "6",
      staffName: "Karim",
      slug: "green-tea",
      sugar: "No sugar",
      placedAt: minutesAgo(45),
      scheduledFor: minutesFromNow(40),
      stage: "new",
    },
  ]
}
