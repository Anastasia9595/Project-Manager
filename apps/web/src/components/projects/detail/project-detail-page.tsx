import {
  ArrowRight01Icon,
  Building03Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  File01Icon,
  Note01Icon,
  PrinterIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { useState } from "react"
import { Badge } from "@workspace/ui/components/badge"

import { STATUS_CLASSNAME, STATUS_LABEL } from "@/lib/project-status"
import { DetailHeader } from "@/components/customer-contacts/detail/detail-header"
import { Card } from "@/components/shared/card"
import { getDictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import { getProfileAvatarUrl } from "@/lib/profile-fields"
import type { ProjectDetail } from "@/services/projects/project-detail.types"
import { fillTemplate } from "@/utils/fill-template"
import { formatDate } from "@/utils/format-date"
import { localizedPath } from "@/utils/localized-path"

import { ContactsCard } from "./contacts-card"
import { DocumentsCard } from "./documents-card"
import { NotesCard } from "./notes-card"
import { ProductionCard } from "./production-card"
import { ProjectTasksCard } from "./project-tasks-card"
import { ScheduleCard } from "./schedule-card"
import { SectionCard } from "./section-card"

function Kpi({ icon, label, value }: { icon: IconSvgElement; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-due-today">
        <HugeiconsIcon icon={icon} className="size-5" strokeWidth={2} aria-hidden />
      </div>
      <dl className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-sm font-bold wrap-break-word text-foreground tabular-nums">{value || "–"}</dd>
      </dl>
    </div>
  )
}

function ProjectText({ icon, title, text, emptyLabel }: { icon: IconSvgElement; title: string; text: string; emptyLabel: string }) {
  return (
    <SectionCard icon={icon} title={title}>
      <p className={`max-w-prose text-sm wrap-break-word whitespace-pre-line ${text ? "text-foreground" : "text-muted-foreground"}`}>
        {text || emptyLabel}
      </p>
    </SectionCard>
  )
}

export function ProjectDetailPage({
  project, locale, seesAllTasks,
}: {
  project: ProjectDetail
  locale?: string
  seesAllTasks: boolean
}) {
  const t = getDictionary(locale).projectDetail
  const f = t.fields
  const [doneById, setDoneById] = useState<Record<string, boolean>>({})
  const total = project.tasks.length
  const tasks = project.tasks.map((task) => ({ ...task, done: doneById[task.id] ?? task.done }))
  const done = tasks.filter((task) => task.done).length
  const percent = total === 0 ? 0 : (done / total) * 100
  const circulation = project.circulation?.toLocaleString("de-DE") ?? ""
  const date = (value: string | null) => (value ? formatDate(value, locale) : "")

  return (
    <div className="flex flex-col gap-6">
      <DetailHeader
        customer={project.name}
        overviewHref={localizedPath("/projects", locale)}
        texts={{ title: t.back, detail: { breadcrumbLabel: t.breadcrumbLabel } }}
      />
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {project.customer && (
              <a
                href={getCustomerContactHref(project.customer.id, locale)}
                aria-label={`${t.toCustomer}: ${project.customer.name}`}
                className="group mb-3 flex items-center gap-1.5 rounded-md text-sm font-semibold text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <HugeiconsIcon icon={Building03Icon} className="size-4 shrink-0 text-due-today" strokeWidth={2} aria-hidden />
                <span className="truncate underline-offset-4 group-hover:underline">{project.customer.name}</span>
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
              </a>
            )}
            <h1 className="text-2xl wrap-break-word text-foreground">{project.name}</h1>
            {project.projectNumber && (
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">{project.projectNumber}</p>
            )}
          </div>
          <Badge className={`shrink-0 gap-1.5 ${STATUS_CLASSNAME[project.status]}`}>
            <span className="size-1.5 rounded-full bg-current" aria-hidden />
            {STATUS_LABEL[project.status]}
          </Badge>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 lg:grid-cols-4">
          <Kpi
            icon={CheckmarkCircle02Icon}
            label={seesAllTasks ? t.tasks : t.myTasks}
            value={total === 0 ? "" : fillTemplate(t.tasksDone, { done, total, percent: Math.round(percent) })}
          />
          <Kpi icon={Calendar03Icon} label={f.palDate} value={date(project.palDate)} />
          <Kpi icon={PrinterIcon} label={f.circulation} value={circulation && fillTemplate(t.pieces, { count: circulation })} />
          <Kpi icon={File01Icon} label={f.mediaType} value={project.mediaType} />
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <ProjectText icon={Note01Icon} title={t.description} text={project.description} emptyLabel={t.noDescription} />
          <ProjectTasksCard
            tasks={tasks}
            title={seesAllTasks ? t.tasks : t.myTasks}
            emptyLabel={t.noTasks}
            locale={locale}
            onDoneChange={(id, value) => setDoneById((current) => ({ ...current, [id]: value }))}
          />
          <DocumentsCard projectId={project.id} documents={project.documents} t={t.documents} locale={locale} />
          <NotesCard projectId={project.id} notes={project.internalNotes} t={t} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <ScheduleCard project={project} t={t} locale={locale} />
          <ProductionCard
            title={t.production}
            specs={[
              [f.category, project.category],
              [f.mediaType, project.mediaType],
              [f.variant, project.variant],
              [f.deliveryType, project.deliveryType],
            ]}
            printingCompany={[f.printingCompany, project.printingCompany]}
          />
          <ContactsCard
            title={t.contacts}
            emptyLabel={t.noContact}
            writeLabel={t.write}
            contacts={[
              {
                role: t.roles.assigned,
                name: project.assignedContact,
                email: project.assignedContactEmail,
                avatarUrl: project.assignedContactAvatarId ? getProfileAvatarUrl(project.assignedContactAvatarId) : undefined,
              },
              { role: t.roles.customer, name: project.customerContact, email: project.customerContactEmail },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
