# Projekt- und Aufgaben-Detailseite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/projects/[id]` mit Projektdaten, Aufgaben und Dokumenten sowie `/tasks/[id]` mit Erledigt-Schalter.

**Architecture:** Astro-Seiten laden serverseitig mit dem Token der Person über Repository → reiner Mapper → React-Karten. Dokumente laufen über API-Routen mit injizierbarem Repository (testbare Handler) und eine neue Junction `printing_lines_files`.

**Tech Stack:** Astro 7, React 19, `@directus/sdk` 25, `@workspace/ui`, Vitest 3.

Spec: `docs/superpowers/specs/2026-12-04-project-detail-page-design.md`

## Global Constraints

- Beide Seiten und alle Dokument-Routen nur für `canViewInternalWork(role)`; Seiten leiten auf `/` um, API antwortet `403`.
- Dateitypen: `pdf jpg jpeg png webp tif tiff doc docx xls xlsx ppt pptx zip`; je Datei höchstens 50 MB.
- Projektdaten nur lesen. Leere Werte als `–`. Texte nur als reiner Text (kein HTML).
- Unbekannt, nicht erlaubt oder storniert → `404`.
- Directus-Änderungen erst nach ausdrücklicher Freigabe der Dry-Run-Ausgabe.
- UI-Texte in `i18n/de.ts` und `i18n/en.ts`. Commits Englisch, auf Branch `feat/project-detail-page`.
- Pfade ohne Präfix sind relativ zu `apps/web/src`. Befehle laufen in `apps/web`: `npm test`, `npx astro check` (0 errors), `npx eslint src`.
- Token aus `apps/web/.env` nie ausgeben.

---

### Task 1: Directus – Junction und Rechte

**Files:** Create: `scripts/setup-project-documents.mjs` (Repo-Wurzel)

**Interfaces – Produces:** Collection `printing_lines_files(id, printing_lines_id, directus_files_id)`, Aliasse `printing_lines.documents`, `directus_files.printing_lines`.

- [ ] **Step 1: Branch anlegen** – `git checkout -b feat/project-detail-page`

- [ ] **Step 2: Skript schreiben** (ohne `--apply` nur Anzeige)

```js
// node --env-file=apps/web/.env scripts/setup-project-documents.mjs [--apply]
const apply = process.argv.includes("--apply")
const base = process.env.DIRECTUS_URL.replace(/\/$/, "")
const J = "printing_lines_files"
const POLICY = "Orange Mitarbeiter"

async function api(path, body) {
  const res = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${process.env.DIRECTUS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body && JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`${path}: ${res.status} ${json.errors?.[0]?.message}`)
  return json.data
}

async function post(path, body) {
  console.log(apply ? "POST" : "WOULD POST", path, JSON.stringify(body))
  if (apply) await api(path, body)
}

const collections = (await api("/collections")).map((c) => c.collection)
if (collections.includes(J)) {
  console.log(`${J} existiert bereits, Schema wird übersprungen`)
} else {
  await post("/collections", {
    collection: J,
    meta: { hidden: true },
    schema: {},
    fields: [{ field: "id", type: "integer", schema: { is_primary_key: true, has_auto_increment: true } }],
  })
  for (const field of ["printing_lines_id", "directus_files_id"])
    await post(`/fields/${J}`, { field, type: "uuid", schema: {} })
  await post("/fields/printing_lines", { field: "documents", type: "alias", meta: { special: ["files"], interface: "files" } })
  await post("/fields/directus_files", { field: "printing_lines", type: "alias", meta: { special: ["m2m"], interface: "list-m2m" } })
  await post("/relations", {
    collection: J, field: "printing_lines_id", related_collection: "printing_lines",
    meta: { one_field: "documents", junction_field: "directus_files_id" }, schema: { on_delete: "CASCADE" },
  })
  await post("/relations", {
    collection: J, field: "directus_files_id", related_collection: "directus_files",
    meta: { one_field: "printing_lines", junction_field: "printing_lines_id" }, schema: { on_delete: "CASCADE" },
  })
}

const policy = (await api("/policies?fields=id,name&limit=-1")).find((p) => p.name === POLICY)
if (!policy) throw new Error(`Policy ${POLICY} nicht gefunden`)
const existing = await api(`/permissions?limit=-1&filter[policy][_eq]=${policy.id}`)
const has = (collection, action) => existing.some((p) => p.collection === collection && p.action === action)
const grant = (collection, action, fields = ["*"], permissions = null) =>
  post("/permissions", { policy: policy.id, collection, action, fields, permissions })

for (const action of ["read", "create", "delete"]) if (!has(J, action)) await grant(J, action)
if (!has("directus_files", "delete"))
  await grant("directus_files", "delete", ["*"], {
    _or: [
      { uploaded_by: { _eq: "$CURRENT_USER" } },
      { printing_lines: { _some: { id: { _nnull: true } } } },
    ],
  })
// Zusätzlich zur bestehenden "nur eigene Telefonnummer"-Regel.
const namesGranted = existing.some(
  (p) => p.collection === "directus_users" && p.action === "read" && p.fields?.includes("first_name"),
)
if (!namesGranted) await grant("directus_users", "read", ["id", "first_name", "last_name"])
for (const c of ["media_types", "media_variants", "media_categories", "printing_companies", "tenant_users"])
  if (!has(c, "read")) await grant(c, "read")
```

- [ ] **Step 3: Dry-Run** – `node --env-file=apps/web/.env scripts/setup-project-documents.mjs`. Ausgabe dem Nutzer zeigen und **auf Freigabe warten**.
- [ ] **Step 4: Anwenden** – derselbe Befehl mit `--apply`. Bricht er mittendrin ab: Stand in Directus prüfen und mit dem Nutzer klären, nichts selbst löschen.
- [ ] **Step 5: Mit Agentur-Login prüfen:** `GET /items/printing_lines?limit=1&fields=id,documents.id,media_type.name,variant.name,category.name,printing_company.company_name,assigned_contact.first_name,tenant_user.first_name` → `200`. Gibt es ein Feld nicht, in Task 2 anpassen.
- [ ] **Step 6: Commit** – `git add scripts/setup-project-documents.mjs docs && git commit -m "feat: add Directus setup for project documents"`

