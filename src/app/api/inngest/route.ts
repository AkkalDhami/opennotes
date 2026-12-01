import { serve } from "inngest/next"
import { inngest } from "@/lib/inngest/client"
import { processPdf } from "@/lib/inngest/pdf-processing"

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processPdf],
  streaming: true,
})
