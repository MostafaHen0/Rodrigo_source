import os
import random
from telethon import events, types
from __main__ import client

# --- [ م7: تحويل لملصق - نسخة الاستقرار ] ---
@client.on(events.NewMessage(pattern=r"\.تحويل_ملصق", outgoing=True))
async def to_sticker(event):
    if not event.is_reply:
        return await event.edit("`⚠️ رد على صورة يا هندسة!`")
    
    reply_msg = await event.get_reply_message()
    await event.edit("`🎨 جاري التحويل...`")
    
    try:
        photo = await reply_msg.download_media()
        # إرسال بصفة ملصق (Attribute) - ده بيحل مشكلة إنه بيبعتها صورة
        await client.send_file(
            event.chat_id, 
            photo, 
            reply_to=reply_msg.id,
            attributes=[types.DocumentAttributeSticker(
                alt="✨",
                stickerset=types.InputStickerSetEmpty()
            )]
        )
        if os.path.exists(photo): os.remove(photo)
        await event.delete()
    except Exception as e:
        await event.edit(f"❌ خطأ: `{e}`")

# --- [ م18: الألعاب - الطريقة اللي مستحيل تطلع TypeError ] ---
@client.on(events.NewMessage(pattern=r"\.نرد", outgoing=True))
async def roll_dice(event):
    await event.delete()
    # استخدام send_message مع InputMediaDice هو أضمن حل لكل الإصدارات
    await client.send_message(event.chat_id, file=types.InputMediaDice(emoticon="🎲"))

@client.on(events.NewMessage(pattern=r"\.سلة", outgoing=True))
async def basketball(event):
    await event.delete()
    await client.send_message(event.chat_id, file=types.InputMediaDice(emoticon="🏀"))

@client.on(events.NewMessage(pattern=r"\.هدف", outgoing=True))
async def football_goal(event):
    await event.delete()
    await client.send_message(event.chat_id, file=types.InputMediaDice(emoticon="⚽"))

# --- [ م9: التوقع ] ---
@client.on(events.NewMessage(pattern=r"\.توقع", outgoing=True))
async def predict(event):
    res = ["أكيد! ✅", "مستحيل ❌", "ممكن.. 🤔", "قوم ذاكر يا رودري! 🎓"]
    await event.edit(f"**🔮 توقعات السورس:**\n`{random.choice(res)}`")
