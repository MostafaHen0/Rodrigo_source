import asyncio
from datetime import datetime
from telethon import events
from telethon.tl.functions.account import UpdateProfileRequest
from __main__ import client

# متغيرات حالة البايو التلقائي
BIO_RUNNING = False

# --- [ م17: تزيين الحساب والبروفايل ] ---

@client.on(events.NewMessage(pattern=r"\.وقت_تلقائي", outgoing=True))
async def start_auto_bio(event):
    global BIO_RUNNING
    if BIO_RUNNING:
        return await event.edit("`وضع الوقت في البايو شغال بالفعل يا هندسة!`")
    
    BIO_RUNNING = True
    await event.edit("**✅ تم تفعيل وضع الوقت التلقائي في البايو.**\n*(سيتم تحديث النبذة كل دقيقة)*")
    
    while BIO_RUNNING:
        current_time = datetime.now().strftime("%I:%M %p")
        current_date = datetime.now().strftime("%Y/%m/%d")
        full_bio = f"Student at CCE Mansoura 🎓 | {current_time} 🕒 | {current_date} 🗓️"
        
        try:
            await client(UpdateProfileRequest(about=full_bio))
        except:
            pass # لتجنب التوقف في حالة ضعف النت
        
        await asyncio.sleep(60) # تحديث كل دقيقة

@client.on(events.NewMessage(pattern=r"\.ايقاف_وقت", outgoing=True))
async def stop_auto_bio(event):
    global BIO_RUNNING
    BIO_RUNNING = False
    await event.edit("**❌ تم إيقاف تحديث البايو التلقائي.**")

# --- [ ميزة الكتابة المتحركة (Typewriter) ] ---

@client.on(events.NewMessage(pattern=r"\.اكتب (.*)", outgoing=True))
async def typewriter(event):
    text = event.pattern_match.group(1)
    temp_text = ""
    for char in text:
        temp_text += char
        await event.edit(f"**{temp_text}**")
        await asyncio.sleep(0.2)
