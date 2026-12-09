import { useEffect, useState } from "react"

import type { TaskGroupKey } from "@/lib/tracked-tasks"

const STORAGE_KEY = "tasks-board-columns"

type Overrides = Partial<Record<TaskGroupKey, boolean>>

/** Nur „zugeklappt“ wird gemerkt: Aufklappen ist bei Spalten mit Aufgaben ohnehin Standard, leere starten immer zu. */
function onlyClosed(overrides: Overrides): Overrides {
  return Object.fromEntries(
    Object.entries(overrides).filter(([, open]) => open === false)
  )
}

/** Vom Nutzer gewählter Auf-/Zuklapp-Zustand je Spalte; ohne Wahl entscheidet der Inhalt. */
export function useColumnOverrides() {
  const [overrides, setOverrides] = useState<Overrides>({})

  // Erst nach dem Mount lesen, damit Server- und Client-Render übereinstimmen.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setOverrides(onlyClosed(JSON.parse(stored) as Overrides))
    } catch {
      // Defekter oder gesperrter Speicher: Standardverhalten genügt.
    }
  }, [])

  function set(key: TaskGroupKey, open: boolean) {
    setOverrides((current) => {
      const next = { ...current, [key]: open }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(onlyClosed(next)))
      } catch {
        // Speichern ist optional.
      }
      return next
    })
  }

  return { overrides, set }
}
