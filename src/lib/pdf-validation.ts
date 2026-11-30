import { PDFDocument } from "pdf-lib"

import {
  ALLOWED_NOTE_FILE_MIME_TYPES,
  MAX_NOTE_FILE_SIZE,
} from "@/constants/notes.constants"

export interface ServerFileValidationError {
  code:
    | "MISSING_FILE"
    | "INVALID_TYPE"
    | "TOO_LARGE"
    | "EMPTY_FILE"
    | "BAD_FILENAME"
    | "INVALID_SIGNATURE"
    | "INVALID_PDF"
    | "PDF_ENCRYPTED"
    | "PDF_TOO_MANY_PAGES"
    | "PDF_VALIDATION_FAILED"

  message: string
}

export interface ValidatedPdf {
  buffer: Buffer
  size: number
  sha256: string
  pageCount: number
}

export type PdfValidationResult =
  | {
      success: true
      data: ValidatedPdf
    }
  | {
      success: false
      error: ServerFileValidationError
    }

const SAFE_FILENAME_PATTERN = /^[\w,\s.-]{1,200}\.pdf$/i

const PDF_SIGNATURE = "%PDF-"

const MAX_PDF_PAGES = 1000

const validatePdfBasic = (
  file: File | null | undefined
): ServerFileValidationError | null => {
  if (!file) {
    return {
      code: "MISSING_FILE",
      message: "Please upload a valid PDF file.",
    }
  }

  if (file.size <= 0) {
    return {
      code: "EMPTY_FILE",
      message: "The uploaded file is empty.",
    }
  }

  if (file.size > MAX_NOTE_FILE_SIZE) {
    return {
      code: "TOO_LARGE",
      message: "File size must be less than 10 MB.",
    }
  }

  if (
    !(ALLOWED_NOTE_FILE_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
    return {
      code: "INVALID_TYPE",
      message: "Please upload a valid PDF file.",
    }
  }

  if (!SAFE_FILENAME_PATTERN.test(file.name)) {
    return {
      code: "BAD_FILENAME",
      message: "Please upload a valid PDF file.",
    }
  }

  return null
}

export const validateUploadedPdf = async (
  file: File | null | undefined
): Promise<
  | { success: true; data: ValidatedPdf }
  | { success: false; error: ServerFileValidationError }
> => {
  const basicError = validatePdfBasic(file)

  if (basicError) {
    return {
      success: false,
      error: basicError,
    }
  }

  try {
    // Convert the uploaded file into a Node.js Buffer.
    const buffer = Buffer.from(await file!.arrayBuffer())

    // Check the actual PDF signature.
    const signature = buffer.subarray(0, PDF_SIGNATURE.length).toString("ascii")

    if (signature !== PDF_SIGNATURE) {
      return {
        success: false,
        error: {
          code: "INVALID_SIGNATURE",
          message: "The uploaded file is not a valid PDF.",
        },
      }
    }

    // Parse the PDF structure.
    const pdf = await PDFDocument.load(buffer, {
      updateMetadata: false,
    })

    const pageCount = pdf.getPageCount()

    if (pageCount === 0) {
      return {
        success: false,
        error: {
          code: "INVALID_PDF",
          message: "The PDF does not contain any pages.",
        },
      }
    }

    if (pageCount > MAX_PDF_PAGES) {
      return {
        success: false,
        error: {
          code: "PDF_TOO_MANY_PAGES",
          message: `PDF cannot contain more than ${MAX_PDF_PAGES} pages.`,
        },
      }
    }

    // Calculate SHA-256 for file integrity and duplicate detection.
    const { createHash } = await import("node:crypto")

    const sha256 = createHash("sha256").update(buffer).digest("hex")

    return {
      success: true,
      data: {
        buffer,
        size: buffer.byteLength,
        sha256,
        pageCount,
      },
    }
  } catch {
    return {
      success: false,
      error: {
        code: "PDF_VALIDATION_FAILED",
        message:
          "We couldn't read this PDF. Please upload a valid, unencrypted PDF.",
      },
    }
  }
}
