"use client"

import { useMemo } from "react"
import { ViewAllLink } from "../view-all-link"
import type { ColumnDef } from "@tanstack/react-table"

import { Badge } from "@workspace/ui/components/badge"
import {
  DataTable,
  DataTableColumnHeader,
  type DataTablePaginationLabels,
} from "@workspace/ui/components/data-table"
import { Progress } from "@workspace/ui/components/progress"

import { getCustomerContactHref } from "@/lib/customer-contacts"
import { getProjectHref } from "@/lib/detail-links"
import { STATUS_CLASSNAME, STATUS_LABEL } from "@/lib/project-status"
import { formatShortDate, getDueInfo, type DueTone } from "@/lib/due-date"
import type { Project } from "@/models/project"

const DUE_TONE_CLASSNAME: Record<DueTone, string> = {
  overdue: "text-destructive-dark",
  today: "text-warning-dark",
  upcoming: "text-success-dark",
}

function DueDateCell({ date }: { date: Date }) {
  const due = getDueInfo(date)
  return (
    <div className="flex flex-col">
      <span>{formatShortDate(date)}</span>
      <span className={`text-xs font-medium ${DUE_TONE_CLASSNAME[due.tone]}`}>
        {due.label}
      </span>
    </div>
  )
}

const baseColumns: ColumnDef<Project, unknown>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Projekt" />
    ),
    cell: ({ row }) => (
      <span className="block max-w-60 truncate font-medium text-foreground">
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.original.status
      return (
        <Badge className={STATUS_CLASSNAME[status]}>
          {STATUS_LABEL[status]}
        </Badge>
      )
    },
  },
  {
    accessorKey: "palDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="PAL-Termin" />
    ),
    cell: ({ row }) => <DueDateCell date={row.original.palDate} />,
  },
  {
    accessorKey: "dataHandoverDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Datenübergabe" />
    ),
    cell: ({ row }) => <DueDateCell date={row.original.dataHandoverDate} />,
  },
  {
    accessorKey: "customer",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Kunde" />
    ),
    cell: ({ row }) => row.original.customer,
  },
  {
    id: "progress",
    accessorFn: (row) =>
      row.progress.total === 0 ? 0 : row.progress.done / row.progress.total,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Fortschritt" />
    ),
    cell: ({ row }) => {
      const { done, total } = row.original.progress
      const percent = total === 0 ? 0 : (done / total) * 100
      return (
        <div className="flex items-center gap-3">
          {/* Feste Sprache, damit Server und Browser denselben aria-valuetext erzeugen. */}
          <Progress value={percent} locale="de-DE" className="w-full" />
          <span className="text-sm tabular-nums">
            {done}/{total}
          </span>
        </div>
      )
    },
  },
]

const circulationColumn: ColumnDef<Project, unknown> = {
  accessorKey: "circulation",
  header: ({ column }) => (
    <DataTableColumnHeader column={column} title="Auflage" />
  ),
  cell: ({ row }) => (
    <span className="tabular-nums">
      {row.original.circulation.toLocaleString("de-DE")}
    </span>
  ),
}

// Modulweit statt pro Render gebaut, damit react-table stabile Spalten-Referenzen bekommt.
const CUSTOMER_COLUMN_INDEX = baseColumns.findIndex(
  (column) => "accessorKey" in column && column.accessorKey === "customer"
)
const columnsWithCirculation: ColumnDef<Project, unknown>[] = [
  ...baseColumns.slice(0, CUSTOMER_COLUMN_INDEX + 1),
  circulationColumn,
  ...baseColumns.slice(CUSTOMER_COLUMN_INDEX + 1),
]

function withNameLinks(columns: ColumnDef<Project, unknown>[], locale?: string): ColumnDef<Project, unknown>[] {
  return columns.map((column) =>
    "accessorKey" in column && column.accessorKey === "customer"
      ? {
          ...column,
          cell: ({ row }) =>
            row.original.customerId ? (
              <a href={getCustomerContactHref(row.original.customerId, locale)} className="hover:underline">
                {row.original.customer}
              </a>
            ) : (
              row.original.customer
            ),
        }
      : "accessorKey" in column && column.accessorKey === "name"
      ? {
          ...column,
          cell: ({ row }) => (
            <a href={getProjectHref(row.original.id, locale)} className="block max-w-60 truncate font-medium text-foreground hover:underline">
              {row.original.name}
            </a>
          ),
        }
      : column,
  )
}

export function ProjectsTable({
  projects,
  title,
  showCirculation = false,
  pageSize,
  paginationLabels,
  viewAll,
  linkNames = false,
  locale,
}: {
  projects: Project[]
  title?: string
  showCirculation?: boolean
  pageSize?: number
  paginationLabels?: DataTablePaginationLabels
  /** Link unter der Tabelle, wenn das Widget nur eine Vorschau zeigt. */
  viewAll?: { href: string; label: string }
  /** Projektname als Link zur Detailseite (nur für interne Rollen). */
  linkNames?: boolean
  locale?: string
}) {
  const columns = useMemo(() => {
    const selected = showCirculation ? columnsWithCirculation : baseColumns
    return linkNames ? withNameLinks(selected, locale) : selected
  }, [showCirculation, linkNames, locale])
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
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
        data={projects}
        pageSize={pageSize}
        paginationLabels={paginationLabels}
      />
    </div>
  )
}
