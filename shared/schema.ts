import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  telegramId: text("telegram_id").unique().notNull(),
  username: text("username"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cars = pgTable("cars", {
  id: serial("id").primaryKey(),
  model: text("model").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  price: text("price").notNull(), // Starting price
  isAuction: boolean("is_auction").default(true),
  endTime: timestamp("end_time"),
});

export const bids = pgTable("bids", {
  id: serial("id").primaryKey(),
  carId: integer("car_id").notNull(), // References cars.id
  userId: integer("user_id").notNull(), // References users.id
  amount: integer("amount").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // References users.id
  serviceType: text("service_type").notNull(),
  date: timestamp("date").notNull(),
  status: text("status").default("pending"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertCarSchema = createInsertSchema(cars).omit({ id: true });
export const insertBidSchema = createInsertSchema(bids).omit({ id: true, createdAt: true });
export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Car = typeof cars.$inferSelect;
export type Bid = typeof bids.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
