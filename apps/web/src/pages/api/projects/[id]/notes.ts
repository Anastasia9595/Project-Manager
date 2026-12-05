import { withSession } from "@/lib/auth/with-session"
import { handleSaveNotes } from "@/services/projects/notes.handlers"

export const PUT = withSession(({ request, params }, session) =>
  handleSaveNotes(request, params.id ?? "", session),
)
