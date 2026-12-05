import { describe, expect, it, vi } from "vitest"

import { ROLES } from "@/lib/auth/roles"

import { handleSaveNotes } from "./notes.handlers"

const P = "11111111-1111-1111-1111-111111111111"
const session = { tokens: { accessToken: "t" }, user: { role: ROLES.EMPLOYEE as string } }
const request = (body: unknown) => new Request("http://x", { method: "PUT", body: JSON.stringify(body) })
const repo = (current = "alt") => ({ readNotes: vi.fn(async () => current), saveNotes: vi.fn(async () => {}) })

describe("handleSaveNotes", () => {
  it("saves trimmed notes", async () => {
    const r = repo()
    expect((await handleSaveNotes(request({ notes: " Hallo ", previous: "alt" }), P, session, r)).status).toBe(204)
    expect(r.saveNotes).toHaveBeenCalledWith("t", P, "Hallo")
  })
  it("does not overwrite notes someone else changed", async () => {
    const r = repo("von Kollege")
    expect((await handleSaveNotes(request({ notes: "neu", previous: "alt" }), P, session, r)).status).toBe(409)
    expect(r.saveNotes).not.toHaveBeenCalled()
  })
  it("accepts a retry of an already saved note", async () => {
    expect((await handleSaveNotes(request({ notes: "neu", previous: "alt" }), P, session, repo("neu"))).status).toBe(204)
  })
  it("rejects customers, bad ids and bad bodies without saving", async () => {
    const r = repo()
    const customer = { ...session, user: { role: ROLES.CUSTOMER as string } }
    const ok = { notes: "x", previous: "alt" }
    expect((await handleSaveNotes(request(ok), P, customer, r)).status).toBe(403)
    expect((await handleSaveNotes(request(ok), "abc", session, r)).status).toBe(400)
    expect((await handleSaveNotes(request({ notes: 5, previous: "alt" }), P, session, r)).status).toBe(400)
    expect((await handleSaveNotes(request({ notes: "x" }), P, session, r)).status).toBe(400)
    expect((await handleSaveNotes(request({ notes: "x".repeat(2001), previous: "alt" }), P, session, r)).status).toBe(400)
    expect(r.saveNotes).not.toHaveBeenCalled()
  })
})