---

### Task 2: Projektdaten laden

**Files:**
- Create: `services/projects/project-detail.{types,mapper,repository}.ts`, `project-detail.mapper.test.ts`
- Modify: `services/projects/projects.mapper.ts` (`const STATUS` → `export const STATUS`)

**Interfaces – Produces:**
- `toProjectDetail(row: ProjectDetailRow): ProjectDetail | null`
- `fetchProjectDetail(accessToken: string, id: string): Promise<ProjectDetail | null>`
- Typen `ProjectDetail`, `ProjectTaskItem`, `ProjectDocument`

- [ ] **Step 1: Typen** (`project-detail.types.ts`)

```ts
import type { ProjectStatus } from "@/models/project"
import type { TaskPriority } from "@/models/task"

import type { PrintingLineStatus } from "./projects.types"

export type PersonRow = { first_name: string | null; last_name: string | null }
type Named = { name: string | null }

export type FileRow = {
  id: string
  filename_download: string
  filesize: string | number | null
  uploaded_on: string | null
  uploaded_by: PersonRow | null
}

export type ProjectDetailRow = {
  id: string
  name: string | null
  project_number: string | null
  status: PrintingLineStatus | null
  tenant: { id: string; tenant_name: string | null } | null
  pal_date: string | null
  buffer_days: number | null
  delivery_date: string | null
  distribution_date: string | null
  valid_until: string | null
  media_type: Named | null
  variant: Named | null
  category: Named | null
  printing_company: { company_name: string | null; company_suffix: string | null } | null
  circulation: number | null
  delivery_type: string | null
  assigned_contact: PersonRow | null
  tenant_user: PersonRow | null
  project_description: string | null
  internal_notes: string | null
  tasks: {
    id: string
    task_name: string | null
    due_date: string | null
    priority: TaskPriority | null
    completed: boolean | null
  }[] | null
  documents: { directus_files_id: FileRow | null }[] | null
}

export type ProjectTaskItem = {
  id: string
  title: string
  dueDate: string | null
  priority: TaskPriority
  done: boolean
}

export type ProjectDocument = {
  id: string
  name: string
  size: number
  uploadedAt: string | null
  uploadedBy: string
}

/** Datumswerte bleiben "YYYY-MM-DD", leere Texte sind "". */
export type ProjectDetail = {
  id: string
  name: string
  projectNumber: string
  status: ProjectStatus
  customer: { id: string; name: string } | null
  palDate: string | null
  dataHandoverDate: string | null
  deliveryDate: string | null
  distributionDate: string | null
  validUntil: string | null
  mediaType: string
  variant: string
  category: string
  printingCompany: string
  circulation: number | null
  deliveryType: string
  assignedContact: string
  customerContact: string
  description: string
  internalNotes: string
  tasks: ProjectTaskItem[]
  documents: ProjectDocument[]
}
```

- [ ] **Step 2: Failing test** (`project-detail.mapper.test.ts`)

```ts
import { describe, expect, it } from "vitest"

import { toProjectDetail } from "./project-detail.mapper"
import type { ProjectDetailRow } from "./project-detail.types"

const row: ProjectDetailRow = {
  id: "p1", name: "Flyer", project_number: "P-2026-001", status: "in progress",
  tenant: { id: "t1", tenant_name: "ACME" },
  pal_date: "2026-03-02", buffer_days: 3, delivery_date: null, distribution_date: null, valid_until: null,
  media_type: null, variant: null, category: null,
  printing_company: { company_name: "Druck", company_suffix: "GmbH" },
  circulation: null, delivery_type: null,
  assigned_contact: { first_name: "Ada", last_name: null }, tenant_user: null,
  project_description: null, internal_notes: null, tasks: null,
  documents: [
    { directus_files_id: { id: "f1", filename_download: "a.pdf", filesize: "2048", uploaded_on: null, uploaded_by: null } },
    { directus_files_id: null },
  ],
}

describe("toProjectDetail", () => {
  it("maps fields and fills gaps", () => {
    const detail = toProjectDetail(row)!
    expect(detail.status).toBe("active")
    expect(detail.dataHandoverDate).toBe("2026-02-27")
    expect(detail.printingCompany).toBe("Druck GmbH")
    expect(detail.assignedContact).toBe("Ada")
    expect(detail.mediaType).toBe("")
    expect(detail.tasks).toEqual([])
    expect(detail.documents).toEqual([{ id: "f1", name: "a.pdf", size: 2048, uploadedAt: null, uploadedBy: "" }])
  })
  it("keeps a project without PAL date", () => {
    expect(toProjectDetail({ ...row, pal_date: null })!.dataHandoverDate).toBeNull()
  })
  it("returns null for cancelled projects", () => {
    expect(toProjectDetail({ ...row, status: "cancelled" })).toBeNull()
  })
})
```

- [ ] **Step 3:** `npx vitest run project-detail` → FAIL (Modul fehlt)

- [ ] **Step 4: Mapper**

