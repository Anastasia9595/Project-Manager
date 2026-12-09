import { Clock01Icon, PlayIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useMemo, useState } from "react"

import { Button } from "@workspace/ui/components/button"

import { StartTimerDialog } from "@/components/layout/sidebar-timer/start-timer-dialog"
import { useMyTasks } from "@/hooks/use-my-tasks"
import { useNow } from "@/hooks/use-now"
import { useStopTimer } from "@/hooks/use-stop-timer"
import { getDictionary } from "@/i18n"
import { lastTracked } from "@/lib/start-timer"
import { rehydrateTaskTimer, useTaskTimerStore } from "@/lib/task-timer-store"
import {
  formatClock,
  formatHoursMinutes,
  getRunningSeconds,
  getTimeSummary,
} from "@/lib/tracked-tasks"

/** Uhr mit abgesetzten Doppelpunkten; `faded` für den Ruhezustand. */
function Clock({ seconds, faded }: { seconds: number; faded?: boolean }) {
  return (
    <p
      className={`flex items-center justify-center gap-1 text-3xl font-bold tabular-nums ${
        faded ? "text-muted-foreground/60" : "text-foreground"
      }`}
    >
      {formatClock(seconds)
        .split(":")
        .flatMap((part, index) => [
          ...(index
            ? [
                <span key={`c${index}`} className="text-muted-foreground">
                  :
                </span>,
              ]
            : []),
          <span key={index}>{part}</span>,
        ])}
    </p>
  )
}

/** Kleiner Timer am Ende der Sidebar: laufende Aufgabe mit Stopp oder grauer Ruhezustand mit Startdialog. */
export function SidebarTimer({ locale }: { locale?: string }) {
  const dictionary = getDictionary(locale)
  const dict = dictionary.sidebarTimer
  const active = useTaskTimerStore((state) => state.active)
  const bookedEntries = useTaskTimerStore((state) => state.entries)
  const stopTimer = useStopTimer(dict.bookError)
  const { state, tasks, retry } = useMyTasks()
  const [dialogOpen, setDialogOpen] = useState(false)
  const now = useNow(active ? 1000 : 60_000)

  useEffect(() => rehydrateTaskTimer(), [])

  const entries = useMemo(
    () => [...tasks.flatMap((task) => task.timeEntries), ...bookedEntries],
    [tasks, bookedEntries]
  )
  const { todaySeconds, weekSeconds } = getTimeSummary(entries, active, now)
  const totals = `${dict.today} ${formatHoursMinutes(todaySeconds)} ${dict.hoursUnit} · ${dict.week} ${formatHoursMinutes(weekSeconds)} ${dict.hoursUnit}`

  const last = lastTracked(entries, tasks)

  // Titel und Kunde stehen im Store; ältere gespeicherte Timer haben sie noch nicht.
  const known = tasks.find((task) => task.id === active?.taskId)
  const title = active?.title ?? known?.title ?? ""
  const customer = active?.customer ?? known?.customer ?? ""

  return (
    // Bei eingeklappter Sidebar (nur Icons) ist kein Platz für die Karte.
    <div className="group-data-[collapsible=icon]:hidden">
      {active ? (
        <section
          aria-label={title}
          className="flex flex-col gap-3 rounded-2xl border border-destructive/25 bg-card p-4"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">
              {title}
            </p>
            <p className="truncate text-xs text-muted-foreground">{customer}</p>
          </div>
          <Clock seconds={getRunningSeconds(active, now)} />
          <Button
            onClick={stopTimer}
            className="w-full bg-destructive-tint font-semibold text-destructive-dark hover:bg-destructive-tint/70"
          >
            <span aria-hidden className="size-2.5 rounded-xs bg-current" />
            {dict.stop}
          </Button>
          <p className="text-center text-xs text-muted-foreground">{totals}</p>
        </section>
      ) : (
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
          <Button
            onClick={() => {
              // Frische Liste, damit erledigte Aufgaben nicht mehr startbar sind.
              retry()
              setDialogOpen(true)
            }}
            className="w-full font-semibold text-white"
          >
            <HugeiconsIcon icon={PlayIcon} aria-hidden className="size-4" />
            {dict.start}
          </Button>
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
        </section>
      )}
      <StartTimerDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        status={state}
        tasks={tasks}
        bookedEntries={bookedEntries}
        onRetry={retry}
        dict={dict}
        priorityLabels={dictionary.tasksPage.priority}
      />
    </div>
  )
}
