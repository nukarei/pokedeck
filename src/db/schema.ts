import {
  pgTable,
  text,
  timestamp,
  uuid,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";
import { integer, primaryKey } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id")
  .primaryKey()
  .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
});

export const articleCategory = pgEnum("article_category", [
  "deck_intro",
  "tournament",
  "deck_advice",
  "card_analysis",
  "deck_update",
]);

export const articleStatus = pgEnum("article_status", [
  "draft",
  "published",
  "private",
]);

export const articles = pgTable("articles", {
  id: uuid("id").defaultRandom().primaryKey(),

  userId: text("userId")
    .notNull()
    .references(() => users.id),

  title: text("title"),
  category: articleCategory("category"),
  deckName: text("deckName"),
  deckCode: text("deckCode"),


  content: jsonb("content")
  .$type<Record<string, string>>()
  .default({})
  .notNull(),

  status: articleStatus("status").default("draft").notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3 }).defaultNow().notNull(),
  publishedAt: timestamp("publishedAt"),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),

    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [
        account.provider,
        account.providerAccountId,
      ],
    }),
  ]
);

export const sessions = pgTable("sessions", {
  sessionToken: text("sessionToken").primaryKey(),

  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  expires: timestamp("expires", { mode: "date" }).notNull(),
});