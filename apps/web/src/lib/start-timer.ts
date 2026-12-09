import type { SelectOption } from "@/lib/customer-contact-form/options"
import { sortByPriority } from "@/lib/tasks"
import type { TimeEntry, TrackedTask } from "@/models/task"

/** Projekte, in denen es offene Aufgaben gibt, alphabetisch. */
export function projectOptions(tasks: TrackedTask[]): SelectOption[] {
  const byId = new Map<string, string>()
  for (const task of tasks) {
    if (!task.done) byId.set(task.projectId, task.projectName)
  }
  return [...byId]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "de"))
}

/** Offene Aufgaben eines Projekts, wichtigste zuerst. */
export function openTasksOfProject(
  tasks: TrackedTask[],
  projectId: string
): TrackedTask[] {
  return sortByPriority(
    tasks.filter((task) => !task.done && task.projectId === projectId)
  )
}

/** Vorauswahl im Dialog: erstes Projekt und dessen wichtigste Aufgabe; leer, wenn es nichts zu starten gibt. */
export function defaultSelection(tasks: TrackedTask[]): {
  projectId: string
  taskId: string
} {
  const projectId = projectOptions(tasks)[0]?.value ?? ""
  return {
    projectId,
    taskId: openTasksOfProject(tasks, projectId)[0]?.id ?? "",
  }
}

/** Zuletzt gebuchter Eintrag mit Aufgabentitel; Einträge ohne bekannte Aufgabe werden übersprungen. */
export function lastTracked(
  entries: TimeEntry[],
  tasks: TrackedTask[]
): { title: string; seconds: number } | null {
  const titles = new Map(tasks.map((task) => [task.id, task.title]))
  const latest = entries
    .filter((entry) => titles.has(entry.taskId))
    .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0]
  return latest
    ? { title: titles.get(latest.taskId)!, seconds: latest.seconds }
    : null
}
