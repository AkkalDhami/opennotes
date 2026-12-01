import { inngest } from "./client"
import { db, notes } from "@/db"
import { eq } from "drizzle-orm"
import { downloadFromStorage } from "@/services/imagekit.service"
import { validateUploadedPdfFull } from "@/lib/pdf-validation"

export const processPdf = inngest.createFunction(
  {
    id: "pdf-processing",
    retries: 3,
    triggers: [{ event: "pdf/process" }],
  },
  async ({ event, step }) => {
    const { noteId, fileKey } = event.data as {
      noteId: string
      fileKey: string
    }

    const pdfBufferData = await step.run("download", async () =>
      downloadFromStorage(fileKey)
    )

    // step.run serializes Buffer, convert back
    let pdfBuffer: Buffer
    if (
      typeof pdfBufferData === "object" &&
      pdfBufferData !== null &&
      "type" in pdfBufferData &&
      pdfBufferData.type === "Buffer" &&
      "data" in pdfBufferData
    ) {
      pdfBuffer = Buffer.from(pdfBufferData.data)
    } else if (pdfBufferData instanceof Uint8Array) {
      pdfBuffer = Buffer.from(pdfBufferData)
    } else if (pdfBufferData instanceof ArrayBuffer) {
      pdfBuffer = Buffer.from(pdfBufferData)
    } else {
      throw new Error("Invalid pdf buffer format")
    }

    // Full PDF validation with pdf-lib (accurate page count, encryption check)
    const validation = await step.run("validate-full", async () =>
      validateUploadedPdfFull(pdfBuffer)
    )

    if (!validation.success) {
      // Mark note as failed
      await step.run("update-db-failed", async () =>
        db
          .update(notes)
          .set({ processingStatus: "FAILED" })
          .where(eq(notes.id, noteId))
      )
      throw new Error(`PDF validation failed: ${validation.error.message}`)
    }

    await step.run("update-db", async () =>
      db
        .update(notes)
        .set({
          pageCount: validation.data.pageCount,
          processingStatus: "READY",
        })
        .where(eq(notes.id, noteId))
    )

    return { success: true, pageCount: validation.data.pageCount }
  }
)
