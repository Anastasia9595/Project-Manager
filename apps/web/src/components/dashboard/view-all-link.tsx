import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { buttonVariants } from "@workspace/ui/lib/button-variants"

export function ViewAllLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className={`${buttonVariants({ variant: "ghost", size: "sm" })} ml-auto text-muted-foreground`}
    >
      {label}
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        strokeWidth={2}
        data-icon="inline-end"
      />
    </a>
  )
}
