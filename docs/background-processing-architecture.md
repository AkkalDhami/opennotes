# Background PDF Processing Architecture

## Overview

PDF bytes are uploaded directly from the browser to ImageKit. The Next.js
application verifies and records the uploaded file, then Inngest performs the
more expensive structural PDF validation asynchronously.

The flow has two separate jobs:

1. **Create the contribution reliably**: validate the upload and metadata,
   enforce storage limits, save the note, and enqueue its processing event.
2. **Process the PDF independently**: determine the exact page count and mark
   the note as ready or failed.

## Why Inngest?

Full PDF parsing can take longer and use more memory than should be spent in a
user-facing request, especially on serverless deployments. Inngest provides:

- **Background execution** so the request does not parse the entire PDF.
- **Retries** for temporary storage, network, or database failures.
- **Durable steps** so completed work, such as downloading a PDF, does not need
  to be repeated unnecessarily on a retry.
- **Independent worker execution and visibility** into processing runs and
  failures.

Inngest is used for the expensive full-PDF processing stage, not as file
storage. ImageKit stores the PDF; PostgreSQL stores the note and processing
state.

## Contribution and Upload Flow

```text
Contributor selects a PDF and submits the form
       ↓
POST /api/notes/upload-auth
       ↓
Server authenticates the contributor and returns short-lived ImageKit upload
credentials, a safe filename, and a per-contributor folder
       ↓
Browser uploads the PDF directly to ImageKit
       ↓
Browser sends fileId and note metadata to POST /api/notes
       ↓
Server verifies ownership, MIME type, size, PDF signature, and metadata
       ↓
Server downloads the PDF from ImageKit to calculate its SHA-256 hash,
estimate pages, and check for duplicates
       ↓
Database transaction enforces storage limits and inserts the note
       ↓
Inngest accepts the "pdf/process" event within that transaction
       ↓
Transaction commits; API returns the created note
```

The browser-to-ImageKit upload avoids sending a large PDF through the Next.js
API route, which would exceed Vercel's request-body limit. The ImageKit private
key remains server-side; only the public key and short-lived signed upload
parameters are returned to the browser.

New note files are stored under:

```text
/notes/{username}-{userId}/
```

The username makes the folder readable, while the stable user ID suffix keeps
ownership checks working if the contributor changes their username.

### Creation failure and cleanup

The note insert and Inngest event send are inside a PostgreSQL transaction. If
the event cannot be accepted, the transaction is rolled back and the server
attempts to delete the already-uploaded ImageKit file. The same compensating
cleanup runs if later validation or note creation fails.

ImageKit, PostgreSQL, and Inngest do not share a distributed transaction, so
this is not perfectly atomic. ImageKit deletion is best-effort; cleanup errors
are logged. Also, if the browser disappears after ImageKit accepts a file but
before `/api/notes` receives its file ID, no server-side cleanup can run. A
periodic orphan-file cleanup is a possible hardening step.

## Two-Tier PDF Validation

| Tier               | Location                                     | Purpose                                                                                            |
| ------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Fast (synchronous) | `POST /api/notes` → `createNoteFromFormData` | Check the actual PDF signature, calculate SHA-256 for duplicate detection, and estimate page count |
| Full (background)  | Inngest `pdf/process`                        | Parse the full PDF, determine the exact page count, and detect invalid or encrypted documents      |

Fast validation runs after the server downloads the PDF from ImageKit. It avoids
`pdf-lib` parsing in the request, but the download and hashing still take time;
the endpoint is not guaranteed to return in under one second.

Full validation uses `pdf-lib` in the Inngest function. On success, the worker
updates `pageCount` and sets `processingStatus` to `READY`. A validation failure
sets it to `FAILED`. The function is configured for three retries. Transient
execution failures are retried; the current function does not have a final
failure hook to mark the note `FAILED` after all retries are exhausted, so that
case may require operational recovery.

## Background Processing

```text
Inngest receives "pdf/process"
       ↓
Step 1: Download PDF and fully validate it in memory
       ↓
Return only validation status and small metadata from the step
       ↓
Step 2: On success, update pageCount and set processingStatus = READY
       ↓
On validation failure, set processingStatus = FAILED
       ↓
Retry transient execution failures up to three times
```

The event contains the note ID and ImageKit file ID. The worker does not receive
the PDF in the event payload. The PDF buffer stays inside the
`download-and-validate` step and is never returned as a step result: Inngest
checkpoints step outputs, and a PDF buffer can exceed its step-output limit.

## Frontend Processing Status

The UI polls `/api/notes/[id]/processing-status` every three seconds while the
note is processing. It displays the estimated page count first, then the exact
count after processing. A failed validation is shown as a failed processing
state.

## Inngest Configuration

The client is configured in `src/lib/inngest/client.ts`; the worker is in
`src/lib/inngest/pdf-processing.ts`.

The worker uses Inngest `step.run()` for PDF processing and database updates.
The processing step returns only validation status and metadata such as page
count; the database update is a separate step. This keeps checkpoints small
while allowing Inngest to retry completed work.

## API Endpoints

| Endpoint                            | Method       | Purpose                                                                                |
| ----------------------------------- | ------------ | -------------------------------------------------------------------------------------- |
| `/api/notes/upload-auth`            | POST         | Authenticate the contributor and issue short-lived ImageKit upload credentials         |
| `/api/notes`                        | POST         | Verify the stored file, validate metadata, insert the note, and enqueue PDF processing |
| `/api/notes/[id]/processing-status` | GET          | Return the note's processing state                                                     |
| `/api/inngest`                      | GET/POST/PUT | Inngest function registration and event execution endpoint                             |

## Environment Variables

```env
IMAGEKIT_PRIVATE_KEY=...
IMAGEKIT_PUBLIC_KEY=...
INNGEST_EVENT_KEY=...
INNGEST_DEV=1
```

`IMAGEKIT_PRIVATE_KEY` must remain server-side. `IMAGEKIT_PUBLIC_KEY` is safe to
send to the browser and is required for direct uploads. `INNGEST_DEV=1` selects
the local Inngest dev server; omit it in production.

## Local Development

Run the app and Inngest dev server in separate terminals:

```bash
npm run dev
npm run dev:inngest
```

With `INNGEST_DEV=1`, the Inngest SDK sends events to `localhost:8288`. If the
dev server is not running, the event send fails, the database transaction
rolls back, and the server attempts to remove the uploaded ImageKit object.

## Vercel Deployment

1. Configure the ImageKit private key and public key in Vercel environment
   variables.
2. Configure `INNGEST_EVENT_KEY` for the Inngest Cloud environment.
3. Do not set `INNGEST_DEV=1` in production.
4. Deploy the application and register the `/api/inngest` endpoint with Inngest.

The PDF itself is uploaded directly to ImageKit, so it does not consume the
Vercel function request-body limit. The smaller metadata request still goes
through `/api/notes`.

## Consistency Considerations

The current implementation intentionally fails note creation when Inngest
cannot accept the event. Sending the event within the database transaction
allows the note insert to roll back on send failure, followed by ImageKit
cleanup.

This cannot guarantee atomicity across the database, ImageKit, and Inngest. A
transactional outbox would make event delivery more reliable by committing the
note and a pending event record together, then retrying delivery separately.
That design would favor eventual processing over failing the initial note
creation whenever Inngest is temporarily unavailable.

## Removing Background Processing

To remove Inngest, first replace full PDF processing with another reliable
mechanism or perform it synchronously. Then remove the event send, the Inngest
function and route, the processing-status polling UI, the Inngest configuration,
and the dependency.
