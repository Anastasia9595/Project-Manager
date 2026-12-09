import { formatClock } from "@/lib/tracked-tasks"

/** Uhr mit abgesetzten Doppelpunkten; `faded` für den Ruhezustand. */
export function Clock({
  seconds,
  faded,
}: {
  seconds: number
  faded?: boolean
}) {
  return (
    <p
      className={`flex items-center justify-center gap-1 text-3xl font-bold tabular-nums ${
        faded ? "text-muted-foreground/60" : "text-foreground"
      }`}
    >
      {formatClock(seconds)
        .split(":")
        .flatMap((part, index) => [
          ...(index
            ? [
                <span key={`c${index}`} className="text-muted-foreground">
                  :
                </span>,
              ]
            : []),
          <span key={index}>{part}</span>,
        ])}
    </p>
  )
}
