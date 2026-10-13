import type { Metadata } from "next"
import { BaristaLogin } from "@/components/barista-login"

export const metadata: Metadata = {
  title: "Barista login · IRTH Coffee",
}

export default function BaristaLoginPage() {
  return <BaristaLogin />
}
