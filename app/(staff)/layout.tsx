import { NameGate } from "@/components/name-gate"
import { ServiceWorker } from "@/components/service-worker"

// Staff pages ask for the person's name first. The barista screen lives outside this group.
export default function StaffLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <ServiceWorker />
      <NameGate>{children}</NameGate>
    </>
  )
}