```ts
import { addDays, parseDayKey, toDayKey } from "@/lib/week"
import { getFullName } from "@/utils/full-name"

import type { PersonRow, ProjectDetail, ProjectDetailRow } from "./project-detail.types"
import { STATUS } from "./projects.mapper"

const person = (row: PersonRow | null) => (row ? getFullName(row.first_name, row.last_name) : "")

export function toProjectDetail(row: ProjectDetailRow): ProjectDetail | null {
  if (row.status === "cancelled") return null
  const company = row.printing_company
  return {
    id: row.id,
    name: row.name ?? "",
    projectNumber: row.project_number ?? "",
    status: STATUS[row.status ?? "created"],
    customer: row.tenant ? { id: row.tenant.id, name: row.tenant.tenant_name ?? "" } : null,
    palDate: row.pal_date,
    dataHandoverDate: row.pal_date
      ? toDayKey(addDays(parseDayKey(row.pal_date), -(row.buffer_days ?? 0)))
      : null,
    deliveryDate: row.delivery_date,
    distributionDate: row.distribution_date,
    validUntil: row.valid_until,
    mediaType: row.media_type?.name ?? "",
    variant: row.variant?.name ?? "",
    category: row.category?.name ?? "",
    printingCompany: [company?.company_name, company?.company_suffix].filter(Boolean).join(" "),
    circulation: row.circulation,
    deliveryType: row.delivery_type ?? "",
    assignedContact: person(row.assigned_contact),
    customerContact: person(row.tenant_user),
    description: row.project_description ?? "",
    internalNotes: row.internal_notes ?? "",
    tasks: (row.tasks ?? []).map((task) => ({
      id: task.id,
      title: task.task_name ?? "",
      dueDate: task.due_date,
      priority: task.priority ?? "medium",
      done: task.completed ?? false,
    })),
    documents: (row.documents ?? []).flatMap(({ directus_files_id: file }) =>
      file
        ? [{
            id: file.id,
            name: file.filename_download,
            size: Number(file.filesize ?? 0),
            uploadedAt: file.uploaded_on,
            uploadedBy: person(file.uploaded_by),
          }]
        : [],
    ),
  }
}
```

- [ ] **Step 5: Repository**

```ts
import { isDirectusError, readItem } from "@directus/sdk"

import { getDirectusStatus } from "@/lib/customer-contact-form/error-response"
import { createUserClient } from "@/services/directus/client"
import { isUuid } from "@/utils/is-uuid"

import { toProjectDetail } from "./project-detail.mapper"
import type { ProjectDetail, ProjectDetailRow } from "./project-detail.types"

const FIELDS = [
  "id", "name", "project_number", "status", "tenant.id", "tenant.tenant_name",
  "pal_date", "buffer_days", "delivery_date", "distribution_date", "valid_until",
  "media_type.name", "variant.name", "category.name",
  "printing_company.company_name", "printing_company.company_suffix",
  "circulation", "delivery_type",
  "assigned_contact.first_name", "assigned_contact.last_name",
  "tenant_user.first_name", "tenant_user.last_name",
  "project_description", "internal_notes",
  "tasks.id", "tasks.task_name", "tasks.due_date", "tasks.priority", "tasks.completed",
  "documents.directus_files_id.id", "documents.directus_files_id.filename_download",
  "documents.directus_files_id.filesize", "documents.directus_files_id.uploaded_on",
  "documents.directus_files_id.uploaded_by.first_name",
  "documents.directus_files_id.uploaded_by.last_name",
]

/** `null`, wenn es das Projekt nicht gibt, die Rolle es nicht sehen darf oder es storniert ist. */
export async function fetchProjectDetail(accessToken: string, id: string): Promise<ProjectDetail | null> {
  if (!isUuid(id)) return null
  const client = await createUserClient(accessToken)
  try {
    const row = await client.request(
      readItem("printing_lines", id, { fields: FIELDS, deep: { tasks: { _sort: ["due_date"], _limit: -1 } } }),
    )
    return toProjectDetail(row as unknown as ProjectDetailRow)
  } catch (error) {
    const status = isDirectusError(error) ? getDirectusStatus(error) : undefined
    if (status === 403 || status === 404) return null
    throw error
  }
}
```

- [ ] **Step 6:** `npm test` und `npx astro check` → grün
- [ ] **Step 7: Commit** – `feat: load project detail from Directus`

---

### Task 3: Projektseite und Links

**Files:**
- Create: `pages/projects/[id].astro`, `components/projects/detail/{project-detail-page,field-card,project-tasks-card}.tsx`, `lib/detail-links.ts`
- Modify: `components/dashboard/projects/projects-table.tsx`, `components/projects/projects-page.tsx`, `pages/index.astro`, `i18n/de.ts`, `i18n/en.ts`

**Interfaces:**
- Consumes: `fetchProjectDetail`, `ProjectDetail`
- Produces: `getProjectHref(id, locale?)`, `getTaskHref(id, locale?)`, `<FieldCard title fields />`, `getDictionary(l).projectDetail`, Export `STATUS_LABEL`/`STATUS_CLASSNAME`

- [ ] **Step 1: Links** (`lib/detail-links.ts`)

```ts
import { localizedPath } from "@/utils/localized-path"

export const getProjectHref = (id: string, locale?: string) => localizedPath(`/projects/${id}`, locale)
export const getTaskHref = (id: string, locale?: string) => localizedPath(`/tasks/${id}`, locale)
```

- [ ] **Step 2: Texte.** In `de.ts` neuer Abschnitt, im Typ `Dictionary` `projectDetail: typeof de.projectDetail`:

```ts
projectDetail: {
  back: "Projekte", toCustomer: "Zum Kunden",
  schedule: "Termine", production: "Produktion", contacts: "Kontakte", texts: "Texte",
  description: "Beschreibung", internalNotes: "Interne Notizen",
  tasks: "Aufgaben", myTasks: "Meine Aufgaben", noTasks: "Keine Aufgaben.", done: "Erledigt",
  fields: {
    palDate: "PAL-Termin", dataHandover: "Datenübergabe", delivery: "Lieferung",
    distribution: "Verteilung", validUntil: "Gültig bis", mediaType: "Medientyp",
    variant: "Variante", category: "Kategorie", printingCompany: "Druckerei",
    circulation: "Auflage", deliveryType: "Lieferart",
    assignedContact: "Verantwortlich", customerContact: "Ansprechperson Kunde",
  },
},
```

In `en.ts`:

```ts
projectDetail: {
  back: "Projects", toCustomer: "Go to customer",
  schedule: "Schedule", production: "Production", contacts: "Contacts", texts: "Texts",
  description: "Description", internalNotes: "Internal notes",
  tasks: "Tasks", myTasks: "My tasks", noTasks: "No tasks.", done: "Done",
  fields: {
    palDate: "PAL date", dataHandover: "Data handover", delivery: "Delivery",
    distribution: "Distribution", validUntil: "Valid until", mediaType: "Media type",
    variant: "Variant", category: "Category", printingCompany: "Printer",
    circulation: "Circulation", deliveryType: "Delivery type",
    assignedContact: "Responsible", customerContact: "Customer contact",
  },
},
```

