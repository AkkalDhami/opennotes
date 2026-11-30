# Architecture Documentation

## Overview

This document describes the background PDF processing architecture for the notes platform using Inngest.

## System Components

### 1. Upload Flow (API: `POST /api/notes`)

```
User submits form
       ↓
Validate metadata + PDF file
       ↓
Check duplicate (SHA-256)
       ↓
Upload to ImageKit (object storage)
       ↓
Create Note record (status: PENDING_REVIEW, processingStatus: PROCESSING)
       ↓
Send Inngest event: "pdf/process"
       ↓
Return immediately with noteId
```

### 2. Background Processing (Inngest Function)

```
Inngest receives "pdf/process" event
       ↓
Step 1: Download PDF from ImageKit
       ↓
Step 2: Parse PDF (pdf-lib) → extract page count
       ↓
Step 3: Update Note: pageCount, processingStatus: READY
       ↓
On failure (3 retries): processingStatus: FAILED
```

### 3. Frontend Polling

```
After submission → usePdfProcessing hook
       ↓
Poll `/api/notes/[id]/processing-status` every 3s
       ↓
Show processing UI card
       ↓
Stop polling when status !== PROCESSING
```

### 4. Abandoned Upload Handling

- **User leaves after file select, before submit**: No DB record, no storage object (file only in memory)
- **User leaves after submit, before processing**: Note exists with `processingStatus: PROCESSING`, Inngest will still process
- **User leaves during processing**: Inngest completes independently, note becomes `READY`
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
