import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';

let bot: TelegramBot | null = null;
const userStates = new Map<number, { step?: string; itemType?: string; title?: string; description?: string; imageUrl?: string }>();

export function setupBot(token: string) {
  if (bot) return bot;

  bot = new TelegramBot(token, { polling: true });

  const ADMIN_ID = process.env.ADMIN_ID ? parseInt(process.env.ADMIN_ID) : 123456789;
  const CHANNEL_ID = process.env.CHANNEL_ID || "@superr_almas";

  // Start Command
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const telegramId = msg.from?.id.toString() || "";
    const username = msg.from?.username || "";
    const firstName = msg.from?.first_name || "";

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
          [{ text: '📞 Contact Admin' }, { text: '📢 Visit Channel' }],
          [{ text: '🎁 Submit Gift' }, { text: '👤 Submit Username' }]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      }
    };

    try {
      await bot!.sendMessage(chatId, `Welcome to X NT Auction Bot!\n\nChoose an option:`, opts);
      console.log(`[BOT] /start sent to ${chatId}`);
    } catch (error) {
      console.error(`[ERROR] Failed to send /start message to ${chatId}:`, error);
    }
  });

  // Contact Admin
  bot.onText(/📞 Contact Admin/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      await bot!.sendMessage(chatId, `📞 Admin Contact:\nhttps://t.me/M_A_171`);
      console.log(`[BOT] Contact admin message sent to ${chatId}`);
    } catch (error) {
      console.error(`[ERROR] Failed to send contact admin message:`, error);
    }
  });

  // Visit Channel
  bot.onText(/📢 Visit Channel/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      await bot!.sendMessage(chatId, `📢 Auction Channel:\nhttps://t.me/superr_almas`);
      console.log(`[BOT] Channel message sent to ${chatId}`);
    } catch (error) {
      console.error(`[ERROR] Failed to send channel message:`, error);
    }
  });

  // Submit Gift
  bot.onText(/🎁 Submit Gift/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'gift_title', itemType: 'gift' });
    try {
      await bot!.sendMessage(chatId, '🎁 Please send the gift link/URL:');
      console.log(`[BOT] Gift submission prompt sent to ${chatId}`);
    } catch (error) {
      console.error(`[ERROR] Failed to send gift prompt:`, error);
    }
  });

  // Submit Username
  bot.onText(/👤 Submit Username/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'username_title', itemType: 'username' });
    try {
      await bot!.sendMessage(chatId, '👤 Please send the username link/URL:');
      console.log(`[BOT] Username submission prompt sent to ${chatId}`);
    } catch (error) {
      console.error(`[ERROR] Failed to send username prompt:`, error);
    }
  });

  // Handle text messages for submissions
  bot.on('message', async (msg) => {
    if (!msg.text || msg.text.startsWith('/')) return;

    const chatId = msg.chat.id;
    const telegramId = msg.from?.id.toString() || "";
    const state = userStates.get(chatId);

    if (!state?.step) return;

    try {
      const user = await storage.getUserByTelegramId(telegramId);
      if (!user) {
        await bot!.sendMessage(chatId, "❌ Please use /start first");
        console.log(`[ERROR] User not found for telegram ID: ${telegramId}`);
        return;
      }

      if (state.step === 'gift_title' || state.step === 'username_title') {
        // Create item
        const item = await storage.createItem({
          userId: user.id,
          itemType: state.itemType,
          title: msg.text || 'Item',
          description: msg.text,
          imageUrl: msg.text,
          status: 'pending'
        });

        console.log(`[BOT] Created ${state.itemType} item ${item.id} for user ${user.id}`);

        // Create admin request
        await storage.createAdminRequest({
          requestType: 'submit_item',
          userId: user.id,
          itemId: item.id,
          message: msg.text
        });

        // 1. Send confirmation to user
        await bot!.sendMessage(
          chatId,
          `✅ Your ${state.itemType} submission has been sent to the developers.\n\n⏳ Please wait for approval...`
        );
        console.log(`[BOT] Confirmation sent to user ${user.id}`);

        // 2. Send to admin with buttons
        const adminMsg = `🔔 NEW ${state.itemType.toUpperCase()} SUBMISSION\n\n📋 Link: ${msg.text}\n\n👤 From: @${user.username || 'User'}\n📦 Item ID: ${item.id}`;
        
        await bot!.sendMessage(ADMIN_ID, adminMsg, {
          reply_markup: {
            inline_keyboard: [
              [
                { text: '✅ Approve', callback_data: `approve_${item.id}` },
                { text: '❌ Reject', callback_data: `reject_${item.id}` }
              ]
            ]
          }
        });
        console.log(`[BOT] Admin notification sent for item ${item.id}`);

        userStates.delete(chatId);
      }
    } catch (error) {
      console.error('[ERROR] Error handling message:', error);
      try {
        await bot!.sendMessage(chatId, "❌ An error occurred. Please try again.");
      } catch (e) {
        console.error('[ERROR] Failed to send error message:', e);
      }
    }
  });

  // Handle approve/reject callbacks
  bot.on('callback_query', async (query) => {
    const [action, itemIdStr] = query.data?.split('_') || [];
    const itemId = parseInt(itemIdStr);

    if (!itemId) {
      await bot!.answerCallbackQuery(query.id, '❌ Invalid request!', true);
      return;
    }

    try {
      const item = await storage.getItem(itemId);
      const user = item ? await storage.getUser(item.userId) : null;

      if (!item || !user) {
        await bot!.answerCallbackQuery(query.id, '❌ Item not found!', true);
        console.log(`[ERROR] Item ${itemId} not found`);
        return;
      }

      if (action === 'approve') {
        await storage.updateItemStatus(itemId, 'active');

        // Generate auction link
        const auctionLink = `https://t.me/superr_almas/${itemId}`;
        await storage.updateItemAuctionLink(itemId, auctionLink);

        // 1. Notify item owner
        await bot!.sendMessage(
          parseInt(user.telegramId),
          `✅ Your ${item.itemType} has been approved!\n\n🔨 Auction Link: ${auctionLink}`
        );
        console.log(`[BOT] Approval message sent to user ${user.id}`);

        // 2. Post to channel
        const channelMsg = `🔨 NEW AUCTION!\n\n${item.title}\n\n💰 START BIDDING!\n\n⚠️ No chat allowed during auction.`;
        
        await bot!.sendMessage(CHANNEL_ID, channelMsg, {
          reply_markup: {
            inline_keyboard: [[{ text: '🎯 Place Bid', url: auctionLink }]]
          }
        });
        console.log(`[BOT] Auction posted to channel for item ${item.id}`);

        await bot!.answerCallbackQuery(query.id, '✅ Item approved!');
      } else if (action === 'reject') {
        await storage.updateItemStatus(itemId, 'rejected');
        
        // Notify item owner of rejection
        await bot!.sendMessage(
          parseInt(user.telegramId),
          `❌ Your ${item.itemType} submission was rejected.\n\n📞 Contact admin: https://t.me/M_A_171`
        );
        console.log(`[BOT] Rejection message sent to user ${user.id}`);

        await bot!.answerCallbackQuery(query.id, '❌ Item rejected!');
      }
    } catch (error) {
      console.error('[ERROR] Error handling callback:', error);
      try {
        await bot!.answerCallbackQuery(query.id, '❌ Error processing!', true);
      } catch (e) {
        console.error('[ERROR] Failed to send callback response:', e);
      }
    }
  });

  console.log('✅ X NT Auction Bot is running!');
  console.log(`Admin ID: ${ADMIN_ID}`);
  console.log(`Channel: ${CHANNEL_ID}`);
  return bot;
}
