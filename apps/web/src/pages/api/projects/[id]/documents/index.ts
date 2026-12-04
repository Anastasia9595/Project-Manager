// pages/api/projects/[id]/documents/index.ts
import { withSession } from "@/lib/auth/with-session"
import { handleUpload } from "@/services/projects/documents.handlers"

export const POST = withSession(({ request, params }, session) =>
  handleUpload(request, params.id ?? "", session),
)
