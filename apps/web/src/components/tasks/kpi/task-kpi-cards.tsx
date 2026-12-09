import {
  AlertCircleIcon,
  Calendar01FreeIcons,
  Clock01Icon,
  HourglassIcon,
} from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

import { ProjectStatCard } from "@/components/dashboard/project-stats/project-stat-card"
import type { Dictionary } from "@/i18n"
import type { TaskGroupKey } from "@/lib/tracked-tasks"
import type { TaskRow } from "@/models/task"
import type { ProjectStatTone } from "@/models/project-stat"

const NEUTRAL: ProjectStatTone = "muted"

/** Nur „Überfällig“ ist hervorgehoben, die übrigen Karten sind grau. */
const KPI: Record<
  TaskGroupKey,
  { icon: IconSvgElement; tone: ProjectStatTone }
> = {
  overdue: { icon: AlertCircleIcon as IconSvgElement, tone: "error" },
  today: { icon: Clock01Icon as IconSvgElement, tone: NEUTRAL },
  thisWeek: { icon: Calendar01FreeIcons as IconSvgElement, tone: NEUTRAL },
  later: { icon: HourglassIcon as IconSvgElement, tone: NEUTRAL },
}

/** Aufgaben je Fälligkeits-Gruppe, gleiche Karten wie im Dashboard. */
export function TaskKpiCards({
  groups,
  order,
  dict,
}: {
  groups: { key: TaskGroupKey; tasks: TaskRow[] }[]
  order: TaskGroupKey[]
  dict: Dictionary["tasksPage"]
}) {
  return (
    <div className="@container">
      <div className="grid grid-cols-2 gap-3 @5xl:grid-cols-4 @5xl:gap-4">
        {order.map((key) => (
          <ProjectStatCard
            key={key}
            label={dict.groups[key]}
            value={groups.find((group) => group.key === key)?.tasks.length ?? 0}
            unit={dict.filter.count}
            {...KPI[key]}
          />
        ))}
      </div>
    </div>
  )
}
