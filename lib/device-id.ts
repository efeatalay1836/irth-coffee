// A random ID for this phone, saved in localStorage on first visit and sent with
// every order, so "Your orders" can show this device's orders.
const STORAGE_KEY = "irth-device-id"

let fallbackId: string | null = null

export function getDeviceId() {
  try {
    let id = localStorage.getItem(STORAGE_KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(STORAGE_KEY, id)
    }
    return id
  } catch {
    // Storage can be blocked (e.g. some private browsing modes): use one ID for this visit.
    fallbackId ??= crypto.randomUUID()
    return fallbackId
  }
}
