"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { formatTime, OrderConfirmation } from "@/components/order-confirmation"
import {
  EXTRA_SUGAR,
  MILK_OPTIONS,
  SCOOP_OPTIONS,
  SHOT_OPTIONS,
  SUGAR_OPTIONS,
  type Choices,
  type Drink,
} from "@/lib/menu"
import { createOrder, saveOrder, type Order } from "@/lib/order-history"

type When = "now" | "later"

export function DrinkOrder({ drink }: { drink: Drink }) {
  // Next.js keeps pages you've left alive in the background. Start a fresh
  // order each time this page is shown again, instead of showing the old one.
  const [visit, setVisit] = useState(0)
  useEffect(() => () => setVisit((count) => count + 1), [])

  return <OrderForm key={visit} drink={drink} />
}

function OrderForm({ drink }: { drink: Drink }) {
  const router = useRouter()
  const [choices, setChoices] = useState<Choices>({})
  const [when, setWhen] = useState<When>("now")
  const [times, setTimes] = useState<string[]>([])
  const [time, setTime] = useState("")
  const [placed, setPlaced] = useState<Order | null>(null)

  const choose = (key: keyof Choices, value: string) =>
    setChoices((current) => ({ ...current, [key]: value }))

  const needsScoops = choices.sugar === EXTRA_SUGAR
  const ready =
    (!drink.milk || !!choices.milk) &&
    !!choices.sugar &&
    (!needsScoops || !!choices.scoops) &&
    (!drink.shots || !!choices.shots)

  const canPlace = ready && (when === "now" || !!time)

  function pickLater() {
    // Work out the times still available today when "later" is tapped.
    const available = laterTodayTimes()
    setWhen("later")
    setTimes(available)
    setTime((current) => (available.includes(current) ? current : (available[0] ?? "")))
  }

  function placeOrder() {
    const order = createOrder(drink, choices, when === "later" ? time : undefined)
    saveOrder(order)
    setPlaced(order)
  }

  if (placed) {
    return <OrderConfirmation order={placed} onBack={() => router.push("/")} />
  }

  return (
    <>
      {/* Extra room at the bottom so the order bar never covers the options */}
      <div className={cn("mt-8 flex flex-col gap-7", !ready ? "pb-12" : when === "later" ? "pb-96" : "pb-72")}>
        {drink.milk && (
          <OptionRow
            label="Milk"
            options={MILK_OPTIONS}
            value={choices.milk}
            onChange={(value) => choose("milk", value)}
          />
        )}

        <OptionRow
          label="Sugar"
          options={SUGAR_OPTIONS}
          value={choices.sugar}
          onChange={(value) => choose("sugar", value)}
        >
          {needsScoops && (
            <OptionRow
              label="How many scoops?"
              small
              options={SCOOP_OPTIONS}
              value={choices.scoops}
              onChange={(value) => choose("scoops", value)}
            />
          )}
        </OptionRow>

        {drink.shots && (
          <OptionRow
            label="Shots"
            options={SHOT_OPTIONS}
            value={choices.shots}
            onChange={(value) => choose("shots", value)}
          />
        )}
      </div>

      {/* Order bar — slides up once every choice is made */}
      <div
        inert={!ready}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 ease-out",
          ready ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-md rounded-t-3xl bg-espresso px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white",
            ready && "shadow-[0_-8px_30px_rgba(59,42,34,0.25)]"
          )}
        >
          <div className="flex gap-2">
            <Pill selected={when === "now"} onClick={() => setWhen("now")}>
              Now
            </Pill>
            <Pill selected={when === "later"} onClick={pickLater}>
              Schedule for later
            </Pill>
          </div>

          {when === "later" && (
            <div className="mt-3 rounded-2xl bg-white px-4 py-3 text-espresso">
              {times.length > 0 ? (
                <label className="flex items-center justify-between gap-3 text-sm font-medium">
                  Pick a time today
                  <select
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    className="rounded-full bg-cappuccino px-3 py-1.5 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
                  >
                    {times.map((slot) => (
                      <option key={slot} value={slot}>
                        {formatTime(slot)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="text-sm">
                  It&apos;s too late to schedule for today. Order now instead?
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={!canPlace}
            onClick={placeOrder}
            className="mt-4 h-14 w-full rounded-full bg-primary text-lg font-semibold text-white transition active:scale-[0.98] active:bg-espresso disabled:opacity-50"
          >
            {when === "later" ? "Schedule order" : "Place order"}
          </button>
        </div>
      </div>
    </>
  )
}

function OptionRow({
  label,
  options,
  value,
  onChange,
  small,
  children,
}: {
  label: string
  options: string[]
  value?: string
  onChange: (value: string) => void
  small?: boolean
  children?: React.ReactNode
}) {
  return (
    <fieldset>
      <legend
        className={cn(
          "mb-3 font-semibold",
          small ? "text-sm text-muted-foreground" : "font-heading text-xl"
        )}
      >
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Pill
            key={option}
            selected={value === option}
            onClick={() => onChange(option)}
            className={value === option ? undefined : "bg-cappuccino"}
          >
            {option}
          </Pill>
        ))}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </fieldset>
  )
}

function Pill({
  selected,
  onClick,
  className,
  children,
}: {
  selected: boolean
  onClick: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-base font-medium transition active:scale-95",
        selected ? "bg-primary pl-4 text-white" : "bg-white text-espresso",
        className
      )}
    >
      {selected && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-4 shrink-0"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
      {children}
    </button>
  )
}

// Every 15 minutes from ~15 minutes from now until 23:45, in Dubai time.
// Returned as "HH:MM" strings, e.g. "14:30".
function laterTodayTimes() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date())
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  const nowMinutes = get("hour") * 60 + get("minute")

  const times: string[] = []
  const first = Math.ceil((nowMinutes + 15) / 15) * 15
  for (let m = first; m < 24 * 60; m += 15) {
    times.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`)
  }
  return times
}
