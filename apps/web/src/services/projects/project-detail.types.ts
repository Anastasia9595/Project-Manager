import type { ProjectStatus } from "@/models/project"
import type { TaskPriority } from "@/models/task"

import type { PrintingLineStatus } from "./projects.types"

export type PersonRow = { first_name: string | null; last_name: string | null }
type Named = { name: string | null }

export type FileRow = {
  id: string
  filename_download: string
  filesize: string | number | null
  uploaded_on: string | null
  uploaded_by: PersonRow | null
}

export type ProjectDetailRow = {
  id: string
  name: string | null
  project_number: string | null
  status: PrintingLineStatus | null
  tenant: { id: string; tenant_name: string | null } | null
  pal_date: string | null
  buffer_days: number | null
  delivery_date: string | null
  distribution_date: string | null
  valid_until: string | null
  media_type: Named | null
  variant: Named | null
  category: Named | null
  printing_company: { company_name: string | null; company_suffix: string | null } | null
  circulation: number | null
  delivery_type: string | null
  assigned_contact: (PersonRow & { email: string | null; avatar: string | null }) | null
  tenant_user: (PersonRow & { email: string | null }) | null
  project_description: string | null
  internal_notes: string | null
  tasks: {
    id: string
    task_name: string | null
    due_date: string | null
    priority: TaskPriority | null
    completed: boolean | null
  }[] | null
  documents: { directus_files_id: FileRow | null }[] | null
}

export type ProjectTaskItem = {
  id: string
  title: string
  dueDate: string | null
  priority: TaskPriority
  done: boolean
}

export type ProjectDocument = {
  id: string
  name: string
  size: number
  uploadedAt: string | null
  uploadedBy: string
}

/** Datumswerte bleiben "YYYY-MM-DD", leere Texte sind "". */
export type ProjectDetail = {
  id: string
  name: string
  projectNumber: string
  status: ProjectStatus
  customer: { id: string; name: string } | null
  palDate: string | null
  dataHandoverDate: string | null
  deliveryDate: string | null
  distributionDate: string | null
  validUntil: string | null
  mediaType: string
  variant: string
  category: string
  printingCompany: string
  circulation: number | null
  deliveryType: string
  assignedContact: string
  assignedContactEmail: string
  assignedContactAvatarId: string | null
  customerContact: string
  customerContactEmail: string
  description: string
  internalNotes: string
  tasks: ProjectTaskItem[]
  documents: ProjectDocument[]
}
