import { describe, expect, it } from "vitest"

import {
  EMPTY_TASK_FILTER,
  countFilterOptions,
  getTimeSummary,
  matchesTaskFilter,
} from "@/lib/tracked-tasks"
import type { TrackedTask } from "@/models/task"

const task: TrackedTask = {
  id: "1",
  title: "Druckdaten prüfen",
  projectId: "p1",
  projectName: "Flyer",
  customer: "Muster GmbH",
  customerId: "c1",
  priority: "high",
  dueDate: new Date(2026, 10, 27),
  done: false,
  timeEntries: [],
}

describe("matchesTaskFilter", () => {
  it("lässt ohne Auswahl alles durch", () => {
    expect(matchesTaskFilter(task, EMPTY_TASK_FILTER)).toBe(true)
  })

  it("verknüpft Werte eines Kriteriums mit oder", () => {
    const filter = { ...EMPTY_TASK_FILTER, priority: ["low", "high"] }
    expect(matchesTaskFilter(task, filter)).toBe(true)
  })

  it("verknüpft die Kriterien mit und", () => {
    const filter = { priority: ["high"], project: ["p1"], customer: ["Andere"] }
    expect(matchesTaskFilter(task, filter)).toBe(false)
  })

  it("filtert das Projekt über die ID", () => {
    const filter = { ...EMPTY_TASK_FILTER, project: ["p2"] }
    expect(matchesTaskFilter(task, filter)).toBe(false)
  })
})

describe("countFilterOptions", () => {
  it("zählt je Wert, sortiert alphabetisch und lässt leere weg", () => {
    expect(
      countFilterOptions([
        ["p2", "Zeitung"],
        ["p1", "Anzeige"],
        ["p2", "Zeitung"],
        ["", "Ohne"],
      ])
    ).toEqual([
      { value: "p1", label: "Anzeige", count: 1 },
      { value: "p2", label: "Zeitung", count: 2 },
    ])
  })
})

describe("getTimeSummary", () => {
  const now = new Date(2026, 10, 25, 12, 0, 0) // Mittwoch
  const entry = (day: number, seconds: number) => ({
    taskId: "1",
    startedAt: new Date(2026, 10, day, 9),
    seconds,
  })

  it("trennt heute und Woche und lässt Vorwochen weg", () => {
    const entries = [entry(25, 600), entry(24, 300), entry(16, 900)]
    expect(getTimeSummary(entries, null, now.getTime())).toEqual({
      todaySeconds: 600,
      weekSeconds: 900,
    })
  })

  it("zählt den laufenden Timer zu beiden Summen", () => {
    const active = { taskId: "1", startedAt: now.getTime() - 120_000 }
    expect(getTimeSummary([], active, now.getTime())).toEqual({
      todaySeconds: 120,
      weekSeconds: 120,
    })
  })
})
