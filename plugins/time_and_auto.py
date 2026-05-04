import asyncio
from datetime import datetime
from telethon import events
from __main__ import client

# متغيرات حالة الرد التلقائي
AFK_MODE = False
AFK_REASON = "ورايا مذاكرة في هندسة المنصورة.. هخلص وأكلمك! 🎓"

# --- [ م3: أوامر الوقت والتاريخ ] ---

@client.on(events.NewMessage(pattern=r"\.الوقت", outgoing=True))
async def get_time(event):
    now = datetime.now().strftime("%I:%M %p")
    today = datetime.now().strftime("%Y/%m/%d")
    await event.edit(f"**🕒 الساعة الآن:** `{now}`\n**📅 التاريخ:** `{today}`\n**✨ سورس RODRIGO**")

# --- [ م5: الرد التلقائي (نظام المشغول) ] ---

@client.on(events.NewMessage(pattern=r"\.مشغول (.*)", outgoing=True))
async def set_afk(event):
    global AFK_MODE, AFK_REASON
    reason = event.pattern_match.group(1)
    AFK_MODE = True
    AFK_REASON = reason
    await event.edit(f"**✅ تم تفعيل وضع المشغول!**\n**سبب الغياب:** `{reason}`")

@client.on(events.NewMessage(pattern=r"\.رجوع", outgoing=True))
async def stop_afk(event):
    global AFK_MODE
    if AFK_MODE:
        AFK_MODE = False
        await event.edit("**👋 أنا جيت! تم إيقاف وضع المشغول.**")
    else:
        await event.edit("`أنت مش في وضع المشغول أصلاً يا هندسة!`")

# كود الرد التلقائي لما حد يمنشنك أو يكلمك خاص
@client.on(events.NewMessage(incoming=True))
async def afk_handler(event):
    global AFK_MODE, AFK_REASON
    # لو وضع المشغول شغال وحد كلمك خاص أو عملك منشن
    if AFK_MODE and (event.is_private or event.mentioned):
        await event.reply(f"**🤖 رد تلقائي:**\nصاحب الحساب مشغول حالياً.\n**السبب:** `{AFK_REASON}`")
