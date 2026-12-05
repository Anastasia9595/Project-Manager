import { addDays, parseDayKey, toDayKey } from "@/lib/week"
import { getFullName } from "@/utils/full-name"

import type { PersonRow, ProjectDetail, ProjectDetailRow } from "./project-detail.types"
import { STATUS } from "./projects.mapper"

const person = (row: PersonRow | null) => (row ? getFullName(row.first_name, row.last_name) : "")

export function toProjectDetail(row: ProjectDetailRow): ProjectDetail | null {
  if (row.status === "cancelled") return null
  const company = row.printing_company
  return {
    id: row.id,
    name: row.name ?? "",
    projectNumber: row.project_number ?? "",
    status: STATUS[row.status ?? "created"],
    customer: row.tenant ? { id: row.tenant.id, name: row.tenant.tenant_name ?? "" } : null,
    palDate: row.pal_date,
    dataHandoverDate: row.pal_date
      ? toDayKey(addDays(parseDayKey(row.pal_date), -(row.buffer_days ?? 0)))
      : null,
    deliveryDate: row.delivery_date,
    distributionDate: row.distribution_date,
    validUntil: row.valid_until,
    mediaType: row.media_type?.name ?? "",
    variant: row.variant?.name ?? "",
    category: row.category?.name ?? "",
    printingCompany: [company?.company_name, company?.company_suffix].filter(Boolean).join(" "),
    circulation: row.circulation,
    deliveryType: row.delivery_type ?? "",
    assignedContact: person(row.assigned_contact),
    assignedContactEmail: row.assigned_contact?.email ?? "",
    assignedContactAvatarId: row.assigned_contact?.avatar ?? null,
    customerContact: person(row.tenant_user),
    customerContactEmail: row.tenant_user?.email ?? "",
    description: row.project_description ?? "",
    internalNotes: row.internal_notes ?? "",
    tasks: (row.tasks ?? []).map((task) => ({
      id: task.id,
      title: task.task_name ?? "",
      dueDate: task.due_date,
      priority: task.priority ?? "medium",
      done: task.completed ?? false,
    })),
    documents: (row.documents ?? []).flatMap(({ directus_files_id: file }) =>
      file
        ? [{
            id: file.id,
            name: file.filename_download,
            size: Number(file.filesize ?? 0),
            uploadedAt: file.uploaded_on,
            uploadedBy: person(file.uploaded_by),
          }]
        : [],
    ),
  }
}
