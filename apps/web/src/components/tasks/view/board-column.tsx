import { ArrowRightDoubleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@workspace/ui/components/button"

import { FADE, HIDDEN } from "@/components/tasks/view/board-classes"
import { CollapsedColumn } from "@/components/tasks/view/collapsed-column"
import { TaskCard } from "@/components/tasks/view/task-card"
import type { Dictionary } from "@/i18n"
import type { TaskGroupKey } from "@/lib/tracked-tasks"
import type { TaskRow } from "@/models/task"

/** Eine Kanban-Spalte: offen mit Karten oder eingeklappt als Kachel, beide überblenden sich. */
export function BoardColumn({
  columnKey,
  tasks,
  open,
  onToggle,
  dict,
  locale,
}: {
  columnKey: TaskGroupKey
  tasks: TaskRow[]
  open: boolean
  onToggle: (open: boolean) => void
  dict: Dictionary["tasksPage"]
  locale?: string
}) {
  const id = `task-column-${columnKey}`
  const title = dict.groups[columnKey]

  return (
    <div
      className={`relative flex min-w-0 overflow-hidden rounded-2xl transition-[flex-grow,flex-basis] duration-300 ease-out motion-reduce:transition-none ${
        open ? "flex-[1_1_0%]" : "flex-[0_0_7rem]"
      }`}
    >
      <section
        id={id}
        aria-label={title}
        inert={!open}
        className={`@container flex w-full min-w-0 flex-col gap-3 rounded-2xl bg-muted/20 p-3 ${FADE} ${open ? "flex-1" : HIDDEN}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-foreground">
            {title}{" "}
            <span className="font-normal text-muted-foreground tabular-nums">
              ({tasks.length})
            </span>
          </h3>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-expanded
            aria-controls={id}
            aria-label={`${title}, ${dict.board.collapse}`}
            onClick={() => onToggle(false)}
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
              <TaskCard key={task.id} task={task} dict={dict} locale={locale} />
            ))}
          </div>
        )}
      </section>
      <CollapsedColumn
        id={id}
        title={title}
        count={tasks.length}
        dict={dict}
        hidden={open}
        onExpand={() => onToggle(true)}
      />
    </div>
  )
}
