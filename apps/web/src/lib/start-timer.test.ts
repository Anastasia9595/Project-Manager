import { describe, expect, it } from "vitest"

import {
  defaultSelection,
  lastTracked,
  openTasksOfProject,
  projectOptions,
} from "@/lib/start-timer"
import type { TrackedTask } from "@/models/task"

const make = (over: Partial<TrackedTask>): TrackedTask => ({
  id: "t",
  title: "Aufgabe",
  projectId: "p1",
  projectName: "Beta",
  customer: "Muster GmbH",
  customerId: "c1",
  priority: "medium",
  dueDate: new Date(2026, 10, 27),
  done: false,
  timeEntries: [],
  ...over,
})

const tasks = [
  make({ id: "1", projectId: "p1", projectName: "Beta", priority: "low" }),
  make({ id: "2", projectId: "p1", projectName: "Beta", priority: "high" }),
  make({ id: "3", projectId: "p2", projectName: "Alpha" }),
  make({ id: "4", projectId: "p3", projectName: "Fertig", done: true }),
]

describe("projectOptions", () => {
  it("listet Projekte mit offenen Aufgaben einmal und alphabetisch", () => {
    expect(projectOptions(tasks)).toEqual([
      { value: "p2", label: "Alpha" },
      { value: "p1", label: "Beta" },
    ])
  })
})

describe("openTasksOfProject", () => {
  it("filtert nach Projekt und sortiert nach Priorität", () => {
    expect(openTasksOfProject(tasks, "p1").map((task) => task.id)).toEqual([
      "2",
      "1",
    ])
  })
})

describe("defaultSelection", () => {
  it("wählt erstes Projekt und dessen wichtigste Aufgabe", () => {
    expect(defaultSelection(tasks)).toEqual({ projectId: "p2", taskId: "3" })
  })

  it("bleibt ohne offene Aufgaben leer", () => {
    expect(defaultSelection([make({ done: true })])).toEqual({
      projectId: "",
      taskId: "",
    })
  })
})

describe("lastTracked", () => {
  const entry = (taskId: string, day: number, seconds: number) => ({
    taskId,
    startedAt: new Date(2026, 10, day, 9),
    seconds,
  })

  it("liefert den jüngsten Eintrag mit Aufgabentitel", () => {
    const entries = [
      entry("1", 20, 60),
      entry("3", 24, 120),
      entry("1", 22, 90),
    ]
    expect(lastTracked(entries, tasks)).toEqual({
      title: "Aufgabe",
      seconds: 120,
    })
  })

  it("überspringt Einträge ohne bekannte Aufgabe und liefert sonst null", () => {
    expect(lastTracked([entry("x", 24, 60)], tasks)).toBeNull()
    expect(lastTracked([], tasks)).toBeNull()
  })
})
