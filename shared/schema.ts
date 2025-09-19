import { pgTable, text, serial, integer, boolean, timestamp, varchar, real, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// CTF Sectors table
export const sectors = pgTable("sectors", {
  id: text("id").primaryKey(), // e.g., "S01_05"
  name: text("name").notNull(),
  flag: text("flag").notNull(),
  difficulty: varchar("difficulty", { length: 10 }).default("medium"),
  description: text("description"),
  points: integer("points").default(100),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User progress on sectors
export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  sectorId: text("sector_id").notNull().references(() => sectors.id),
  completedAt: timestamp("completed_at").defaultNow(),
  attempts: integer("attempts").default(1),
  timeToComplete: integer("time_to_complete"), // in seconds
}, (table) => ({
  uniqueUserSector: unique().on(table.userId, table.sectorId),
}));

// CTF sessions for tracking active games
export const ctfSessions = pgTable("ctf_sessions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  isActive: boolean("is_active").default(true),
  maxParticipants: integer("max_participants").default(100),
});

// Leaderboard entries
export const leaderboard = pgTable("leaderboard", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  sessionId: integer("session_id").notNull().references(() => ctfSessions.id),
  totalScore: integer("total_score").default(0),
  sectorsCompleted: integer("sectors_completed").default(0),
  totalTime: integer("total_time").default(0), // in seconds
  rank: integer("rank"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Hints sent during CTF
export const hints = pgTable("hints", {
  id: serial("id").primaryKey(),
  message: text("message").notNull(),
  sectorId: text("sector_id").references(() => sectors.id),
  sessionId: integer("session_id").references(() => ctfSessions.id),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  isAdmin: true,
});

export const insertSectorSchema = createInsertSchema(sectors);
export const insertUserProgressSchema = createInsertSchema(userProgress);
export const insertHintSchema = createInsertSchema(hints);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Sector = typeof sectors.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type CTFSession = typeof ctfSessions.$inferSelect;
export type LeaderboardEntry = typeof leaderboard.$inferSelect;
export type Hint = typeof hints.$inferSelect;
