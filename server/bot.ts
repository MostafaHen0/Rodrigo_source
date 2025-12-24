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

  console.log(`✅ بوت مزاد X NT يعمل الآن...`);
  console.log(`📞 معرف الإدمن: ${ADMIN_ID}`);
  console.log(`📢 معرف القناة: ${CHANNEL_ID}`);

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
        console.log(`[بوت] مستخدم جديد: ${username} (المعرف: ${telegramId})`);
      }
    }

    const opts = {
      reply_markup: {
        keyboard: [
          [{ text: '📞 التواصل مع الإدمن' }, { text: '📢 زيارة القناة' }],
          [{ text: '🎁 إرسال هدية' }, { text: '👤 إرسال اسم مستخدم' }]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      }
    };

    try {
      await bot!.sendMessage(chatId, `مرحباً بك في بوت مزاد X NT! 🏆\n\nاختر خياراً:`, opts);
      console.log(`[✓] تم إرسال /start للدردشة ${chatId}`);
    } catch (error) {
      console.error(`[✗] فشل إرسال /start للدردشة ${chatId}:`, error);
    }
  });

  // Contact Admin
  bot.onText(/📞 التواصل مع الإدمن/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      await bot!.sendMessage(chatId, `📞 تواصل مع الإدمن:\nhttps://t.me/M_A_171`);
      console.log(`[✓] تم إرسال رسالة التواصل مع الإدمن للدردشة ${chatId}`);
    } catch (error) {
      console.error(`[✗] فشل إرسال رسالة التواصل:`, error);
    }
  });

  // Visit Channel
  bot.onText(/📢 زيارة القناة/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      await bot!.sendMessage(chatId, `📢 قناة المزاد:\nhttps://t.me/superr_almas`);
      console.log(`[✓] تم إرسال رابط القناة للدردشة ${chatId}`);
    } catch (error) {
      console.error(`[✗] فشل إرسال رابط القناة:`, error);
    }
  });

  // Submit Gift
  bot.onText(/🎁 إرسال هدية/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'gift_title', itemType: 'هدية' });
    try {
      await bot!.sendMessage(chatId, '🎁 أرسل رابط الهدية:');
      console.log(`[✓] تم إرسال طلب الهدية للدردشة ${chatId}`);
    } catch (error) {
      console.error(`[✗] فشل إرسال طلب الهدية:`, error);
    }
  });

  // Submit Username
  bot.onText(/👤 إرسال اسم مستخدم/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'username_title', itemType: 'اسم مستخدم' });
    try {
      await bot!.sendMessage(chatId, '👤 أرسل رابط اسم المستخدم:');
      console.log(`[✓] تم إرسال طلب اسم المستخدم للدردشة ${chatId}`);
    } catch (error) {
      console.error(`[✗] فشل إرسال طلب اسم المستخدم:`, error);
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
        await bot!.sendMessage(chatId, "❌ استخدم /start أولاً");
        return;
      }

      if (state.step === 'gift_title' || state.step === 'username_title') {
        // Create item
        const item = await storage.createItem({
          userId: user.id,
          itemType: state.itemType,
          title: msg.text || 'عنصر',
          description: msg.text,
          imageUrl: msg.text,
          status: 'pending'
        });

        console.log(`[+] تم إنشاء ${state.itemType} #${item.id} من المستخدم @${user.username}`);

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
          `✅ تم إرسال ${state.itemType} للمطورين!\n\n⏳ جاري الانتظار للموافقة...`
        );
        console.log(`[✓] تم إرسال التأكيد للمستخدم ${user.id}`);

        // 2. Send to admin with approve/reject buttons
        const adminMsg = `🔔 طلب ${state.itemType} جديد\n\n📋 الرابط: ${msg.text}\n\n👤 من: @${user.username || 'مستخدم'}\n📦 معرف العنصر: ${item.id}`;
        
        try {
          await bot!.sendMessage(ADMIN_ID, adminMsg, {
            reply_markup: {
              inline_keyboard: [
                [
                  { text: '✅ موافقة', callback_data: `approve_${item.id}` },
                  { text: '❌ رفض', callback_data: `reject_${item.id}` }
                ]
              ]
            }
          });
          console.log(`[✓] تم إرسال إشعار للإدمن (العنصر #${item.id})`);
        } catch (adminError) {
          console.error(`[✗] فشل إرسال إشعار الإدمن:`, adminError);
        }

        userStates.delete(chatId);
      }
    } catch (error) {
      console.error('[✗] خطأ في معالجة الرسالة:', error);
      try {
        await bot!.sendMessage(chatId, "❌ حدث خطأ. حاول مرة أخرى.");
      } catch (e) {
        console.error('[✗] فشل إرسال رسالة الخطأ:', e);
      }
    }
  });

  // Handle approve/reject callbacks
  bot.on('callback_query', async (query) => {
    const [action, itemIdStr] = query.data?.split('_') || [];
    const itemId = parseInt(itemIdStr);

    if (!itemId) {
      await bot!.answerCallbackQuery(query.id, '❌ غير صحيح', true);
      return;
    }

    try {
      const item = await storage.getItem(itemId);
      const user = item ? await storage.getUser(item.userId) : null;

      if (!item || !user) {
        await bot!.answerCallbackQuery(query.id, '❌ العنصر غير موجود', true);
        return;
      }

      if (action === 'approve') {
        // Update status
        await storage.updateItemStatus(itemId, 'active');

        // 1. Send approval to item owner
        const userChatId = parseInt(user.telegramId);
        const approvalMsg = `✅ تم الموافقة على ${item.itemType}! 🎉\n\n🔨 تم النشر في قناة المزاد!`;
        
        try {
          await bot!.sendMessage(userChatId, approvalMsg);
          console.log(`[✓] تم إرسال إشعار الموافقة للمستخدم ${user.id}`);
        } catch (userError) {
          console.error(`[✗] فشل إرسال إشعار الموافقة:`, userError);
        }

        // 2. Post to auction channel
        try {
          const channelMsg = `🔨 مزاد جديد! 🔨\n\n${item.title}\n\n💰 ابدأ بالمزايدة الآن!\n\n⚠️ لا يسمح بالدردشة`;
          
          const sentMsg = await bot!.sendMessage(CHANNEL_ID, channelMsg);
          
          // Save the message link
          const auctionLink = `https://t.me/superr_almas/${sentMsg.message_id}`;
          await storage.updateItemAuctionLink(itemId, auctionLink);
          
          console.log(`[✓] تم نشر المزاد في القناة (معرف الرسالة: ${sentMsg.message_id})`);
        } catch (channelError) {
          console.error(`[✗] فشل النشر في القناة:`, channelError);
        }

        await bot!.answerCallbackQuery(query.id, '✅ تمت الموافقة والنشر!');
      } else if (action === 'reject') {
        // Update status
        await storage.updateItemStatus(itemId, 'rejected');
        
        // Send rejection to owner
        const userChatId = parseInt(user.telegramId);
        const rejectionMsg = `❌ تم رفض ${item.itemType}\n\n📞 تواصل مع الإدمن:\nhttps://t.me/M_A_171`;
        
        try {
          await bot!.sendMessage(userChatId, rejectionMsg);
          console.log(`[✓] تم إرسال إشعار الرفض للمستخدم ${user.id}`);
        } catch (userError) {
          console.error(`[✗] فشل إرسال إشعار الرفض:`, userError);
        }

        await bot!.answerCallbackQuery(query.id, '❌ تم الرفض');
      }
    } catch (error) {
      console.error('[✗] خطأ في معالجة الرد:', error);
      await bot!.answerCallbackQuery(query.id, '❌ خطأ', true);
    }
  });

  console.log('✅ البوت جاهز!');
  return bot;
}
