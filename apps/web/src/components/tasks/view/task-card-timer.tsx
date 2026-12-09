import { PlayIcon, StopIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@workspace/ui/components/button"

import { useStopTimer } from "@/hooks/use-stop-timer"
import type { Dictionary } from "@/i18n"
import { useTaskTimerStore } from "@/lib/task-timer-store"
import type { TaskRow } from "@/models/task"

/** Start/Stop mit Beschriftung; Verhalten wie `TaskTimerButton`. */
export function TaskCardTimer({
  task,
  dict,
}: {
  task: TaskRow
  dict: Dictionary["tasksPage"]
}) {
  const start = useTaskTimerStore((state) => state.start)
  const stop = useStopTimer(dict.timer.bookError)
  // Sichtbar bleibt immer "Starten"/"Stoppen"; der Grund fürs Sperren steht nur im Tooltip.
  const label = task.isRunning
    ? dict.timer.stopTask
    : task.canStart
      ? dict.timer.start
      : dict.timer.locked
  return (
    <Button
      variant={task.isRunning ? "secondary" : "default"}
      size="sm"
      aria-label={label}
      title={label}
      disabled={!task.isRunning && !task.canStart}
      onClick={() =>
        task.isRunning
          ? stop()
          : start(task.id, { title: task.title, customer: task.customer })
      }
      className={`min-w-28 shrink-0 whitespace-nowrap ${task.isRunning ? "text-destructive" : "text-white"}`}
    >
      <HugeiconsIcon
        icon={task.isRunning ? StopIcon : PlayIcon}
        className="size-4"
      />
      {task.isRunning ? dict.timer.stop : dict.board.start}
    </Button>
  )
}
