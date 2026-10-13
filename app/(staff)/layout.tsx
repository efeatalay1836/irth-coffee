import { NameGate } from "@/components/name-gate"

// Staff pages ask for the person's name first. The barista screen lives outside this group.
export default function StaffLayout({ children }: LayoutProps<"/">) {
  return <NameGate>{children}</NameGate>
}
