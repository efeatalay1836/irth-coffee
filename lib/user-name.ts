import { useSyncExternalStore } from "react"

// The person's name is kept in the browser's localStorage under this key.
const STORAGE_KEY = "irth-name"
const CHANGE_EVENT = "irth-name-change"

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function readName() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function saveName(name: string | null) {
  try {
    if (name) localStorage.setItem(STORAGE_KEY, name)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked (e.g. some private browsing modes); just carry on.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/**
 * Returns the saved name, `null` if none is saved yet,
 * or `undefined` while rendering on the server (where localStorage doesn't exist).
 */
export function useUserName(): string | null | undefined {
  return useSyncExternalStore(subscribe, readName, () => undefined)
}
