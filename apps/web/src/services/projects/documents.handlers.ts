import { canViewInternalWork } from "@/lib/auth/roles"
import { toErrorResponse } from "@/lib/customer-contact-form/error-response"
import { isUuid } from "@/utils/is-uuid"
import { jsonResponse } from "@/utils/json-response"

import * as repository from "./documents.repository"
import { MAX_DOCUMENT_BYTES, validateDocument } from "./documents.validation"

export type DocumentRepository = typeof repository
type Session = { tokens: { accessToken: string }; user: { role: string | null } }

// Spielraum für die multipart-Hülle um die Datei.
const MAX_REQUEST_BYTES = MAX_DOCUMENT_BYTES + 1024 * 1024

function reject(session: Session, ...ids: string[]): Response | null {
  if (!canViewInternalWork(session.user.role)) return jsonResponse(403, { error: "forbidden" })
  return ids.every(isUuid) ? null : jsonResponse(400, { error: "invalid_id" })
}

export async function handleUpload(request: Request, projectId: string, session: Session, repo: DocumentRepository = repository): Promise<Response> {
  const denied = reject(session, projectId)
  if (denied) return denied
  if (Number(request.headers.get("content-length") ?? 0) > MAX_REQUEST_BYTES)
    return jsonResponse(413, { error: "too_large" })
  const file = (await request.formData().catch(() => null))?.get("file")
  if (!(file instanceof File)) return jsonResponse(400, { error: "invalid_body" })
  const problem = validateDocument(file)
  if (problem === "type") return jsonResponse(400, { error: "invalid_type" })
  if (problem === "size") return jsonResponse(413, { error: "too_large" })

  const token = session.tokens.accessToken
  try {
    const fileId = await repo.upload(token, file)
    try {
      await repo.link(token, projectId, fileId)
    } catch (error) {
      await repo.remove(token, fileId).catch(() => console.error("Orphaned file", fileId))
      throw error
    }
    return jsonResponse(201, { id: fileId })
  } catch (error) {
    return toErrorResponse(error, "Directus document upload", "invalid_body")
  }
}

export async function handleDownload(projectId: string, fileId: string, session: Session, repo: DocumentRepository = repository): Promise<Response> {
  const denied = reject(session, projectId, fileId)
  if (denied) return denied
  const token = session.tokens.accessToken
  try {
    if (!(await repo.findLink(token, projectId, fileId))) return jsonResponse(404, { error: "not_found" })
    const asset = await repo.download(token, fileId)
    if (!asset.ok || !asset.body) return jsonResponse(404, { error: "not_found" })
    return new Response(asset.body, {
      headers: {
        "Content-Type": asset.headers.get("Content-Type") ?? "application/octet-stream",
        "Content-Disposition": asset.headers.get("Content-Disposition") ?? "attachment",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    })
  } catch (error) {
    return toErrorResponse(error, "Directus document download", "invalid_body")
  }
}

export async function handleDelete(projectId: string, fileId: string, session: Session, repo: DocumentRepository = repository): Promise<Response> {
  const denied = reject(session, projectId, fileId)
  if (denied) return denied
  const token = session.tokens.accessToken
  try {
    if (!(await repo.findLink(token, projectId, fileId))) return jsonResponse(404, { error: "not_found" })
    await repo.remove(token, fileId)
    return new Response(null, { status: 204 })
  } catch (error) {
    return toErrorResponse(error, "Directus document delete", "invalid_body")
  }
}
