import { withSession } from "@/lib/auth/with-session"
import { handleMyTasks } from "@/services/tasks/tasks.handlers"

export const GET = withSession((_context, session) =>
  handleMyTasks(session.tokens.accessToken)
)
