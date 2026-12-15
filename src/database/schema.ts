import { sql } from "drizzle-orm";
import { primaryKey, snakeCase, text, uuid } from "drizzle-orm/pg-core";
import { dateTime } from "./type.js";
export { dateTime } from "./type.js";

export const users = snakeCase.table("users", {
  id: uuid()
    .primaryKey()
    .default(sql`uuidv7()`),

  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  firstName: text().notNull(),
  lastName: text().notNull(),
  middleName: text(),

  createdAt: dateTime()
    .notNull()
    .default(sql`now()`),
  updatedAt: dateTime()
    .notNull()
    .default(sql`now()`)
    .$onUpdate(() => sql`now()`),
});

export const sessions = snakeCase.table("sessions", {
  familyId: uuid()
    .primaryKey()
    .default(sql`uuidv7()`),

  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  refreshJti: uuid()
    .notNull()
    .unique()
    .default(sql`uuidv7()`),

  expiresAt: dateTime().notNull(),
  absoluteExpiresAt: dateTime().notNull(),

  createdAt: dateTime()
    .notNull()
    .default(sql`now()`),
  updatedAt: dateTime()
    .notNull()
    .default(sql`now()`)
    .$onUpdate(() => sql`now()`),
});

export const petitions = snakeCase.table("petitions", {
  id: uuid()
    .primaryKey()
    .default(sql`uuidv7()`),

  title: text().notNull(),
  description: text().notNull(),

  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  createdAt: dateTime()
    .notNull()
    .default(sql`now()`),
  updatedAt: dateTime()
    .notNull()
    .default(sql`now()`)
    .$onUpdate(() => sql`now()`),
});

export const votes = snakeCase.table(
  "votes",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    petitionId: uuid()
      .notNull()
      .references(() => petitions.id, { onDelete: "cascade" }),
    createdAt: dateTime()
      .notNull()
      .default(sql`now()`),
  },
  (table) => [primaryKey({ columns: [table.userId, table.petitionId] })],
);
