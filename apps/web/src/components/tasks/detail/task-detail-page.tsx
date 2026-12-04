import { useEffect, useState } from "react"

import { Toaster } from "@workspace/ui/components/sonner"
import { Switch } from "@workspace/ui/components/switch"

import { FieldCard } from "@/components/projects/detail/field-card"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useStopTimer } from "@/hooks/use-stop-timer"
import { useTaskCompletion } from "@/hooks/use-task-completion"
import { getDictionary } from "@/i18n"
import { getProjectHref } from "@/lib/detail-links"
import { rehydrateTaskTimer, useTaskTimerStore } from "@/lib/task-timer-store"
import type { TaskDetail } from "@/services/tasks/task-detail.mapper"
import { formatDate } from "@/utils/format-date"
import { localizedPath } from "@/utils/localized-path"

export function TaskDetailPage({ task, locale }: { task: TaskDetail; locale?: string }) {
  const t = getDictionary(locale).taskDetail
  const [done, setDone] = useState(task.done)
  const [confirmReopen, setConfirmReopen] = useState(false)
  const saveCompletion = useTaskCompletion(t.saveError)
  const stopTimer = useStopTimer(t.bookError)
  useEffect(() => rehydrateTaskTimer(), [])

  function save(next: boolean) {
    setDone(next)
    if (next && useTaskTimerStore.getState().active?.taskId === task.id) stopTimer()
    void saveCompletion(task.id, next, () => setDone(!next))
  }

  const hours = (task.trackedMinutes / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 })

  return (
    <div className="flex flex-col gap-6">
      <a href={localizedPath("/tasks", locale)} className="text-sm text-muted-foreground hover:text-foreground">
        ← {t.back}
      </a>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 text-2xl font-bold wrap-break-word text-foreground">{task.title}</h1>
        <label className="flex items-center gap-3 text-sm text-foreground">
          {t.done}
          <Switch checked={done} onCheckedChange={(next) => (next ? save(true) : setConfirmReopen(true))} />
        </label>
      </header>
      {task.project && (
        <p className="text-sm text-muted-foreground">
          {t.project}:{" "}
          <a href={getProjectHref(task.project.id, locale)} className="font-medium text-foreground hover:underline">
            {task.project.name}
          </a>
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <FieldCard title={t.details} fields={[
          [t.priority, t.priorities[task.priority]],
          [t.dueDate, task.dueDate ? formatDate(task.dueDate, locale) : ""],
          [t.assignee, task.assignee],
          [t.tracked, `${hours} ${t.hours}`],
        ]} />
        <FieldCard title={t.texts} fields={[
          [t.description, task.description],
          [t.notes, task.notes],
        ]} />
      </div>
      <ConfirmDialog
        open={confirmReopen}
        onCancel={() => setConfirmReopen(false)}
        onConfirm={() => { setConfirmReopen(false); save(false) }}
        title={t.reopenTitle}
        description={t.reopenText}
        confirmLabel={t.reopen}
        cancelLabel={t.cancel}
      />
      <Toaster />
    </div>
  )
}
