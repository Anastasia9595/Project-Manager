import { Mail01Icon, UserMultiple02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { InitialsAvatar } from "@/components/shared/initials-avatar"

import { SectionCard } from "./section-card"

type Contact = { role: string; name: string; email: string; avatarUrl?: string }

/** Kompakte Visitenkarten mit Initialen, Rolle und E-Mail-Link. */
export function ContactsCard({
  title, contacts, emptyLabel, writeLabel,
}: {
  title: string
  contacts: Contact[]
  emptyLabel: string
  writeLabel: string
}) {
  return (
    <SectionCard icon={UserMultiple02Icon} title={title}>
      <ul className="grid grid-cols-2 gap-3">
        {contacts.map(({ role, name, email, avatarUrl }) => (
          <li key={role} className="flex min-w-0 flex-col items-start rounded-2xl border border-border p-3">
            <InitialsAvatar name={name || email || "–"} logoUrl={avatarUrl} className="mb-3" />
            <p className={`text-sm font-bold wrap-anywhere ${name || email ? "text-foreground" : "text-muted-foreground"}`}>
              {name || email || emptyLabel}
            </p>
            <p className="text-xs text-muted-foreground">{role}</p>
            {email && (
              <a
                href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`}
                aria-label={`${writeLabel}: ${name || email}`}
                title={email}
                className="mt-auto flex items-center gap-1.5 rounded-md pt-3 text-xs font-semibold text-due-today underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <HugeiconsIcon icon={Mail01Icon} className="size-4" strokeWidth={2} aria-hidden />
                {writeLabel}
              </a>
            )}
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
