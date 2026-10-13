import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { DrinkImage } from "@/components/drink-image"
import { DrinkOrder } from "@/components/drink-order"
import { DRINKS, getDrink } from "@/lib/menu"

// Build a page for every drink on the menu ahead of time.
export function generateStaticParams() {
  return DRINKS.map((drink) => ({ slug: drink.slug }))
}

export async function generateMetadata({ params }: PageProps<"/drink/[slug]">) {
  const { slug } = await params
  return { title: `${getDrink(slug)?.name ?? "Drink"} · IRTH Coffee` }
}

export default function DrinkPage({ params }: PageProps<"/drink/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-5">
      <Link
        href="/"
        className="-ml-1 inline-flex items-center gap-1 px-1 py-2 text-base font-medium text-muted-foreground"
      >
        <span aria-hidden className="text-xl leading-none">‹</span> Menu
      </Link>

      <Suspense fallback={<DrinkSkeleton />}>
        <DrinkDetails params={params} />
      </Suspense>
    </main>
  )
}

async function DrinkDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const drink = getDrink(slug)
  if (!drink) notFound()

  return (
    <>
      <h1 className="mt-3 text-[2.5rem] leading-tight font-semibold">{drink.name}</h1>

      <DrinkImage
        src={drink.image}
        alt={drink.name}
        sizes="(max-width: 448px) 100vw, 448px"
        priority
        className="mt-4 rounded-2xl"
      />

      <Suspense>
        <DrinkOrder drink={drink} />
      </Suspense>
    </>
  )
}

// Shown for a split second while the drink loads.
function DrinkSkeleton() {
  return (
    <>
      <div className="mt-5 h-10 w-2/3 rounded-lg bg-muted" />
      <div className="mt-4 aspect-square w-full rounded-2xl bg-coral-tint" />
    </>
  )
}
