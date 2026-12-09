import { useMemo } from "react"

import { useOptions } from "@/hooks/use-options"
import type { TrackedTask } from "@/models/task"

/** So kommt eine Aufgabe über JSON an: Datumswerte sind noch Texte. */
type WireTask = Omit<TrackedTask, "dueDate" | "completedAt" | "timeEntries"> & {
  dueDate: string
  completedAt?: string
  timeEntries: { taskId: string; startedAt: string; seconds: number }[]
}

function reviveTask(task: WireTask): TrackedTask {
  return {
    ...task,
    dueDate: new Date(task.dueDate),
    completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
    timeEntries: task.timeEntries.map((entry) => ({
      ...entry,
      startedAt: new Date(entry.startedAt),
    })),
  }
}

/** Lädt die eigenen Aufgaben einmal nach dem Seitenaufbau; `retry` startet den Abruf nach einem Fehler neu. */
export function useMyTasks() {
  const { state, retry } = useOptions<{ tasks: WireTask[] }>("/api/tasks/mine")
  const tasks = useMemo(
    () => (state.state === "ready" ? state.options.tasks.map(reviveTask) : []),
    [state]
  )
  return { state: state.state, tasks, retry }
}
