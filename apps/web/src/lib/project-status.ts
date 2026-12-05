import type { ProjectStatus } from "@/models/project"

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  created: "Erstellt",
  active: "Aktiv",
  paused: "Pausiert",
  completed: "Beendet",
}

export const STATUS_CLASSNAME: Record<ProjectStatus, string> = {
  created: "bg-status-paused-tint text-status-paused",
  active: "bg-status-active-tint text-status-active",
  paused: "bg-status-paused-tint text-status-paused",
  completed: "bg-status-completed-tint text-status-completed",
}
