import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

/** Zeile mit Icon; `label` benennt das Icon für Screenreader. */
export function TaskCardMeta({
  icon,
  label,
  value,
  href,
}: {
  icon: IconSvgElement
  label: string
  value: string
  href?: string
}) {
  return (
    <p
      className="flex items-center gap-2 text-sm text-muted-foreground"
      title={value}
    >
      <HugeiconsIcon
        icon={icon}
        role="img"
        aria-label={label}
        className="size-4 shrink-0"
      />
      {href ? (
        <a href={href} className="truncate hover:underline">
          {value}
        </a>
      ) : (
        <span className="truncate">{value}</span>
      )}
    </p>
  )
}
