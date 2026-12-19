import { relations } from "drizzle-orm";
import {
  blob,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

const now = () => new Date();

export const users = sqliteTable("User", {
  id: integer().primaryKey({ autoIncrement: true }),
  firstName: text().notNull(),
  lastName: text().notNull(),
  password: text().notNull(),
  email: text().notNull().unique(),
  verificationCode: text().unique(),
  isVerified: integer({ mode: "boolean" }).notNull().default(false),
  currentChallenge: text().unique(),
  otp_enabled: integer({ mode: "boolean" }).notNull().default(false),
  otp_verified: integer({ mode: "boolean" }).notNull().default(false),
  otp_hex: text(),
  otp_auth_url: text(),
});

export const forgetPasswords = sqliteTable("ForgetPassword", {
  id: integer().primaryKey({ autoIncrement: true }),
  verificationCode: text().notNull(),
  email: text().notNull(),
  isVerified: integer({ mode: "boolean" }).notNull().default(false),
  createdAt: integer({ mode: "timestamp_ms" }).notNull().$defaultFn(now),
});

export const authenticators = sqliteTable("Authenticator", {
  id: text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: integer()
    .notNull()
    .references(() => users.id),
  name: text(),
  credentialID: text().notNull().unique(),
  credentialPublicKey: blob({ mode: "buffer" }).notNull(),
  counter: integer().notNull(),
  createdAt: integer({ mode: "timestamp_ms" }).notNull().$defaultFn(now),
  lastUsedAt: integer({ mode: "timestamp_ms" }),
  credentialDeviceType: text().notNull(),
  credentialBackedUp: integer({ mode: "boolean" }).notNull(),
  transports: text(),
});

export const usersRelations = relations(users, ({ many }) => ({
  authenticators: many(authenticators),
}));

export const authenticatorsRelations = relations(authenticators, ({ one }) => ({
  user: one(users, {
    fields: [authenticators.userId],
    references: [users.id],
  }),
}));

export type Authenticator = typeof authenticators.$inferSelect;
