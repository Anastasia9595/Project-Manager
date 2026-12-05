import {
  ArrowRight01Icon,
  Building03Icon,
  Calendar03Icon,
  Note01Icon,
  PrinterIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Badge } from "@workspace/ui/components/badge"
import { buttonVariants } from "@workspace/ui/lib/button-variants"

import { STATUS_CLASSNAME, STATUS_LABEL } from "@/lib/project-status"
import { DetailHeader } from "@/components/customer-contacts/detail/detail-header"
import { Card } from "@/components/shared/card"
import { getDictionary } from "@/i18n"
import { getCustomerContactHref } from "@/lib/customer-contacts"
import type { ProjectDetail } from "@/services/projects/project-detail.types"
import { formatDate } from "@/utils/format-date"
import { localizedPath } from "@/utils/localized-path"

import { DocumentsCard } from "./documents-card"
import { FieldCard } from "./field-card"
import { ProjectTasksCard } from "./project-tasks-card"
import { TextCard } from "./text-card"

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
      <DetailHeader
        customer={project.name}
        overviewHref={localizedPath("/projects", locale)}
        texts={{ title: t.back, detail: { breadcrumbLabel: t.breadcrumbLabel } }}
      />
      <Card className="flex flex-wrap items-center gap-4 p-6">
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-2xl font-bold wrap-break-word text-foreground">{project.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{project.projectNumber || "–"}</p>
        </div>
        <Badge className={STATUS_CLASSNAME[project.status]}>{STATUS_LABEL[project.status]}</Badge>
        {project.customer && (
          <a
            href={getCustomerContactHref(project.customer.id, locale)}
            aria-label={`${t.toCustomer}: ${project.customer.name}`}
            className={buttonVariants({ variant: "outline", className: "max-w-full" })}
          >
            <HugeiconsIcon icon={Building03Icon} strokeWidth={2} aria-hidden />
            <span className="truncate">{project.customer.name}</span>
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden />
          </a>
        )}
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <ProjectTasksCard
            tasks={project.tasks}
            title={seesAllTasks ? t.tasks : t.myTasks}
            emptyLabel={t.noTasks}
            doneLabel={t.done}
            locale={locale}
          />
          <DocumentsCard projectId={project.id} documents={project.documents} t={t.documents} locale={locale} />
          <TextCard icon={Note01Icon} title={t.texts} texts={[
            [t.description, project.description],
            [t.internalNotes, project.internalNotes],
          ]} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <FieldCard icon={Calendar03Icon} title={t.schedule} fields={[
            [f.palDate, date(project.palDate)],
            [f.dataHandover, date(project.dataHandoverDate)],
            [f.delivery, date(project.deliveryDate)],
            [f.distribution, date(project.distributionDate)],
            [f.validUntil, date(project.validUntil)],
          ]} />
          <FieldCard icon={PrinterIcon} title={t.production} fields={[
            [f.mediaType, project.mediaType],
            [f.variant, project.variant],
            [f.category, project.category],
            [f.printingCompany, project.printingCompany],
            [f.circulation, project.circulation?.toLocaleString("de-DE") ?? ""],
            [f.deliveryType, project.deliveryType],
          ]} />
          <FieldCard icon={UserMultiple02Icon} title={t.contacts} fields={[
            [f.assignedContact, project.assignedContact],
            [f.customerContact, project.customerContact],
          ]} />
        </div>
      </div>
    </div>
  )
}
