"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { useUserName } from "@/lib/user-name"
import {
  EXTRA_SUGAR,
  MILK_OPTIONS,
  SCOOP_OPTIONS,
  SHOT_OPTIONS,
  SUGAR_OPTIONS,
  USUAL,
  type Choices,
  type Drink,
} from "@/lib/menu"

type When = "now" | "later"

export function DrinkOrder({ drink }: { drink: Drink }) {
  // Coming from "The usual" card? Start with the usual choices already picked.
  const isUsual = useSearchParams().get("usual") === "1" && drink.slug === USUAL.slug

  // Next.js keeps pages you've left alive in the background. Start a fresh
  // order each time this page is shown again, instead of showing the old one.
  const [visit, setVisit] = useState(0)
  useEffect(() => () => setVisit((count) => count + 1), [])

  return <OrderForm key={visit} drink={drink} isUsual={isUsual} />
}

function OrderForm({ drink, isUsual }: { drink: Drink; isUsual: boolean }) {
  const name = useUserName()
  const [choices, setChoices] = useState<Choices>(isUsual ? USUAL.choices : {})
  const [when, setWhen] = useState<When>("now")
  const [times, setTimes] = useState<string[]>([])
  const [time, setTime] = useState("")
  const [placed, setPlaced] = useState(false)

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

  if (placed) {
    return (
      <Confirmation
        name={name}
        drink={drink}
        summary={summarize(drink, choices)}
        time={when === "later" ? formatTime(time) : null}
      />
    )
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
            ready && "shadow-[0_-8px_30px_rgba(43,29,23,0.25)]"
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
                    className="rounded-full bg-coral-tint px-3 py-1.5 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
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
            onClick={() => {
              setPlaced(true)
              window.scrollTo({ top: 0 })
            }}
            className="mt-4 h-14 w-full rounded-full bg-primary text-lg font-semibold text-white transition active:scale-[0.98] active:bg-poppy disabled:opacity-50"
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
            className={value === option ? undefined : "border bg-card"}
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
        "h-11 rounded-full px-5 text-base font-medium transition active:scale-95",
        selected ? "bg-primary text-white" : "bg-white text-espresso",
        className
      )}
    >
      {children}
    </button>
  )
}

function Confirmation({
  name,
  drink,
  summary,
  time,
}: {
  name: string | null | undefined
  drink: Drink
  summary: string
  time: string | null
}) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-background px-6 py-12 text-center">
      <div className="flex size-24 items-center justify-center rounded-full bg-coral-tint">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-12 text-coral"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>

      <h1 className="mt-6 text-4xl leading-tight font-semibold">
        {name ? `Thanks, ${name}!` : "Thank you!"}
      </h1>
      <p className="mt-2 max-w-xs text-lg text-muted-foreground">
        {time
          ? `Your ${drink.name} is scheduled for ${time}.`
          : `Your ${drink.name} is on its way.`}
      </p>

      <div className="mt-6 w-full max-w-xs rounded-lg border bg-card px-5 py-4">
        <p className="font-heading text-lg font-semibold">{drink.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">{summary}</p>
      </div>

      <Link
        href="/"
        className="mt-8 flex h-14 w-full max-w-xs items-center justify-center rounded-full bg-primary text-lg font-semibold text-white active:bg-poppy"
      >
        Back to menu
      </Link>
    </div>
  )
}

function summarize(drink: Drink, choices: Choices) {
  const sugar =
    choices.sugar === EXTRA_SUGAR ? `${EXTRA_SUGAR} (${choices.scoops})` : choices.sugar
  return [drink.milk && choices.milk, sugar, drink.shots && choices.shots]
    .filter(Boolean)
    .join(" · ")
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

// "14:30" -> "2:30 pm"
function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  const suffix = hours < 12 ? "am" : "pm"
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`
}
