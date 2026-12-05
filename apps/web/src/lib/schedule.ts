export type ScheduleEntry = { key: string; date: string | null }

/** Chronologisch sortiert, fehlende Termine am Ende; dazu das Jahr bzw. die Jahresspanne. */
export function sortSchedule<T extends ScheduleEntry>(entries: T[]): { entries: T[]; years: string } {
  const sorted = [...entries].sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
  const years = sorted.flatMap((entry) => (entry.date ? [entry.date.slice(0, 4)] : []))
  const first = years[0] ?? ""
  const last = years.at(-1) ?? ""
  return { entries: sorted, years: first === last ? first : `${first}–${last}` }
}
