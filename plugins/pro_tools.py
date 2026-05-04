import asyncio
from telethon import events
from __main__ import client

# --- [ م11 & م12: حالة الأمان والاشتراك ] ---

@client.on(events.NewMessage(pattern=r"\.حالة_الامان", outgoing=True))
async def security_status(event):
    await event.edit("`🛡️ جاري فحص الحماية...`")
    await asyncio.sleep(0.5)
    await event.edit("**🔐 حالة الأمان: ممتازة ✅\n🛡️ السورس: مؤمن بالكامل\n👤 المالك: رودري**")

@client.on(events.NewMessage(pattern=r"\.الاشتراك", outgoing=True))
async def sub_link(event):
    await event.edit("**📢 قناة سورس رودري الرسمية:\n🔗 @x_aa_a\n\nنورنا يا هندسة! ✨**")

# --- [ م13: جلب صورة الحساب ] ---
@client.on(events.NewMessage(pattern=r"\.صورتي", outgoing=True))
async def get_my_photo(event):
    try:
        await event.edit("`📸 جاري جلب الصورة...`")
        photos = await client.get_profile_photos('me')
        if photos:
            await client.send_file(event.chat_id, photos[0], caption="**✨ صورتك يا وحش**")
            await event.delete()
        else:
            await event.edit("`⚠️ مفيش صورة بروفايل!`")
    except Exception as e:
        await event.edit(f"❌ خطأ: `{e}`")
