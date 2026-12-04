import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Toaster } from "@workspace/ui/components/sonner"
import { buttonVariants } from "@workspace/ui/lib/button-variants"

import { Card } from "@/components/shared/card"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import type { Dictionary } from "@/i18n"
import { ALLOWED_EXTENSIONS, validateDocument } from "@/services/projects/documents.validation"
import type { ProjectDocument } from "@/services/projects/project-detail.types"
import { fillTemplate } from "@/utils/fill-template"
import { formatDate } from "@/utils/format-date"

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB`
    : `${Math.ceil(bytes / 1024)} KB`

export function DocumentsCard({
  projectId, documents, t, locale,
}: {
  projectId: string
  documents: ProjectDocument[]
  t: Dictionary["projectDetail"]["documents"]
  locale?: string
}) {
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<ProjectDocument | null>(null)
  const base = `/api/projects/${projectId}/documents`

  async function uploadAll(files: File[]) {
    setBusy(true)
    let uploaded = 0
    let failed = 0
    for (const file of files) {
      const problem = validateDocument(file)
      let message = problem === "type" ? t.errorType : problem === "size" ? t.errorSize : null
      if (!message) {
        const body = new FormData()
        body.set("file", file)
        const ok = await fetch(base, { method: "POST", body }).then((r) => r.ok, () => false)
        if (ok) uploaded++
        else message = t.errorUpload
      }
      if (message) {
        failed++
        toast.error(fillTemplate(message, { name: file.name }), { duration: Infinity })
      }
    }
    setBusy(false)
    // Die Liste kommt vom Server; bei Fehlern bleiben die Meldungen stehen (Neuladen von Hand).
    if (uploaded && !failed) window.location.reload()
  }

  async function remove(document: ProjectDocument) {
    setPending(null)
    const ok = await fetch(`${base}/${document.id}`, { method: "DELETE" }).then((r) => r.ok, () => false)
    if (ok) window.location.reload()
    else toast.error(t.errorDelete)
  }

  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">{t.title}</h2>
          <p className="text-xs text-muted-foreground">{t.hint}</p>
        </div>
        <label className={buttonVariants({ className: "cursor-pointer focus-within:ring-2" })}>
          {busy ? t.uploading : t.upload}
          <input
            type="file"
            multiple
            disabled={busy}
            accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              event.target.value = ""
              if (files.length) void uploadAll(files)
            }}
          />
        </label>
      </div>

      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {documents.map((document) => (
            <li key={document.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <a href={`${base}/${document.id}`} download className="min-w-0 flex-1 truncate font-medium text-foreground hover:underline">
                {document.name}
              </a>
              <span className="text-muted-foreground">
                {[formatSize(document.size), document.uploadedAt && formatDate(document.uploadedAt, locale), document.uploadedBy]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <Button variant="outline" onClick={() => setPending(document)} aria-label={`${t.delete}: ${document.name}`}>
                {t.delete}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pending !== null}
        onCancel={() => setPending(null)}
        onConfirm={() => pending && void remove(pending)}
        title={t.confirmTitle}
        description={fillTemplate(t.confirmText, { name: pending?.name ?? "" })}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
      />
      <Toaster />
    </Card>
  )
}
