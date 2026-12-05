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
// E-Mail und Profilbild nur von Kollegen und Admins (Kontaktkarte der Projektseite), nicht von Kunden-Logins.
const emailGranted = existing.some(
  (p) => p.collection === "directus_users" && p.action === "read" && p.fields?.includes("email"),
)
if (!emailGranted)
  await grant("directus_users", "read", ["id", "email", "avatar"], {
    role: { name: { _in: ["Administrator", "Agentur Mitarbeiter"] } },
  })
for (const c of ["media_types", "media_variants", "media_categories", "printing_companies", "tenant_users"])
  if (!has(c, "read")) await grant(c, "read")
