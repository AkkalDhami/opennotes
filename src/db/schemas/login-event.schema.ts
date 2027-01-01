import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { users } from "./user.schema"

export const loginEvents = pgTable(
  "login_events",
  {
    id: uuid().defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: varchar("provider", { length: 32 }).notNull(),
    device: varchar("device", { length: 100 }).notNull(),
    deviceDetail: varchar("device_detail", { length: 200 }).notNull(),
    location: text("location"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("login_events_user_created_idx").on(table.userId, table.createdAt),
    index("login_events_created_idx").on(table.createdAt),
  ]
)

export type LoginEvent = typeof loginEvents.$inferSelect