- [ ] **Step 3: `field-card.tsx`**

```tsx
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
```

- [ ] **Step 4: `project-tasks-card.tsx`**

```tsx
import { Badge } from "@workspace/ui/components/badge"

import { TaskPriorityBadge } from "@/components/dashboard/my-tasks/task-priority-badge"
import { Card } from "@/components/shared/card"
import { getTaskHref } from "@/lib/detail-links"
import type { ProjectTaskItem } from "@/services/projects/project-detail.types"
import { formatDate } from "@/utils/format-date"

export function ProjectTasksCard({
  tasks, title, emptyLabel, doneLabel, locale,
}: {
  tasks: ProjectTaskItem[]
  title: string
  emptyLabel: string
  doneLabel: string
  locale?: string
}) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 text-lg font-bold text-foreground">{title}</h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="divide-y divide-border">
          {tasks.map((task) => (
            <li key={task.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <a href={getTaskHref(task.id, locale)} className="min-w-0 flex-1 truncate font-medium text-foreground hover:underline">
                {task.title}
              </a>
              {task.done && <Badge variant="outline">{doneLabel}</Badge>}
              <TaskPriorityBadge priority={task.priority} />
              <span className="tabular-nums text-muted-foreground">
                {task.dueDate ? formatDate(task.dueDate, locale) : "–"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
```

- [ ] **Step 5: `project-detail-page.tsx`**

```tsx
import { Badge } from "@workspace/ui/components/badge"
import { buttonVariants } from "@workspace/ui/lib/button-variants"

import { STATUS_CLASSNAME, STATUS_LABEL } from "@/components/dashboard/projects/projects-table"
import { getDictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import type { ProjectDetail } from "@/services/projects/project-detail.types"
import { formatDate } from "@/utils/format-date"
import { localizedPath } from "@/utils/localized-path"

import { FieldCard } from "./field-card"
import { ProjectTasksCard } from "./project-tasks-card"

export function ProjectDetailPage({
  project, locale, seesAllTasks,
}: {
  project: ProjectDetail
  locale?: string
  seesAllTasks: boolean
}) {
  const t = getDictionary(locale).projectDetail
  const f = t.fields
  const date = (value: string | null) => (value ? formatDate(value, locale) : "")

  return (
    <div className="flex flex-col gap-6">
      <a href={localizedPath("/projects", locale)} className="text-sm text-muted-foreground hover:text-foreground">
        ← {t.back}
      </a>
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-bold wrap-break-word text-foreground">{project.name}</h1>
        <span className="text-sm text-muted-foreground">{project.projectNumber}</span>
        <Badge className={STATUS_CLASSNAME[project.status]}>{STATUS_LABEL[project.status]}</Badge>
        {project.customer && (
          <a
            href={getCustomerContactHref(project.customer.id, locale)}
            className={buttonVariants({ variant: "outline", className: "ml-auto" })}
          >
            {t.toCustomer}: {project.customer.name}
          </a>
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <FieldCard title={t.schedule} fields={[
          [f.palDate, date(project.palDate)],
          [f.dataHandover, date(project.dataHandoverDate)],
          [f.delivery, date(project.deliveryDate)],
          [f.distribution, date(project.distributionDate)],
          [f.validUntil, date(project.validUntil)],
        ]} />
        <FieldCard title={t.production} fields={[
          [f.mediaType, project.mediaType],
          [f.variant, project.variant],
          [f.category, project.category],
          [f.printingCompany, project.printingCompany],
          [f.circulation, project.circulation?.toLocaleString("de-DE") ?? ""],
          [f.deliveryType, project.deliveryType],
        ]} />
        <FieldCard title={t.contacts} fields={[
          [f.assignedContact, project.assignedContact],
          [f.customerContact, project.customerContact],
        ]} />
        <FieldCard title={t.texts} fields={[
          [t.description, project.description],
          [t.internalNotes, project.internalNotes],
        ]} />
      </div>

      <ProjectTasksCard
        tasks={project.tasks}
        title={seesAllTasks ? t.tasks : t.myTasks}
        emptyLabel={t.noTasks}
        doneLabel={t.done}
        locale={locale}
      />
    </div>
  )
}
```

- [ ] **Step 6: Seite** (`pages/projects/[id].astro`)

```astro
---
import AppLayout from "@/layouts/app.astro"
import { ProjectDetailPage } from "@/components/projects/detail/project-detail-page"
import { canViewInternalWork, ROLES } from "@/lib/auth/roles"
import { getRequestSession } from "@/lib/auth/request-session"
import { fetchProjectDetail } from "@/services/projects/project-detail.repository"

const session = getRequestSession(Astro.cookies, Astro.locals)
if (!session) return Astro.redirect("/login")
if (!canViewInternalWork(session.user.role)) return Astro.redirect("/")

const project = await fetchProjectDetail(session.tokens.accessToken, Astro.params.id ?? "")
if (!project) return new Response(null, { status: 404 })
---

<AppLayout title={project.name}>
  <div class="p-6">
    <ProjectDetailPage
      client:load
      project={project}
      locale={Astro.currentLocale}
      seesAllTasks={session.user.role === ROLES.ADMIN}
    />
  </div>
</AppLayout>
```

- [ ] **Step 7: Link in der Tabelle.** In `projects-table.tsx`:
  - `export const STATUS_LABEL`, `export const STATUS_CLASSNAME`.
  - Neue Props `linkNames?: boolean`, `locale?: string` (Funktionen lassen sich nicht aus Astro an Inseln übergeben).
  - Importe `useMemo` aus `react`, `getProjectHref` aus `@/lib/detail-links`, dann:

```tsx
function withNameLinks(columns: ColumnDef<Project, unknown>[], locale?: string): ColumnDef<Project, unknown>[] {
  return columns.map((column) =>
    "accessorKey" in column && column.accessorKey === "name"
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
```

  In der Komponente, dann `<DataTable columns={columns} …>`:

