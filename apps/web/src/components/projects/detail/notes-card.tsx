import { Add01Icon, LockIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { Textarea } from "@workspace/ui/components/textarea"

import type { Dictionary } from "@/i18n"
import { SUBMIT_TIMEOUT_MS } from "@/lib/customer-contact-form/submit"
import { MAX_LENGTH } from "@/services/projects/new-project.validation"

import { SectionCard } from "./section-card"

export function NotesCard({
  projectId, notes, t,
}: {
  projectId: string
  notes: string
  t: Dictionary["projectDetail"]
}) {
  const [saved, setSaved] = useState(notes)
  const [draft, setDraft] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const labels = t.notesDialog
  const length = (draft ?? "").trim().length
  const tooLong = length > MAX_LENGTH.internalNotes

  function open() {
    setError("")
    setDraft(saved)
  }

  async function save() {
    const next = (draft ?? "").trim()
    setBusy(true)
    setError("")
    const status = await fetch(`/api/projects/${projectId}/notes`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: next, previous: saved }),
      signal: AbortSignal.timeout(SUBMIT_TIMEOUT_MS),
    }).then((r) => r.status, () => 0)
    setBusy(false)
    if (status === 204) {
      setSaved(next)
      setDraft(null)
    } else setError(status === 403 ? labels.forbidden : status === 409 ? labels.conflict : labels.failed)
  }

  const action = saved ? labels.edit : labels.add

  return (
    <SectionCard icon={LockIcon} title={t.internalNotes}>
      <p className={`max-w-prose text-sm wrap-break-word whitespace-pre-line ${saved ? "text-foreground" : "text-muted-foreground"}`}>
        {saved || t.noInternalNotes}
      </p>
      <button
        type="button"
        onClick={open}
        className="mt-3 flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-semibold text-due-today underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <HugeiconsIcon icon={saved ? PencilEdit02Icon : Add01Icon} className="size-4" strokeWidth={2} aria-hidden />
        {action}
      </button>
      <Dialog open={draft !== null} onOpenChange={(next) => !next && !busy && setDraft(null)}>
        <DialogContent closeLabel={labels.cancel}>
          <DialogTitle>{action}</DialogTitle>
          <Textarea
            aria-label={t.internalNotes}
            value={draft ?? ""}
            aria-invalid={tooLong}
            onChange={(event) => setDraft(event.target.value)}
            className="mt-4"
          />
          {/* Kein maxLength: längere Altnotizen aus Directus müssen sich kürzen lassen. */}
          <p className={`mt-2 text-right text-xs tabular-nums ${tooLong ? "text-destructive-dark" : "text-muted-foreground"}`}>
            {tooLong && `${labels.tooLong} `}
            {length} / {MAX_LENGTH.internalNotes}
          </p>
          {error && <p role="alert" className="mt-2 text-sm text-destructive-dark">{error}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <DialogClose render={<Button variant="outline" disabled={busy} />}>{labels.cancel}</DialogClose>
            <Button onClick={() => void save()} disabled={busy || tooLong}>{busy ? labels.saving : labels.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </SectionCard>
  )
}
