import { localizedPath } from "@/utils/localized-path"

export const getProjectHref = (id: string, locale?: string) => localizedPath(`/projects/${id}`, locale)
export const getTaskHref = (id: string, locale?: string) => localizedPath(`/tasks/${id}`, locale)
