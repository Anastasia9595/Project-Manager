import { describe, expect, it } from "vitest"
import { toTaskDetail } from "./task-detail.mapper"

describe("toTaskDetail", () => {
  it("sums own time and fills gaps", () => {
    const detail = toTaskDetail({
      id: "a", task_name: "Satz", description: null, notes: null, priority: null,
      due_date: null, completed: null, assigned_to: null, printing_lines: null,
      time_entries: [
        { work_date: "2026-01-01", hours: 1, minutes: 30 },
        { work_date: "2026-01-02", hours: null, minutes: 15 },
      ],
    })
    expect(detail.trackedMinutes).toBe(105)
    expect(detail.priority).toBe("medium")
    expect(detail.done).toBe(false)
    expect(detail.project).toBeNull()
  })
})
