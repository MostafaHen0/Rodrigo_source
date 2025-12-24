import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupBot } from "./bot";
import { db } from "./db";
import { cars } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize Bot
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (token) {
    try {
      setupBot(token);
    } catch (error) {
      console.error("Failed to start Telegram bot:", error);
    }
  } else {
    console.warn("TELEGRAM_BOT_TOKEN not set. Bot will not start.");
  }

  // Seed Data
  const existingCars = await storage.getCars();
  if (existingCars.length === 0) {
    console.log("Seeding cars...");
    await db.insert(cars).values([
      {
        model: "Porsche 911 GT3 RS",
        description: "The ultimate track weapon. 4.0L Flat-6, 518 hp.",
        imageUrl: "https://files.porsche.com/filestore/image/multimedia/none/992-gt3-rs-modelimage-sideshot/model/cfbb8ed3-1a15-11ed-80f5-005056bbdc38/porsche-model.png",
        price: "223800",
        isAuction: true
      },
      {
        model: "Porsche Taycan Turbo S",
        description: "Electric performance re-imagined. 750 hp, 0-60 in 2.6s.",
        imageUrl: "https://files.porsche.com/filestore/image/multimedia/none/j1-taycan-turbo-s-modelimage-sideshot/model/0c00760d-2752-11ea-80c8-005056bbdc38/porsche-model.png",
        price: "187600",
        isAuction: true
      }
    ]);
  }

  return httpServer;
}
