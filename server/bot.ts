import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';

// Store bot instance globally to prevent multiple instances
let bot: TelegramBot | null = null;

export function setupBot(token: string) {
  if (bot) return bot;

  bot = new TelegramBot(token, { polling: true });

  // Start Command
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const telegramId = msg.from?.id.toString();
    const username = msg.from?.username;
    const firstName = msg.from?.first_name;

    if (telegramId) {
      let user = await storage.getUserByTelegramId(telegramId);
      if (!user) {
        await storage.createUser({
          telegramId,
          username: username || null,
          firstName: firstName || null,
          lastName: msg.from?.last_name || null
        });
      }
    }

    const opts = {
      reply_markup: {
        keyboard: [
          [{ text: '🏎 Auctions' }, { text: '📅 My Appointments' }],
          [{ text: 'ℹ️ About Conz' }, { text: '📞 Contact Support' }]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      }
    };

    bot?.sendMessage(chatId, `Welcome to Conz - The Essence of Performance.\n\nExplore our exclusive auctions or book a service appointment.`, opts);
  });

  // Auctions Command
  bot.onText(/🏎 Auctions/, async (msg) => {
    const chatId = msg.chat.id;
    const cars = await storage.getCars();

    if (cars.length === 0) {
      bot?.sendMessage(chatId, "No auctions currently active. Please check back later.");
      return;
    }

    for (const car of cars) {
      const highestBid = await storage.getHighestBid(car.id);
      const currentPrice = highestBid ? highestBid.amount : car.price;
      
      const caption = `*${car.model}*\n\n${car.description}\n\n💲 Current Price: $${currentPrice}\n\nTo bid, reply with /bid ${car.id} <amount>`;
      
      await bot?.sendPhoto(chatId, car.imageUrl, {
        caption: caption,
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: 'Place Bid', callback_data: `bid_${car.id}` }]
          ]
        }
      });
    }
  });

  // Handle Bid Callback
  bot.on('callback_query', (query) => {
    const chatId = query.message?.chat.id;
    if (!chatId) return;
    
    if (query.data?.startsWith('bid_')) {
      const carId = query.data.split('_')[1];
      bot?.sendMessage(chatId, `To place a bid for this car, please type:\n/bid ${carId} <amount>\nExample: /bid ${carId} 150000`);
    }
  });

  // Handle Bid Command
  bot.onText(/\/bid (\d+) (\d+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const telegramId = msg.from?.id.toString();
    
    if (!match || !telegramId) return;
    
    const carId = parseInt(match[1]);
    const amount = parseInt(match[2]);

    const user = await storage.getUserByTelegramId(telegramId);
    if (!user) {
      bot?.sendMessage(chatId, "Please start the bot with /start first.");
      return;
    }

    const car = await storage.getCar(carId);
    if (!car) {
      bot?.sendMessage(chatId, "Car not found.");
      return;
    }

    const highestBid = await storage.getHighestBid(carId);
    const currentPrice = highestBid ? highestBid.amount : parseInt(car.price);

    if (amount <= currentPrice) {
      bot?.sendMessage(chatId, `Bid must be higher than the current price of $${currentPrice}.`);
      return;
    }

    await storage.createBid(user.id, carId, amount);
    bot?.sendMessage(chatId, `✅ Bid of $${amount} placed successfully for ${car.model}!`);
  });

  // Help/Contact
  bot.onText(/ℹ️ About Conz|📞 Contact Support/, (msg) => {
    const chatId = msg.chat.id;
    bot?.sendMessage(chatId, "Conz Bot - Inspired by excellence.\n\nFor support, please contact @ConzSupport (fake handle for demo).");
  });

  console.log('Conz Telegram Bot started!');
  return bot;
}
