import { BoardColumn } from "@/components/tasks/view/board-column"
import { useColumnOverrides } from "@/hooks/use-column-overrides"
import type { Dictionary } from "@/i18n"
import { TASK_GROUP_ORDER, type TaskGroupKey } from "@/lib/tracked-tasks"
import type { TaskRow } from "@/models/task"

/**
 * Kanban: eine Spalte je Fälligkeits-Gruppe. Offene Spalten füllen den Platz,
 * eingeklappte bleiben an ihrem Platz als schmale Kacheln mit großer Zahl.
 */
export function TaskBoard({
  groups,
  dict,
  locale,
}: {
  groups: { key: TaskGroupKey; tasks: TaskRow[] }[]
  dict: Dictionary["tasksPage"]
  locale?: string
}) {
  const { overrides, set } = useColumnOverrides()

  return (
    <div className="flex min-h-[max(24rem,calc(100dvh-24rem))] gap-4">
      {TASK_GROUP_ORDER.map((key) => {
        const tasks = groups.find((group) => group.key === key)?.tasks ?? []
        return (
          <BoardColumn
            key={key}
            columnKey={key}
            tasks={tasks}
            open={overrides[key] ?? tasks.length > 0}
            onToggle={(open) => set(key, open)}
            dict={dict}
            locale={locale}
          />
        )
      })}
    </div>
  )
}
