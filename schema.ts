import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  tier: text("tier").notNull().default("free"), // 'free', 'basic', 'pro', 'ultra'
});

export const creations = pgTable("creations", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'image', 'video_script', 'icon'
  prompt: text("prompt").notNull(),
  content: text("content").notNull(), // The generated text or image URL
  metadata: jsonb("metadata"), // Extra data like style, model used, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertCreationSchema = createInsertSchema(creations).omit({ 
  id: true, 
  createdAt: true 
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Creation = typeof creations.$inferSelect;
export type InsertCreation = z.infer<typeof insertCreationSchema>;
