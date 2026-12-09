import { Clock01Icon, PlayIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@workspace/ui/components/button"

import { Clock } from "@/components/layout/sidebar-timer/clock"
import { TimerSummary } from "@/components/layout/sidebar-timer/timer-summary"
import type { Dictionary } from "@/i18n"

/** Karte im Ruhezustand: graue Uhr, Start-Button und Zusammenfassung. */
export function IdleTimerCard({
  last,
  todaySeconds,
  weekSeconds,
  onStart,
  dict,
}: {
  last: { title: string; seconds: number } | null
  todaySeconds: number
  weekSeconds: number
  onStart: () => void
  dict: Dictionary["sidebarTimer"]
}) {
  return (
    <section
      aria-label={dict.idleTitle}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <HugeiconsIcon icon={Clock01Icon} aria-hidden className="size-4" />
        {dict.idleTitle}
      </p>
      <Clock seconds={0} faded />
      <p className="text-center text-xs text-muted-foreground">
        {dict.idleHint}
      </p>
      <Button onClick={onStart} className="w-full font-semibold text-white">
        <HugeiconsIcon icon={PlayIcon} aria-hidden className="size-4" />
        {dict.start}
      </Button>
      <TimerSummary
        last={last}
        todaySeconds={todaySeconds}
        weekSeconds={weekSeconds}
        dict={dict}
      />
    </section>
  )
}
