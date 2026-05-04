import random
from telethon import events
from __main__ import client

# متغيرات لحفظ حالة التقليد
MIMIC_USER = None

# --- [ م10: أوامر التقليد والمحاكاة ] ---

@client.on(events.NewMessage(pattern=r"\.قلد", outgoing=True))
async def start_mimic(event):
    global MIMIC_USER
    if not event.is_reply:
        return await event.edit("`رد على الشخص اللي عايزني أقلده يا هندسة!`")
    
    reply_msg = await event.get_reply_message()
    MIMIC_USER = reply_msg.sender_id
    await event.edit(f"**✅ تم تفعيل نظام التقليد.. هفرسهولك دلوقتي! 😂**")

@client.on(events.NewMessage(pattern=r"\.توقف_التقليد", outgoing=True))
async def stop_mimic(event):
    global MIMIC_USER
    MIMIC_USER = None
    await event.edit("**❌ تم إيقاف نظام التقليد بنجاح.**")

@client.on(events.NewMessage(incoming=True))
async def mimic_handler(event):
    global MIMIC_USER
    if MIMIC_USER and event.sender_id == MIMIC_USER:
        # بيرد بنفس الرسالة اللي الشخص بعتها
        await event.reply(event.message.message)

# --- [ م9: أوامر التسلية والتحشيش ] ---

@client.on(events.NewMessage(pattern=r"\.اعتراف", outgoing=True))
async def confess(event):
    confessions = [
        "أنا الصراحة باكل أندومي من ورا أهلي 🍜",
        "مرة كنت هفجر الكلية بسبب كود بايثون غلط 💀",
        "أنا بحب السورس ده أكتر من حياتي 🚀",
        "نفسي أسقط في مادة بس خايف من أهلي 😂",
        "أنا في الحقيقة بوت بس عامل نفسي بشري 🤖"
    ]
    await event.edit(f"**🤫 اعتراف رودريجو:**\n`{random.choice(confessions)}`")

@client.on(events.NewMessage(pattern=r"\.نسبة_الغباء", outgoing=True))
async def stupidity(event):
    percent = random.randint(1, 100)
    if event.is_reply:
        await event.edit(f"**🧠 نسبة غباء الشخص ده هي: {percent}%**")
    else:
        await event.edit(f"**🧠 نسبة غبائي أنا: {percent}%**")

@client.on(events.NewMessage(pattern=r"\.هلس", outgoing=True))
async def halas(event):
    jokes = [
        "مرة مهندس عمل شاي طلع فيه Error 😂",
        "ليه المبرمج مبيحبش الشمس؟ عشان بتعمل Debugging للعين ☀️",
        "واحد بلدينا جاب كمبيوتر شال الماوس وحط قطة 🐱"
    ]
    await event.edit(f"**🤣 نكتة الساعة:**\n`{random.choice(jokes)}`")
