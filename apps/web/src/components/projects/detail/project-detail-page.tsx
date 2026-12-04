import { Badge } from "@workspace/ui/components/badge"
import { buttonVariants } from "@workspace/ui/lib/button-variants"

import { STATUS_CLASSNAME, STATUS_LABEL } from "@/lib/project-status"
import { getDictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import type { ProjectDetail } from "@/services/projects/project-detail.types"
import { formatDate } from "@/utils/format-date"
import { localizedPath } from "@/utils/localized-path"

import { DocumentsCard } from "./documents-card"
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
      <DocumentsCard projectId={project.id} documents={project.documents} t={t.documents} locale={locale} />
    </div>
  )
}
