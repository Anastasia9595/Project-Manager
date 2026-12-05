import { isDirectusError, readItem } from "@directus/sdk"

import { getDirectusStatus } from "@/lib/customer-contact-form/error-response"
import { createUserClient } from "@/services/directus/client"
import { isUuid } from "@/utils/is-uuid"

import { toProjectDetail } from "./project-detail.mapper"
import type { ProjectDetail, ProjectDetailRow } from "./project-detail.types"

const FIELDS = [
  "id", "name", "project_number", "status", "tenant.id", "tenant.tenant_name",
  "pal_date", "buffer_days", "delivery_date", "distribution_date", "valid_until",
  "media_type.name", "variant.name", "category.name",
  "printing_company.company_name", "printing_company.company_suffix",
  "circulation", "delivery_type",
  "assigned_contact.first_name", "assigned_contact.last_name", "assigned_contact.email", "assigned_contact.avatar",
  "tenant_user.first_name", "tenant_user.last_name", "tenant_user.email",
  "project_description", "internal_notes",
  "tasks.id", "tasks.task_name", "tasks.due_date", "tasks.priority", "tasks.completed",
  "documents.directus_files_id.id", "documents.directus_files_id.filename_download",
  "documents.directus_files_id.filesize", "documents.directus_files_id.uploaded_on",
  "documents.directus_files_id.uploaded_by.first_name",
  "documents.directus_files_id.uploaded_by.last_name",
]

/** `null`, wenn es das Projekt nicht gibt, die Rolle es nicht sehen darf oder es storniert ist. */
export async function fetchProjectDetail(accessToken: string, id: string): Promise<ProjectDetail | null> {
  if (!isUuid(id)) return null
  const client = await createUserClient(accessToken)
  try {
    const row = await client.request(
      readItem("printing_lines", id, { fields: FIELDS, deep: { tasks: { _sort: ["due_date"], _limit: -1 } } }),
    )
    return toProjectDetail(row as unknown as ProjectDetailRow)
  } catch (error) {
    const status = isDirectusError(error) ? getDirectusStatus(error) : undefined
    if (status === 403 || status === 404) return null
    throw error
  }
}
