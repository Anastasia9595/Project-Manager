import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { Card } from "@/components/shared/card"

/** Karte mit Icon-Kachel, Überschrift und optionaler Aktion rechts. */
export function SectionCard({
  icon,
  title,
  hint,
  action,
  children,
}: {
  icon: IconSvgElement
  title: string
  hint?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-due-today">
          <HugeiconsIcon icon={icon} className="size-5" strokeWidth={2} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-foreground">{title}</h2>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}
