import type { Dictionary } from "@/i18n"
import { formatHoursMinutes } from "@/lib/tracked-tasks"

/** Zuletzt erfasste Aufgabe sowie Zeit von heute und dieser Woche, in einer Box zusammengefasst. */
export function TimerSummary({
  last,
  todaySeconds,
  weekSeconds,
  dict,
}: {
  last: { title: string; seconds: number } | null
  todaySeconds: number
  weekSeconds: number
  dict: Dictionary["sidebarTimer"]
}) {
  return (
    <dl className="flex flex-col gap-2.5 rounded-xl bg-muted/15 p-3 text-xs">
      {last && (
        <>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">{dict.last}</dt>
            <dd className="flex items-baseline justify-between gap-2 font-semibold text-foreground">
              <span className="min-w-0 truncate">{last.title}</span>
              <span className="shrink-0 tabular-nums">
                {formatHoursMinutes(last.seconds)} {dict.hoursUnit}
              </span>
            </dd>
          </div>
          <div aria-hidden className="border-t border-border" />
        </>
      )}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">{dict.today}</dt>
          <dd className="font-semibold text-foreground tabular-nums">
            {formatHoursMinutes(todaySeconds)} {dict.hoursUnit}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">{dict.week}</dt>
          <dd className="font-semibold text-foreground tabular-nums">
            {formatHoursMinutes(weekSeconds)} {dict.hoursUnit}
          </dd>
        </div>
      </div>
    </dl>
  )
}
