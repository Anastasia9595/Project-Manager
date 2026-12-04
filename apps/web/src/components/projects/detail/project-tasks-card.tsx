import { Badge } from "@workspace/ui/components/badge"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { Card } from "@/components/shared/card"
import { getTaskHref } from "@/lib/detail-links"
import type { ProjectTaskItem } from "@/services/projects/project-detail.types"
import { formatDate } from "@/utils/format-date"

export function ProjectTasksCard({
  tasks, title, emptyLabel, doneLabel, locale,
}: {
  tasks: ProjectTaskItem[]
  title: string
  emptyLabel: string
  doneLabel: string
  locale?: string
}) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 text-lg font-bold text-foreground">{title}</h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="divide-y divide-border">
          {tasks.map((task) => (
            <li key={task.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <a href={getTaskHref(task.id, locale)} className="min-w-0 flex-1 truncate font-medium text-foreground hover:underline">
                {task.title}
              </a>
              {task.done && <Badge variant="outline">{doneLabel}</Badge>}
              <TaskPriorityBadge priority={task.priority} />
              <span className="tabular-nums text-muted-foreground">
                {task.dueDate ? formatDate(task.dueDate, locale) : "–"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
