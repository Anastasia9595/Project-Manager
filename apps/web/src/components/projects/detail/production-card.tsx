import { ArrowRight01Icon, PrinterIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { SectionCard } from "./section-card"

type Field = [label: string, value: string]

function Spec({ field: [label, value], className, chevron }: { field: Field; className?: string; chevron?: boolean }) {
  return (
    <div className={`min-w-0 ${className ?? ""}`}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex items-center justify-between gap-3 text-sm font-bold text-foreground">
        <span className="min-w-0 wrap-break-word">{value || "–"}</span>
        {chevron && (
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden />
        )}
      </dd>
    </div>
  )
}

/** Spezifikationen als 2×2, Druckerei darunter; die Auflage steht im Seitenkopf. */
export function ProductionCard({
  title, specs, printingCompany,
}: {
  title: string
  specs: Field[]
  printingCompany: Field
}) {
  return (
    <SectionCard icon={PrinterIcon} title={title}>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {specs.map((field) => (
          <Spec key={field[0]} field={field} />
        ))}
        {/* shortcut: Chevron ohne Ziel, wird zum Link, sobald es eine Druckerei-Detailseite gibt. */}
        <Spec field={printingCompany} className="col-span-2 border-t border-border pt-3" chevron={!!printingCompany[1]} />
      </dl>
    </SectionCard>
  )
}
