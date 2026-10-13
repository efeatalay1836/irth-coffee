"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

// There's one shared barista account; the barista only types its password.
const BARISTA_EMAIL = "barista@irth-coffee.app"

export function BaristaLogin() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function logIn(event: React.FormEvent) {
    event.preventDefault()
    if (!password) return
    setSending(true)
    setError(null)
    const { error } = await createClient().auth.signInWithPassword({
      email: BARISTA_EMAIL,
      password,
    })
    if (error) {
      setSending(false)
      setError(
        error.code === "invalid_credentials"
          ? "That password isn't right. Please try again."
          : "Couldn't log in right now. Please check your connection and try again."
      )
      return
    }
    // Logged in: the session is saved in cookies, so this phone stays logged in.
    router.replace("/barista")
    router.refresh()
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
      <p className="text-sm font-semibold tracking-[0.25em] text-primary">IRTH · BARISTA</p>
      <h1 className="mt-3 text-4xl leading-tight font-semibold">Welcome back</h1>

      <form className="mt-8 flex flex-col gap-3" onSubmit={logIn}>
        <label htmlFor="password" className="text-base font-semibold">
          Barista password
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
          className="h-14 rounded-lg border bg-card px-4 text-lg outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25 aria-invalid:border-mocha"
        />
        {error && (
          <p id="login-error" role="alert" className="rounded-xl bg-cappuccino px-4 py-3 text-base font-medium text-espresso">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={!password || sending}
          className="mt-2 h-14 rounded-full text-base font-semibold active:bg-espresso"
        >
          {sending ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </main>
  )
}
