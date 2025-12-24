import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';

let bot: TelegramBot | null = null;
const userStates = new Map<number, { step?: string; itemType?: string; title?: string; description?: string; imageUrl?: string }>();

export function setupBot(token: string) {
  if (bot) return bot;

  bot = new TelegramBot(token, { polling: true });

  // Get admin and channel from environment - numeric IDs only
  const ADMIN_ID = parseInt(process.env.ADMIN_ID || "6518477179");
  const CHANNEL_ID = parseInt(process.env.CHANNEL_ID || "-1002259549225");

  console.log(`✅ X NT Auction Bot starting...`);
  console.log(`📞 Admin ID: ${ADMIN_ID}`);
  console.log(`📢 Channel ID: ${CHANNEL_ID}`);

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
        console.log(`[BOT] New user registered: ${username} (ID: ${telegramId})`);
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
      await bot!.sendMessage(chatId, `Welcome to X NT Auction Bot! 🏆\n\nChoose an option:`, opts);
      console.log(`[✓] /start sent to chat ${chatId}`);
    } catch (error) {
      console.error(`[✗] Failed to send /start to ${chatId}:`, error);
    }
  });

  // Contact Admin
  bot.onText(/📞 Contact Admin/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      await bot!.sendMessage(chatId, `📞 Contact Admin:\nhttps://t.me/M_A_171`);
      console.log(`[✓] Contact admin message sent to ${chatId}`);
    } catch (error) {
      console.error(`[✗] Failed to send contact message:`, error);
    }
  });

  // Visit Channel
  bot.onText(/📢 Visit Channel/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      await bot!.sendMessage(chatId, `📢 Auction Channel:\nhttps://t.me/superr_almas`);
      console.log(`[✓] Channel link sent to ${chatId}`);
    } catch (error) {
      console.error(`[✗] Failed to send channel link:`, error);
    }
  });

  // Submit Gift
  bot.onText(/🎁 Submit Gift/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'gift_title', itemType: 'gift' });
    try {
      await bot!.sendMessage(chatId, '🎁 Please send the gift link/URL:');
      console.log(`[✓] Gift submission prompt sent to ${chatId}`);
    } catch (error) {
      console.error(`[✗] Failed to send gift prompt:`, error);
    }
  });

  // Submit Username
  bot.onText(/👤 Submit Username/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'username_title', itemType: 'username' });
    try {
      await bot!.sendMessage(chatId, '👤 Please send the username link/URL:');
      console.log(`[✓] Username submission prompt sent to ${chatId}`);
    } catch (error) {
      console.error(`[✗] Failed to send username prompt:`, error);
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

        console.log(`[+] Created ${state.itemType} item #${item.id} from user @${user.username}`);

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
          `✅ Your ${state.itemType} has been sent to developers!\n\n⏳ Waiting for approval...`
        );
        console.log(`[✓] Confirmation sent to user ${user.id}`);

        // 2. Send to admin with approve/reject buttons
        const adminMsg = `🔔 NEW ${state.itemType.toUpperCase()} SUBMISSION\n\n📋 Link/URL: ${msg.text}\n\n👤 From: @${user.username || 'User'}\n📦 Item ID: ${item.id}`;
        
        try {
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
          console.log(`[✓] Admin notification sent to ${ADMIN_ID} (Item #${item.id})`);
        } catch (adminError) {
          console.error(`[✗] Failed to send admin notification:`, adminError);
        }

        userStates.delete(chatId);
      }
    } catch (error) {
      console.error('[✗] Error handling message:', error);
      try {
        await bot!.sendMessage(chatId, "❌ Error occurred. Please try again.");
      } catch (e) {
        console.error('[✗] Failed to send error message:', e);
      }
    }
  });

  // Handle approve/reject callbacks
  bot.on('callback_query', async (query) => {
    const [action, itemIdStr] = query.data?.split('_') || [];
    const itemId = parseInt(itemIdStr);

    if (!itemId) {
      await bot!.answerCallbackQuery(query.id, '❌ Invalid', true);
      return;
    }

    try {
      const item = await storage.getItem(itemId);
      const user = item ? await storage.getUser(item.userId) : null;

      if (!item || !user) {
        await bot!.answerCallbackQuery(query.id, '❌ Item not found', true);
        return;
      }

      if (action === 'approve') {
        // Update status
        await storage.updateItemStatus(itemId, 'active');

        // 1. Send approval to item owner
        const userChatId = parseInt(user.telegramId);
        const approvalMsg = `✅ Your ${item.itemType} has been APPROVED! 🎉\n\n🔨 Posted to auction channel!`;
        
        try {
          await bot!.sendMessage(userChatId, approvalMsg);
          console.log(`[✓] Approval notification sent to user ${user.id}`);
        } catch (userError) {
          console.error(`[✗] Failed to send approval to user:`, userError);
        }

        // 2. Post to auction channel
        try {
          const channelMsg = `🔨 NEW AUCTION! 🔨\n\n${item.title}\n\n💰 START BIDDING NOW!\n\n⚠️ NO CHAT ALLOWED`;
          
          const sentMsg = await bot!.sendMessage(CHANNEL_ID, channelMsg);
          
          // Save the message link
          const auctionLink = `https://t.me/superr_almas/${sentMsg.message_id}`;
          await storage.updateItemAuctionLink(itemId, auctionLink);
          
          console.log(`[✓] Auction posted to channel (Message ID: ${sentMsg.message_id})`);
        } catch (channelError) {
          console.error(`[✗] Failed to post to channel:`, channelError);
        }

        await bot!.answerCallbackQuery(query.id, '✅ Approved & Posted!');
      } else if (action === 'reject') {
        // Update status
        await storage.updateItemStatus(itemId, 'rejected');
        
        // Send rejection to owner
        const userChatId = parseInt(user.telegramId);
        const rejectionMsg = `❌ Your ${item.itemType} was REJECTED\n\n📞 Contact Admin:\nhttps://t.me/M_A_171`;
        
        try {
          await bot!.sendMessage(userChatId, rejectionMsg);
          console.log(`[✓] Rejection notification sent to user ${user.id}`);
        } catch (userError) {
          console.error(`[✗] Failed to send rejection:`, userError);
        }

        await bot!.answerCallbackQuery(query.id, '❌ Rejected');
      }
    } catch (error) {
      console.error('[✗] Callback error:', error);
      await bot!.answerCallbackQuery(query.id, '❌ Error', true);
    }
  });

  console.log('✅ Bot ready!');
  return bot;
}
