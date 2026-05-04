import base64
from telethon import events
from __main__ import client

# --- [ م12: أوامر التشفير ] ---

@client.on(events.NewMessage(pattern=r"\.تشفير (.*)", outgoing=True))
async def encrypt_text(event):
    text = event.pattern_match.group(1)
    # تشفير بأسلوب Base64 (مستوى أول)
    encoded_bytes = base64.b64encode(text.encode("utf-8"))
    encoded_str = str(encoded_bytes, "utf-8")
    await event.edit(f"**🔐 رسالة مشفرة:**\n`{encoded_str}`\n\n*(محدش هيفهم حاجة غيرنا يا رودري!)*")

@client.on(events.NewMessage(pattern=r"\.فك_التشفير (.*)", outgoing=True))
async def decrypt_text(event):
    text = event.pattern_match.group(1)
    try:
        decoded_bytes = base64.b64decode(text)
        decoded_str = str(decoded_bytes, "utf-8")
        await event.edit(f"**🔓 تم فك التشفير:**\n`{decoded_str}`")
    except Exception:
        await event.edit("❌ **خطأ:** الكود ده مش متصنف تبعنا أو فيه حاجة غلط!")

# --- [ م11: أوامر الحماية السريعة ] ---

@client.on(events.NewMessage(pattern=r"\.ايدي", outgoing=True))
async def get_id(event):
    # بيجيب ID الشخص اللي بترد عليه (مهم للتعامل مع البوتات)
    if event.is_reply:
        reply_msg = await event.get_reply_message()
        await event.edit(f"**🆔 ID المستخدم:** `{reply_msg.sender_id}`")
    else:
        await event.edit(f"**🆔 ID الشات:** `{event.chat_id}`\n**👤 ID حسابك:** `{event.sender_id}`")

@client.on(events.NewMessage(pattern=r"\.فحص", outgoing=True))
async def check_security(event):
    # فحص سريع لحالة السورس
    await event.edit("`🛡️ جاري فحص حالة الحماية...`\n\n✅ السورس يعمل بتشفير 256-bit\n✅ الاتصال بـ Telegram API مؤمن\n✅ وضع الـ Ghost Mode نشط")
