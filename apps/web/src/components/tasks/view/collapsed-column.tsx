import { ArrowLeftDoubleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { FADE, HIDDEN } from "@/components/tasks/view/board-classes"
import type { Dictionary } from "@/i18n"
import { fillTemplate } from "@/utils/fill-template"

/** Schmale Kachel einer eingeklappten Spalte; Klick klappt sie auf. */
export function CollapsedColumn({
  id,
  title,
  count,
  dict,
  hidden,
  onExpand,
}: {
  id: string
  title: string
  count: number
  dict: Dictionary["tasksPage"]
  /** Spalte ist offen: Kachel bleibt für die Überblendung im DOM, aber unsichtbar und inaktiv. */
  hidden: boolean
  onExpand: () => void
}) {
  const spoken =
    count === 0
      ? dict.board.noneSpoken
      : fillTemplate(count === 1 ? dict.board.countOne : dict.board.count, {
          count: String(count),
        })

  return (
    <button
      type="button"
      aria-expanded={false}
      inert={hidden}
      aria-controls={id}
      aria-label={`${title}, ${spoken}, ${dict.board.expand}`}
      onClick={onExpand}
      className={`flex w-full flex-col items-center gap-2 rounded-2xl bg-muted/20 px-2 pt-[18px] pb-4 text-center transition-colors outline-none hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 ${FADE} ${hidden ? HIDDEN : ""}`}
    >
      <HugeiconsIcon
        icon={ArrowLeftDoubleIcon}
        aria-hidden
        className="size-5 shrink-0 text-foreground"
      />
      <span
        aria-hidden
        className="text-3xl font-bold text-foreground tabular-nums"
      >
        {count}
      </span>
      <span aria-hidden className="text-sm font-semibold text-foreground">
        {title}
      </span>
    </button>
  )
}
