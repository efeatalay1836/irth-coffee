import Link from "next/link"
import { DrinkImage } from "@/components/drink-image"
import { ChangeNameButton, Greeting } from "@/components/greeting"
import { DrinkGridHeading, UsualCard } from "@/components/usual-card"
import { DRINKS } from "@/lib/menu"

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-12">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-[0.25em] text-primary">IRTH</p>
        <ChangeNameButton />
      </div>

      <div className="mt-6">
        <Greeting />
      </div>

      {/* Only appears once the same order has been placed 2+ times */}
      <UsualCard />

      <DrinkGridHeading />

      <ul className="mt-4 grid grid-cols-3 gap-3">
        {DRINKS.map((drink) => (
          <li key={drink.slug}>
            {/* Just the picture — the drink name is its alt text for screen readers */}
            <Link
              href={`/drink/${drink.slug}`}
              className="block transition-transform active:scale-95"
            >
              <DrinkImage
                src={drink.image}
                alt={drink.name}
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
