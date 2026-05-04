import asyncio
from telethon import events
from telethon.tl.functions.photos import GetUserPhotosRequest
from telethon.tl.functions.users import GetFullUserRequest
from __main__ import client

# --- [ م13: أوامر التخريب والمرح ] ---

@client.on(events.NewMessage(pattern=r"\.تكرار (\d+) (.*)", outgoing=True))
async def repeat_msg(event):
    # أمر تكرار الرسالة (سبام للهزار)
    count = int(event.pattern_match.group(1))
    msg = event.pattern_match.group(2)
    await event.delete()
    
    for _ in range(count):
        await client.send_message(event.chat_id, msg)
        await asyncio.sleep(0.2) # تأخير بسيط عشان الحساب مياخدش حظر (Flood)

@client.on(events.NewMessage(pattern=r"\.قصف (.*)", outgoing=True))
async def roast(event):
    target = event.pattern_match.group(1)
    roasts = [
        f"يا {target}، أنت محتاج Update لنفسك والله! 😂",
        f"يا {target}، كود حياتك فيه Error مش هينفع يتصلح.",
        f"يا {target}، أنت شبه الـ Internet Explorer في ذكائك.",
        f"يا {target}، شكلك محتاج تتفرمت وتتنزل من جديد."
    ]
    import random
    await event.edit(random.choice(roasts))

# --- [ أوامر المعلومات المتقدمة ] ---

@client.on(events.NewMessage(pattern=r"\.صورتي", outgoing=True))
async def get_my_pfp(event):
    # بيجيب صورتك الشخصية الحالية ويبعتها (مفيد لو عايز تسحب صورة حد برضه)
    await event.edit("`جاري جلب الصورة... 📸`")
    photos = await client(GetUserPhotosRequest(user_id='me', offset=0, max_id=0, limit=1))
    if photos.photos:
        await client.send_file(event.chat_id, photos.photos[0], caption="**✨ صورتك الشخصية الحالية يا رودري.**")
        await event.delete()
    else:
        await event.edit("`أنت مش حاطط صورة أصلاً! 💀`")

@client.on(events.NewMessage(pattern=r"\.كشف", outgoing=True))
async def who_is(event):
    # بيجيب معلومات كاملة عن الشخص اللي بترد عليه
    if not event.is_reply:
        return await event.edit("`رد على الشخص عشان أكشفه! 🔍`")
    
    await event.edit("`جاري استخراج البيانات من السيرفر... 📂`")
    reply_msg = await event.get_reply_message()
    user_info = await client(GetFullUserRequest(reply_msg.sender_id))
    user = user_info.users[0]
    full = user_info.full_user
    
    caption = f"""
**🔍 كشف هوية المستخدم:**
---
**🆔 الايدي:** `{user.id}`
**👤 الاسم الأول:** `{user.first_name}`
**🏷️ اليوزر:** @{user.username if user.username else 'لا يوجد'}
**📖 النبذة:** `{full.about if full.about else 'لا توجد'}`
**🤖 هل هو بوت؟:** {'نعم' if user.bot else 'لا'}
"""
    await event.edit(caption)
