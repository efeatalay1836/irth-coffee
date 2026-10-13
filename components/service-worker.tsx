"use client"

import { useEffect } from "react"
import { registerServiceWorker } from "@/lib/push"

// Registers public/sw.js, which shows "your order is ready" notifications.
export function ServiceWorker() {
  useEffect(registerServiceWorker, [])
  return null
}
