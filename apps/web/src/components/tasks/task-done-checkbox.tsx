import { useState } from "react"

import { Checkbox } from "@workspace/ui/components/checkbox"

import { useSetTaskDone } from "@/hooks/use-set-task-done"
import type { Dictionary } from "@/i18n"
import type { TaskRow } from "@/models/task"

/** Erledigt-Status einer Aufgabe: sofort sichtbar, wird bei Speicherfehler zurückgenommen. */
export function useTaskDone(task: TaskRow, dict: Dictionary["tasksPage"]) {
  const [done, setDone] = useState(task.done)
  const setTaskDone = useSetTaskDone({
    saveError: dict.board.saveError,
    bookError: dict.timer.bookError,
  })
  return {
    done,
    toggle: (next: boolean) => setTaskDone(task.id, next, setDone),
  }
}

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
