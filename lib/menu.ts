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

export const MILK_OPTIONS = ["Full fat", "Oat", "Lactose-free"]
export const SHOT_OPTIONS = ["1 shot", "2 shots"]
export const SUGAR_OPTIONS = ["No sugar", "Regular", "Extra sugar"]
// Shown only when "Extra sugar" is picked.
export const EXTRA_SUGAR = "Extra sugar"
export const SCOOP_OPTIONS = ["2 scoops", "3 scoops", "4 scoops"]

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

export type Choices = {
  milk?: string
  sugar?: string
  scoops?: string
  shots?: string
}
