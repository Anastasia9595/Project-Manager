import { useState } from "react"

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
