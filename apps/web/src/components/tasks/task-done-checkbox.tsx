import { Checkbox } from "@workspace/ui/components/checkbox"

import { useTaskDone } from "@/hooks/use-task-done"
import type { Dictionary } from "@/i18n"
import type { TaskRow } from "@/models/task"

export function TaskDoneCheckbox({
  task,
  dict,
}: {
  task: TaskRow
  dict: Dictionary["tasksPage"]
}) {
  const { done, toggle } = useTaskDone(task, dict)
  return (
    <Checkbox
      aria-label={`${dict.board.markDone}: ${task.title}`}
      checked={done}
      onCheckedChange={toggle}
      className="size-5 rounded-md border-2 border-foreground/50 bg-card"
    />
  )
}