```tsx
const columns = useMemo(() => {
  const selected = showCirculation ? columnsWithCirculation : baseColumns
  return linkNames ? withNameLinks(selected, locale) : selected
}, [showCirculation, linkNames, locale])
```

  - `projects-page.tsx`: `linkNames={canCreate} locale={locale}` (`canCreate` ist `canViewInternalWork`).
  - `index.astro`: `linkNames={internal} locale={locale}`.

- [ ] **Step 8:** `npm test`, `npx astro check`, `npx eslint src` → grün. Im Browser (`npm run dev`): Name anklicken, Kunden-Button führt zum richtigen Kunden, `/projects/abc` → 404.
- [ ] **Step 9: Commit** – `feat: add project detail page`

---

### Task 4: Dokumente – Server

**Files:**
- Create: `services/projects/documents.{validation,handlers,repository}.ts`, `documents.validation.test.ts`, `documents.handlers.test.ts`, `pages/api/projects/[id]/documents/index.ts`, `pages/api/projects/[id]/documents/[fileId].ts`

**Interfaces – Produces:**
- `MAX_DOCUMENT_BYTES`, `ALLOWED_EXTENSIONS`, `validateDocument(file: {name: string; size: number}): "type" | "size" | null`
- `POST /api/projects/[id]/documents` (Feld `file`) → `201 {id}` | `400 invalid_id|invalid_body|invalid_type` | `413 too_large` | `403`
- `GET|DELETE /api/projects/[id]/documents/[fileId]` → Datei bzw. `204` | `404`

- [ ] **Step 1: Failing tests**

```ts
// documents.validation.test.ts
import { describe, expect, it } from "vitest"
import { MAX_DOCUMENT_BYTES, validateDocument } from "./documents.validation"

describe("validateDocument", () => {
  it("accepts allowed types regardless of case", () => {
    expect(validateDocument({ name: "A.PDF", size: 1 })).toBeNull()
  })
  it("rejects other types, missing extension and empty files", () => {
    expect(validateDocument({ name: "a.exe", size: 1 })).toBe("type")
    expect(validateDocument({ name: "pdf", size: 1 })).toBe("type")
    expect(validateDocument({ name: "a.pdf", size: 0 })).toBe("size")
  })
  it("enforces 50 MB", () => {
    expect(validateDocument({ name: "a.zip", size: MAX_DOCUMENT_BYTES })).toBeNull()
    expect(validateDocument({ name: "a.zip", size: MAX_DOCUMENT_BYTES + 1 })).toBe("size")
  })
})
```

```ts
// documents.handlers.test.ts
import { describe, expect, it, vi } from "vitest"
import { ROLES } from "@/lib/auth/roles"
import { handleDelete, handleDownload, handleUpload, type DocumentRepository } from "./documents.handlers"

const P = "11111111-1111-1111-1111-111111111111"
const F = "22222222-2222-2222-2222-222222222222"
const session = { tokens: { accessToken: "t" }, user: { role: ROLES.EMPLOYEE as string } }

function repo(over: Partial<DocumentRepository> = {}): DocumentRepository {
  return {
    findLink: vi.fn(async () => true),
    upload: vi.fn(async () => F),
    link: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    download: vi.fn(async () => new Response("data", { headers: { "Content-Type": "application/pdf" } })),
    ...over,
  }
}
function uploadRequest(name = "a.pdf") {
  const form = new FormData()
  form.set("file", new File(["x"], name))
  return new Request("http://x", { method: "POST", body: form })
}

describe("document handlers", () => {
  it("uploads and links", async () => {
    const r = repo()
    expect((await handleUpload(uploadRequest(), P, session, r)).status).toBe(201)
    expect(r.link).toHaveBeenCalledWith("t", P, F)
  })
  it("rejects customers", async () => {
    const r = repo()
    const customer = { ...session, user: { role: ROLES.CUSTOMER as string } }
    expect((await handleUpload(uploadRequest(), P, customer, r)).status).toBe(403)
    expect((await handleDownload(P, F, customer, r)).status).toBe(403)
    expect((await handleDelete(P, F, customer, r)).status).toBe(403)
    expect(r.remove).not.toHaveBeenCalled()
  })
  it("rejects a bad type before uploading", async () => {
    const r = repo()
    expect((await handleUpload(uploadRequest("a.exe"), P, session, r)).status).toBe(400)
    expect(r.upload).not.toHaveBeenCalled()
  })
  it("removes the file when linking fails", async () => {
    const r = repo({ link: vi.fn(async () => { throw new Error("boom") }) })
    expect((await handleUpload(uploadRequest(), P, session, r)).status).toBe(502)
    expect(r.remove).toHaveBeenCalledWith("t", F)
  })
  it("never touches a file that is not linked to the project", async () => {
    const r = repo({ findLink: vi.fn(async () => false) })
    expect((await handleDelete(P, F, session, r)).status).toBe(404)
    expect((await handleDownload(P, F, session, r)).status).toBe(404)
    expect(r.remove).not.toHaveBeenCalled()
    expect(r.download).not.toHaveBeenCalled()
  })
  it("forces download", async () => {
    const res = await handleDownload(P, F, session, repo())
    expect(res.headers.get("Content-Disposition")).toBe("attachment")
  })
})
```

- [ ] **Step 2:** `npx vitest run documents` → FAIL

- [ ] **Step 3: Validierung** (`documents.validation.ts`)

```ts
export const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024
export const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp", "tif", "tiff", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "zip"]

export function validateDocument(file: { name: string; size: number }): "type" | "size" | null {
  const parts = file.name.toLowerCase().split(".")
  if (parts.length < 2 || !ALLOWED_EXTENSIONS.includes(parts.at(-1)!)) return "type"
  return file.size < 1 || file.size > MAX_DOCUMENT_BYTES ? "size" : null
}
```

- [ ] **Step 4: Repository** (`documents.repository.ts`)

