import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, and } from "drizzle-orm";
import { users, sectors, userProgress, hints, type User, type InsertUser, type Sector } from "@shared/schema";

// Database connection
const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client);

// Storage interface for all CTF operations
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getSector(sectorId: string): Promise<Sector | undefined>;
  getAllSectors(): Promise<Sector[]>;
  getHackedSectors(userId: number): Promise<string[]>;
  submitFlag(userId: number, sectorId: string, flag: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getSector(sectorId: string): Promise<Sector | undefined> {
    const result = await db.select().from(sectors).where(eq(sectors.id, sectorId));
    return result[0];
  }

  async getAllSectors(): Promise<Sector[]> {
    return await db.select().from(sectors).where(eq(sectors.isActive, true));
  }

  async getHackedSectors(userId: number): Promise<string[]> {
    const result = await db.select({ sectorId: userProgress.sectorId })
      .from(userProgress)
      .where(eq(userProgress.userId, userId));
    return result.map(r => r.sectorId);
  }

  async submitFlag(userId: number, sectorId: string, flag: string): Promise<boolean> {
    // Get the sector to check the flag
    const sector = await this.getSector(sectorId);
    if (!sector) return false;

    // Check if flag matches (case insensitive)
    const isValidFlag = flag.toLowerCase().trim() === sector.flag.toLowerCase();
    
    if (isValidFlag) {
      // Check if user already completed this sector
      const existing = await db.select()
        .from(userProgress)
        .where(and(eq(userProgress.userId, userId), eq(userProgress.sectorId, sectorId)));
      
      if (existing.length === 0) {
        // Record the successful completion
        await db.insert(userProgress).values({
          userId,
          sectorId,
          attempts: 1,
          timeToComplete: 0, // TODO: calculate actual time
        });
      }
    }
    
    return isValidFlag;
  }
}

// Use database storage instead of memory storage
export const storage = new DatabaseStorage();

// Export db connection for use in other modules
export { db };
