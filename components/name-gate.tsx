"use client"

import { useState } from "react"
import { saveName, useUserName } from "@/lib/user-name"
import { Button } from "@/components/ui/button"

// Shows the "What's your name?" screen until a name has been saved,
// then shows the rest of the app.
export function NameGate({ children }: { children: React.ReactNode }) {
  const name = useUserName()

  if (name === null) return <NameScreen />
  return <>{children}</>
}

function NameScreen() {
  const [value, setValue] = useState("")
  const trimmed = value.trim()

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
      <p className="text-xs font-semibold tracking-[0.25em] text-primary">IRTH</p>
      <h1 className="mt-3 text-4xl leading-tight font-semibold">
        Hello there!
      </h1>
      <p className="mt-2 text-lg text-muted-foreground">
        What should we call you?
      </p>

      <form
        className="mt-8 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (trimmed) saveName(trimmed)
        }}
      >
        <label htmlFor="name" className="sr-only">
          Your name
        </label>
        <input
          id="name"
          autoFocus
          autoComplete="given-name"
          maxLength={40}
          placeholder="Your name"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-14 rounded-lg border bg-card px-4 text-lg outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25"
        />
        <Button
          type="submit"
          disabled={!trimmed}
          className="h-14 rounded-full text-base font-semibold"
        >
          Let&apos;s go
        </Button>
      </form>
    </main>
  )
}
