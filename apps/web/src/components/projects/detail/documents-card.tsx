import { Delete02Icon, Download01Icon, File01Icon, Upload01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { toast } from "sonner"

import { Toaster } from "@workspace/ui/components/sonner"
import { buttonVariants } from "@workspace/ui/lib/button-variants"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { IconButton } from "@/components/shared/icon-button"
import type { Dictionary } from "@/i18n"
import { ALLOWED_EXTENSIONS, validateDocument } from "@/services/projects/documents.validation"
import type { ProjectDocument } from "@/services/projects/project-detail.types"
import { fillTemplate } from "@/utils/fill-template"
import { formatDate } from "@/utils/format-date"

import { SectionCard } from "./section-card"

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
    <SectionCard
      icon={File01Icon}
      title={`${t.title} (${documents.length})`}
      hint={t.hint}
      action={
        <label className={buttonVariants({ className: `has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 ${busy ? "opacity-50" : "cursor-pointer"}` })}>
          <HugeiconsIcon icon={Upload01Icon} strokeWidth={2} aria-hidden />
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
      }
    >
      {documents.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          {t.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {documents.map((document) => (
            <li key={document.id} className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3">
              <HugeiconsIcon icon={File01Icon} className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground" title={document.name}>
                  {document.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {[formatSize(document.size), document.uploadedAt && formatDate(document.uploadedAt, locale), document.uploadedBy]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <a
                href={`${base}/${document.id}`}
                download
                aria-label={`${t.download}: ${document.name}`}
                title={t.download}
                className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
              >
                <HugeiconsIcon icon={Download01Icon} strokeWidth={2} aria-hidden />
              </a>
              <IconButton icon={Delete02Icon} label={`${t.delete}: ${document.name}`} onClick={() => setPending(document)} />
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
    </SectionCard>
  )
}
