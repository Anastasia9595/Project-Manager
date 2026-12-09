import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@workspace/ui/components/dialog"

import {
  StartTimerBody,
  type StartTimerBodyProps,
} from "@/components/layout/sidebar-timer/start-timer-body"

type Props = StartTimerBodyProps & { open: boolean }

/** Dialog zum Starten des Timers: Rahmen mit Titel, Inhalt siehe `StartTimerBody`. */
export function StartTimerDialog({ open, onClose, ...body }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        closeLabel={body.dict.dialog.close}
        className="flex max-h-[90vh] max-w-xl flex-col gap-0 overflow-hidden p-0 text-left"
      >
        <div className="px-8 pt-8 pb-4">
          <DialogTitle>{body.dict.dialog.title}</DialogTitle>
          <DialogDescription className="mt-2">
            {body.dict.dialog.description}
          </DialogDescription>
        </div>
        {/* Nur bei geöffnetem Dialog gerendert, die Auswahl beginnt also bei jedem Öffnen neu. */}
        <StartTimerBody {...body} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}
