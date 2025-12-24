import { users, cars, bids, appointments, type User, type InsertUser, type Car, type Bid, type Appointment, type InsertUser as CreateUserRequest, type InsertUser as UpdateUserRequest } from "@shared/schema";
import { db } from "./db";
import { eq, desc, gt } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCars(): Promise<Car[]>;
  getCar(id: number): Promise<Car | undefined>;
  
  createBid(userId: number, carId: number, amount: number): Promise<Bid>;
  getBidsForCar(carId: number): Promise<Bid[]>;
  getHighestBid(carId: number): Promise<Bid | undefined>;

  createAppointment(appointment: any): Promise<Appointment>;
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

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getCars(): Promise<Car[]> {
    return await db.select().from(cars);
  }

  async getCar(id: number): Promise<Car | undefined> {
    const [car] = await db.select().from(cars).where(eq(cars.id, id));
    return car;
  }

  async createBid(userId: number, carId: number, amount: number): Promise<Bid> {
    const [bid] = await db.insert(bids).values({
      userId,
      carId,
      amount,
    }).returning();
    return bid;
  }

  async getBidsForCar(carId: number): Promise<Bid[]> {
    return await db.select().from(bids).where(eq(bids.carId, carId)).orderBy(desc(bids.amount));
  }

  async getHighestBid(carId: number): Promise<Bid | undefined> {
    const [bid] = await db.select().from(bids).where(eq(bids.carId, carId)).orderBy(desc(bids.amount)).limit(1);
    return bid;
  }

  async createAppointment(appointment: any): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }
}

export const storage = new DatabaseStorage();
