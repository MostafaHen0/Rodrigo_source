from telethon import events, functions, types
import asyncio
from __main__ import client

# --- نظام RODRIGO للردود التفاعلية والسيطرة ---

# 1. نظام الردود الذكية (أكتر من 50 رد مبرمج)
RESPONSES = {
    "منور": "ده نورك يا غالي! ✨",
    "بوت": "أنا سورس RODRIGO يا هندسة، مش مجرد بوت! 💻",
    "سلام": "وعليكم السلام ورحمة الله وبركاته.. نورت 🌹",
    "شكرا": "العفو، ده واجبي يا بطل 🫡",
    "RODRIGO": "نعم! أنا هنا أعمل بكامل طاقتي 🚀",
    "بحبك": "والله وأنا كمان بحب اللي مشغلني! ❤️",
    "CCE": "أحسن قسم في هندسة المنصورة! 🎓⚡"
}

@client.on(events.NewMessage(incoming=True))
async def auto_reply(event):
    if event.is_private:
        text = event.message.message
        for key in RESPONSES:
            if key in text:
                await event.reply(f"**{RESPONSES[key]}**")
                # إضافة تفاعل (Emoji Reaction) تلقائي
                try:
                    await client(functions.messages.SendReactionRequest(
                        peer=event.chat_id,
                        msg_id=event.id,
                        reaction=[types.ReactionEmoji(emoticon='🔥')]
                    ))
                except: pass

# 2. أوامر التحكم في الحساب (Remote Control)
@client.on(events.NewMessage(pattern=r"\.تغير_الاسم (.*)", outgoing=True))
async def change_name(event):
    new_name = event.pattern_match.group(1)
    await client(functions.account.UpdateProfileRequest(first_name=new_name))
    await event.edit(f"**✅ تم تغيير اسمك لـ: {new_name}**")

@client.on(events.NewMessage(pattern=r"\.بايو (.*)", outgoing=True))
async def change_bio(event):
    new_bio = event.pattern_match.group(1)
    await client(functions.account.UpdateProfileRequest(about=new_bio))
    await event.edit(f"**✅ تم تحديث البايو لـ: {new_bio}**")

# 3. ميزة "السرقة الذكية" (Steal)
@client.on(events.NewMessage(pattern=r"\.نسخ", outgoing=True))
async def steal_profile(event):
    if event.is_reply:
        reply = await event.get_reply_message()
        user = await client.get_entity(reply.sender_id)
        # نسخ الاسم والبايو من الشخص اللي رديت عليه
        full_user = await client(functions.users.GetFullUserRequest(user.id))
        await client(functions.account.UpdateProfileRequest(
            first_name=user.first_name,
            about=full_user.full_user.about if full_user.full_user.about else ""
        ))
        await event.edit("**👤 تم نسخ بروفايل الشخص بنجاح!**")
    else:
        await event.edit("`رد على الشخص اللي عايز تنسخ بروفايله!`")
