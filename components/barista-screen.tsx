"use client"

import { useState, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"
import { getDrink } from "@/lib/menu"
import { orderOptions } from "@/lib/order-history"
import {
  buildQueue,
  nextStage,
  useBaristaOrders,
  type BaristaOrder,
  type Stage,
} from "@/lib/barista-orders"

// ---------- Clock ----------

// The current time, updated every 15 seconds so "5 min ago" stays fresh and
// scheduled orders join the queue on time. Only read in the browser.
const TICK = 15_000

function subscribeClock(onChange: () => void) {
  const timer = setInterval(onChange, TICK)
  return () => clearInterval(timer)
}

const readClock = () => Math.floor(Date.now() / TICK) * TICK

function useNow() {
  return useSyncExternalStore(subscribeClock, readClock, () => null)
}

// ---------- Screen ----------

export function BaristaScreen() {
  const now = useNow()

  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-16">
      <p className="text-sm font-semibold tracking-[0.25em] text-primary">IRTH · BARISTA</p>
      {now === null ? (
        <h1 className="invisible mt-2 text-4xl font-semibold">Loading</h1>
      ) : (
        <Board now={now} />
      )}
    </main>
  )
}

function Board({ now }: { now: number }) {
  const { orders, setStage } = useBaristaOrders(now)
  const { comingUp, nextUp, then, activeCount } = buildQueue(orders, now)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const advance = (order: BaristaOrder) => {
    setStage(order.id, nextStage(order.stage))
    setExpandedId(null)
  }

  return (
    <>
      <h1 className="mt-2 text-4xl leading-tight font-semibold">
        {activeCount} active {activeCount === 1 ? "order" : "orders"}
      </h1>

      {comingUp.length > 0 && <ComingUp orders={comingUp} />}

      {activeCount === 0 ? (
        <AllCaughtUp />
      ) : (
        <>
          {nextUp ? (
            <NextUp order={nextUp} now={now} onAdvance={() => advance(nextUp)} />
          ) : (
            <p className="mt-6 rounded-2xl border bg-card px-5 py-4 text-lg text-muted-foreground">
              Nothing to make right now — just waiting for pickups.
            </p>
          )}

          {then.length > 0 && (
            <section className="mt-8">
              <h2 className="font-sans text-sm font-semibold tracking-[0.2em] text-muted-foreground">
                THEN
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {then.map((order) => (
                  <QueueRow
                    key={order.id}
                    order={order}
                    now={now}
                    expanded={expandedId === order.id}
                    onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
                    onAdvance={() => advance(order)}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  )
}

// ---------- Pieces ----------

function ComingUp({ orders }: { orders: BaristaOrder[] }) {
  return (
    <section className="mt-5 rounded-2xl bg-espresso px-4 py-4 text-white">
      <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-white">COMING UP</h2>
      <ul className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {orders.map((order) => (
          <li
            key={order.id}
            className="shrink-0 rounded-full bg-white px-4 py-2 text-base text-espresso"
          >
            <span className="font-semibold">{formatDubaiTime(order.scheduledFor!)}</span>
            {" · "}
            {order.staffName} · {drinkName(order)}
          </li>
        ))}
      </ul>
    </section>
  )
}

function NextUp({
  order,
  now,
  onAdvance,
}: {
  order: BaristaOrder
  now: number
  onAdvance: () => void
}) {
  return (
    <section className="mt-6 rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-sans text-sm font-semibold tracking-[0.2em] text-muted-foreground">
          NEXT UP
        </h2>
        <StageLabel stage={order.stage} />
      </div>

      <p className="mt-3 font-heading text-5xl leading-tight font-semibold">{order.staffName}</p>
      <p className="mt-1 text-3xl font-semibold">{drinkName(order)}</p>

      <OptionChips order={order} large />

      <p className="mt-4 text-base text-muted-foreground">{orderTiming(order, now)}</p>

      <ActionButton order={order} onClick={onAdvance} className="mt-5 h-16 text-xl" />
    </section>
  )
}

function QueueRow({
  order,
  now,
  expanded,
  onToggle,
  onAdvance,
}: {
  order: BaristaOrder
  now: number
  expanded: boolean
  onToggle: () => void
  onAdvance: () => void
}) {
  return (
    <li className="rounded-2xl border bg-card">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex min-h-16 w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="min-w-0 text-lg leading-snug">
          <span className="font-semibold">{order.staffName}</span>
          <span className="text-muted-foreground"> · </span>
          {drinkName(order)}
        </span>
        <StageLabel stage={order.stage} />
      </button>

      {expanded && (
        <div className="border-t px-4 pt-1 pb-4">
          <OptionChips order={order} />
          <p className="mt-3 text-sm text-muted-foreground">{orderTiming(order, now)}</p>
          <ActionButton order={order} onClick={onAdvance} className="mt-4 h-14 text-lg" />
        </div>
      )}
    </li>
  )
}

function OptionChips({ order, large }: { order: BaristaOrder; large?: boolean }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {orderOptions(order).map((option) => (
        <li
          key={option}
          className={cn(
            "rounded-full bg-muted font-medium",
            large ? "px-5 py-2.5 text-xl" : "px-4 py-2 text-base"
          )}
        >
          {option}
        </li>
      ))}
    </ul>
  )
}

const ACTION_LABELS: Record<Stage, string> = {
  new: "Start making",
  making: "Mark ready",
  ready: "Collected",
  collected: "",
}

function ActionButton({
  order,
  onClick,
  className,
}: {
  order: BaristaOrder
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-full bg-primary font-semibold text-white transition active:scale-[0.98] active:bg-poppy",
        className
      )}
    >
      {ACTION_LABELS[order.stage]}
    </button>
  )
}

const STAGE_STYLES: Record<Stage, { label: string; className: string }> = {
  new: { label: "New", className: "bg-[#FBE3DC] text-[#B53A28]" },
  making: { label: "Making", className: "bg-[#FBEBC8] text-[#7A5410]" },
  ready: { label: "Ready", className: "bg-[#DDF0E1] text-[#2E6B3E]" },
  collected: { label: "Collected", className: "bg-muted text-muted-foreground" },
}

function StageLabel({ stage }: { stage: Stage }) {
  const style = STAGE_STYLES[stage]
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-3 py-1 text-sm font-semibold",
        style.className
      )}
    >
      {style.label}
    </span>
  )
}

function AllCaughtUp() {
  return (
    <section className="mt-8 flex flex-col items-center rounded-2xl border bg-card px-6 py-12 text-center">
      <div className="flex size-20 items-center justify-center rounded-full bg-[#DDF0E1]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-10 text-[#2E6B3E]"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h2 className="mt-5 text-3xl font-semibold">All caught up</h2>
      <p className="mt-2 text-lg text-muted-foreground">
        No orders right now. New ones will show up here.
      </p>
    </section>
  )
}

// ---------- Helpers ----------

function drinkName(order: BaristaOrder) {
  return getDrink(order.slug)?.name ?? order.slug
}

// "Ordered 5 min ago", or "Scheduled for 2:30 pm" for scheduled orders.
function orderTiming(order: BaristaOrder, now: number) {
  if (order.scheduledFor) return `Scheduled for ${formatDubaiTime(order.scheduledFor)}`
  const minutes = Math.max(0, Math.floor((now - Date.parse(order.placedAt)) / 60_000))
  if (minutes < 1) return "Ordered just now"
  if (minutes < 60) return `Ordered ${minutes} min ago`
  return `Ordered ${Math.floor(minutes / 60)} h ${minutes % 60} min ago`
}

// ISO date -> "2:30 pm" in Dubai time.
function formatDubaiTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .toLowerCase()
}
