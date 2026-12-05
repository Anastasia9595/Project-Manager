import { Calendar03Icon } from "@hugeicons/core-free-icons"

import type { Dictionary } from "@/i18n"
import { sortSchedule } from "@/lib/schedule"
import { parseDayKey } from "@/lib/week"
import type { ProjectDetail } from "@/services/projects/project-detail.types"

import { SectionCard } from "./section-card"

export function ScheduleCard({
  project, t, locale,
}: {
  project: ProjectDetail
  t: Dictionary["projectDetail"]
  locale?: string
}) {
  const f = t.fields
  const n = t.scheduleNotes
  const { entries, years } = sortSchedule([
    { key: "palDate", label: f.palDate, note: n.palDate, date: project.palDate },
    { key: "dataHandover", label: f.dataHandover, note: n.dataHandover, date: project.dataHandoverDate },
    { key: "delivery", label: f.delivery, note: n.delivery, date: project.deliveryDate },
    { key: "distribution", label: f.distribution, note: n.distribution, date: project.distributionDate },
    { key: "validUntil", label: f.validUntil, note: n.validUntil, date: project.validUntil },
  ])
  const month = (date: Date) => date.toLocaleDateString(locale === "en" ? "en-US" : "de-DE", { month: "short" })

  return (
    <SectionCard
      icon={Calendar03Icon}
      title={t.schedule}
      action={<span className="text-sm text-muted-foreground tabular-nums">{years}</span>}
    >
      <ul className="flex flex-col gap-3">
        {entries.map((entry) => {
          const day = entry.date ? parseDayKey(entry.date.slice(0, 10)) : null
          const main = entry.key === "palDate"
          return (
            <li
              key={entry.key}
              className={`flex items-center gap-4 rounded-2xl border px-4 py-3 ${main ? "border-due-today bg-secondary" : "border-border"}`}
            >
              <time
                dateTime={entry.date ?? undefined}
                className={`flex size-12 shrink-0 flex-col items-center justify-center rounded-xl text-foreground tabular-nums ${main ? "bg-card" : "bg-secondary"}`}
              >
                {day ? (
                  <>
                    <span className="text-xs font-medium uppercase opacity-80">{month(day)}</span>
                    <span className="text-lg leading-tight font-bold">{String(day.getDate()).padStart(2, "0")}</span>
                  </>
                ) : (
                  "–"
                )}
              </time>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">{entry.label}</p>
                <p className="text-xs text-muted-foreground">{entry.note}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}
