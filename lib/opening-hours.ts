// The coffee bar's opening hours, in Dubai time. These match the database,
// which turns away orders outside them.

import { useSyncExternalStore } from "react"

export const OPEN_HOUR = 9 //   9:00
export const CLOSE_HOUR = 18 // 18:00 (orders and scheduled times must be before this)

/** "before" 9am, "open", or "after" 6pm. */
export type OpeningStatus = "before" | "open" | "after"

function dubaiMinutesNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date())
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return get("hour") * 60 + get("minute")
}

function openingStatusNow(): OpeningStatus {
  const minutes = dubaiMinutesNow()
  if (minutes < OPEN_HOUR * 60) return "before"
  if (minutes >= CLOSE_HOUR * 60) return "after"
  return "open"
}

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000)
  return () => clearInterval(timer)
}

/** Whether the coffee bar is open right now. `null` while rendering on the server. */
export function useOpeningStatus() {
  return useSyncExternalStore(subscribe, openingStatusNow, () => null)
}

/**
 * Times that can still be picked for "Schedule for later": every 15 minutes,
 * at least ~15 minutes from now, between 9:00 and 17:45 today (Dubai time).
 * Returned as "HH:MM", e.g. "14:30".
 */
export function laterTodayTimes() {
  const first = Math.max(Math.ceil((dubaiMinutesNow() + 15) / 15) * 15, OPEN_HOUR * 60)
  const times: string[] = []
  for (let minutes = first; minutes < CLOSE_HOUR * 60; minutes += 15) {
    const hours = String(Math.floor(minutes / 60)).padStart(2, "0")
    times.push(`${hours}:${String(minutes % 60).padStart(2, "0")}`)
  }
  return times
}
