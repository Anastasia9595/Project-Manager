import { describe, expect, it } from "vitest"

import { toProjectDetail } from "./project-detail.mapper"
import type { ProjectDetailRow } from "./project-detail.types"

const row: ProjectDetailRow = {
  id: "p1", name: "Flyer", project_number: "P-2026-001", status: "in progress",
  tenant: { id: "t1", tenant_name: "ACME" },
  pal_date: "2026-03-02", buffer_days: 3, delivery_date: null, distribution_date: null, valid_until: null,
  media_type: null, variant: null, category: null,
  printing_company: { company_name: "Druck", company_suffix: "GmbH" },
  circulation: null, delivery_type: null,
  assigned_contact: { first_name: "Ada", last_name: null, email: "ada@example.com", avatar: "av1" }, tenant_user: null,
  project_description: null, internal_notes: null, tasks: null,
  documents: [
    { directus_files_id: { id: "f1", filename_download: "a.pdf", filesize: "2048", uploaded_on: null, uploaded_by: null } },
    { directus_files_id: null },
  ],
}

describe("toProjectDetail", () => {
  it("maps fields and fills gaps", () => {
    const detail = toProjectDetail(row)!
    expect(detail.status).toBe("active")
    expect(detail.dataHandoverDate).toBe("2026-02-27")
    expect(detail.printingCompany).toBe("Druck GmbH")
    expect(detail.assignedContact).toBe("Ada")
    expect(detail.assignedContactEmail).toBe("ada@example.com")
    expect(detail.assignedContactAvatarId).toBe("av1")
    expect(detail.customerContactEmail).toBe("")
    expect(detail.mediaType).toBe("")
    expect(detail.tasks).toEqual([])
    expect(detail.documents).toEqual([{ id: "f1", name: "a.pdf", size: 2048, uploadedAt: null, uploadedBy: "" }])
  })
  it("keeps a project without PAL date", () => {
    expect(toProjectDetail({ ...row, pal_date: null })!.dataHandoverDate).toBeNull()
  })
  it("returns null for cancelled projects", () => {
    expect(toProjectDetail({ ...row, status: "cancelled" })).toBeNull()
  })
})
