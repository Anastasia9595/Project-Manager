import {
  KanbanIcon,
  LeftToRightListBulletIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import type { Dictionary } from "@/i18n"

const TASKS_VIEWS = ["list", "kanban"] as const
export type TasksView = (typeof TASKS_VIEWS)[number]

const VIEW_ICONS = { list: LeftToRightListBulletIcon, kanban: KanbanIcon }

/** Umschalter Liste / Kanban (gleiche Optik wie der Kalender-Umschalter). */
export function TasksViewSwitch({
  value,
  onChange,
  labels,
}: {
  value: TasksView
  onChange: (view: TasksView) => void
  labels: Dictionary["tasksPage"]
}) {
  return (
    <div
      role="group"
      aria-label={labels.viewSwitch}
      className="relative grid grid-cols-2 rounded-4xl border border-border bg-input/30 p-0.5"
    >
      {/* Gleitende Markierung; beide Felder sind gleich breit, daher genügt eine Verschiebung um 100 %. */}
      <span
        aria-hidden
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-4xl bg-card shadow-xs transition-transform duration-300 ease-out motion-reduce:transition-none ${
          value === TASKS_VIEWS[1] ? "translate-x-full" : ""
        }`}
      />
      {TASKS_VIEWS.map((view) => {
        const active = view === value
        return (
          <button
            key={view}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(view)}
            className={`relative flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-4xl px-3 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none ${
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <HugeiconsIcon icon={VIEW_ICONS[view]} className="size-4" />
            {labels.views[view]}
          </button>
        )
      })}
    </div>
  )
}
