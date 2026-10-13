// Push notifications on the staff side ("Your order is ready for pickup").
// Everything here fails quietly: if notifications don't work, the on-screen
// status updates still do.

import { useEffect, useState, useSyncExternalStore } from "react"
import { getDeviceId } from "@/lib/device-id"
import { createClient } from "@/lib/supabase/client"

export type PushStatus =
  | "enabled" //       this phone will be notified
  | "available" //     can be turned on: show the "Notify me" button
  | "ios-install" //   iPhone/iPad Safari: must be added to the home screen first (show the small link)
  | "unavailable" //   unsupported, blocked, or turning it on failed: show nothing

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return
  navigator.serviceWorker
    .register("/sw.js", { scope: "/", updateViaCache: "none" })
    .catch(() => {})
}

function isIOS() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    // iPads report themselves as Macs, but Macs don't have touch screens
    // (Macs report 0 touch points; iPads report 5).
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 0)
  )
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

const noSubscribe = () => () => {}

/** True in iPhone/iPad Safari when not opened from the home screen (notifications need the home-screen app). */
export function useNeedsHomeScreenApp() {
  return useSyncExternalStore(noSubscribe, () => isIOS() && !isStandalone(), () => false)
}

function isSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window
}

// Remembers "No, just order" on iPhone, so we don't ask about notifications again on
// this device. (The key name dates from an earlier "Not now" tip; those answers still count.)
const DECLINED_KEY = "irth-install-tip-dismissed"
const DECLINED_EVENT = "irth-notifications-declined"

export function declineNotificationSetup() {
  try {
    localStorage.setItem(DECLINED_KEY, "yes")
  } catch {
    // Storage blocked: we may ask again next time, which is fine.
  }
  window.dispatchEvent(new Event(DECLINED_EVENT))
}

function hasDeclined() {
  try {
    return localStorage.getItem(DECLINED_KEY) === "yes"
  } catch {
    return false
  }
}

function subscribeDeclined(onChange: () => void) {
  window.addEventListener(DECLINED_EVENT, onChange)
  return () => window.removeEventListener(DECLINED_EVENT, onChange)
}

/**
 * True when ordering should first ask "Want a notification when your coffee is ready?":
 * iPhone/iPad Safari, not opened from the home screen, and not answered "No" before.
 */
export function useShouldAskAboutNotifications() {
  return useSyncExternalStore(
    subscribeDeclined,
    () => isIOS() && !isStandalone() && !hasDeclined(),
    () => false
  )
}

async function currentStatus(): Promise<PushStatus> {
  if (isIOS() && !isStandalone()) return "ios-install"
  if (!isSupported() || Notification.permission === "denied") return "unavailable"
  if (Notification.permission !== "granted") return "available"

  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()
  if (!subscription) return "available"
  // Already on: quietly re-save it, in case it changed or was cleaned up.
  saveSubscription(subscription).catch(() => {})
  return "enabled"
}

async function saveSubscription(subscription: PushSubscription) {
  const { endpoint, keys } = subscription.toJSON()
  const { error } = await createClient().rpc("save_push_subscription", {
    p_device_id: getDeviceId(),
    p_endpoint: endpoint,
    p_p256dh: keys?.p256dh,
    p_auth: keys?.auth,
  })
  if (error) throw error
}

/** Asks permission, subscribes this phone and saves it. Returns the new status. */
export async function enablePush(): Promise<PushStatus> {
  try {
    if (!isSupported()) return "unavailable"
    const permission = await Notification.requestPermission()
    if (permission !== "granted") return "unavailable"

    const registration = await navigator.serviceWorker.ready
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToBytes(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      }))
    await saveSubscription(subscription)
    return "enabled"
  } catch {
    return "unavailable"
  }
}

/** This phone's notification status. `null` while checking. */
export function usePushStatus() {
  const [status, setStatus] = useState<PushStatus | null>(null)

  useEffect(() => {
    let cancelled = false
    currentStatus()
      .catch((): PushStatus => "unavailable")
      .then((found) => !cancelled && setStatus(found))
    return () => {
      cancelled = true
    }
  }, [])

  return [status, setStatus] as const
}

// The VAPID public key is "base64url" text; the browser wants raw bytes.
function base64UrlToBytes(base64Url: string) {
  const base64 = (base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/")
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
}