```ts
import { createItem, deleteFile, readItems, uploadFiles } from "@directus/sdk"

import { createUserClient } from "@/services/directus/client"

const JUNCTION = "printing_lines_files"

export async function findLink(accessToken: string, projectId: string, fileId: string): Promise<boolean> {
  const client = await createUserClient(accessToken)
  const rows = await client.request(
    readItems(JUNCTION, {
      fields: ["id"],
      filter: { printing_lines_id: { _eq: projectId }, directus_files_id: { _eq: fileId } },
      limit: 1,
    }),
  )
  return rows.length > 0
}

export async function upload(accessToken: string, file: File): Promise<string> {
  const form = new FormData()
  // Directus liest Textfelder nur, wenn sie vor der Datei stehen.
  form.set("title", file.name)
  form.set("file", file, file.name)
  const client = await createUserClient(accessToken)
  const created = (await client.request(uploadFiles(form))) as unknown as { id: string }
  return created.id
}

export async function link(accessToken: string, projectId: string, fileId: string): Promise<void> {
  const client = await createUserClient(accessToken)
  await client.request(createItem(JUNCTION, { printing_lines_id: projectId, directus_files_id: fileId }))
}

export async function remove(accessToken: string, fileId: string): Promise<void> {
  const client = await createUserClient(accessToken)
  await client.request(deleteFile(fileId))
}

export function download(accessToken: string, fileId: string): Promise<Response> {
  return fetch(`${process.env.DIRECTUS_URL}/assets/${fileId}?download`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}
```

- [ ] **Step 5: Handler** (`documents.handlers.ts`)

```ts
import { canViewInternalWork } from "@/lib/auth/roles"
import { toErrorResponse } from "@/lib/customer-contact-form/error-response"
import { isUuid } from "@/utils/is-uuid"
import { jsonResponse } from "@/utils/json-response"

import * as repository from "./documents.repository"
import { MAX_DOCUMENT_BYTES, validateDocument } from "./documents.validation"

export type DocumentRepository = typeof repository
type Session = { tokens: { accessToken: string }; user: { role: string | null } }

// Spielraum für die multipart-Hülle um die Datei.
const MAX_REQUEST_BYTES = MAX_DOCUMENT_BYTES + 1024 * 1024

function reject(session: Session, ...ids: string[]): Response | null {
  if (!canViewInternalWork(session.user.role)) return jsonResponse(403, { error: "forbidden" })
  return ids.every(isUuid) ? null : jsonResponse(400, { error: "invalid_id" })
}

export async function handleUpload(request: Request, projectId: string, session: Session, repo: DocumentRepository = repository): Promise<Response> {
  const denied = reject(session, projectId)
  if (denied) return denied
  if (Number(request.headers.get("content-length") ?? 0) > MAX_REQUEST_BYTES)
    return jsonResponse(413, { error: "too_large" })
  const file = (await request.formData().catch(() => null))?.get("file")
  if (!(file instanceof File)) return jsonResponse(400, { error: "invalid_body" })
  const problem = validateDocument(file)
  if (problem === "type") return jsonResponse(400, { error: "invalid_type" })
  if (problem === "size") return jsonResponse(413, { error: "too_large" })

  const token = session.tokens.accessToken
  try {
    const fileId = await repo.upload(token, file)
    try {
      await repo.link(token, projectId, fileId)
    } catch (error) {
      await repo.remove(token, fileId).catch(() => console.error("Orphaned file", fileId))
      throw error
    }
    return jsonResponse(201, { id: fileId })
  } catch (error) {
    return toErrorResponse(error, "Directus document upload", "invalid_body")
  }
}

export async function handleDownload(projectId: string, fileId: string, session: Session, repo: DocumentRepository = repository): Promise<Response> {
  const denied = reject(session, projectId, fileId)
  if (denied) return denied
  const token = session.tokens.accessToken
  try {
    if (!(await repo.findLink(token, projectId, fileId))) return jsonResponse(404, { error: "not_found" })
    const asset = await repo.download(token, fileId)
    if (!asset.ok || !asset.body) return jsonResponse(404, { error: "not_found" })
    return new Response(asset.body, {
      headers: {
        "Content-Type": asset.headers.get("Content-Type") ?? "application/octet-stream",
        "Content-Disposition": asset.headers.get("Content-Disposition") ?? "attachment",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    })
  } catch (error) {
    return toErrorResponse(error, "Directus document download", "invalid_body")
  }
}

export async function handleDelete(projectId: string, fileId: string, session: Session, repo: DocumentRepository = repository): Promise<Response> {
  const denied = reject(session, projectId, fileId)
  if (denied) return denied
  const token = session.tokens.accessToken
  try {
    if (!(await repo.findLink(token, projectId, fileId))) return jsonResponse(404, { error: "not_found" })
    await repo.remove(token, fileId)
    return new Response(null, { status: 204 })
  } catch (error) {
    return toErrorResponse(error, "Directus document delete", "invalid_body")
  }
}
```

- [ ] **Step 6: Routen**

```ts
// pages/api/projects/[id]/documents/index.ts
import { withSession } from "@/lib/auth/with-session"
import { handleUpload } from "@/services/projects/documents.handlers"

export const POST = withSession(({ request, params }, session) =>
  handleUpload(request, params.id ?? "", session),
)
```

```ts
// pages/api/projects/[id]/documents/[fileId].ts
import { withSession } from "@/lib/auth/with-session"
import { handleDelete, handleDownload } from "@/services/projects/documents.handlers"

export const GET = withSession(({ params }, session) =>
  handleDownload(params.id ?? "", params.fileId ?? "", session),
)
export const DELETE = withSession(({ params }, session) =>
  handleDelete(params.id ?? "", params.fileId ?? "", session),
)
```

- [ ] **Step 7:** `npm test`, `npx astro check`, `npx eslint src` → grün
- [ ] **Step 8: Commit** – `feat: add project document API`

---

### Task 5: Dokumente – Karte

**Files:**
- Create: `components/projects/detail/documents-card.tsx`
- Modify: `components/projects/detail/project-detail-page.tsx`, `i18n/de.ts`, `i18n/en.ts`

**Interfaces – Consumes:** Routen, `validateDocument`, `ALLOWED_EXTENSIONS` (Task 4); `ProjectDocument` (Task 2).

- [ ] **Step 1: Texte** als `projectDetail.documents` in `de.ts`:

