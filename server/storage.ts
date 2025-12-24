import { users, items, bids, adminRequests, type User, type Item, type Bid, type AdminRequest } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  
  // Items
  createItem(item: any): Promise<Item>;
  getItem(id: number): Promise<Item | undefined>;
  getItemsByUserId(userId: number): Promise<Item[]>;
  getItemsByStatus(status: string): Promise<Item[]>;
  updateItemStatus(id: number, status: string): Promise<Item>;
  updateItemAuctionLink(id: number, link: string): Promise<Item>;
  
  // Bids
  createBid(bid: any): Promise<Bid>;
  getBidsForItem(itemId: number): Promise<Bid[]>;
  getHighestBid(itemId: number): Promise<Bid | undefined>;
  
  // Admin Requests
  createAdminRequest(request: any): Promise<AdminRequest>;
  getPendingAdminRequests(): Promise<AdminRequest[]>;
  updateAdminRequest(id: number, status: string): Promise<AdminRequest>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByTelegramId(telegramId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.telegramId, telegramId));
    return user;
  }

  async createUser(user: any): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async createItem(item: any): Promise<Item> {
    const [newItem] = await db.insert(items).values(item).returning();
    return newItem;
  }

  async getItem(id: number): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.id, id));
    return item;
  }

  async getItemsByUserId(userId: number): Promise<Item[]> {
    return await db.select().from(items).where(eq(items.userId, userId));
  }

  async getItemsByStatus(status: string): Promise<Item[]> {
    return await db.select().from(items).where(eq(items.status, status));
  }

  async updateItemStatus(id: number, status: string): Promise<Item> {
    const [updated] = await db.update(items).set({ status }).where(eq(items.id, id)).returning();
    return updated;
  }

  async updateItemAuctionLink(id: number, link: string): Promise<Item> {
    const [updated] = await db.update(items).set({ auctionLink: link }).where(eq(items.id, id)).returning();
    return updated;
  }

  async createBid(bid: any): Promise<Bid> {
    const [newBid] = await db.insert(bids).values(bid).returning();
    return newBid;
  }

  async getBidsForItem(itemId: number): Promise<Bid[]> {
    return await db.select().from(bids).where(eq(bids.itemId, itemId)).orderBy(desc(bids.amount));
  }

  async getHighestBid(itemId: number): Promise<Bid | undefined> {
    const [bid] = await db.select().from(bids).where(eq(bids.itemId, itemId)).orderBy(desc(bids.amount)).limit(1);
    return bid;
  }

  async createAdminRequest(request: any): Promise<AdminRequest> {
    const [newRequest] = await db.insert(adminRequests).values(request).returning();
    return newRequest;
  }

  async getPendingAdminRequests(): Promise<AdminRequest[]> {
    return await db.select().from(adminRequests).where(eq(adminRequests.status, "pending"));
  }

  async updateAdminRequest(id: number, status: string): Promise<AdminRequest> {
    const [updated] = await db.update(adminRequests).set({ status }).where(eq(adminRequests.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
