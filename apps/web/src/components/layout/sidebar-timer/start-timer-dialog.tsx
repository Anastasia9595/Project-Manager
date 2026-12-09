import { PlayIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useId, useState } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@workspace/ui/components/dialog"

import { FormSelect } from "@/components/customer-contacts/form-select"
import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import type { Dictionary } from "@/i18n"
import {
  defaultSelection,
  openTasksOfProject,
  projectOptions,
} from "@/lib/start-timer"
import { useTaskTimerStore } from "@/lib/task-timer-store"
import { formatHoursMinutes, sumEntrySeconds } from "@/lib/tracked-tasks"
import type { TimeEntry, TrackedTask } from "@/models/task"

type Props = {
  open: boolean
  onClose: () => void
  status: "loading" | "error" | "ready"
  tasks: TrackedTask[]
  /** In dieser Sitzung beendete Einträge, die der Abruf noch nicht enthält. */
  bookedEntries: TimeEntry[]
  onRetry: () => void
  dict: Dictionary["sidebarTimer"]
  priorityLabels: Dictionary["tasksPage"]["priority"]
}

/** Dialog zum Starten des Timers: Projekt wählen, genau eine offene Aufgabe auswählen. */
export function StartTimerDialog({ open, onClose, ...body }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        closeLabel={body.dict.dialog.close}
        className="flex max-h-[90vh] max-w-xl flex-col gap-0 overflow-hidden p-0 text-left"
      >
        <div className="px-8 pt-8 pb-4">
          <DialogTitle>{body.dict.dialog.title}</DialogTitle>
          <DialogDescription className="mt-2">
            {body.dict.dialog.description}
          </DialogDescription>
        </div>
        {/* Nur bei geöffnetem Dialog gerendert, die Auswahl beginnt also bei jedem Öffnen neu. */}
        <StartTimerBody {...body} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}

function StartTimerBody({
  onClose,
  status,
  tasks,
  bookedEntries,
  onRetry,
  dict,
  priorityLabels,
}: Omit<Props, "open">) {
  const t = dict.dialog
  const projectFieldId = useId()
  const [picked, setPicked] = useState<{ projectId?: string; taskId?: string }>(
    {}
  )

  if (status === "loading") {
    return (
      <p role="status" className="px-8 pt-2 pb-8 text-sm text-muted-foreground">
        {t.loading}
      </p>
    )
  }
  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 px-8 pt-2 pb-8"
      >
        <p className="text-sm text-destructive-dark">{t.loadError}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t.retry}
        </Button>
      </div>
    )
  }

  const defaults = defaultSelection(tasks)
  const projectId = picked.projectId ?? defaults.projectId
  const projectTasks = openTasksOfProject(tasks, projectId)
  const selected =
    projectTasks.find((task) => task.id === picked.taskId) ?? projectTasks[0]

  function start() {
    if (!selected) return
    useTaskTimerStore.getState().start(selected.id, {
      title: selected.title,
      customer: selected.customer,
    })
    onClose()
  }

  return (
    <>
      <div className="flex flex-col gap-5 overflow-y-auto px-8 pb-4">
        {projectTasks.length === 0 && !projectId ? (
          <p className="text-sm text-muted-foreground">{t.noTasks}</p>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <label
                htmlFor={projectFieldId}
                className="text-sm font-medium text-foreground"
              >
                {t.project}
              </label>
              <FormSelect
                id={projectFieldId}
                value={projectId}
                options={projectOptions(tasks)}
                placeholder={t.projectPlaceholder}
                onValueChange={(next) => setPicked({ projectId: next })}
              />
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium text-foreground">
                {t.task}
              </legend>
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                {projectTasks.map((task) => {
                  const seconds = sumEntrySeconds([
                    ...task.timeEntries,
                    ...bookedEntries.filter(
                      (entry) => entry.taskId === task.id
                    ),
                  ])
                  return (
                    <label
                      key={task.id}
                      className="flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 last:border-b-0"
                    >
                      <input
                        type="radio"
                        name="timer-task"
                        checked={task.id === selected?.id}
                        onChange={() =>
                          setPicked({ projectId, taskId: task.id })
                        }
                        className="size-5 shrink-0 accent-primary"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                        {task.title}
                      </span>
                      <TaskPriorityBadge
                        priority={task.priority}
                        label={priorityLabels[task.priority]}
                      />
                      <span className="w-20 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
                        {seconds > 0
                          ? `${formatHoursMinutes(seconds)} ${dict.hoursUnit}`
                          : t.noTime}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </>
        )}
      </div>
      <div className="flex justify-end gap-3 px-8 pt-2 pb-8">
        <Button variant="ghost" onClick={onClose}>
          {t.cancel}
        </Button>
        <Button onClick={start} disabled={!selected} className="text-white">
          <HugeiconsIcon icon={PlayIcon} className="size-4" />
          {dict.start}
        </Button>
      </div>
    </>
  )
}
