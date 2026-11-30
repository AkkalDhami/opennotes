import { inngest } from "./client"
import { db, notes } from "@/db"
import { eq } from "drizzle-orm"
import { downloadFromStorage } from "@/services/imagekit.service"
import { PDFDocument } from "pdf-lib"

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

    const pageCount = await step.run("parse", async () => {
      const pdfDoc = await PDFDocument.load(pdfBuffer)
      return pdfDoc.getPageCount()
    })

    await step.run("update-db", async () =>
      db
        .update(notes)
        .set({ pageCount, processingStatus: "READY" })
        .where(eq(notes.id, noteId))
    )

    return { success: true, pageCount }
  }
)
