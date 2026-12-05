import { InformationCircleIcon, Note01Icon } from "@hugeicons/core-free-icons"
import { useEffect, useState } from "react"

import { Toaster } from "@workspace/ui/components/sonner"
import { Switch } from "@workspace/ui/components/switch"

import { DetailHeader } from "@/components/customer-contacts/detail/detail-header"
import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { FieldCard } from "@/components/projects/detail/field-card"
import { TextCard } from "@/components/projects/detail/text-card"
import { Card } from "@/components/shared/card"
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
      <DetailHeader
        customer={task.title}
        overviewHref={localizedPath("/tasks", locale)}
        texts={{ title: t.back, detail: { breadcrumbLabel: t.breadcrumbLabel } }}
      />
      <Card className="flex flex-wrap items-center gap-4 p-6">
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-2xl font-bold wrap-break-word text-foreground">{task.title}</h1>
          {task.project && (
            <p className="mt-1 text-sm text-muted-foreground">
              {t.project}:{" "}
              <a href={getProjectHref(task.project.id, locale)} className="font-medium text-foreground underline underline-offset-4">
                {task.project.name}
              </a>
            </p>
          )}
        </div>
        <TaskPriorityBadge priority={task.priority} label={t.priorities[task.priority]} />
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-foreground">
          {t.done}
          <Switch checked={done} onCheckedChange={(next) => (next ? save(true) : setConfirmReopen(true))} />
        </label>
      </Card>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <TextCard icon={Note01Icon} title={t.texts} texts={[
          [t.description, task.description],
          [t.notes, task.notes],
        ]} />
        <FieldCard icon={InformationCircleIcon} title={t.details} fields={[
          [t.dueDate, task.dueDate ? formatDate(task.dueDate, locale) : ""],
          [t.assignee, task.assignee],
          [t.tracked, `${hours} ${t.hours}`],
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
