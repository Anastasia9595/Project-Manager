import type { ColumnDef } from "@tanstack/react-table"

import { DataTableColumnHeader } from "@workspace/ui/components/data-table"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { TaskDoneCheckbox } from "@/components/tasks/task-done-checkbox"
import { TaskDueDateLabel } from "@/components/tasks/task-table/task-due-date-label"
import { TaskTimerButton } from "@/components/tasks/task-table/task-timer-button"
import { TaskTrackedTime } from "@/components/tasks/task-table/task-tracked-time"
import type { Dictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import { getProjectHref, getTaskHref } from "@/lib/detail-links"
import { PRIORITY_ORDER } from "@/lib/tasks"
import type { TaskRow } from "@/models/task"

export function createTaskColumns(
  dict: Dictionary["tasksPage"],
  locale?: string
): ColumnDef<TaskRow, unknown>[] {
  const { columns, priority, timer, hoursUnit } = dict
  return [
    {
      id: "done",
      enableSorting: false,
      header: () => <span className="sr-only">{dict.board.markDone}</span>,
      cell: ({ row }) => <TaskDoneCheckbox task={row.original} dict={dict} />,
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={columns.task} />
      ),
      cell: ({ row }) => (
        <a
          href={getTaskHref(row.original.id, locale)}
          className="font-semibold text-foreground hover:underline"
        >
          {row.original.title}
        </a>
      ),
    },
    {
      accessorKey: "projectName",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={columns.project} />
      ),
      cell: ({ row }) => (
        <a
          href={getProjectHref(row.original.projectId, locale)}
          className="block max-w-80 truncate hover:underline"
          title={row.original.projectName}
        >
          {row.original.projectName}
        </a>
      ),
    },
    {
      accessorKey: "customer",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={columns.customer} />
      ),
      cell: ({ row }) => (
        <a
          href={getCustomerContactHref(row.original.customerId, locale)}
          className="block max-w-60 truncate hover:underline"
          title={row.original.customer}
        >
          {row.original.customer}
        </a>
      ),
    },
    {
      id: "priority",
      accessorFn: (row) => PRIORITY_ORDER[row.priority],
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={columns.priority} />
      ),
      cell: ({ row }) => (
        <TaskPriorityBadge
          priority={row.original.priority}
          label={priority[row.original.priority]}
        />
      ),
    },
    {
      accessorKey: "dueDate",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={columns.dueDate} />
      ),
      cell: ({ row }) => <TaskDueDateLabel date={row.original.dueDate} />,
    },
    {
      accessorKey: "trackedSeconds",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={columns.time} />
      ),
      cell: ({ row }) => (
        <TaskTrackedTime
          seconds={row.original.trackedSeconds}
          unit={hoursUnit}
        />
      ),
    },
    {
      id: "action",
      enableSorting: false,
      header: () => (
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {columns.action}
        </span>
      ),
      cell: ({ row }) => <TaskTimerButton task={row.original} labels={timer} />,
    },
  ]
}
