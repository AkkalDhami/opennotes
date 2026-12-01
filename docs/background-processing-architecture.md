# Architecture Documentation

## Overview

This document describes the background PDF processing architecture for the notes platform using Inngest.

## System Components

### 1. Upload Flow (API: `POST /api/notes`)

```
User submits form
       ↓
Validate metadata
       ↓
Fast PDF validation (signature + SHA-256 + page estimate)
       ↓
Check duplicate (SHA-256)
       ↓
Upload to ImageKit (object storage)
       ↓
Create Note record (status: PENDING_REVIEW, processingStatus: PROCESSING, pageCount: estimated)
       ↓
Send Inngest event: "pdf/process"
       ↓
Return immediately with noteId (< 1s target)
```

### 2. Two-Tier PDF Validation

| Tier             | Location                                     | Purpose                                                              | Tools                        |
| ---------------- | -------------------------------------------- | -------------------------------------------------------------------- | ---------------------------- |
| **Fast (sync)**  | `POST /api/notes` → `createNoteFromFormData` | Quick rejection of invalid files, duplicate detection, page estimate | Native Buffer, regex, crypto |
| **Full (async)** | Inngest `pdf/process`                        | Accurate page count, encryption detection, structural validation     | `pdf-lib`                    |

**Fast validation** (`validateUploadedPdfFast` in `src/lib/pdf-validation.ts`):

- Checks PDF signature (`%PDF-`)
- Calculates SHA-256 for duplicate detection
- Estimates page count via `/Page` regex on first 50KB
- No `pdf-lib` dependency in hot path

**Full validation** (`validateUploadedPdfFull` in `src/lib/pdf-validation.ts`):

- Parses complete PDF with `pdf-lib`
- Exact page count
- Detects encryption, corruption, zero pages
- Runs in background, updates `pageCount` and `processingStatus`

### 3. Background Processing (Inngest Function)

```
Inngest receives "pdf/process" event
       ↓
Step 1: Download PDF from ImageKit
       ↓
Step 2: Full PDF validation (pdf-lib) → accurate page count
       ↓
Step 3: Update Note: pageCount, processingStatus: READY
       ↓
On validation failure: processingStatus: FAILED
       ↓
On retry exhaustion (3 attempts): processingStatus: FAILED
```

### 4. Frontend Polling

```
After submission → usePdfProcessing hook
       ↓
Poll `/api/notes/[id]/processing-status` every 3s
       ↓
Show processing UI card (with estimated page count)
       ↓
Stop polling when status !== PROCESSING
       ↓
If FAILED: show error, allow retry
```

### 5. Abandoned Upload Handling

- **User leaves after file select, before submit**: No DB record, no storage object (file only in memory)
- **User leaves after submit, before processing**: Note exists with `processingStatus: PROCESSING`, Inngest will still process
- **User leaves during processing**: Inngest completes independently, note becomes `READY`
- **Validation fails in background**: `processingStatus: FAILED`, user can retry upload
- **Cleanup**: Inngest handles retries automatically (3 attempts with exponential backoff)

## Inngest Configuration

```typescript
// src/lib/inngest/client.ts
export const inngest = new Inngest({
  id: "notes-app",
  eventKey: process.env.INNGEST_EVENT_KEY,
})
```

```typescript
// src/lib/inngest/pdf-processing.ts
export const processPdf = inngest.createFunction(
  {
    id: "pdf-processing",
    retries: 3,
    triggers: [{ event: "pdf/process" }],
  },
  async ({ event, step }) => {
    // Durable execution with step.run()
  }
)
```

```typescript
// In create-note.ts - after DB insert
await inngest.send({
  name: "pdf/process",
  data: { noteId: row.id, fileKey: uploaded.fileId },
})
```

## API Endpoints

| Endpoint                            | Method       | Purpose                         |
| ----------------------------------- | ------------ | ------------------------------- |
| `/api/notes`                        | POST         | Upload note, send Inngest event |
| `/api/notes/[id]/processing-status` | GET          | Poll processing status          |
| `/api/inngest`                      | GET/POST/PUT | Inngest webhook endpoint        |

## Environment Variables

```env
INNGEST_EVENT_KEY=your_key_from_inngest_dashboard
```

## Vercel Deployment

1. Create account at [inngest.com](https://inngest.com)
2. Add project → copy `INNGEST_EVENT_KEY`
3. Vercel: Settings → Environment Variables → add `INNGEST_EVENT_KEY`
4. Deploy — Inngest auto-detects `/api/inngest` endpoint
5. Functions run serverless, no separate worker needed

## Removing the Feature

To disable background processing:

1. Remove `inngest.send()` call in `create-note.ts`
2. Set `processingStatus: "READY"` directly in DB insert
3. Delete `src/lib/inngest/` folder
4. Remove `usePdfProcessing` hook and processing UI card
5. Uninstall `inngest`

## Performance Notes

- **Target API response**: < 1 second (was 4-9s)
- **Fast path avoids**: `pdf-lib` parsing (1-3s savings), full buffer operations
- **SHA-256** still computed in fast path for duplicate detection
- **Page count** is estimated in fast path (regex on `/Page`), corrected in background
- **Encrypted/corrupted PDFs** caught in background, marked `FAILED`, user notified via UI
