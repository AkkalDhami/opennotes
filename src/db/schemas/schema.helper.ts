import { timestamp, customType } from "drizzle-orm/pg-core"

export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
}

/**
 * Minimal custom type for the trigger-maintained `notes.search_vector` column.
 * Drizzle only reads this value; `notes_search_vector_trg` populates it on
 * insert and whenever searchable note metadata changes.
 *
 * Install or rebuild the database objects with `npm run db:search`. Without the
 * trigger, newly written rows would keep a NULL vector and full-text search
 * would silently miss them.
 */
export const tsvector = customType<{ data: string; driverData: string }>({
  dataType() {
    return "tsvector"
  },
})
