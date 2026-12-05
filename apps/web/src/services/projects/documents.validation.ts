export const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024
export const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp", "tif", "tiff", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "zip"]

export function validateDocument(file: { name: string; size: number }): "type" | "size" | null {
  const parts = file.name.toLowerCase().split(".")
  if (parts.length < 2 || !ALLOWED_EXTENSIONS.includes(parts.at(-1)!)) return "type"
  return file.size < 1 || file.size > MAX_DOCUMENT_BYTES ? "size" : null
}
