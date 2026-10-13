// When an order turns ready while the page is open: a short chime, a vibration
// (where supported) and a tab title of "☕ Your order is ready!".
// Each order only alerts once, even if it's shown in more than one place.

import { useEffect, useRef } from "react"

const READY_TITLE = "☕ Your order is ready!"

const alerted = new Set<string>()
let audio: AudioContext | null = null

// Phones only allow sound after the person has tapped something, so the audio
// is switched on by their taps (e.g. "Place order") and used later for the chime.
// This listens from the moment a staff page loads, so that tap isn't missed.
function unlockAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === "suspended") audio.resume().catch(() => {})
  } catch {
    // No Web Audio: the chime is skipped.
  }
}

if (typeof document !== "undefined") {
  // A completed tap or key press counts as permission for sound in every browser.
  for (const type of ["click", "touchend", "keydown"]) {
    document.addEventListener(type, unlockAudio, { capture: true, passive: true })
  }
}

// Two soft notes, rising — about half a second long.
function playChime() {
  if (!audio || audio.state !== "running") return
  const start = audio.currentTime + 0.05
  ;[659.25, 987.77].forEach((frequency, index) => {
    const at = start + index * 0.18
    const tone = audio!.createOscillator()
    const volume = audio!.createGain()
    tone.type = "sine"
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0, at)
    volume.gain.linearRampToValueAtTime(0.25, at + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.5)
    tone.connect(volume).connect(audio!.destination)
    tone.start(at)
    tone.stop(at + 0.55)
  })
}

function alertReady() {
  playChime()
  navigator.vibrate?.([200, 100, 200])
}

/**
 * Pass the orders currently shown (null while loading). Alerts when one that was
 * seen as "new" becomes ready, and keeps the tab title changed while it's shown.
 */
export function useReadyAlert(orders: { id: string; ready: boolean }[] | null) {
  const seenNew = useRef(new Set<string>())
  const originalTitle = useRef<string | null>(null)

  useEffect(() => {
    if (!orders) return
    for (const order of orders) {
      if (!order.ready) seenNew.current.add(order.id)
      else if (seenNew.current.has(order.id) && !alerted.has(order.id)) {
        alerted.add(order.id)
        alertReady()
      }
    }

    const showingAlertedReady = orders.some((order) => order.ready && alerted.has(order.id))
    if (showingAlertedReady && document.title !== READY_TITLE) {
      originalTitle.current ??= document.title
      document.title = READY_TITLE
    } else if (!showingAlertedReady && originalTitle.current !== null) {
      document.title = originalTitle.current
      originalTitle.current = null
    }
  }, [orders])

  // Put the title back when leaving.
  useEffect(
    () => () => {
      if (originalTitle.current !== null) document.title = originalTitle.current
    },
    []
  )
}
