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
