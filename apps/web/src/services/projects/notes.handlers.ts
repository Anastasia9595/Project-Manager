import { canViewInternalWork } from "@/lib/auth/roles"
import { toErrorResponse } from "@/lib/customer-contact-form/error-response"
import { isUuid } from "@/utils/is-uuid"
import { jsonResponse } from "@/utils/json-response"

import { MAX_LENGTH } from "./new-project.validation"
import * as repository from "./notes.repository"

export type NotesRepository = typeof repository
type Session = { tokens: { accessToken: string }; user: { role: string | null } }

const normalize = (text: string) => text.replace(/\r\n/g, "\n").trim()

/** Welche Projekte jemand ändern darf, entscheidet Directus (sonst 403). */
export async function handleSaveNotes(request: Request, projectId: string, session: Session, repo: NotesRepository = repository): Promise<Response> {
  if (!canViewInternalWork(session.user.role)) return jsonResponse(403, { error: "forbidden" })
  if (!isUuid(projectId)) return jsonResponse(400, { error: "invalid_id" })
  const body = (await request.json().catch(() => null)) as { notes?: unknown; previous?: unknown } | null
  const notes = typeof body?.notes === "string" ? body.notes.trim() : null
  const previous = typeof body?.previous === "string" ? body.previous : null
  if (notes === null || previous === null || notes.length > MAX_LENGTH.internalNotes) return jsonResponse(400, { error: "invalid_body" })
  try {
    const token = session.tokens.accessToken
    // shortcut: Vergleich und Speichern sind nicht atomar; reicht, solange wenige Personen gleichzeitig schreiben.
    const current = normalize(await repo.readNotes(token, projectId))
    // Schon gespeichert (z. B. erneuter Versuch nach Zeitüberschreitung) ist kein Konflikt.
    if (current !== normalize(previous) && current !== normalize(notes)) return jsonResponse(409, { error: "conflict" })
    await repo.saveNotes(token, projectId, notes)
    return new Response(null, { status: 204 })
  } catch (error) {
    return toErrorResponse(error, "Directus notes update", "invalid_body")
  }
}
