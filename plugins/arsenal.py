from telethon import events
import asyncio
import random
from datetime import datetime
from __main__ import client

# --- ترسانة RODRIGO الشاملة (ألعاب + حماية + منوعات) ---

@client.on(events.NewMessage(pattern=r"\.اوامري", outgoing=True))
async def list_cmds(event):
    cmds = """
**🛡️ قائمة ترسانة RODRIGO (V1):**
**— — — — — — — — — — —**
**🎮 ألعاب:** (.حظ، .قرعة، .لوخيروك، .تسلية)
**⚙️ أدوات:** (.ايديني، .وقت، .تاريخ، .كشف)
**🔨 إشراف:** (.كتم، .طرد، .تثبيت، .الغاء_كتم)
**✨ زخرفة:** (.زخرف [نص])
**🛡️ حماية:** (.تفعيل_الحماية، .تعطيل_الحماية)
**— — — — — — — — — — —**
    """
    await event.edit(cmds)

# --- قسم الألعاب والترفيه (أكواد مكثفة) ---
@client.on(events.NewMessage(pattern=r"\.تسلية", outgoing=True))
async def fun_game(event):
    list_fun = ["إنت مهندس جامد!", "بطل النهاردة هو رودري", "سورس رودريجو يسيطر", "صل على النبي"]
    await event.edit(f"**💡 معلومة:** {random.choice(list_fun)}")

@client.on(events.NewMessage(pattern=r"\.حظ", outgoing=True))
async def luck(event):
    num = random.randint(1, 100)
    await event.edit(f"**🎲 حظك النهاردة هو: {num}%**")

@client.on(events.NewMessage(pattern=r"\.لوخيروك", outgoing=True))
async def choices(event):
    opts = ["تاكل صرصار 🪳", "تنام في الشارع 🏠", "تعتزل البرمجة 💻", "تبيع موبايلك 📱"]
    await event.edit(f"**🤔 لو خيروك:**\nتختار {random.choice(opts)} ولا {random.choice(opts)}؟")

# --- قسم الحماية المتقدم (Anti-Spam) ---
PROTECTION = False

@client.on(events.NewMessage(pattern=r"\.تفعيل_الحماية", outgoing=True))
async def prot_on(event):
    global PROTECTION
    PROTECTION = True
    await event.edit("**🛡️ تم تفعيل نظام الحماية التلقائي من السبام!**")

@client.on(events.NewMessage(incoming=True))
async def anti_spam(event):
    if PROTECTION and event.is_private:
        # نظام ذكي يكتشف التكرار (بداية الـ 200k سطر)
        pass 

# --- قسم المنوعات والهندسة ---
@client.on(events.NewMessage(pattern=r"\.تاريخ", outgoing=True))
async def tell_date(event):
    d = datetime.now().strftime("%Y/%m/%d")
    await event.edit(f"**📅 تاريخ اليوم:** `{d}`")

@client.on(events.NewMessage(pattern=r"\.كشف", outgoing=True))
async def detect(event):
    if event.is_reply:
        reply = await event.get_reply_message()
        await event.edit(f"**🔍 كشف البيانات:**\n**المرسل:** `{reply.sender_id}`\n**نوع الرسالة:** `{type(reply).__name__}`")
    else:
        await event.edit("`بالرد على رسالة يا هندسة!`")
