import type { IconSvgElement } from "@hugeicons/react"

import { SectionCard } from "./section-card"

export function FieldCard({
  icon,
  title,
  fields,
}: {
  icon: IconSvgElement
  title: string
  fields: [label: string, value: string][]
}) {
  return (
    <SectionCard icon={icon} title={title}>
      <dl className="divide-y divide-border text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5 first:pt-0 last:pb-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right font-medium wrap-break-word text-foreground">{value || "–"}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  )
}
