import { PDFDocument } from "pdf-lib"
import { describe, expect, it } from "vitest"

import { validateUploadedPdf } from "@/lib/pdf-validation"

describe("validateUploadedPdf", () => {
  it("returns the exact page count for pages beyond the inspected PDF prefix", async () => {
    const pdf = await PDFDocument.create()
    for (let page = 0; page < 600; page += 1) {
      pdf.addPage()
    }

    const file = new globalThis.File(
      [new Uint8Array(await pdf.save())],
      "many-pages.pdf",
      { type: "application/pdf" }
    )
    const result = await validateUploadedPdf(file)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.pageCount).toBe(600)
    }
  })
})
