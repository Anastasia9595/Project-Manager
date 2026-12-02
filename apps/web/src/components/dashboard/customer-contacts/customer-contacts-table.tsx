"use client"

import { useMemo } from "react"

import {
  DataTable,
  type DataTablePaginationLabels,
} from "@workspace/ui/components/data-table"

import { ViewAllLink } from "../view-all-link"
import type { CustomerContact } from "@/models/customer-contact"
import {
  getCompactColumns,
  getDetailedColumns,
} from "./customer-contacts-columns"

export function CustomerContactsTable({
  contacts,
  title,
  compact = false,
  pageSize,
  paginationLabels,
  locale,
  viewAll,
}: {
  contacts: CustomerContact[]
  title?: string
  /** Reduzierter Spaltensatz fuer schmale Container, z.B. das Dashboard-Widget. */
  compact?: boolean
  pageSize?: number
  paginationLabels?: DataTablePaginationLabels
  /** Link unter der Tabelle, wenn das Widget nur eine Vorschau zeigt. */
  viewAll?: { href: string; label: string }
  locale?: string
}) {
  const columns = useMemo(
    () => (compact ? getCompactColumns(locale) : getDetailedColumns(locale)),
    [compact, locale]
  )

  return (
    <div className="min-w-0 rounded-3xl border border-border bg-card p-6">
      {(title || viewAll) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && (
            <h2 className="text-xl font-bold text-foreground">{title}</h2>
          )}
          {viewAll && <ViewAllLink {...viewAll} />}
        </div>
      )}
      <DataTable
        columns={columns}
        data={contacts}
        pageSize={pageSize}
        paginationLabels={paginationLabels}
      />
    </div>
  )
}
