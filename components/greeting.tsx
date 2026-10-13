"use client"

import { useSyncExternalStore } from "react"
import { saveName, useUserName } from "@/lib/user-name"

// "Good morning / afternoon / evening", based on the time in Dubai.
function greetingNow() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dubai",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date())
  )
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

const noSubscribe = () => () => {}

export function Greeting() {
  const name = useUserName()
  // The time is only read in the browser, so the server never guesses wrong.
  const greeting = useSyncExternalStore(noSubscribe, greetingNow, () => null)

  return (
    <div>
      <h1 className="text-[2rem] leading-tight font-semibold">
        {greeting && name ? (
          `${greeting}, ${name}...`
        ) : (
          <span className="invisible">Good morning...</span>
        )}
      </h1>
      <p className="mt-1 text-lg text-muted-foreground">
        What can I get for you today?
      </p>
    </div>
  )
}

export function ChangeNameButton() {
  const name = useUserName()
  return (
    <button
      type="button"
      onClick={() => saveName(null)}
      className="max-w-full truncate text-sm text-muted-foreground underline-offset-4 hover:underline"
    >
      {name ? `Not ${name}?` : "Change name"}
    </button>
  )
}
