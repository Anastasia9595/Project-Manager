import { AlertCircleIcon, Calendar03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { NOTE_CLASSNAME } from "@/components/tasks/task-table/task-due-date-label"
import { getRelativeDueInfo } from "@/lib/due-date"

/** Fälligkeit mit Zusatz; überfällig und heute sind farbig und fett. */
export function TaskCardDue({ date }: { date: Date }) {
  const due = getRelativeDueInfo(date)
  const urgent = due.tone !== "upcoming"
  return (
    <p
      className={`flex items-center gap-2 text-sm ${
        urgent
          ? `font-semibold ${NOTE_CLASSNAME[due.tone]}`
          : "text-muted-foreground"
      }`}
    >
      <HugeiconsIcon
        icon={due.tone === "overdue" ? AlertCircleIcon : Calendar03Icon}
        aria-hidden
        className="size-4 shrink-0"
      />
      <span>
        {due.label}
        {due.note && ` · ${due.note}`}
      </span>
    </p>
  )
}
