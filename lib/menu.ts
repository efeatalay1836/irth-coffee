// The IRTH Coffee menu. Edit this file to add, remove or rename drinks.
//
// For each drink:
//   - slug:  the web address of its page (/drink/<slug>). Lowercase, dashes, no spaces.
//   - image: a square picture in the /public folder (e.g. public/images/latte.webp).
//            Leave it out if there's no picture yet; a placeholder cup is shown instead
//            (the cup is also shown if a picture ever fails to load).
//   - milk:  true if the drink should offer a milk choice.
//   - shots: true if the drink should offer a 1 shot / 2 shots choice.
// Every drink offers a sugar choice.

export type Drink = {
  slug: string
  name: string
  category: "coffee" | "tea"
  image?: string
  milk: boolean
  shots: boolean
}

// Each option has the value saved in the database and the label shown on screen.
export type Milk = "full-fat" | "oat" | "lactose-free"
export type Sugar = "none" | "regular" | "extra"
export type Option<T> = { value: T; label: string }

export const MILK_OPTIONS: Option<Milk>[] = [
  { value: "full-fat", label: "Full fat" },
  { value: "oat", label: "Oat" },
  { value: "lactose-free", label: "Lactose-free" },
]
export const SUGAR_OPTIONS: Option<Sugar>[] = [
  { value: "none", label: "No sugar" },
  { value: "regular", label: "Regular" },
  { value: "extra", label: "Extra sugar" },
]
// Shown only when "Extra sugar" is picked.
export const SCOOP_OPTIONS: Option<number>[] = [
  { value: 2, label: "2 scoops" },
  { value: 3, label: "3 scoops" },
  { value: 4, label: "4 scoops" },
]
export const SHOT_OPTIONS: Option<number>[] = [
  { value: 1, label: "1 shot" },
  { value: 2, label: "2 shots" },
]

export const DRINKS: Drink[] = [
  { slug: "cappuccino", name: "Cappuccino", category: "coffee", image: "/images/cappuccino.webp", milk: true, shots: true },
  { slug: "latte", name: "Latte", category: "coffee", image: "/images/latte.webp", milk: true, shots: true },
  { slug: "piccolo", name: "Piccolo", category: "coffee", image: "/images/piccolo.webp", milk: true, shots: true },
  { slug: "cortado", name: "Cortado", category: "coffee", image: "/images/cortado.webp", milk: true, shots: true },
  { slug: "espresso", name: "Espresso", category: "coffee", image: "/images/espresso.webp", milk: false, shots: true },
  { slug: "espresso-macchiato", name: "Espresso Macchiato", category: "coffee", image: "/images/espresso-macchiato.webp", milk: true, shots: true },
  { slug: "iced-latte", name: "Iced Latte", category: "coffee", image: "/images/iced-latte.webp", milk: true, shots: true },
  { slug: "iced-americano", name: "Iced Americano", category: "coffee", image: "/images/iced-americano.webp", milk: false, shots: true },
  { slug: "turkish-coffee", name: "Turkish Coffee", category: "coffee", image: "/images/turkish-coffee.webp", milk: false, shots: false },
  { slug: "turkish-tea", name: "Turkish Tea", category: "tea", image: "/images/turkish-tea.webp", milk: false, shots: false },
  { slug: "green-tea", name: "Green Tea", category: "tea", image: "/images/green-tea.webp", milk: false, shots: false },
]

export function getDrink(slug: string) {
  return DRINKS.find((drink) => drink.slug === slug)
}

/** The choices for one drink. Options that don't apply to the drink are left out. */
export type Choices = {
  milk?: Milk
  sugar?: Sugar
  scoops?: number
  shots?: number
}

const labelOf = <T,>(options: Option<T>[], value: T) =>
  options.find((option) => option.value === value)?.label

/**
 * e.g. ["Oat", "Extra sugar (3 scoops)", "2 shots"] — only the options that apply.
 * Pass `{ scoops: "dot" }` for "Extra sugar · 3 scoops" (used on the barista screen).
 */
export function choiceLabels(choices: Choices, { scoops = "brackets" }: { scoops?: "brackets" | "dot" } = {}) {
  const sugar = choices.sugar && labelOf(SUGAR_OPTIONS, choices.sugar)
  const scoopsText = `${choices.scoops} scoops`
  return [
    choices.milk && labelOf(MILK_OPTIONS, choices.milk),
    choices.sugar === "extra" && choices.scoops
      ? scoops === "dot"
        ? `${sugar} · ${scoopsText}`
        : `${sugar} (${scoopsText})`
      : sugar,
    choices.shots && labelOf(SHOT_OPTIONS, choices.shots),
  ].filter((label): label is string => !!label)
}

/** e.g. "Oat · Extra sugar (3 scoops) · 2 shots" */
export function describeChoices(choices: Choices) {
  return choiceLabels(choices).join(" · ")
}
