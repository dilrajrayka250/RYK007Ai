import { db } from "./db";
import { creations, type Creation, type InsertCreation } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createCreation(creation: InsertCreation): Promise<Creation>;
  getCreations(): Promise<Creation[]>;
  getCreation(id: number): Promise<Creation | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createCreation(insertCreation: InsertCreation): Promise<Creation> {
    const [creation] = await db
      .insert(creations)
      .values(insertCreation)
      .returning();
    return creation;
  }

  async getCreations(): Promise<Creation[]> {
    return await db.select().from(creations).orderBy(desc(creations.createdAt));
  }

  async getCreation(id: number): Promise<Creation | undefined> {
    const [creation] = await db
      .select()
      .from(creations)
      .where(eq(creations.id, id));
    return creation;
  }
}

export const storage = new DatabaseStorage();
