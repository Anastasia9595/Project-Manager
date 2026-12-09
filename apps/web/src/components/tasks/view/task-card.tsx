import { Clock01Icon, Folder01Icon, UserIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Checkbox } from "@workspace/ui/components/checkbox"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { TaskCardDue } from "@/components/tasks/view/task-card-due"
import { TaskCardMeta } from "@/components/tasks/view/task-card-meta"
import { TaskCardTimer } from "@/components/tasks/view/task-card-timer"
import { useTaskDone } from "@/hooks/use-task-done"
import type { Dictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import { getProjectHref, getTaskHref } from "@/lib/detail-links"
import { formatClock, formatHoursMinutes } from "@/lib/tracked-tasks"
import type { TaskRow } from "@/models/task"

/**
 * Aufgabenkarte fürs Kanban: Titel mit Priorität, Projekt, Kunde, Fälligkeit,
 * gebuchte Zeit und Start/Stop.
 */
export function TaskCard({
  task,
  dict,
  locale,
}: {
  task: TaskRow
  dict: Dictionary["tasksPage"]
  locale?: string
}) {
  const { done, toggle } = useTaskDone(task, dict)

  return (
    <article
      className={`flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-sm ${
        task.isRunning
          ? "border-destructive/40 ring-1 ring-destructive/20"
          : "border-border"
      }`}
    >
      <Checkbox
        aria-label={`${dict.board.markDone}: ${task.title}`}
        checked={done}
        onCheckedChange={toggle}
        className="mt-1 size-5 shrink-0 rounded-md border-2 border-foreground/50 bg-card"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`line-clamp-2 text-lg leading-snug font-semibold text-foreground ${done ? "line-through opacity-60" : ""}`}
          >
            <a href={getTaskHref(task.id, locale)} className="hover:underline">
              {task.title}
            </a>
          </h3>
          <TaskPriorityBadge
            priority={task.priority}
            label={dict.priority[task.priority]}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <TaskCardMeta
            icon={Folder01Icon}
            label={dict.columns.project}
            value={task.projectName}
            href={getProjectHref(task.projectId, locale)}
          />
          {task.customer && (
            <TaskCardMeta
              icon={UserIcon}
              label={dict.columns.customer}
              value={task.customer}
              href={getCustomerContactHref(task.customerId, locale)}
            />
          )}
          <TaskCardDue date={task.dueDate} />
        </div>

        <div className="mt-1 flex h-8 items-center justify-between gap-2">
          <span
            className={`flex min-w-0 items-center gap-2 text-sm whitespace-nowrap tabular-nums ${
              task.isRunning
                ? "font-semibold text-destructive"
                : "text-muted-foreground"
            }`}
          >
            <HugeiconsIcon
              icon={Clock01Icon}
              aria-hidden
              className="size-4 shrink-0"
            />
            {task.isRunning
              ? formatClock(task.trackedSeconds)
              : `${formatHoursMinutes(task.trackedSeconds)} ${dict.hoursUnit} ${dict.board.tracked}`}
          </span>
          <TaskCardTimer task={task} dict={dict} />
        </div>
      </div>
    </article>
  )
}
