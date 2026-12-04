import { Card } from "@/components/shared/card"

export function FieldCard({ title, fields }: { title: string; fields: [label: string, value: string][] }) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 text-lg font-bold text-foreground">{title}</h2>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="wrap-break-word whitespace-pre-line text-foreground">{value || "–"}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
