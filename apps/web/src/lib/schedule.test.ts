import { describe, expect, it } from "vitest"

import { sortSchedule } from "./schedule"

describe("sortSchedule", () => {
  it("sorts by date and puts missing dates last", () => {
    const result = sortSchedule([
      { key: "none", date: null },
      { key: "late", date: "2026-11-03" },
      { key: "early", date: "2026-10-24" },
    ])
    expect(result.entries.map((entry) => entry.key)).toEqual(["early", "late", "none"])
    expect(result.years).toBe("2026")
  })

  it("shows a year span, or nothing without dates", () => {
    expect(sortSchedule([{ key: "a", date: "2027-01-03" }, { key: "b", date: "2026-12-30" }]).years).toBe("2026–2027")
    expect(sortSchedule([{ key: "a", date: null }]).years).toBe("")
  })
})
