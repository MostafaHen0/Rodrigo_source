import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupBot } from "./bot";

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

  return httpServer;
}
