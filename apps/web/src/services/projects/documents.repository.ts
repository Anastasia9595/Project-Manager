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
