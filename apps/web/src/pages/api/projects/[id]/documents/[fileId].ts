// pages/api/projects/[id]/documents/[fileId].ts
import { withSession } from "@/lib/auth/with-session"
import { handleDelete, handleDownload } from "@/services/projects/documents.handlers"

export const GET = withSession(({ params }, session) =>
  handleDownload(params.id ?? "", params.fileId ?? "", session),
)
export const DELETE = withSession(({ params }, session) =>
  handleDelete(params.id ?? "", params.fileId ?? "", session),
)
