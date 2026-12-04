import { isDirectusError, readItem } from "@directus/sdk"

import { getDirectusStatus } from "@/lib/customer-contact-form/error-response"
import { createUserClient } from "@/services/directus/client"
import { isUuid } from "@/utils/is-uuid"

import { toTaskDetail, type TaskDetail, type TaskDetailRow } from "./task-detail.mapper"

const FIELDS = [
  "id", "task_name", "description", "notes", "priority", "due_date", "completed",
  "assigned_to.first_name", "assigned_to.last_name",
  "printing_lines.id", "printing_lines.name",
  "time_entries.work_date", "time_entries.hours", "time_entries.minutes",
]

export async function fetchTaskDetail(accessToken: string, id: string): Promise<TaskDetail | null> {
  if (!isUuid(id)) return null
  const client = await createUserClient(accessToken)
  try {
    const row = await client.request(
      readItem("tasks", id, {
        fields: FIELDS,
        deep: { time_entries: { _filter: { user_created: { _eq: "$CURRENT_USER" } }, _limit: -1 } },
      }),
    )
    return toTaskDetail(row as unknown as TaskDetailRow)
  } catch (error) {
    const status = isDirectusError(error) ? getDirectusStatus(error) : undefined
    if (status === 403 || status === 404) return null
    throw error
  }
}
