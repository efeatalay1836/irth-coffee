import type { Metadata } from "next"
import { BaristaScreen } from "@/components/barista-screen"

export const metadata: Metadata = {
  title: "Barista · IRTH Coffee",
}

// The barista's order queue. Deliberately not linked from the staff pages.
export default function BaristaPage() {
  return <BaristaScreen />
}
