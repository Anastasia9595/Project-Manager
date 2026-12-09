import {
  AlertCircleIcon,
  Calendar03Icon,
  Clock01Icon,
  Folder01Icon,
  PlayIcon,
  StopIcon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { NOTE_CLASSNAME } from "@/components/tasks/task-table/task-due-date-label"
import { useTaskDone } from "@/components/tasks/task-done-checkbox"
import type { Dictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import { getRelativeDueInfo } from "@/lib/due-date"
import { getProjectHref, getTaskHref } from "@/lib/detail-links"
import { useStopTimer } from "@/hooks/use-stop-timer"
import { useTaskTimerStore } from "@/lib/task-timer-store"
import { formatClock, formatHoursMinutes } from "@/lib/tracked-tasks"
import type { TaskRow } from "@/models/task"

/** Zeile mit Icon; `label` benennt das Icon für Screenreader. */
function TaskCardMeta({
  icon,
  label,
  value,
  href,
}: {
  icon: IconSvgElement
  label: string
  value: string
  href?: string
}) {
  return (
    <p
      className="flex items-center gap-2 text-sm text-muted-foreground"
      title={value}
    >
      <HugeiconsIcon
        icon={icon}
        role="img"
        aria-label={label}
        className="size-4 shrink-0"
      />
      {href ? (
        <a href={href} className="truncate hover:underline">
          {value}
        </a>
      ) : (
        <span className="truncate">{value}</span>
      )}
    </p>
  )
}

/** Fälligkeit mit Zusatz; überfällig und heute sind farbig und fett. */
function TaskCardDue({ date }: { date: Date }) {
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

/** Start/Stop mit Beschriftung; Verhalten wie `TaskTimerButton`. */
function TaskCardTimer({
  task,
  dict,
}: {
  task: TaskRow
  dict: Dictionary["tasksPage"]
}) {
  const start = useTaskTimerStore((state) => state.start)
  const stop = useStopTimer(dict.timer.bookError)
  // Sichtbar bleibt immer "Starten"/"Stoppen"; der Grund fürs Sperren steht nur im Tooltip.
  const label = task.isRunning
    ? dict.timer.stopTask
    : task.canStart
      ? dict.timer.start
      : dict.timer.locked
  return (
    <Button
      variant={task.isRunning ? "secondary" : "default"}
      size="sm"
      aria-label={label}
      title={label}
      disabled={!task.isRunning && !task.canStart}
      onClick={() =>
        task.isRunning
          ? stop()
          : start(task.id, { title: task.title, customer: task.customer })
      }
      className={`min-w-28 shrink-0 whitespace-nowrap ${task.isRunning ? "text-destructive" : "text-white"}`}
    >
      <HugeiconsIcon
        icon={task.isRunning ? StopIcon : PlayIcon}
        className="size-4"
      />
      {task.isRunning ? dict.timer.stop : dict.board.start}
    </Button>
  )
}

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
