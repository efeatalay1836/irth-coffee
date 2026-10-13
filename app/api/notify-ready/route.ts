import webpush from "web-push"
import { getDrink } from "@/lib/menu"
import { createClient } from "@/lib/supabase/server"

// Called by the barista screen right after an order is marked ready or delayed.
// Sends "Your Latte is ready for pickup ☕" (or, for a delay, "Sorry, there's a short
// delay with your Latte") to every phone subscribed for that order's device.
// This runs on the server only, so the private VAPID key never reaches a browser.
export async function POST(request: Request) {
  const supabase = await createClient()

  // Only the logged-in barista may send notifications.
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: "Not logged in" }, { status: 401 })

  const { orderId, kind = "ready" } = (await request.json().catch(() => ({}))) as {
    orderId?: unknown
    kind?: unknown
  }
  if (typeof orderId !== "string") {
    return Response.json({ error: "Missing orderId" }, { status: 400 })
  }
  if (kind !== "ready" && kind !== "delay") {
    return Response.json({ error: "kind must be 'ready' or 'delay'" }, { status: 400 })
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT
  if (!publicKey || !privateKey || !subject) {
    return Response.json({ error: "Push notifications aren't set up" }, { status: 500 })
  }
  webpush.setVapidDetails(subject, publicKey, privateKey)

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("device_id, drink")
    .eq("id", orderId)
    .maybeSingle()
  if (orderError) return Response.json({ error: "Couldn't look up the order" }, { status: 500 })
  if (!order?.device_id) return Response.json({ sent: 0, removed: 0 })

  const { data: subscriptions, error: subscriptionError } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("device_id", order.device_id)
  if (subscriptionError) {
    return Response.json({ error: "Couldn't look up subscriptions" }, { status: 500 })
  }

  const drinkName = getDrink(order.drink)?.name ?? "order"
  const payload = JSON.stringify({
    title: "IRTH Coffee",
    body:
      kind === "delay"
        ? `Sorry, there's a short delay with your ${drinkName}`
        : `Your ${drinkName} is ready for pickup ☕`,
    url: "/",
  })

  let sent = 0
  const expired: string[] = []
  await Promise.all(
    (subscriptions ?? []).map(async ({ endpoint, p256dh, auth }) => {
      try {
        await webpush.sendNotification({ endpoint, keys: { p256dh, auth } }, payload)
        sent++
      } catch (error) {
        // 404/410: the phone unsubscribed or the subscription expired. Forget it.
        const status = (error as { statusCode?: number }).statusCode
        if (status === 404 || status === 410) expired.push(endpoint)
      }
    })
  )

  if (expired.length > 0) {
    await supabase.from("push_subscriptions").delete().in("endpoint", expired)
  }

  return Response.json({ sent, removed: expired.length })
}
