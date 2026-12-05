// documents.validation.test.ts
import { describe, expect, it } from "vitest"
import { MAX_DOCUMENT_BYTES, validateDocument } from "./documents.validation"

describe("validateDocument", () => {
  it("accepts allowed types regardless of case", () => {
    expect(validateDocument({ name: "A.PDF", size: 1 })).toBeNull()
  })
  it("rejects other types, missing extension and empty files", () => {
    expect(validateDocument({ name: "a.exe", size: 1 })).toBe("type")
    expect(validateDocument({ name: "pdf", size: 1 })).toBe("type")
    expect(validateDocument({ name: "a.pdf", size: 0 })).toBe("size")
  })
  it("enforces 50 MB", () => {
    expect(validateDocument({ name: "a.zip", size: MAX_DOCUMENT_BYTES })).toBeNull()
    expect(validateDocument({ name: "a.zip", size: MAX_DOCUMENT_BYTES + 1 })).toBe("size")
  })
})
