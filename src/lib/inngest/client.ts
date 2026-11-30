import { Inngest } from "inngest"

export const inngest = new Inngest({
  id: "notes-app",
  eventKey: process.env.INNGEST_EVENT_KEY || "local",
})
