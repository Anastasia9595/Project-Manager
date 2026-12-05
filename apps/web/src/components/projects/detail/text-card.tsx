import type { IconSvgElement } from "@hugeicons/react"

import { SectionCard } from "./section-card"

export function TextCard({
  icon,
  title,
  texts,
}: {
  icon: IconSvgElement
  title: string
  texts: [label: string, value: string][]
}) {
  return (
    <SectionCard icon={icon} title={title}>
      <dl className="flex flex-col gap-4 text-sm">
        {texts.map(([label, value]) => (
          <div key={label}>
            <dt className="mb-1 text-muted-foreground">{label}</dt>
            <dd className="max-w-prose wrap-break-word whitespace-pre-line text-foreground">{value || "–"}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  )
}
