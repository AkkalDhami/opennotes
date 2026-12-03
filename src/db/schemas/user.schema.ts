import {
  pgTable,
  pgEnum,
  varchar,
  uniqueIndex,
  uuid,
  boolean,
  text,
  index,
} from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { timestamps } from "./schema.helper"

export const userRoleEnum = pgEnum("user_role", ["USER", "MODERATOR", "ADMIN"])

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    name: varchar("name").notNull(),
    role: userRoleEnum("role").notNull().default("USER"),
    username: varchar("username").notNull(),
    // bio: text("bio"),
    avatarUrl: text("avatar_url"),
    avatarId: varchar("avatar_id"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("users_email_idx").on(t.email),
    uniqueIndex("users_username_idx").on(t.username),
    index("users_name_trgm_idx").using(
      "gin",
      sql`notes_normalize_search_text(${t.name}) gin_trgm_ops`
    ),
    index("users_username_trgm_idx").using(
      "gin",
      sql`notes_normalize_search_text(${t.username}) gin_trgm_ops`
    ),
  ]
)

export type UserType = typeof users.$inferSelect
