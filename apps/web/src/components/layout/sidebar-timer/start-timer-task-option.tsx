import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import type { Dictionary } from "@/i18n"
import { formatHoursMinutes } from "@/lib/tracked-tasks"
import type { TrackedTask } from "@/models/task"

/** Eine Aufgabe als Radio-Zeile: Titel, Priorität und bisher erfasste Zeit. */
export function StartTimerTaskOption({
  task,
  seconds,
  checked,
  onSelect,
  dict,
  priorityLabel,
}: {
  task: TrackedTask
  seconds: number
  checked: boolean
  onSelect: () => void
  dict: Dictionary["sidebarTimer"]
  priorityLabel: string
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
      <input
        type="radio"
        name="timer-task"
        checked={checked}
        onChange={onSelect}
        className="size-5 shrink-0 accent-primary"
      />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
        {task.title}
      </span>
      <TaskPriorityBadge priority={task.priority} label={priorityLabel} />
      <span className="w-20 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
        {seconds > 0
          ? `${formatHoursMinutes(seconds)} ${dict.hoursUnit}`
          : dict.dialog.noTime}
      </span>
    </label>
  )
}
