import { Task01Icon } from "@hugeicons/core-free-icons"

import { Badge } from "@workspace/ui/components/badge"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { getTaskHref } from "@/lib/detail-links"
import { getRelativeDueInfo } from "@/lib/due-date"
import { parseDayKey } from "@/lib/week"
import type { ProjectTaskItem } from "@/services/projects/project-detail.types"

import { SectionCard } from "./section-card"

function DueDate({ task }: { task: ProjectTaskItem }) {
  if (!task.dueDate) return <span className="text-xs text-muted-foreground">–</span>
  const due = getRelativeDueInfo(parseDayKey(task.dueDate))
  // Erledigte Aufgaben sind nicht mehr überfällig.
  const overdue = !task.done && due.tone === "overdue"
  return (
    <span className={`text-xs tabular-nums ${overdue ? "font-medium text-destructive-dark" : "text-muted-foreground"}`}>
      {due.label}
      {!task.done && due.note ? ` · ${due.note}` : ""}
    </span>
  )
}

export function ProjectTasksCard({
  tasks,
  title,
  emptyLabel,
  doneLabel,
  locale,
}: {
  tasks: ProjectTaskItem[]
  title: string
  emptyLabel: string
  doneLabel: string
  locale?: string
}) {
  return (
    <SectionCard icon={Task01Icon} title={`${title} (${tasks.length})`}>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <a
                href={getTaskHref(task.id, locale)}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-border px-4 py-3 transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className={`min-w-0 flex-1 basis-48 truncate text-sm font-bold text-foreground ${task.done ? "line-through opacity-60" : ""}`}>
                  {task.title}
                </span>
                <DueDate task={task} />
                {task.done && <Badge variant="outline">{doneLabel}</Badge>}
                <TaskPriorityBadge priority={task.priority} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
