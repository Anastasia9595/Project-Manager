import type { TaskPriority } from "@/models/task"
import { toEntryMinutes } from "@/services/time-entries/time-entries.mapper"
import type { TimeEntryRow } from "@/services/time-entries/time-entries.types"
import { getFullName } from "@/utils/full-name"

export type TaskDetailRow = {
  id: string
  task_name: string | null
  description: string | null
  notes: string | null
  priority: TaskPriority | null
  due_date: string | null
  completed: boolean | null
  assigned_to: { first_name: string | null; last_name: string | null } | null
  printing_lines: { id: string; name: string | null } | null
  time_entries: TimeEntryRow[] | null
}

export type TaskDetail = {
  id: string
  title: string
  description: string
  notes: string
  priority: TaskPriority
  dueDate: string | null
  done: boolean
  assignee: string
  project: { id: string; name: string } | null
  trackedMinutes: number
}

export function toTaskDetail(row: TaskDetailRow): TaskDetail {
  return {
    id: row.id,
    title: row.task_name ?? "",
    description: row.description ?? "",
    notes: row.notes ?? "",
    priority: row.priority ?? "medium",
    dueDate: row.due_date,
    done: row.completed ?? false,
    assignee: row.assigned_to ? getFullName(row.assigned_to.first_name, row.assigned_to.last_name) : "",
    project: row.printing_lines ? { id: row.printing_lines.id, name: row.printing_lines.name ?? "" } : null,
    trackedMinutes: (row.time_entries ?? []).reduce((sum, entry) => sum + toEntryMinutes(entry), 0),
  }
}
