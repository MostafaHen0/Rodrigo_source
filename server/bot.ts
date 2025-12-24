import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';

let bot: TelegramBot | null = null;
const userStates = new Map<number, { step?: string; itemType?: string; title?: string; description?: string; imageUrl?: string }>();
const ADMIN_ID = parseInt(process.env.ADMIN_TELEGRAM_ID || "0");
const CHANNEL_ID = process.env.CHANNEL_ID || "@superr_almas";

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
          [{ text: '📞 Contact Admin' }, { text: '📢 Visit Channel' }],
          [{ text: '🎁 Submit Gift' }, { text: '👤 Submit Username' }]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      }
    };

    bot?.sendMessage(chatId, `Welcome to X NT Auction Bot!\n\nChoose an option:`, opts);
  });

  // Contact Admin
  bot.onText(/📞 Contact Admin/, (msg) => {
    const chatId = msg.chat.id;
    bot?.sendMessage(chatId, `Admin: https://t.me/M_A_171`);
  });

  // Visit Channel
  bot.onText(/📢 Visit Channel/, (msg) => {
    const chatId = msg.chat.id;
    bot?.sendMessage(chatId, `Channel: https://t.me/superr_almas`);
  });

  // Submit Gift
  bot.onText(/🎁 Submit Gift/, (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'gift_title', itemType: 'gift' });
    bot?.sendMessage(chatId, 'Please send the gift link/URL:');
  });

  // Submit Username
  bot.onText(/👤 Submit Username/, (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'username_title', itemType: 'username' });
    bot?.sendMessage(chatId, 'Please send the username link/URL:');
  });

  // Handle text messages for submissions
  bot.on('message', async (msg) => {
    if (msg.text?.startsWith('/')) return; // Skip commands

    const chatId = msg.chat.id;
    const telegramId = msg.from?.id.toString();
    const state = userStates.get(chatId);

    if (!state?.step) return;

    try {
      const user = await storage.getUserByTelegramId(telegramId || '');
      if (!user) return;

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

        // Create admin request
        await storage.createAdminRequest({
          requestType: 'submit_item',
          userId: user.id,
          itemId: item.id,
          message: msg.text
        });

        bot?.sendMessage(chatId, '✅ Your submission has been sent to the developers. Please wait for approval.');

        // Notify admin
        const requests = await storage.getPendingAdminRequests();
        const adminMsg = `New ${state.itemType} submission from @${user.username}:\n\n${msg.text}\n\nItem ID: ${item.id}`;
        
        if (ADMIN_ID) {
          bot?.sendMessage(ADMIN_ID, adminMsg, {
            reply_markup: {
              inline_keyboard: [
                [
                  { text: '✅ Approve', callback_data: `approve_${item.id}` },
                  { text: '❌ Reject', callback_data: `reject_${item.id}` }
                ]
              ]
            }
          });
        }

        userStates.delete(chatId);
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });

  // Handle approve/reject callbacks
  bot.on('callback_query', async (query) => {
    const [action, itemIdStr] = query.data?.split('_') || [];
    const itemId = parseInt(itemIdStr);

    if (!itemId) return;

    try {
      const item = await storage.getItem(itemId);
      const user = item ? await storage.getUser(item.userId) : null;

      if (action === 'approve') {
        await storage.updateItemStatus(itemId, 'active');

        // Generate auction link (mock)
        const auctionLink = `https://t.me/superr_almas/${itemId}`;
        await storage.updateItemAuctionLink(itemId, auctionLink);

        // Notify owner
        bot?.sendMessage(
          user?.telegramId || '',
          `✅ Your ${item?.itemType} has been approved!\n\nAuction link: ${auctionLink}`
        );

        // Post to channel
        bot?.sendMessage(
          CHANNEL_ID,
          `🔨 New Auction!\n\n${item?.title}\n\n💰 Place your bid!\n\nNo chat allowed during auction.`,
          { reply_markup: { inline_keyboard: [[{ text: 'Place Bid', url: auctionLink }]] } }
        );

        bot?.answerCallbackQuery(query.id, '✅ Item approved!');
      } else if (action === 'reject') {
        await storage.updateItemStatus(itemId, 'rejected');
        bot?.sendMessage(user?.telegramId || '', `❌ Your submission was rejected.`);
        bot?.answerCallbackQuery(query.id, '❌ Item rejected!');
      }
    } catch (error) {
      console.error('Error handling callback:', error);
    }
  });

  console.log('X NT Auction Bot started!');
  return bot;
}
