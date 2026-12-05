import { useEffect } from "react"

import { useStopTimer } from "@/hooks/use-stop-timer"
import { useTaskCompletion } from "@/hooks/use-task-completion"
import { rehydrateTaskTimer, useTaskTimerStore } from "@/lib/task-timer-store"

/**
 * Setzt den Erledigt-Status: zeigt ihn über `apply` sofort an, stoppt beim Abhaken den laufenden Timer
 * der Aufgabe und nimmt die Anzeige zurück, wenn das Speichern fehlschlägt.
 */
export function useSetTaskDone(messages: { saveError: string; bookError: string }) {
  const saveCompletion = useTaskCompletion(messages.saveError)
  const stopTimer = useStopTimer(messages.bookError)
  useEffect(() => rehydrateTaskTimer(), [])

  return function setTaskDone(id: string, done: boolean, apply: (done: boolean) => void) {
    apply(done)
    if (done && useTaskTimerStore.getState().active?.taskId === id) stopTimer()
    void saveCompletion(id, done, () => apply(!done))
  }
}
