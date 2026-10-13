import Link from "next/link"
import { DrinkImage } from "@/components/drink-image"
import { ChangeNameButton, Greeting } from "@/components/greeting"
import { DRINKS, USUAL } from "@/lib/menu"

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

      {/* The usual — placeholder until we connect real order history */}
      <section className="mt-6 flex items-center justify-between gap-4 rounded-lg bg-primary p-5 text-white">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em]">THE USUAL</p>
          <p className="mt-1 font-heading text-xl font-semibold">{USUAL.label}</p>
        </div>
        <Link
          href={`/drink/${USUAL.slug}?usual=1`}
          className="shrink-0 rounded-full bg-white px-5 py-2 text-sm font-semibold text-poppy active:scale-95"
        >
          Order
        </Link>
      </section>

      <h2 className="mt-10 text-2xl font-semibold">Or, switch it up!</h2>

      <ul className="mt-4 grid grid-cols-3 gap-3">
        {DRINKS.map((drink) => (
          <li key={drink.slug}>
            <Link
              href={`/drink/${drink.slug}`}
              className="flex h-full flex-col gap-2 rounded-lg border bg-card p-2.5 transition-transform active:scale-95"
            >
              <span className="flex min-h-[2.5em] items-start text-sm leading-tight font-semibold">
                {drink.name}
              </span>
              <DrinkImage
                src={drink.image}
                alt={drink.name}
                sizes="(max-width: 448px) 33vw, 150px"
                className="mt-auto rounded-[10px]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
