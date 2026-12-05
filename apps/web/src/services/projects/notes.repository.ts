import { readItem, updateItem } from "@directus/sdk"

import { createUserClient } from "@/services/directus/client"

export async function readNotes(accessToken: string, projectId: string): Promise<string> {
  const client = await createUserClient(accessToken)
  const row = (await client.request(readItem("printing_lines", projectId, { fields: ["internal_notes"] }))) as {
    internal_notes: string | null
  }
  return row.internal_notes ?? ""
}

export async function saveNotes(accessToken: string, projectId: string, notes: string): Promise<void> {
  const client = await createUserClient(accessToken)
  await client.request(updateItem("printing_lines", projectId, { internal_notes: notes || null }, { fields: ["id"] }))
}
