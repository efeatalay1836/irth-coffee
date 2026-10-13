"use client"

import { useRouter } from "next/navigation"
import { useState, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { choiceLabels, getDrink } from "@/lib/menu"
import {
  buildQueue,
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
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-10">
      <p className="text-sm font-semibold tracking-[0.25em] text-primary">IRTH · BARISTA</p>
      {now === null ? (
        <h1 className="invisible mt-2 text-4xl font-semibold">Loading</h1>
      ) : (
        <Board now={now} />
      )}
      <SignOut />
    </main>
  )
}

function Board({ now }: { now: number }) {
  const { orders, loadFailed, live, markReady, retry } = useBaristaOrders()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  // The order waiting for "Yes, it's ready" in the confirmation.
  const [confirming, setConfirming] = useState<BaristaOrder | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  if (!orders) {
    return loadFailed ? (
      <div className="mt-6 rounded-2xl border bg-card p-5">
        <p className="text-lg">Couldn&apos;t load the orders. Check the connection.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-4 h-14 w-full rounded-full bg-primary text-lg font-semibold text-white active:bg-espresso"
        >
          Try again
        </button>
      </div>
    ) : (
      <h1 className="mt-2 text-4xl leading-tight font-semibold">Loading orders…</h1>
    )
  }

  const { comingUp, nextUp, then, activeCount } = buildQueue(orders, now)

  const openConfirm = (order: BaristaOrder) => {
    setSaveFailed(false)
    setConfirming(order)
  }

  const confirmReady = async () => {
    if (!confirming) return
    setSaving(true)
    const saved = await markReady(confirming.id)
    setSaving(false)
    if (!saved) {
      setSaveFailed(true)
      return
    }
    setConfirming(null)
    setExpandedId(null)
  }

  return (
    <>
      <h1 className="mt-2 text-4xl leading-tight font-semibold">
        {activeCount} active {activeCount === 1 ? "order" : "orders"}
      </h1>

      {!live && (
        <p role="status" className="mt-3 rounded-xl bg-cappuccino px-4 py-2 text-sm font-medium">
          Reconnecting… new orders may take a moment to appear.
        </p>
      )}

      {comingUp.length > 0 && <ComingUp orders={comingUp} />}

      {!nextUp ? (
        <AllCaughtUp />
      ) : (
        <>
          <NextUp order={nextUp} now={now} onReady={() => openConfirm(nextUp)} />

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
                    onReady={() => openConfirm(order)}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {confirming && (
        <ConfirmReady
          order={confirming}
          saving={saving}
          failed={saveFailed}
          onConfirm={confirmReady}
          onCancel={() => setConfirming(null)}
        />
      )}
    </>
  )
}

function SignOut() {
  const router = useRouter()
  return (
    <div className="mt-12 text-center">
      <button
        type="button"
        onClick={async () => {
          await createClient().auth.signOut()
          router.replace("/barista/login")
          router.refresh()
        }}
        className="text-sm text-muted-foreground underline underline-offset-4"
      >
        Sign out
      </button>
    </div>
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
  onReady,
}: {
  order: BaristaOrder
  now: number
  onReady: () => void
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

      <ReadyButton onClick={onReady} className="mt-5 h-16 text-xl" />
    </section>
  )
}

function QueueRow({
  order,
  now,
  expanded,
  onToggle,
  onReady,
}: {
  order: BaristaOrder
  now: number
  expanded: boolean
  onToggle: () => void
  onReady: () => void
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
          <ReadyButton onClick={onReady} className="mt-4 h-14 text-lg" />
        </div>
      )}
    </li>
  )
}

function OptionChips({ order, large }: { order: BaristaOrder; large?: boolean }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {choiceLabels(order, { scoops: "dot" }).map((option) => (
        <li
          key={option}
          className={cn(
            "rounded-full bg-cappuccino font-medium",
            large ? "px-5 py-2.5 text-xl" : "px-4 py-2 text-base"
          )}
        >
          {option}
        </li>
      ))}
    </ul>
  )
}

function ReadyButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-full bg-primary font-semibold text-white transition active:scale-[0.98] active:bg-espresso",
        className
      )}
    >
      Ready
    </button>
  )
}

// "Mark Sara's Latte as ready?" — a second tap so orders aren't marked ready by accident.
function ConfirmReady({
  order,
  saving,
  failed,
  onConfirm,
  onCancel,
}: {
  order: BaristaOrder
  saving: boolean
  failed: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-ready-title"
        className="w-full max-w-md rounded-3xl bg-card p-6 text-center"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-ready-title" className="text-3xl leading-tight font-semibold">
          Mark {order.staffName}&apos;s {drinkName(order)} as ready?
        </h2>
        {failed && (
          <p role="alert" className="mt-4 rounded-xl bg-cappuccino px-4 py-3 text-base font-medium">
            Couldn&apos;t save that. Check the connection and try again.
          </p>
        )}
        <button
          type="button"
          autoFocus
          disabled={saving}
          onClick={onConfirm}
          className="mt-6 h-16 w-full rounded-full bg-primary text-xl font-semibold text-white transition active:scale-[0.98] active:bg-espresso disabled:opacity-70"
        >
          {saving ? "Saving…" : "Yes, it’s ready"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="mt-2 h-14 w-full rounded-full text-lg font-semibold text-muted-foreground active:bg-muted"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

const STAGE_STYLES: Record<Stage, { label: string; className: string }> = {
  new: { label: "New", className: "bg-cappuccino text-espresso" },
  ready: { label: "Ready", className: "bg-[#DDF0E1] text-[#2E6B3E]" },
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
  const minutes = Math.max(0, Math.floor((now - Date.parse(order.createdAt)) / 60_000))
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
