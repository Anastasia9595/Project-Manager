import { useEffect, useMemo, useState } from "react"

import { IdleTimerCard } from "@/components/layout/sidebar-timer/idle-timer-card"
import { RunningTimerCard } from "@/components/layout/sidebar-timer/running-timer-card"
import { StartTimerDialog } from "@/components/layout/sidebar-timer/start-timer-dialog"
import { useMyTasks } from "@/hooks/use-my-tasks"
import { useNow } from "@/hooks/use-now"
import { useStopTimer } from "@/hooks/use-stop-timer"
import { getDictionary } from "@/i18n"
import { lastTracked } from "@/lib/start-timer"
import { rehydrateTaskTimer, useTaskTimerStore } from "@/lib/task-timer-store"
import { getRunningSeconds, getTimeSummary } from "@/lib/tracked-tasks"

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

  // Titel und Kunde stehen im Store; ältere gespeicherte Timer haben sie noch nicht.
  const known = tasks.find((task) => task.id === active?.taskId)

  return (
    // Bei eingeklappter Sidebar (nur Icons) ist kein Platz für die Karte.
    <div className="group-data-[collapsible=icon]:hidden">
      {active ? (
        <RunningTimerCard
          title={active.title ?? known?.title ?? ""}
          customer={active.customer ?? known?.customer ?? ""}
          seconds={getRunningSeconds(active, now)}
          todaySeconds={todaySeconds}
          weekSeconds={weekSeconds}
          onStop={stopTimer}
          dict={dict}
        />
      ) : (
        <IdleTimerCard
          last={lastTracked(entries, tasks)}
          todaySeconds={todaySeconds}
          weekSeconds={weekSeconds}
          onStart={() => {
            // Frische Liste, damit erledigte Aufgaben nicht mehr startbar sind.
            retry()
            setDialogOpen(true)
          }}
          dict={dict}
        />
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
