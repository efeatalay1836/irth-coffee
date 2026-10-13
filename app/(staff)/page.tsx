import Link from "next/link"
import { ClosedBanner } from "@/components/closed-banner"
import { DrinkImage } from "@/components/drink-image"
import { GetNotificationsLink } from "@/components/get-notifications-link"
import { ChangeNameButton, Greeting } from "@/components/greeting"
import { MyOrdersStrip } from "@/components/my-orders-strip"
import { UsualSection } from "@/components/usual-card"
import { DRINKS } from "@/lib/menu"

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-12">
      {/* Only outside opening hours */}
      <ClosedBanner />

      <div className="flex items-start justify-between gap-4">
        <p className="pt-0.5 text-xs font-semibold tracking-[0.25em] text-primary">IRTH</p>
        <div className="flex min-w-0 flex-col items-end gap-1">
          <ChangeNameButton />
          <GetNotificationsLink />
        </div>
      </div>

      <div className="mt-6">
        <Greeting />
      </div>

      {/* Today's orders from this phone — hidden if there are none */}
      <MyOrdersStrip />

      {/* "The usual" (only if they have one) and the heading above the grid */}
      <UsualSection />

      <ul className="mt-4 grid grid-cols-3 gap-3">
        {DRINKS.map((drink) => (
          <li key={drink.slug}>
            <Link
              href={`/drink/${drink.slug}`}
              className="flex flex-col gap-1.5 transition-transform active:scale-95"
            >
              {/* Room for two lines, so every picture lines up even when a name wraps */}
              <span className="flex min-h-[2.5em] items-end text-sm leading-tight font-semibold text-foreground">
                {drink.name}
              </span>
              {/* The name above already labels the link, so the picture needs no alt text */}
              <DrinkImage
                src={drink.image}
                alt=""
                sizes="(max-width: 448px) 33vw, 150px"
                className="rounded-2xl"
              />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
