import { CheckmarkCircle02Icon, CircleIcon, Task01Icon } from "@hugeicons/core-free-icons"
import type { ColumnDef } from "@tanstack/react-table"
import { HugeiconsIcon } from "@hugeicons/react"
import { useLayoutEffect, useMemo, useRef, useState } from "react"

import { DataTable, DataTableColumnHeader } from "@workspace/ui/components/data-table"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useSetTaskDone } from "@/hooks/use-set-task-done"
import { getDictionary } from "@/i18n"
import { getTaskHref } from "@/lib/detail-links"
import { getRelativeDueInfo } from "@/lib/due-date"
import { PRIORITY_ORDER } from "@/lib/tasks"
import { parseDayKey } from "@/lib/week"
import type { ProjectTaskItem } from "@/services/projects/project-detail.types"

import { SectionCard } from "./section-card"

/** Datum bleibt auch bei erledigten Aufgaben voll lesbar. */
function DueDate({ task }: { task: ProjectTaskItem }) {
  const due = task.dueDate ? getRelativeDueInfo(parseDayKey(task.dueDate)) : null
  // Erledigte Aufgaben sind nicht mehr überfällig.
  const overdue = !task.done && due?.tone === "overdue"
  return (
    <span className={`flex flex-col tabular-nums ${overdue ? "text-destructive-dark" : ""}`}>
      {due?.label ?? "–"}
      {!task.done && due?.note && <span className="text-xs">{due.note}</span>}
    </span>
  )
}

export function ProjectTasksCard({
  tasks,
  title,
  emptyLabel,
  locale,
  onDoneChange,
}: {
  tasks: ProjectTaskItem[]
  title: string
  emptyLabel: string
  locale?: string
  onDoneChange: (id: string, done: boolean) => void
}) {
  const dictionary = getDictionary(locale)
  const t = dictionary.taskDetail
  const { columns: labels } = dictionary.tasksPage
  const [reopenId, setReopenId] = useState<string | null>(null)
  const setTaskDone = useSetTaskDone(t)

  function save(id: string, next: boolean) {
    setTaskDone(id, next, (done) => onDoneChange(id, done))
  }

  // Die Spalten müssen stabil bleiben: sonst baut die Tabelle die Zellen neu auf und der Tastaturfokus geht verloren.
  const saveRef = useRef(save)
  useLayoutEffect(() => {
    saveRef.current = save
  })

  // Der Status kommt aus den Daten: DataTable-Zeilen haben keinen eigenen, sortierfesten Zustand.
  const columns = useMemo<ColumnDef<ProjectTaskItem, unknown>[]>(() => [
    {
      accessorKey: "title",
      header: ({ column }) => <DataTableColumnHeader column={column} title={labels.task} />,
      cell: ({ row: { original: task } }) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            role="checkbox"
            aria-checked={task.done}
            aria-label={`${t.done}: ${task.title}`}
            onClick={() => (task.done ? setReopenId(task.id) : saveRef.current(task.id, true))}
            className="-ml-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <HugeiconsIcon
              icon={task.done ? CheckmarkCircle02Icon : CircleIcon}
              className={`size-5 ${task.done ? "text-success-dark" : "text-muted-foreground"}`}
              strokeWidth={2}
              aria-hidden
            />
          </button>
          <a
            href={getTaskHref(task.id, locale)}
            title={task.title}
            className={`max-w-80 truncate rounded-md font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 ${task.done ? "line-through opacity-60" : ""}`}
          >
            {task.title}
          </a>
        </div>
      ),
    },
    {
      id: "dueDate",
      accessorFn: (task) => task.dueDate ?? "",
      header: ({ column }) => <DataTableColumnHeader column={column} title={labels.dueDate} />,
      cell: ({ row }) => <DueDate task={row.original} />,
    },
    {
      id: "priority",
      accessorFn: (task) => PRIORITY_ORDER[task.priority],
      header: ({ column }) => <DataTableColumnHeader column={column} title={labels.priority} />,
      cell: ({ row }) => (
        <TaskPriorityBadge priority={row.original.priority} label={t.priorities[row.original.priority]} />
      ),
    },
  ], [t, labels, locale])

  // Fehler-Toasts zeigt der Toaster der Dokumentenkarte auf derselben Seite.
  return (
    <SectionCard icon={Task01Icon} title={`${title} (${tasks.length})`}>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <DataTable columns={columns} data={tasks} />
      )}
      <ConfirmDialog
        open={reopenId !== null}
        onCancel={() => setReopenId(null)}
        onConfirm={() => {
          if (reopenId) save(reopenId, false)
          setReopenId(null)
        }}
        title={t.reopenTitle}
        description={t.reopenText}
        confirmLabel={t.reopen}
        cancelLabel={t.cancel}
      />
    </SectionCard>
  )
}