```ts
documents: {
  title: "Dokumente", upload: "Dateien hochladen", uploading: "Lädt hoch …", empty: "Noch keine Dokumente.",
  hint: "PDF, Bilder, Office, ZIP – bis 50 MB je Datei", delete: "Löschen", cancel: "Abbrechen",
  confirmTitle: "Dokument löschen?", confirmText: "„{name}“ wird dauerhaft gelöscht.",
  errorType: "{name}: Dateityp nicht erlaubt.", errorSize: "{name}: leer oder größer als 50 MB.",
  errorUpload: "{name}: Hochladen fehlgeschlagen.", errorDelete: "Löschen fehlgeschlagen.",
},
```

In `en.ts`:

```ts
documents: {
  title: "Documents", upload: "Upload files", uploading: "Uploading …", empty: "No documents yet.",
  hint: "PDF, images, Office, ZIP – up to 50 MB per file", delete: "Delete", cancel: "Cancel",
  confirmTitle: "Delete document?", confirmText: "“{name}” will be permanently deleted.",
  errorType: "{name}: file type not allowed.", errorSize: "{name}: empty or larger than 50 MB.",
  errorUpload: "{name}: upload failed.", errorDelete: "Delete failed.",
},
```

- [ ] **Step 2: Komponente**

```tsx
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
```

- [ ] **Step 3:** In `project-detail-page.tsx` importieren und nach `ProjectTasksCard` einsetzen:

```tsx
<DocumentsCard projectId={project.id} documents={project.documents} t={t.documents} locale={locale} />
```

- [ ] **Step 4:** Checks grün. Live mit Agentur-Login: zwei Dateien hochladen, herunterladen (Name stimmt), löschen; `.exe` wird gemeldet; eine Datei knapp unter 50 MB (prüft das Directus-/Hosting-Limit). Nur selbst angelegte Testdateien löschen.
- [ ] **Step 5: Commit** – `feat: upload and manage project documents`

---

### Task 6: Aufgabenseite

**Files:**
- Create: `services/tasks/task-detail.{mapper,repository}.ts`, `task-detail.mapper.test.ts`, `components/tasks/detail/task-detail-page.tsx`, `pages/tasks/[id].astro`
- Modify: `i18n/de.ts`, `i18n/en.ts`

**Interfaces:**
- Consumes: `getProjectHref`, `FieldCard`, `useTaskCompletion(errorMessage)`, `useStopTimer(errorMessage)`
- Produces: `toTaskDetail(row): TaskDetail`, `fetchTaskDetail(token, id): Promise<TaskDetail | null>`

- [ ] **Step 1: Failing test**

```ts
import { describe, expect, it } from "vitest"
import { toTaskDetail } from "./task-detail.mapper"

describe("toTaskDetail", () => {
  it("sums own time and fills gaps", () => {
    const detail = toTaskDetail({
      id: "a", task_name: "Satz", description: null, notes: null, priority: null,
      due_date: null, completed: null, assigned_to: null, printing_lines: null,
      time_entries: [
        { work_date: "2026-01-01", hours: 1, minutes: 30 },
        { work_date: "2026-01-02", hours: null, minutes: 15 },
      ],
    })
    expect(detail.trackedMinutes).toBe(105)
    expect(detail.priority).toBe("medium")
    expect(detail.done).toBe(false)
    expect(detail.project).toBeNull()
  })
})
```

- [ ] **Step 2:** `npx vitest run task-detail` → FAIL

- [ ] **Step 3: Mapper**

```ts
import type { TaskPriority } from "@/models/task"
import { toEntryMinutes } from "@/services/time-entries/time-entries.mapper"
import type { TimeEntryRow } from "@/services/time-entries/time-entries.types"
import { getFullName } from "@/utils/full-name"

export type TaskDetailRow = {
  id: string
  task_name: string | null
  description: string | null
  notes: string | null
  priority: TaskPriority | null
  due_date: string | null
  completed: boolean | null
  assigned_to: { first_name: string | null; last_name: string | null } | null
  printing_lines: { id: string; name: string | null } | null
  time_entries: TimeEntryRow[] | null
}

export type TaskDetail = {
  id: string
  title: string
  description: string
  notes: string
  priority: TaskPriority
  dueDate: string | null
  done: boolean
  assignee: string
  project: { id: string; name: string } | null
  trackedMinutes: number
}

export function toTaskDetail(row: TaskDetailRow): TaskDetail {
  return {
    id: row.id,
    title: row.task_name ?? "",
    description: row.description ?? "",
    notes: row.notes ?? "",
    priority: row.priority ?? "medium",
    dueDate: row.due_date,
    done: row.completed ?? false,
    assignee: row.assigned_to ? getFullName(row.assigned_to.first_name, row.assigned_to.last_name) : "",
    project: row.printing_lines ? { id: row.printing_lines.id, name: row.printing_lines.name ?? "" } : null,
    trackedMinutes: (row.time_entries ?? []).reduce((sum, entry) => sum + toEntryMinutes(entry), 0),
  }
}
```

- [ ] **Step 4: Repository**

```ts
import { isDirectusError, readItem } from "@directus/sdk"

import { getDirectusStatus } from "@/lib/customer-contact-form/error-response"
import { createUserClient } from "@/services/directus/client"
import { isUuid } from "@/utils/is-uuid"

import { toTaskDetail, type TaskDetail, type TaskDetailRow } from "./task-detail.mapper"

const FIELDS = [
  "id", "task_name", "description", "notes", "priority", "due_date", "completed",
  "assigned_to.first_name", "assigned_to.last_name",
  "printing_lines.id", "printing_lines.name",
  "time_entries.work_date", "time_entries.hours", "time_entries.minutes",
]

export async function fetchTaskDetail(accessToken: string, id: string): Promise<TaskDetail | null> {
  if (!isUuid(id)) return null
  const client = await createUserClient(accessToken)
  try {
    const row = await client.request(
      readItem("tasks", id, {
        fields: FIELDS,
        deep: { time_entries: { _filter: { user_created: { _eq: "$CURRENT_USER" } }, _limit: -1 } },
      }),
    )
    return toTaskDetail(row as unknown as TaskDetailRow)
  } catch (error) {
    const status = isDirectusError(error) ? getDirectusStatus(error) : undefined
    if (status === 403 || status === 404) return null
    throw error
  }
}
```

