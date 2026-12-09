import { Button } from "@workspace/ui/components/button"

import { Clock } from "@/components/layout/sidebar-timer/clock"
import type { Dictionary } from "@/i18n"
import { formatHoursMinutes } from "@/lib/tracked-tasks"

/** Karte bei laufendem Timer: Aufgabe, laufende Uhr, Stopp und Summen. */
export function RunningTimerCard({
  title,
  customer,
  seconds,
  todaySeconds,
  weekSeconds,
  onStop,
  dict,
}: {
  title: string
  customer: string
  seconds: number
  todaySeconds: number
  weekSeconds: number
  onStop: () => void
  dict: Dictionary["sidebarTimer"]
}) {
  const totals = `${dict.today} ${formatHoursMinutes(todaySeconds)} ${dict.hoursUnit} · ${dict.week} ${formatHoursMinutes(weekSeconds)} ${dict.hoursUnit}`
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-3 rounded-2xl border border-destructive/25 bg-card p-4"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-foreground">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{customer}</p>
      </div>
      <Clock seconds={seconds} />
      <Button
        onClick={onStop}
        className="w-full bg-destructive-tint font-semibold text-destructive-dark hover:bg-destructive-tint/70"
      >
        <span aria-hidden className="size-2.5 rounded-xs bg-current" />
        {dict.stop}
      </Button>
      <p className="text-center text-xs text-muted-foreground">{totals}</p>
    </section>
  )
}
