import { useEffect, useState } from "react"
import {
  ArrowLeftDoubleIcon,
  ArrowRightDoubleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@workspace/ui/components/button"

import { TaskCard } from "@/components/tasks/view/task-card"
import type { Dictionary } from "@/i18n"
import { TASK_GROUP_ORDER, type TaskGroupKey } from "@/lib/tracked-tasks"
import type { TaskRow } from "@/models/task"
import { fillTemplate } from "@/utils/fill-template"

const FADE = "transition-opacity duration-200 motion-reduce:transition-none"
/** Ausgeblendete Ansicht liegt über der sichtbaren und trägt nicht zur Höhe bei. */
const HIDDEN = "pointer-events-none absolute inset-0 overflow-hidden opacity-0"

const STORAGE_KEY = "tasks-board-columns"

type Overrides = Partial<Record<TaskGroupKey, boolean>>

/** Nur „zugeklappt“ wird gemerkt: Aufklappen ist bei Spalten mit Aufgaben ohnehin Standard, leere starten immer zu. */
function onlyClosed(overrides: Overrides): Overrides {
  return Object.fromEntries(
    Object.entries(overrides).filter(([, open]) => open === false)
  )
}

/** Vom Nutzer gewählter Auf-/Zuklapp-Zustand je Spalte; ohne Wahl entscheidet der Inhalt. */
function useColumnOverrides() {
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

/** Schmale Kachel einer eingeklappten Spalte; Klick klappt sie auf. */
function CollapsedColumn({
  id,
  title,
  count,
  dict,
  hidden,
  onExpand,
}: {
  id: string
  title: string
  count: number
  dict: Dictionary["tasksPage"]
  /** Spalte ist offen: Kachel bleibt für die Überblendung im DOM, aber unsichtbar und inaktiv. */
  hidden: boolean
  onExpand: () => void
}) {
  const spoken =
    count === 0
      ? dict.board.noneSpoken
      : fillTemplate(count === 1 ? dict.board.countOne : dict.board.count, {
          count: String(count),
        })

  return (
    <button
      type="button"
      aria-expanded={false}
      inert={hidden}
      aria-controls={id}
      aria-label={`${title}, ${spoken}, ${dict.board.expand}`}
      onClick={onExpand}
      className={`flex w-full flex-col items-center gap-2 rounded-2xl bg-muted/20 px-2 pt-[18px] pb-4 text-center transition-colors outline-none hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 ${FADE} ${hidden ? HIDDEN : ""}`}
    >
      <HugeiconsIcon
        icon={ArrowLeftDoubleIcon}
        aria-hidden
        className="size-5 shrink-0 text-foreground"
      />
      <span
        aria-hidden
        className="text-3xl font-bold text-foreground tabular-nums"
      >
        {count}
      </span>
      <span aria-hidden className="text-sm font-semibold text-foreground">
        {title}
      </span>
    </button>
  )
}

/**
 * Kanban: eine Spalte je Fälligkeits-Gruppe. Offene Spalten füllen den Platz,
 * eingeklappte bleiben an ihrem Platz als schmale Kacheln mit großer Zahl.
 */
export function TaskBoard({
  groups,
  dict,
  locale,
}: {
  groups: { key: TaskGroupKey; tasks: TaskRow[] }[]
  dict: Dictionary["tasksPage"]
  locale?: string
}) {
  const { overrides, set } = useColumnOverrides()

  const columns = TASK_GROUP_ORDER.map((key) => {
    const tasks = groups.find((group) => group.key === key)?.tasks ?? []
    return { key, tasks, open: overrides[key] ?? tasks.length > 0 }
  })
  return (
    <div className="flex min-h-[max(24rem,calc(100dvh-24rem))] gap-4">
      {columns.map(({ key, tasks, open }) => (
        <div
          key={key}
          className={`relative flex min-w-0 overflow-hidden rounded-2xl transition-[flex-grow,flex-basis] duration-300 ease-out motion-reduce:transition-none ${
            open ? "flex-[1_1_0%]" : "flex-[0_0_7rem]"
          }`}
        >
          <section
            id={`task-column-${key}`}
            aria-label={dict.groups[key]}
            inert={!open}
            className={`@container flex w-full min-w-0 flex-col gap-3 rounded-2xl bg-muted/20 p-3 ${FADE} ${open ? "flex-1" : HIDDEN}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-foreground">
                {dict.groups[key]}{" "}
                <span className="font-normal text-muted-foreground tabular-nums">
                  ({tasks.length})
                </span>
              </h3>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-expanded
                aria-controls={`task-column-${key}`}
                aria-label={`${dict.groups[key]}, ${dict.board.collapse}`}
                onClick={() => set(key, false)}
                className="-mr-2 text-foreground hover:bg-transparent hover:opacity-60 aria-expanded:bg-transparent"
              >
                <HugeiconsIcon icon={ArrowRightDoubleIcon} className="size-5" />
              </Button>
            </div>
            {tasks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                {dict.emptyColumn}
              </p>
            ) : (
              <div className="grid auto-rows-fr grid-cols-[minmax(0,1fr)] gap-3 @[700px]:grid-cols-2">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    dict={dict}
                    locale={locale}
                  />
                ))}
              </div>
            )}
          </section>
          <CollapsedColumn
            id={`task-column-${key}`}
            title={dict.groups[key]}
            count={tasks.length}
            dict={dict}
            hidden={open}
            onExpand={() => set(key, true)}
          />
        </div>
      ))}
    </div>
  )
}