- [ ] **Step 5: Texte** als `taskDetail` (plus Typ-Eintrag `taskDetail: typeof de.taskDetail`), `de.ts`:

```ts
taskDetail: {
  back: "Aufgaben", details: "Details", texts: "Texte", description: "Beschreibung", notes: "Notizen",
  project: "Projekt", priority: "Priorität", dueDate: "Fällig", assignee: "Zuständig", tracked: "Meine erfasste Zeit",
  hours: "Std.", done: "Erledigt", saveError: "Der Status konnte nicht gespeichert werden.",
  bookError: "Die Zeit konnte nicht gebucht werden.", reopenTitle: "Aufgabe wieder öffnen?",
  reopenText: "Die Aufgabe gilt danach wieder als offen.", reopen: "Wieder öffnen", cancel: "Abbrechen",
  priorities: { high: "Hoch", medium: "Mittel", low: "Niedrig" },
},
```

`en.ts`:

```ts
taskDetail: {
  back: "Tasks", details: "Details", texts: "Texts", description: "Description", notes: "Notes",
  project: "Project", priority: "Priority", dueDate: "Due", assignee: "Assignee", tracked: "My tracked time",
  hours: "h", done: "Done", saveError: "Could not save the status.",
  bookError: "Could not book the time.", reopenTitle: "Reopen task?",
  reopenText: "The task will count as open again.", reopen: "Reopen", cancel: "Cancel",
  priorities: { high: "High", medium: "Medium", low: "Low" },
},
```

- [ ] **Step 6: Komponente**

```tsx
import { useEffect, useState } from "react"

import { Toaster } from "@workspace/ui/components/sonner"
import { Switch } from "@workspace/ui/components/switch"

import { FieldCard } from "@/components/projects/detail/field-card"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useStopTimer } from "@/hooks/use-stop-timer"
import { useTaskCompletion } from "@/hooks/use-task-completion"
import { getDictionary } from "@/i18n"
import { getProjectHref } from "@/lib/detail-links"
import { rehydrateTaskTimer, useTaskTimerStore } from "@/lib/task-timer-store"
import type { TaskDetail } from "@/services/tasks/task-detail.mapper"
import { formatDate } from "@/utils/format-date"
import { localizedPath } from "@/utils/localized-path"

export function TaskDetailPage({ task, locale }: { task: TaskDetail; locale?: string }) {
  const t = getDictionary(locale).taskDetail
  const [done, setDone] = useState(task.done)
  const [confirmReopen, setConfirmReopen] = useState(false)
  const saveCompletion = useTaskCompletion(t.saveError)
  const stopTimer = useStopTimer(t.bookError)
  useEffect(() => rehydrateTaskTimer(), [])

  function save(next: boolean) {
    setDone(next)
    if (next && useTaskTimerStore.getState().active?.taskId === task.id) stopTimer()
    void saveCompletion(task.id, next, () => setDone(!next))
  }

  const hours = (task.trackedMinutes / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 })

  return (
    <div className="flex flex-col gap-6">
      <a href={localizedPath("/tasks", locale)} className="text-sm text-muted-foreground hover:text-foreground">
        ← {t.back}
      </a>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 text-2xl font-bold wrap-break-word text-foreground">{task.title}</h1>
        <label className="flex items-center gap-3 text-sm text-foreground">
          {t.done}
          <Switch checked={done} onCheckedChange={(next) => (next ? save(true) : setConfirmReopen(true))} />
        </label>
      </header>
      {task.project && (
        <p className="text-sm text-muted-foreground">
          {t.project}:{" "}
          <a href={getProjectHref(task.project.id, locale)} className="font-medium text-foreground hover:underline">
            {task.project.name}
          </a>
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <FieldCard title={t.details} fields={[
          [t.priority, t.priorities[task.priority]],
          [t.dueDate, task.dueDate ? formatDate(task.dueDate, locale) : ""],
          [t.assignee, task.assignee],
          [t.tracked, `${hours} ${t.hours}`],
        ]} />
        <FieldCard title={t.texts} fields={[
          [t.description, task.description],
          [t.notes, task.notes],
        ]} />
      </div>
      <ConfirmDialog
        open={confirmReopen}
        onCancel={() => setConfirmReopen(false)}
        onConfirm={() => { setConfirmReopen(false); save(false) }}
        title={t.reopenTitle}
        description={t.reopenText}
        confirmLabel={t.reopen}
        cancelLabel={t.cancel}
      />
      <Toaster />
    </div>
  )
}
```

- [ ] **Step 7: Seite** (`pages/tasks/[id].astro`)

```astro
---
import AppLayout from "@/layouts/app.astro"
import { TaskDetailPage } from "@/components/tasks/detail/task-detail-page"
import { canViewInternalWork } from "@/lib/auth/roles"
import { getRequestSession } from "@/lib/auth/request-session"
import { fetchTaskDetail } from "@/services/tasks/task-detail.repository"

const session = getRequestSession(Astro.cookies, Astro.locals)
if (!session) return Astro.redirect("/login")
if (!canViewInternalWork(session.user.role)) return Astro.redirect("/")

const task = await fetchTaskDetail(session.tokens.accessToken, Astro.params.id ?? "")
if (!task) return new Response(null, { status: 404 })
---

<AppLayout title={task.title}>
  <div class="p-6">
    <TaskDetailPage client:load task={task} locale={Astro.currentLocale} />
  </div>
</AppLayout>
```

- [ ] **Step 8:** `npm test`, `npx astro check`, `npx eslint src` → grün. Live: von der Projektseite zur Aufgabe, abhaken, neu laden (bleibt), wieder öffnen (Rückfrage), Projektlink; Test-Statusänderung zurücksetzen. Kunden-Login: `/tasks/<id>` und `/projects/<id>` leiten auf `/` um.
- [ ] **Step 9: Commit** – `feat: add task detail page`
